import type { MarketStore } from "@/lib/types";

const emptyStore = (): MarketStore => ({
  users: [], listings: [], favorites: {}, messages: [], reports: [], events: [],
});

type Snapshot = { revision: string; state: MarketStore };
let local: Snapshot = { revision: "0", state: emptyStore() };

function config() {
  const url = process.env.LTG_SUPABASE_URL;
  const key = process.env.LTG_SUPABASE_SERVICE_ROLE_KEY;
  const previewToken = process.env.LTG_STORE_PREVIEW_TOKEN;
  const productionToken = process.env.LTG_STORE_PRODUCTION_TOKEN;
  if (!url && !key && !previewToken && !productionToken) return null;
  if ([key, previewToken, productionToken].filter(Boolean).length !== 1) throw new Error("Marketplace storage must have exactly one access method.");
  if (previewToken && (!/^[a-f0-9]{64}$/.test(previewToken) || process.env.VERCEL_ENV !== "preview")) throw new Error("Marketplace preview credentials are misconfigured.");
  if (productionToken && (!/^[a-f0-9]{64}$/.test(productionToken) || process.env.VERCEL_ENV !== "production")) throw new Error("Marketplace production credentials are misconfigured.");
  if (!url || !/^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(url))
    throw new Error("Marketplace storage is misconfigured.");
  if (process.env.NODE_ENV === "production" && ((process.env.AUTH_SECRET?.trim().length ?? 0) < 32 || process.env.AUTH_SECRET === "local-trade-garden-dev-secret-change-me"))
    throw new Error("Marketplace authentication is misconfigured.");
  return { url: url.replace(/\/$/, ""), key, previewToken, productionToken };
}

async function rpc<T>(cfg: NonNullable<ReturnType<typeof config>>, name: string, body: object): Promise<T> {
  let res: Response;
  try {
    if (cfg.previewToken || cfg.productionToken) {
      const gateway = cfg.productionToken ? "marketplace-store" : "marketplace-store-preview";
      res = await fetch(cfg.url + "/functions/v1/" + gateway, {
        method: "POST", cache: "no-store", signal: AbortSignal.timeout(7000),
        headers: { "Content-Type": "application/json", "x-ltg-store-token": cfg.productionToken ?? cfg.previewToken ?? "" },
        body: JSON.stringify({op: name, args: body}),
      });
    } else {
      if (!cfg.key) throw new Error("Marketplace storage is misconfigured.");
      res = await fetch(cfg.url + "/rest/v1/rpc/" + name, {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(5000),
      headers: { "Content-Type": "application/json", apikey: cfg.key, Authorization: "Bearer " + cfg.key },
      body: JSON.stringify(body),
      });
    }
  } catch {
    throw new Error("Marketplace storage is temporarily unavailable.");
  }
  if (!res.ok) throw new Error("Marketplace storage is temporarily unavailable.");
  return res.json() as Promise<T>;
}

async function snapshot(cfg: NonNullable<ReturnType<typeof config>>) {
  const result = await rpc<Snapshot>(cfg, "ltg_market_read", {});
  const state = result?.state;
  if (!result || typeof result.revision !== "string" || !/^\d+$/.test(result.revision) || !state ||
      ![state.listings, state.users, state.events, state.messages, state.reports].every(Array.isArray) ||
      !state.favorites || typeof state.favorites !== "object" || Array.isArray(state.favorites))
    throw new Error("Marketplace storage returned an invalid state.");
  return result;
}

export async function loadStore(): Promise<MarketStore> {
  const cfg = config();
  if (cfg) return (await snapshot(cfg)).state;
  if (process.env.NODE_ENV === "production") throw new Error("Marketplace storage is not configured.");
  return structuredClone(local.state);
}

/** Mutation callbacks may be retried on contention; keep external effects outside them. */
export async function mutateStore<T>(fn: (store: MarketStore) => T | Promise<T>) {
  const cfg = config();
  if (process.env.VERCEL_ENV === "preview")
    throw new Error("Marketplace preview is read-only.");
  if (!cfg && process.env.NODE_ENV === "production")
    throw new Error("Marketplace accounts and posting are unavailable until durable storage is configured.");
  for (let attempt = 0; attempt < 5; attempt++) {
    const { revision, state } = cfg ? await snapshot(cfg) : structuredClone(local);
    const original = JSON.stringify(state);
    const result = await fn(state);
    if (JSON.stringify(state) === original) return result;
    if (cfg) {
      if (await rpc<boolean>(cfg, "ltg_market_compare_and_set", { expected_revision: revision, next_state: state }) === true) return result;
    } else if (revision === local.revision) {
      local = { revision: String(Number(revision) + 1), state };
      return result;
    }
  }
  throw new Error("Marketplace storage is busy. Retry your request.");
}

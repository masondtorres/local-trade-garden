const DEVELOPMENT_SECRET = "local-trade-garden-dev-secret-change-me";

export function getSessionSecret(env: NodeJS.ProcessEnv = process.env): string {
  const candidate = env.AUTH_SECRET;
  if (env.NODE_ENV === "production" || env.VERCEL_ENV === "production" || env.VERCEL_ENV === "preview") {
    if (!candidate || candidate.trim().length < 32 || candidate === DEVELOPMENT_SECRET) {
      throw new Error("Marketplace authentication is not configured.");
    }
    return candidate;
  }
  return candidate || DEVELOPMENT_SECRET;
}

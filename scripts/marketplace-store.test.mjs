import test from "node:test";
import assert from "node:assert/strict";
import { getSessionSecret } from "../lib/session-config.ts";
import { loadStore, mutateStore } from "../lib/store.ts";

function withEnvironment(config) {
  const restore = Object.fromEntries(Object.keys(config).map(key => [key,process.env[key]]));
  for (const [key,value] of Object.entries(config)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  return () => {
    for (const [key,value] of Object.entries(restore)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  };
}
const storeConfig = { NODE_ENV: "production", VERCEL_ENV: "production", LTG_SUPABASE_URL: undefined, LTG_SUPABASE_SERVICE_ROLE_KEY: undefined, LTG_STORE_PREVIEW_TOKEN: undefined, LTG_STORE_PRODUCTION_TOKEN: undefined, AUTH_SECRET: undefined };
const blank = () => ({users:[],listings:[],messages:[],reports:[],events:[],favorites:{}});
const syntheticSecret = "synthetic-test-session-secret-for-fixtures-only";
test("session secret fails closed in production and preview", () => {
  for (const input of [{NODE_ENV:"production"}, {NODE_ENV:"production", AUTH_SECRET:"too-short"}, {VERCEL_ENV:"preview"}, {VERCEL_ENV:"production",AUTH_SECRET:"local-trade-garden-dev-secret-change-me"}]) {
    assert.throws(() => getSessionSecret(input), /authentication is not configured/);
  }
  assert.equal(getSessionSecret({NODE_ENV:"production",AUTH_SECRET:syntheticSecret}), syntheticSecret);
  assert.ok(getSessionSecret({NODE_ENV:"development"}));
});
test("missing deployment configuration returns neither empty inventory nor a successful write", async () => {
  const restore = withEnvironment(storeConfig);
  try {
    await assert.rejects(loadStore, /storage is not configured/);
    let callbackRan = false;
    await assert.rejects(() => mutateStore(() => { callbackRan=true; }), /durable storage is configured/);
    assert.equal(callbackRan,false);
  } finally { restore(); }
});
test("configured writes retry a stale compare-and-set and preserve the intervening update", async () => {
  const restore = withEnvironment({...storeConfig, LTG_SUPABASE_URL:"https://fixture.supabase.co", LTG_SUPABASE_SERVICE_ROLE_KEY:"synthetic-key", AUTH_SECRET:syntheticSecret});
  const fetchOriginal = globalThis.fetch;
  let revision = 6, revisionConflicts = 0;
  let state = blank(), calls = 0;
  globalThis.fetch = async (url, options) => {
    assert.equal(options.cache,"no-store");
    assert.ok(String(url).startsWith("https://fixture.supabase.co/rest/v1/rpc/"));
    if (String(url).endsWith("ltg_market_read")) return Response.json({revision:String(revision), state});
    calls++;
    const args = JSON.parse(options.body);
    if (!revisionConflicts) {
      state.events.push({name:"other-writer",at:"2026-12-19"});
      revision++;
      revisionConflicts++;
    }
    if (Number(args.expected_revision) !== revision) return Response.json(false);
    state = args.next_state;
    revision++;
    return Response.json(true);
  };
  try {
    const count = await mutateStore(s => { s.events.push({ name:"new-write",at:"2026-12-19" }); return s.events.length; });
    assert.equal(count,2);
    assert.equal(calls, 2);
    assert.deepEqual((await loadStore()).events.map(e=>e.name),["other-writer","new-write"]);
  } finally { globalThis.fetch = fetchOriginal; restore(); }
});
test("partial backend states and conflicting credentials are rejected without a write", async () => {
  let restore = withEnvironment({...storeConfig, LTG_SUPABASE_URL:"https://fixture.supabase.co", LTG_SUPABASE_SERVICE_ROLE_KEY:"synthetic-key", AUTH_SECRET:syntheticSecret});
  const fetchOriginal = globalThis.fetch;
  globalThis.fetch = async () => Response.json({revision:"2", state:{ users:[],listings:[] }});
  try { await assert.rejects(loadStore,/invalid state/); }
  finally { globalThis.fetch=fetchOriginal; restore(); }
  restore = withEnvironment({...storeConfig, VERCEL_ENV:"preview", LTG_STORE_PREVIEW_TOKEN:"a".repeat(64),LTG_SUPABASE_URL:"https://fixture.supabase.co",LTG_SUPABASE_SERVICE_ROLE_KEY:"synthetic-key",AUTH_SECRET:syntheticSecret});
  try { await assert.rejects(loadStore,/exactly one access method/); }
  finally { restore(); }
});

test("preview cannot invoke a mutation callback or make a storage request", async () => {
  const restore = withEnvironment({...storeConfig, VERCEL_ENV:"preview",
    LTG_STORE_PREVIEW_TOKEN:"a".repeat(64), LTG_SUPABASE_URL:"https://fixture.supabase.co", AUTH_SECRET:syntheticSecret});
  const fetchOriginal = globalThis.fetch;
  let invoked = false;
  globalThis.fetch = async () => { invoked = true; throw new Error("Unexpected fetch"); };
  try {
    await assert.rejects(() => mutateStore(() => { invoked=true; }), /preview is read-only/);
    assert.equal(invoked,false);
  } finally { globalThis.fetch=fetchOriginal; restore(); }
});

test("scoped write gateway uses only the correct private production request contract", async () => {
  const fixtureToken="c".repeat(64);
  const restore=withEnvironment({...storeConfig,LTG_SUPABASE_URL:"https://fixture.supabase.co",AUTH_SECRET:syntheticSecret,LTG_STORE_PRODUCTION_TOKEN:fixtureToken});
  const fetchOriginal=globalThis.fetch;
  let calls=0;
  globalThis.fetch=async (url,options)=>{
    calls++;
    assert.equal(url,"https://fixture.supabase.co/functions/v1/marketplace-store");
    assert.equal(options.method,"POST");
    assert.equal(options.headers["x-ltg-store-token"],fixtureToken);
    assert.ok(!Object.hasOwn(options.headers,"Authorization"));
    const body=JSON.parse(options.body);
    if(calls===1){
      assert.deepEqual(body,{op:"ltg_market_read",args:{}});
      return Response.json({revision:"7",state:blank()});
    }
    assert.equal(body.op,"ltg_market_compare_and_set");
    assert.equal(body.args.expected_revision,"7");
    assert.equal(body.args.next_state.events[0].name,"unit-write");
    return Response.json(true);
  };
  try {
    await mutateStore(s=>s.events.push({name:"unit-write",at:"2026-12-19"}));
    assert.equal(calls,2);
  } finally { globalThis.fetch=fetchOriginal; restore(); }
});
test("scoped production gateway refuses absent, malformed, wrong-environment and mixed settings",async()=>{
  const root={...storeConfig,LTG_SUPABASE_URL:"https://fixture.supabase.co",AUTH_SECRET:syntheticSecret};
  const cases=[
    [{},/exactly one access method/],
    [{LTG_STORE_PRODUCTION_TOKEN:"C".repeat(64)},/production credentials/],
    [{LTG_STORE_PRODUCTION_TOKEN:"c".repeat(63)},/production credentials/],
    [{LTG_STORE_PRODUCTION_TOKEN:"c".repeat(64),VERCEL_ENV:"preview"},/production credentials/],
    [{LTG_STORE_PRODUCTION_TOKEN:"c".repeat(64),LTG_STORE_PREVIEW_TOKEN:"d".repeat(64)},/exactly one access method/],
    [{LTG_STORE_PRODUCTION_TOKEN:"c".repeat(64),LTG_SUPABASE_SERVICE_ROLE_KEY:"fixture"},/exactly one access method/],
    [{LTG_STORE_PRODUCTION_TOKEN:"c".repeat(64),AUTH_SECRET:undefined},/authentication/],
  ];
  const fetchOriginal=globalThis.fetch;
  let requests=0;
  globalThis.fetch=async()=>{requests++;throw new Error("Unexpected");};
  try {
    for(const [input,error] of cases){
      const restore=withEnvironment({...root,...input});
      try { await assert.rejects(loadStore,error); }
      finally { restore(); }
    }
    assert.equal(requests,0);
  } finally { globalThis.fetch=fetchOriginal; }
});

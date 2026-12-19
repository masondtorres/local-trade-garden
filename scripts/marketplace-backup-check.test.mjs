import test from "node:test";
import assert from "node:assert/strict";
import { summarizeBackup } from "./marketplace-backup-check.mjs";

const fixture = () => ({
  users: [{id:"unit-user", email:"unit@example.invalid", passwordHash:"fixture-only"}],
  listings: [{id:"unit-listing", slug:"unit-listing", sellerId:"unit-user"}],
  favorites: {"unit-user":["unit-listing"]},
  messages: [{id:"unit-message", listingId:"unit-listing", fromUserId:null}],
  reports: [{id:"unit-report", listingId:"unit-listing"}],
  events: [{name:"fixture-event",at:"2026-12-19T00:00:00Z"}]
});
test("old disk format and restored RPC snapshot hash the exact same records independent of key order", () => {
  const source = fixture();
  const restored = Object.fromEntries(Object.entries(source).reverse());
  const summary = summarizeBackup({ revision: "4", state: restored });
  assert.equal(summary.sha256, summarizeBackup(source).sha256);
  assert.equal(summary.counts.users, 1);
  assert.equal(summary.counts.favorites, 1);
  assert.equal(summary.revision, "4");
  assert.doesNotMatch(JSON.stringify(summary), /unit@example|fixture-only|unit-message/);
});
test("rejects duplicates and missing owners", () => {
  let state = fixture();
  state.listings[0].sellerId = "missing";
  assert.throws(() => summarizeBackup(state), /owner/);
  state = fixture();
  state.users.push({...state.users[0],id:"another"});
  assert.throws(() => summarizeBackup(state), /duplicate account/);
});
test("a restored snapshot with one lost historical message cannot pass comparison", () => {
  const state = fixture();
  const original = summarizeBackup(state).sha256;
  state.messages.pop();
  assert.notEqual(summarizeBackup(state).sha256, original);
});
test("keeps historical records whose listing was deleted and reports them without exposing contents", () => {
  const state = fixture();
  state.listings.pop();
  const summary = summarizeBackup(state);
  assert.equal(summary.counts.messages, 1);
  assert.equal(summary.danglingHistory.messageListings, 1);
  assert.equal(summary.danglingHistory.reportListings, 1);
  assert.equal(summary.danglingHistory.favoriteListings, 1);
});
test("rejects incomplete snapshots and numeric revisions", () => {
  const state = fixture();
  assert.throws(() => summarizeBackup({revision:4,state}), /revision/);
  assert.throws(() => summarizeBackup({...state, messages:undefined}), /shape/);
});

import { createHash } from "node:crypto";
import { constants } from "node:fs";
import { open } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const lists = ["users", "listings", "messages", "reports", "events"];
const object = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const text = (value) => typeof value === "string" && value.length > 0;
const optional = (value) => value === null || value === undefined || text(value);
function requireBackup(condition, message) {
  if (!condition) throw new Error(message);
}
function idsOf(rows, label) {
  const ids = new Set();
  for (const row of rows) {
    requireBackup(object(row) && text(row.id) && !ids.has(row.id), `Invalid or duplicate ${label} ID`);
    ids.add(row.id);
  }
  return ids;
}
function sorted(value) {
  if (Array.isArray(value)) return value.map(sorted);
  if (!object(value)) return value;
  return Object.fromEntries(Object.keys(value).sort().map(key => [key, sorted(value[key])]));
}

// Returns evidence only. Never prints record contents or modifies input/destination.
export function summarizeBackup(parsed) {
  const envelope = object(parsed) && Object.hasOwn(parsed, "state");
  const state = envelope ? parsed.state : parsed;
  const revision = envelope ? parsed.revision : null;
  requireBackup(!envelope || (typeof revision === "string" && /^\d+$/.test(revision)), "Invalid snapshot revision");
  requireBackup(object(state) && lists.every(key => Array.isArray(state[key])) && object(state.favorites), "Invalid marketplace snapshot shape");
  const users = idsOf(state.users, "user");
  const listings = idsOf(state.listings, "listing");
  idsOf(state.messages, "message");
  idsOf(state.reports, "report");
  const emails = new Set();
  for (const user of state.users) {
    requireBackup(text(user.email) && text(user.passwordHash) && !emails.has(user.email.toLowerCase()), "Missing credentials or duplicate account email");
    emails.add(user.email.toLowerCase());
  }
  const slugs = new Set();
  for (const listing of state.listings) {
    requireBackup(text(listing.slug) && !slugs.has(listing.slug) && users.has(listing.sellerId), "Duplicate listing URL or missing listing owner");
    slugs.add(listing.slug);
  }
  for (const message of state.messages) {
    requireBackup(text(message.listingId) && optional(message.fromUserId), "Invalid message references");
  }
  for (const report of state.reports) {
    requireBackup(optional(report.listingId) && optional(report.userId), "Invalid report references");
  }
  for (const [owner, favorites] of Object.entries(state.favorites)) {
    requireBackup(users.has(owner) && Array.isArray(favorites) && favorites.every(text), "Invalid favorites owner or records");
  }
  requireBackup(state.events.every(e => object(e) && text(e.name) && text(e.at)), "Invalid event record");
  const danglingHistory = {
    messageListings: state.messages.filter(m => !listings.has(m.listingId)).length,
    messageUsers: state.messages.filter(m => m.fromUserId && !users.has(m.fromUserId)).length,
    reportListings: state.reports.filter(r => r.listingId && !listings.has(r.listingId)).length,
    reportUsers: state.reports.filter(r => r.userId && !users.has(r.userId)).length,
    favoriteListings: Object.values(state.favorites).flat().filter(id => !listings.has(id)).length
  };
  return {
    revision,
    counts: Object.fromEntries([...lists.map(key => [key, state[key].length]),
      ["favoriteOwners", Object.keys(state.favorites).length],
      ["favorites", Object.values(state.favorites).flat().length]]),
    danglingHistory,
    sha256: createHash("sha256").update(JSON.stringify(sorted(state))).digest("hex"),
  };
}

async function loadPrivateBackup(path) {
  const file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW);
  try {
    const stat = await file.stat();
    requireBackup(stat.isFile() && (stat.mode & 0o077) === 0, "Backup must be a private file (chmod 600) and not a symbolic link");
    requireBackup(stat.size <= 64 * 1024 * 1024, "Backup too large for this pilot validator");
    try { return JSON.parse(await file.readFile("utf8")); }
    catch { throw new Error("Unable to parse backup JSON"); }
  } finally { await file.close(); }
}

async function main() {
  const paths = process.argv.slice(2);
  requireBackup(paths.length === 1 || paths.length === 2, "Usage: node scripts/marketplace-backup-check.mjs <private-source.json> [<private-restored.json>]");
  const results = [];
  for (const path of paths) results.push(summarizeBackup(await loadPrivateBackup(path)));
  if (results.length === 2) requireBackup(results[0].sha256 === results[1].sha256, "Snapshots do not contain the exact same records");
  console.log(JSON.stringify({ verified: results.length === 2 ? "exact-local-record-match" : "structure-only", snapshots: results }, null, 2));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {
    // Only our own controlled error messages are suitable for an operational log.
    console.error(error.code ? "Could not open private backup file" : error.message);
    process.exitCode = 1;
  });
}

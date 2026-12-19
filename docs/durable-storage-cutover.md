# Local Trade Garden durable storage release gate

Do not point the public domain at a new deployment solely because a preview passed.
Existing public production persisted account, listing and message records in per-instance temporary storage. The durable branch is not a way to retrieve that older function's local file. Public browse results and a healthy destination are not evidence of an empty or fully captured source.

## Recovery evidence

1. Keep the current production deployment, DNS and project settings unchanged. Record its deployment ID. Identify any pre-existing owner-controlled production export or a provider-supported way to recover the old function's active instances. Do not add a public export route or expose credentials; a new build cannot be assumed to see old instance data.
2. Establish the source's provenance and completeness: correct deployment and environment, capture time, coverage of all writable instances and services, independently checked counts, and a recorded process to stop writes long enough to catch a final delta. If production data can't be recovered or conclusively reconciled, stop. A count on the preview/destination cannot clear this hold.
3. On an approved private operator machine, keep source backup files mode 0600 outside the repository; store them only in the owner's approved encrypted backup location. Use `node scripts/marketplace-backup-check.mjs /path/to/private-snapshot.json` to produce aggregate counts and a content checksum. Check both input completeness and any unresolved historical references; do not delete history. This does not verify provenance, actual restore or coverage.
4. Confirm the existing destination project and least-privilege access. Preserve an encrypted, independently recoverable backup of its current revision before any import. Rehearse a restore in an existing isolated environment with approved synthetic data. Compare source and restored files with the same checker, passing both paths; it refuses a record mismatch. Never publish file contents, access tokens, email addresses, password hashes, message contents or reset secrets. Keep test accounts outside production.
5. For a real cutover, lock writes, recover the exact final source, reconcile destination conflicts without overwriting newer records, and verify counts and checksums before routing traffic. No direct overwrite or import is provided by this script. Privileged changes need a reviewed, revision-checked procedure. Confirm login, listings, favorites and messages on the exact release; new signing secrets may require users to sign in again.
6. Rollback must point to an application revision that can use the same verified durable store, or use a proven reversible snapshot while all writes are paused. A Vercel rollback to the old transient app does not restore the old instance's files and could strand new writes. Record SSO/secret access, timing, backup restoration verification, and owner sign-off before cutover.

## Existing preview boundary

The existing protected preview proxy references the same Supabase project intended for eventual production. The candidate app blocks writes in Vercel Preview before invoking any store callback, including previews configured with a service key. This does **not** revoke older preview deployments or stop direct access through the existing bridge. Before cutover, either isolate all preview credentials from production storage or retire the edge bridge and its old tokens and verify they cannot mutate the live store. Never test writes through that bridge on the current project; use simulated or positively isolated disposable data.

## Existing schema and clean-start decision

The dedicated Local Trade Garden Supabase project already has the `ltg_market_store` migration in provider history (version `20261218015209`). Its private singleton table and RPC access were verified separately. The checked-in SQL originally used a different migration filename timestamp; reconcile provider history rather than applying it again.

A clean start is a separate release path: require Mason's written acceptance of the potential loss of unrecovered old accounts, listings, messages, favorites and reports. This approval does not establish that any old records were recovered, that there were no old records, or that the preservation gate passed. Report such a release as an intentional clean start, and verify the new durable target and a durable-store-compatible rollback independently before enabling writes.

## Production gateway mode

The scoped production gateway uses server-only `LTG_SUPABASE_URL`, `LTG_STORE_PRODUCTION_TOKEN`, and `AUTH_SECRET`. The gateway token must be distinct from preview, accepted only in the production Vercel environment, and must not be combined with the legacy service role or preview token. Read and compare-and-set requests go only to the existing scoped endpoint. No broad service role credential should be installed when this mode is used. Validate rejection of unauthenticated calls, prohibited operations and preview-origin credentials without writing populated live data.

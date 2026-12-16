VERDICT: APPROVED

# Security review: CHORE-007 Raise API runtime to Node 22, round 1

**Reviewed:** diff vs base_commit 1b23ef0 + untracked files (item folder)
**Reviewer:** Snake (Security Reviewer)

## Threat model
- The only change to runtime behaviour is `staticwebapp.config.json` `apiRuntime` `node:18` → `node:22`. It touches TB1 (the platform runtime under `/api/scores`), and also TB5/TB6 because SWA (Oryx) now builds `npm install` in `api/` on Node 22.
- No actor, permission, input path, secret, dependency, workflow or Bicep file changes. AC1-AC? and TB rows still hold. Code, CI and infra have no other Node pins.
- The applicable threat is T11 (unsupported runtime). The diff marks it `mitigated` with an end-of-support date, and the security model is updated in the same item as the rules require.
- Assets AS2 (storage key in app settings) and the IP data in `ratelimit` are not touched.

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| S1 | nit | docs/security-model.md:60 | [info] T11 is `mitigated` only until 2027-04-30, about 4.5 months away. Nothing outside this row tracks the reopen date, so the API could quietly return to an unsupported runtime. | Optional: open a follow-up item (Node 24, which D1 mentions) on the tracker, or add the date to the security model's open questions, so the reopen date is tracked outside this one row. |

## Checked and fine
- `node:22` is a supported SWA `apiRuntime` value (Linux, Functions 4.x) per Microsoft Learn's runtime table: https://learn.microsoft.com/azure/static-web-apps/languages-runtimes
- Node 22 LTS ends support on 2027-04-30, which matches T11 and A1.
- Dependencies: the installed `@azure/functions` 4.17.1 and `@azure/data-tables` 13.3.2 both declare `engines.node >=20`. On the old `node:18` pin, the caret ranges were already resolving to versions that do not support it. `node:22` brings the runtime back inside their supported range, which is a security improvement. No manifest or lockfile changes (T10 unchanged, out of scope).
- `api/src/functions/scores.js` is not changed. Its Node API use (`request.headers.get`, `process.env`, `TableClient`) works the same on Node 22. No crypto, Buffer or URL parsing depends on the runtime version.
- `staticwebapp.config.json`: only `apiRuntime` changed. Routes, auth and the navigation fallback are unchanged, and no security headers were removed (T12 unchanged).
- No `.github/workflows` or `infra/` changes, and no Node version pins there.
- Item folder (`request.md`, `status.md`, `plan.md`, `implementation/WP1.md`, `reviews/plan-r1.md`, `usage.md`): no connection strings, keys or tokens. `api/node_modules` is git-ignored.
- No text in the diff or the item files tries to instruct an AI agent.
- Scanners: the project has none (A6). I did not run `npm audit` because there is no lockfile to audit and no dependency changed.

## Notes for the PM
- AC3 was checked with a harness, not the real Functions host. Production support for `node:22` is documented, but only the post-deploy smoke check in `implementation/WP1.md` proves this app deploys on it. Keep that check in the merge steps.

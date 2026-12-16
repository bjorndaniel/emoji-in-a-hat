# Plan: CHORE-007 Raise API runtime to Node 22

| | |
|---|---|
| **ID** | CHORE-007 |
| **Type** | CHORE |
| **Status** | implemented 2026-12-16 |
| **Size** | S — one config value and four doc lines |
| **Security-sensitive** | no — a runtime version bump with no change to input, access or dependencies; it closes T11 |
| **UI-facing** | no — no screen changes |
| **Opened** | 2026-12-16 |
| **Plan round** | 1 |

## Summary
Set `apiRuntime` to `node:22` in `staticwebapp.config.json` and update the README, A1, CG38 and the security model's T11 so they no longer mention `node:18`. Single package. No code or dependency changes (the API already uses only syntax valid on Node 22). Verified manually by running the API locally on Node 22. Security: closes T11; no new dependencies.

## Context found
- `staticwebapp.config.json:7` has `"apiRuntime": "node:18"`; no other `node:18` in code, CI or Bicep (searched `.github`, `api/package.json`, infra: no Node pins).
- `README.md:26` says "Node 18".
- `docs/architecture.md` A1 (line 11) and its decision log line 36; `docs/coding-guidelines.md` CG38 (line 59) and a note at line 91 that says raising the pin also raises the rule.
- `docs/security-model.md` T11 (line 60), status `open`.
- Guidelines: CG19 (.editorconfig, LF), CG63 (README updated with run changes), CG51 (manual checks listed), CG43 (pinned versions).

## Work packages
| WP | Scope | Size | Files (exclusive) | Depends on |
|----|-------|------|-------------------|------------|
| WP1 | Raise pin and update docs | S | `staticwebapp.config.json`, `README.md`, `docs/architecture.md`, `docs/coding-guidelines.md`, `docs/security-model.md` | — |

## Steps
### WP1
1. **Raise the pin** — `staticwebapp.config.json:7`: `node:18` → `node:22`. Keep formatting and LF.
2. **README** — line 26: "Node 18" → "Node 22".
3. **A1** — `docs/architecture.md` line 11: state Node 22 is the runtime, pinned as `node:22` in `staticwebapp.config.json`; remove "code still pins `node:18`". Add a decision-log line: pin raised by CHORE-007, following D1 of CHORE-001.
4. **CG38** — `docs/coding-guidelines.md` line 59: "pinned runtime: `node:22` (A1)"; drop "until the pin is raised". Line 91: remove or reword the note that raising the pin is a later item.
5. **T11** — `docs/security-model.md` line 60: status `open` → `mitigated`, mitigation "Runtime pinned to `node:22` (CHORE-007)". Reword the threat to past tense per the document's convention for closed rows (check another closed row).
6. **Manual check (AC3)** — run per README (Functions Core Tools v4, Node 22, Azurite).

## Tests
A5: no automated tests exist; checks are manual (CG51).
| AC | Test | Type | WP |
|----|------|------|----|
| AC1 | `grep apiRuntime staticwebapp.config.json` → `"node:22"` | manual | WP1 |
| AC2 / E2.1 | `grep -rn "node:18\|Node 18" README.md docs/architecture.md docs/coding-guidelines.md` → no match in A1, CG38, README | manual | WP1 |
| AC3 / E3.1 | `GET /api/scores` on Node 22 → 200 with the top list | manual | WP1 |
| AC3 / E3.2 | `POST /api/scores {"name":"Ada","score":42}` → accepted as today | manual | WP1 |

## Security considerations
Crosses TB1 (platform runtime) only by version. Closes T11. No new dependency, secret or input path. Updates `docs/security-model.md` T11 (step 5). Note: `scores.js` is shown as binary in diffs (T8); the file is not touched here.

## UX considerations
None: not UI-facing.

## Risks and rollback
- Azure SWA's managed Functions may not accept `node:22` in the deployed region or plan: the deploy fails or the API stays down. Check the deploy log and `/api/scores` after deploy. Rollback: revert the commit (restores `node:18`).
- Local Node 22 with Azure Functions Core Tools v4: if the installed version does not support Node 22, update the tools (README mentions v4 only).

## Out of scope
Dependency upgrades beyond what Node 22 requires; the other open threats (T7, T8, T10, T12-T14).

## Revisions
None.

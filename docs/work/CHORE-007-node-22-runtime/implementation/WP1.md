# Implementation: CHORE-007 Raise API runtime to Node 22 — WP1

## Round 1
**Plan steps covered:** WP1 steps 1, 2, 3, 4, 5 (step 6 manual check listed below as not run)
**Addresses findings:** plan-r1 P1 and P2 (folded in per decision D1)
**Disputes findings:** none

### Files changed
| File | Change |
|------|--------|
| `staticwebapp.config.json` | modified — `apiRuntime` `node:18` → `node:22` (step 1) |
| `README.md` | modified — line 26 "Node 18" → "Node 22" (step 2) |
| `docs/architecture.md` | modified — A1 version column now says Node 22 pinned as `node:22`; decision-log line added; Last updated (step 3, P1 housekeeping) |
| `docs/coding-guidelines.md` | modified — CG38 says `node:22`; dependency note reworded; Last updated and Revisions entry (step 4, P1 housekeeping) |
| `docs/security-model.md` | modified — T11 status `mitigated`, mitigation names `node:22` and the 2027-04-30 end of support, threat text no longer names node:18; Last updated and Revisions entry (step 5, P1) |

### Deviations from plan
- Step 5: the plan asked to reword T11 to past tense per a closed-row convention. Per P1 that convention does not exist (T3 is present tense), so the threat text is written in present tense without naming node:18, and the mitigation carries the pin and the EOL date.
- P1 asked for a dated T11 mitigation; the EOL date (2027-04-30) is taken from plan-r1 (Node.js release schedule). Not re-verified online.
- Architecture decision-log: the 2026-12-15 A1 line was reworded (the "raising the pin deferred" clause is no longer true), and a new 2026-12-16 line was added.

### Findings with no change, and disputed findings
- P2 (addressed in the notes, not in the docs): the post-deploy smoke check is listed under **Manual checks** below, with E3.2's expected result. No file was added for it.

### Minor findings not fixed
none

### Manual checks
Run locally before commit:
- `grep apiRuntime staticwebapp.config.json` → `"apiRuntime": "node:22"` (AC1): pass.
- `grep -rn "node:18\|Node 18" README.md docs/architecture.md docs/coding-guidelines.md staticwebapp.config.json` → no match (AC2 / E2.1): pass.
- `node -v` → v22.23.2; `func --version` → 4.16.0. Full local run (`npm start` with Azurite) not run in this worktree: no Azurite installed, and the run needs `api/local.settings.json`.

Still to run (AC3, not done by Steve):
- Local, on Node 22 with Functions Core Tools v4 and Azurite: `GET /api/scores` → 200 with the top list (E3.1); `POST /api/scores {"name":"Ada","score":42}` → `201` with `{ rowKey, top }`, and `Ada`/`42` present in `top` (E3.2, scores.js:133, README route table).
- Post-deploy smoke check (P2), on the PR preview for a same-repo PR or on production right after merge: the same GET and POST against the deployed `/api/scores`, and check the deploy log for an error on the `node:22` runtime. Rollback if it fails: revert the commit (restores `node:18`).

### Commands run
- `git -C <wt> branch --show-current` → `devagents/CHORE-007-node-22-runtime`
- `node -e 'JSON.parse(...)'` on `staticwebapp.config.json` → ok
- `grep` checks above → pass
- No formatter or linter exists in the project (A6); no tests exist (A5).
- `docs/work/TRACKER.md` shows as modified in the worktree; Steve did not change it.

## Round 2

### Files changed
| File | Change |
|---|---|
| `docs/architecture.md` | modified — 2026-12-15 A1 decision-log line restored to its original wording (C1) |
| `docs/coding-guidelines.md` | modified — CG38 note reworded to a future raise (C2) |

### Findings addressed
- C1: fixed. The 2026-12-15 line is back to "Node 22 as target runtime; raising the pin in code deferred. Decided by the user, CHORE-001 (D1)." The 2026-12-16 line stays as the record that the deferral is over.
- C2: fixed. Line 91 now reads "CG38 follows the pin in A1: a future raise (Node 22 ends support 2027-04-30) also raises this rule."

### Findings disputed
none

### Minor findings not fixed
none

### Local checks
- `git diff --check` → clean.
- `npx prettier --check` on the two files → warns, but the base versions (1b23ef0) warn the same way, so the warning predates this item and is not from these edits. Not reformatted, to keep unrelated lines untouched.

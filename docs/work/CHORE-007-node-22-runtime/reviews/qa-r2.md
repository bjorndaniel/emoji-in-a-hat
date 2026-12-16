VERDICT: APPROVED

# QA review: CHORE-007 Raise API runtime to Node 22, round 2

**Reviewed:** changes since round 1 (`devagents changes CHORE-007-node-22-runtime --since 1`), plus the new `tests/check-node22.sh` and `test-report.md`
**Reviewer:** GLaDOS (QA Reviewer)

## Earlier findings
| ID | Status | Note |
|----|--------|------|
| Q1 | resolved | `test-report.md` now exists. It gives a command and a result for every Tests row, lists the Tester's breaks (`test-breaks-r2.json`, 5 of 5 caught), and states what was not run: the real `func` host with Azurite, and the post-deploy smoke check (P2). |
| Q2 | resolved | `tests/check-node22.sh` now requires `Node 22` in README, `node:22` in the A1 row and `node:22` in the CG38 row. My round 1 survivors B3 and B4 are now caught (exit 2 and exit 3). |

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| Q3 | minor | `tests/check-node22.sh:7` | The absence check drops every architecture.md line that contains a date (`grep -v '^docs/architecture.md:[0-9]*:.*20[0-9][0-9]-'`). The A1 row contains "2027-04-30", so it is dropped too. The presence check at :5 looks only for the lowercase pin `node:22`. Together they let A1 say "Node 18, pinned as `node:22`". B6 survived. AC2 and E2.1 are served by this check, but I rate this minor for the same reason as Q2 in round 1: a one-off documentation check in a project with no test suite (A5). I also confirmed by grep that A1 says "Node 22, pinned as `node:22`" today. | Narrow the exclusion to the decision-log lines (for example `^docs/architecture.md:[0-9]*:- 20[0-9][0-9]-`), or also require `Node 22` in the A1 row. |
| Q4 | minor | `tests/check-node22.sh` (new top-level `tests/` folder) | This is an item-specific check committed in a new top-level folder. A5 ("Testing: none for now") does not cover this, and no work package or plan step names the file. Nothing runs it: there is no npm script and no CI step. It will start failing at the next pin raise, and D1 already names Node 24 as a possible later item. It was not declared as a new convention. | Either move the script into the item folder (`docs/work/CHORE-007-node-22-runtime/`), or have the PM record the `tests/` folder as a declared choice under A5. |

## QA evidence
Assurance: standard. `quality` is not set up, so there was no coverage, CRAP or mutation run. Only documents and one test script changed since round 1.

### Traceability
| Plan step / test | Implemented at | Status |
|---|---|---|
| Step 3 (A1 decision log), changed in r2 for C1 | `docs/architecture.md:36` | done. The 2026-12-15 line is restored and the 2026-12-16 line at :37 stays |
| Step 4 (CG38 note), changed in r2 for C2 | `docs/coding-guidelines.md:91` | done. The EOL date matches A1:11 and T11 |
| Steps 1, 2, 5 and the rest of 3 and 4 | unchanged since r1 | covered in round 1 |
| Step 6 (manual run with Azurite) | not run | recorded in `test-report.md` as a check left for the user |
| Tests AC1 | `tests/check-node22.sh:3` | checks the row |
| Tests AC2 / E2.1 | `tests/check-node22.sh:4-7` | checks the row and goes further (presence). Gap: Q3 |
| Tests AC3 / E3.1, E3.2 | `test-report.md` harness (real `scores.js` and `@azure/functions` on Node v22.23.2) | pass. `scores.js` is unchanged since my r1 harness run |
| `tests/check-node22.sh` | no WP; Tester-owned test file | see Q4 |
| `docs/work/TRACKER.md` | PM record | not a finding |

### Coverage and CRAP
No coverage tool in this project (A5). No code with logic changed.

### Mutation testing
Not run: `quality.mutation` is not set up.

### Breaks
| # | Break | File:line | Tests run | Result |
|---|---|---|---|---|
| B3 | AC2 README says Node 20 instead of Node 22 (r1 survivor) | README.md:26 | `sh tests/check-node22.sh` | caught (exit 2) |
| B4 | E2.1 A1 names a wrong pin, node:20 (r1 survivor) | docs/architecture.md:11 | `sh tests/check-node22.sh` | caught (exit 3) |
| B6 | AC2/E2.1 A1 version says Node 18 while the pin says node:22 | docs/architecture.md:11 | `sh tests/check-node22.sh` | **SURVIVED** (Q3) |
| B7 | AC1 pin back to node:18 | staticwebapp.config.json:7 | `sh tests/check-node22.sh` | caught (exit 1) |

Breaks file: `C:/Projects/bjorndaniel/emoji-in-a-hat/.work/CHORE-007-node-22-runtime/docs/work/CHORE-007-node-22-runtime/reviews/qa-r2-breaks.json`

## Checked and fine
- `tests/check-node22.sh` is POSIX sh, ASCII text with LF endings and no CR. It passed the baseline run in the scratch copy.
- The test report's "not run" section lists both checks left for the user: the real host with Azurite, and the post-deploy GET/POST smoke check with the rollback.
- The C1 and C2 doc edits are consistent with A1:11, CG38:59 and T11. A grep finds no `node:18` or `Node 18` left in the four files.

## Notes for the PM
- I did not write `reviews/qa-r2.md`. My role writes only the breaks file, so please save this document as `reviews/qa-r2.md`.
- Checks left for the user (not run by anyone): `func start` with Azurite (GET and POST `/api/scores`), and the post-deploy smoke check plus the deploy log on `node:22`.

Restored: yes

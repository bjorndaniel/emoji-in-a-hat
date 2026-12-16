VERDICT: APPROVED

# QA review: CHORE-007 Raise API runtime to Node 22, round 3

**What I reviewed:** the changes since round 2 (`devagents changes CHORE-007-node-22-runtime --since 2 --summary`). Only test code changed. `tests/check-node22.sh` was removed, and the item folder now has `check-node22.sh` and `test-breaks-r3.json`. `docs/work/TRACKER.md` also changed, which is the PM's record. No production code or documents in scope changed.
**Reviewer:** GLaDOS (QA Reviewer)

## Earlier findings
| ID | Status | Note |
|----|--------|------|
| Q3 | resolved | The absence check now skips only decision-log lines (`^docs/architecture.md:[0-9]*:- 20[0-9][0-9]-`). A new presence check also requires `Node 22` in the A1 row (exit 6). My round 2 survivor B6 is now caught (exit 5). |
| Q4 | resolved | The script was moved to `docs/work/CHORE-007-node-22-runtime/check-node22.sh` as a work record. The top-level `tests/` folder no longer exists in the worktree, so A5 needs no new convention. |

## Findings
none

## QA evidence
Assurance: standard. Only test code changed, so I did the test-only recheck: I read the new script and ran round 2's breaks again. I did not do a new traceability pass, a mutation run or new breaks. Round 1 covered the plan steps, the production hunks and AC3, and round 2 covered the C1 and C2 document edits. Nothing in either area has changed since.

### Traceability
| Plan step / test | Implemented at | Status |
|---|---|---|
| Tests AC1 | `docs/work/CHORE-007-node-22-runtime/check-node22.sh:3` | checks the row |
| Tests AC2 / E2.1 | `docs/work/CHORE-007-node-22-runtime/check-node22.sh:4-8` | checks the row. Presence is checked in README, A1 (both `node:22` and `Node 22`) and CG38. Absence is checked everywhere except the dated decision-log lines. |
| Steps 1-6, Tests AC3 | unchanged | covered in rounds 1 and 2 |

### Coverage and CRAP
This project has no coverage tool (A5), and no code with logic changed.

### Mutation testing
Not run, because `quality.mutation` is not set up.

### Breaks
| # | Break | File:line | Tests run | Result |
|---|---|---|---|---|
| B3 | AC2: README says Node 20 instead of Node 22 (r1 survivor) | README.md:26 | `sh <item>/check-node22.sh` | caught (exit 2) |
| B4 | E2.1: A1 names a wrong pin, node:20 (r1 survivor) | docs/architecture.md:11 | `sh <item>/check-node22.sh` | caught (exit 3) |
| B6 | AC2/E2.1: A1 says Node 18 while the pin says node:22 (r2 survivor, Q3) | docs/architecture.md:11 | `sh <item>/check-node22.sh` | caught (exit 5) |
| B7 | AC1: pin set back to node:18 | staticwebapp.config.json:7 | `sh <item>/check-node22.sh` | caught (exit 1) |

Result: 4 caught, 0 survived. Breaks file: `C:/Projects/bjorndaniel/emoji-in-a-hat/.work/CHORE-007-node-22-runtime/docs/work/CHORE-007-node-22-runtime/reviews/qa-r3-breaks.json`. It points at the script's new path, which replaces the outdated `tests/` path in `qa-r2-breaks.json`.

## Checked and fine
- `check-node22.sh` is a POSIX sh script, ASCII text with no CR characters. Run from the worktree root it exits 0.
- A grep for `node:18` or `Node 18` in README.md, architecture.md, coding-guidelines.md and staticwebapp.config.json finds nothing in the worktree.

## Notes for the PM
- My role only writes the breaks file, so I did not write `reviews/qa-r3.md`. Please save this document there.
- The breaks files (`qa-r3-breaks.json`, `test-breaks-r3.json`) use an absolute path for the script that only works on this machine. That is fine for a work record, but they will not re-run anywhere else as written.
- Two checks are still left for the user, as recorded in `test-report.md`: `func start` with Azurite (GET and POST `/api/scores`), and the post-deploy smoke check with the deploy log on `node:22`.

Restored: yes

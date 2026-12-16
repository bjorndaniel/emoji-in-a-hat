---
id: CHORE-007
name: Raise API runtime to Node 22
key: CHORE-007-node-22-runtime
type: CHORE
phase: done
size: S
security_sensitive: no
ui_facing: no
plan_round: 1
impl_round: 3
worktree: .work/CHORE-007-node-22-runtime
branch: devagents/CHORE-007-node-22-runtime
base_branch: main
base_commit: 1b23ef035348eabf819b01bbd4bf6872f587c962
blocked_by: none
---

# Status: CHORE-007 Raise API runtime to Node 22

## Work packages
| WP | Depends on | State |
|----|-----------|-------|
| WP1 | - | done |

## Decisions
D1 (2026-12-16): approval gate → "Approve (Node 22)": build as planned; minor findings P1, P2 of plan-r1 folded into the build; Node 24 may be a later item
D2 (2026-12-16): CHORE-005/006/007 overlap → "Stack on previous branch": build order CHORE-007, then CHORE-005, then CHORE-006, each starting from the previous item's branch
D3 (2026-12-16): security nit S2 (local absolute paths with the Windows profile name in reviews/qa-r1.md and qa-r1-breaks.json) → "Commit as is"
D4 (2026-12-16): checks not run by the team, left for the user: `func start` with Azurite (GET and POST /api/scores), and the post-deploy smoke check (GET/POST /api/scores on the PR preview or production, deploy log shows node:22)

## Accepted risks
none

## Log
- 2026-12-16 15:29 Zelda (PM): created (intake)
- 2026-12-16 15:29 Layton (planner) r1 fast/sonnet: dispatched
- 2026-12-16 15:30 Layton (planner) r1 fast/sonnet: PLAN WRITTEN — S, not security-sensitive, WP1
- 2026-12-16 15:30 Phoenix (plan-reviewer) r1 balanced/opus: dispatched
- 2026-12-16 15:31 Phoenix (plan-reviewer) r1 balanced/opus: APPROVED — P1, P2 minor (folded into build)
- 2026-12-16 15:35 Zelda (PM): user approved the plan (D1); stacking order decided (D2); deps installed in worktree and scratch (npm install --no-package-lock)
- 2026-12-16 15:35 Steve (implementer WP1) r1 light/haiku: dispatched
- 2026-12-16 15:36 Steve (implementer WP1) r1 light/haiku: IMPLEMENTED — P1, P2 addressed; ESCALATION BLOCKED (AC3 local run not done: no Azurite, no local.settings.json)
- 2026-12-16 15:36 Zelda (PM): decided — AC3 is the Tester's to verify (WORKFLOW Testing); no user question
- 2026-12-16 15:36 Lena (tester) r1 fast/sonnet: dispatched
- 2026-12-16 15:37 Lena (tester) r1 fast/sonnet: PASS — AC3 via harness on Node 22 (real host + Azurite and post-deploy smoke not run)
- 2026-12-16 15:37 Zelda (PM): snapshot r1 saved; GLaDOS, Geralt, Snake dispatched (balanced/opus)
- 2026-12-16 15:38 Geralt (code-reviewer) r1 balanced/opus: APPROVED — C1, C2 minor
- 2026-12-16 15:38 Snake (security-reviewer) r1 balanced/opus: APPROVED — S1 nit (track Node 24 follow-up)
- 2026-12-16 15:39 GLaDOS (qa-reviewer) r1 balanced/opus: CHANGES_REQUESTED — Q1 major (no test-report.md), Q2 minor (AC2 check absence-only); 3 of 5 breaks caught
- 2026-12-16 15:39 Zelda (PM): snapshot check r1 — only docs/work/TRACKER.md differs (PM bookkeeping via log), no restore
- 2026-12-16 15:39 Zelda (PM): correction — the Tester is Lara (team renamed); r1 brief and log said Lena by mistake
- 2026-12-16 15:39 Steve (implementer WP1) r2 light/haiku: dispatched — C1, C2 (mechanical doc fixes)
- 2026-12-16 15:40 Steve (implementer WP1) r2 light/haiku: IMPLEMENTED — C1, C2 fixed
- 2026-12-16 15:40 Lara (tester) r2 fast/sonnet: dispatched — Q1, Q2
- 2026-12-16 15:41 Lara (tester) r2 fast/sonnet: PASS — test-report.md written (Q1), tests/check-node22.sh added (Q2), 5/5 breaks caught
- 2026-12-16 15:41 Zelda (PM): snapshot r2 saved
- 2026-12-16 15:42 Geralt (code-reviewer) r2 balanced/opus: APPROVED — C1, C2 fixed; C3 minor (tests/ folder convention), C4 nit
- 2026-12-16 15:43 GLaDOS (qa-reviewer) r2 balanced/opus: APPROVED — Q1, Q2 resolved; Q3, Q4 minor (check script)
- 2026-12-16 15:43 Zelda (PM): decided — fold the matching minors Q3/Q4 and C3/C4 (both on tests/check-node22.sh) into a test-only round before the final security check, so the root tests/ folder is not committed undeclared
- 2026-12-16 15:43 Lara (tester) r3 fast/sonnet: dispatched — Q3, Q4, C3, C4
- 2026-12-16 15:43 Lara (tester) r3 fast/sonnet: PASS — script moved to item folder, filter narrowed, 6/6 breaks caught
- 2026-12-16 15:43 Zelda (PM): snapshot r3 saved; GLaDOS r3 dispatched (code review skipped: test-only change)
- 2026-12-16 15:44 GLaDOS (qa-reviewer) r3 balanced/opus: APPROVED — Q3, Q4 resolved, 4/4 breaks caught
- 2026-12-16 15:44 Snake (security-reviewer) r3 balanced/opus: dispatched — final check
- 2026-12-16 15:45 Snake (security-reviewer) r3 balanced/opus: APPROVED — S1 nit (Node 24 follow-up), S2 nit (local absolute paths with Windows profile name in committed QA records)
- 2026-12-16 15:47 Zelda (PM): all gates passed (tests PASS; qa r3, code r2, security r3 APPROVED); committed on devagents/CHORE-007-node-22-runtime

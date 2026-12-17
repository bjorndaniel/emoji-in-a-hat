---
id: CHORE-008
name: Align deploy with goa-gester
key: CHORE-008-align-deploy-with-goa-gester
type: CHORE
phase: done  # intake | planning | plan-review | awaiting-approval | implementing | testing | review | done | needs-input | blocked | parked | cancelled | escalated
size: M  # S | M | L (PM estimate at intake; the plan's value once written)
security_sensitive: yes
ui_facing: no  # yes: the item gets a UX review
plan_round: 3
impl_round: 2
worktree: .work/CHORE-008-align-deploy-with-goa-gester
branch: devagents/CHORE-008-align-deploy-with-goa-gester
base_branch: main
base_commit: b0e51a78b590ed91dd0aa2f8b40484c7bc23df26
blocked_by: none
---

# Status: CHORE-008 Align deploy with goa-gester

## Work packages
| WP | Depends on | State |
|----|------------|-------|
| WP1 | — | done |

## Decisions
D1 (2026-12-16): Existing deploy workflow and Bicep: rework to follow goa-gester (C:\Projects\bjorndaniel\goa-gester)? → yes, align with goa-gester
D2 (2026-12-16): Layton (planner) QUESTION: Bicep deployment scope — resource group (CHORE-006) or subscription + deployer role like goa-gester? → Resource group (keep CI as Contributor on rg-emoji-in-a-hat only; no deployer role)
D3 (2026-12-16): The deploy uploads the whole repo, docs/ included, to the public site. → Fix it in CHORE-008: publish only the game files
D4 (2026-12-17): All round 1 reviews APPROVED with minor findings open (QA Q1–Q3, code C1–C4). Fix before commit? → Fix, then commit

## Accepted risks
none

## Log
- 2026-12-16 Zelda (PM): created (intake)
- 2026-12-16 21:54 Layton (planner) r1 balanced/opus: dispatched
- 2026-12-16 21:58 Layton (planner) r1 balanced/opus: PLAN WRITTEN — M, security-sensitive, WP1; ESCALATION QUESTION — Bicep scope: resource group (CHORE-006 D1/D2) or subscription + deployer role like goa-gester
- 2026-12-16 21:58 Zelda (PM): asked user (needs-input)
- 2026-12-16 22:02 Zelda (PM): user answered: D2 resource-group scope, D3 publish only game files
- 2026-12-16 22:02 Layton (planner) r1 balanced/opus: re-dispatched with User decision
- 2026-12-16 22:04 Layton (planner) r1 balanced/opus: PLAN WRITTEN — updated for D2, D3; M, security-sensitive, WP1
- 2026-12-16 22:04 Phoenix (plan-reviewer) r1 balanced/opus: dispatched
- 2026-12-16 22:08 Phoenix (plan-reviewer) r1 balanced/opus: CHANGES_REQUESTED — P1 major; P2–P5 minor
- 2026-12-16 22:08 Layton (planner) r2 balanced/opus: dispatched
- 2026-12-16 22:11 Layton (planner) r2 balanced/opus: PLAN WRITTEN — P1–P5 accepted
- 2026-12-16 22:11 Zelda (PM): request.md E7.3 added (FEAT-003 icons are game files, D3)
- 2026-12-16 22:11 Phoenix (plan-reviewer) r2 balanced/opus: dispatched (full review: request changed)
- 2026-12-16 22:12 Phoenix (plan-reviewer) r2 balanced/opus: CHANGES_REQUESTED — P1–P5 resolved; P6 major (E7.3 not handled)
- 2026-12-16 22:12 Layton (planner) r3 balanced/opus: dispatched
- 2026-12-16 22:13 Layton (planner) r3 balanced/opus: PLAN WRITTEN — P6 accepted
- 2026-12-16 22:13 Phoenix (plan-reviewer) r3 balanced/opus: dispatched (verify fixes; security-sensitive)
- 2026-12-16 22:13 Phoenix (plan-reviewer) r3 balanced/opus: APPROVED — P1–P6 resolved; P7, P8 minor; P9 nit
- 2026-12-16 22:13 Zelda (PM): approval gate
- 2026-12-17 07:08 Zelda (PM): plan approved by user
- 2026-12-17 07:08 Zelda (PM): blocked by FEAT-002 (shared README.md)
- 2026-12-17 07:46 Zelda (PM): FEAT-002 merged to main (b0e51a7) with user OK; worktree fast-forwarded, base_commit b0e51a7
- 2026-12-17 07:46 Steve (implementer WP1) r1 fast/sonnet: dispatched
- 2026-12-17 07:49 Steve (implementer WP1) r1 fast/sonnet: IMPLEMENTED — 11 files; P8 addressed; minor deviations: SARIF checked in a bash step, smoke retry budget configurable, srcset not read, LF line endings
- 2026-12-17 07:49 Lara (tester) r1 fast/sonnet: dispatched
- 2026-12-17 07:51 Lara (tester) r1 fast/sonnet: PASS — 7/7 ACs; static and script checks; report not written by the run, saved verbatim by PM as test-report.md
- 2026-12-17 07:51 GLaDOS (qa-reviewer) r1 balanced/opus, Geralt (code-reviewer) r1 balanced/opus, Snake (security-reviewer) r1 deep/opus: dispatched
- 2026-12-17 07:52 Geralt (code-reviewer) r1 balanced/opus: APPROVED — C1, C2 minor; C3, C4 nit
- 2026-12-17 07:53 Snake (security-reviewer) r1 deep/opus: APPROVED — S1 nit (confirm pull_request credential deleted after migration)
- 2026-12-17 08:06 GLaDOS (qa-reviewer) r1 balanced/opus: APPROVED — Q1–Q3 minor; 10/10 breaks caught
- 2026-12-17 08:06 Zelda (PM): D4 user chose to fix open minors before commit
- 2026-12-17 08:06 Steve (implementer WP1) r2 light/haiku: dispatched (mechanical fix round)
- 2026-12-17 08:09 Steve (implementer WP1) r2 light/haiku: IMPLEMENTED — Q1–Q3, C1–C4 fixed; YAML parse and live smoke not run
- 2026-12-17 08:09 Lara (tester) r2 fast/sonnet: dispatched
- 2026-12-17 08:09 Lara (tester) r2 fast/sonnet: PASS — round 2 fixes verified; smoke probe by code reading
- 2026-12-17 08:10 GLaDOS (qa-reviewer) r2 balanced/opus, Geralt (code-reviewer) r2 balanced/opus: dispatched
- 2026-12-17 08:10 Geralt (code-reviewer) r2 balanced/opus: APPROVED — C1–C4 resolved; C5 nit (optional)
- 2026-12-17 08:17 GLaDOS (qa-reviewer) r2 balanced/opus: APPROVED — Q1–Q3 resolved; Q4 nit (same as C5); 5/5 breaks caught
- 2026-12-17 08:17 Snake (security-reviewer) r2 deep/opus: dispatched (final check)
- 2026-12-17 08:18 Snake (security-reviewer) r2 deep/opus: APPROVED — S1 nit (owner confirms pull_request credential deleted)
- 2026-12-17 08:18 Zelda (PM): all gates passed; committing

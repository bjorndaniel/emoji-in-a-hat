---
id: BUG-004
name: Hard to play on a phone
key: BUG-004-hard-to-play-on-a-phone
type: BUG
phase: done  # intake | planning | plan-review | awaiting-approval | implementing | testing | review | done | needs-input | blocked | parked | cancelled | escalated
size: S  # S | M | L (PM estimate at intake; the plan's value once written)
security_sensitive: no
ui_facing: yes  # yes: the item gets a UX review
plan_round: 2
impl_round: 3
worktree: .work/BUG-004-hard-to-play-on-a-phone
branch: devagents/BUG-004-hard-to-play-on-a-phone
base_branch: main
base_commit: 5d262551601203ba312d25a650db9cfeef056f07
blocked_by: none  # ID of the item this one waits for
---

# Status: <ID> Hard to play on a phone

## Work packages
<!-- Copied from the plan once approved: WP, depends on, state (pending | running | done). -->
| WP1 | — | done |

## Decisions
<!-- The user's answers to escalations. Every agent reads these as requirements.
     "D1 (2026-10-13): plan finding P2 (deadlocked: one table or two?) → planner is right: keep one table"
     "D2 (2026-10-13): Steve (WP2) DISPUTE on C3 (rename API) → drop the finding, keep the name" -->
D1 (2026-12-17): Mobile hat size ("to bit")? → Too big: scale it. The hat scales with screen width, about a quarter of the width on phones, never below ~90 px, unchanged (160 px) on desktop; Bigger hat still scales up from there
D2 (2026-12-17): Mobile control? → Relative drag. Finger anywhere and slide: the hat moves as far as the finger moves, from where it is; no jump on touch

## Accepted risks
<!-- Security findings the user explicitly accepted. "S2 (medium): ... — accepted by user on YYYY-MM-DD" -->
none

## Log
<!-- One line per dispatch, transition, escalation or failure, newest last, with the
     team member's name, role, round, tier and model. Tokens and cost are in usage.md. E.g.
     "- 2026-10-13 11:05 Layton (planner) r2 balanced/opus: PLAN WRITTEN — P1 accepted, P2 disputed"
     "- 2026-10-13 11:12 Phoenix (plan-reviewer) r2 balanced/opus: CHANGES_REQUESTED — P1 resolved, P2 maintained"
     "- 2026-10-13 11:20 Layton (planner) r3 balanced/opus: PLAN WRITTEN — P2 deadlocked"
     "- 2026-10-13 11:31 Zelda (PM): tie-break P2 → planner is right (D1)"
     "- 2026-10-13 14:20 Steve (implementer WP1) r1 balanced/opus: IMPLEMENTED"
     "- 2026-10-13 14:41 Lara (tester) r1 balanced/opus: ESCALATION BLOCKED — needs Docker for integration tests"
     "- 2026-10-13 14:43 Zelda (PM): asked user (needs-input)" -->
- 2026-12-17 11:20 Zelda (PM): created (intake)
- 2026-12-17 11:45 Zelda (PM): intake; D1 scale hat, D2 relative drag; assumed E1.5, E2.2 1:1, E2.3, E2.6, AC4
- 2026-12-17 11:45 Layton (planner) r1 fast/sonnet: dispatched
- 2026-12-17 11:46 Layton (planner) r1 fast/sonnet: PLAN WRITTEN; S, UI-facing, WP1
- 2026-12-17 11:46 Phoenix (plan-reviewer) r1 balanced/opus: dispatched
- 2026-12-17 11:48 Phoenix (plan-reviewer) r1 balanced/opus: CHANGES_REQUESTED; P1 major (drawing does not scale, E4.2), P2-P3 minor, P4 nit
- 2026-12-17 11:48 Layton (planner) r2 fast/sonnet: dispatched
- 2026-12-17 11:48 Layton (planner) r2 fast/sonnet: PLAN WRITTEN; P1-P4 accepted
- 2026-12-17 11:48 Phoenix (plan-reviewer) r2 fast/sonnet: dispatched (verify fixes)
- 2026-12-17 11:48 Phoenix (plan-reviewer) r2 fast/sonnet: APPROVED; P1-P4 resolved
- 2026-12-17 11:48 Zelda (PM): approval gate
- 2026-12-17 12:52 User: approved plan
- 2026-12-17 12:52 Steve (implementer WP1) r1 light/haiku: dispatched
- 2026-12-17 12:54 Steve (implementer WP1) r1 light/haiku: IMPLEMENTED; small deviations (pointerDown→touchId, pointercancel, clampHatX helper)
- 2026-12-17 12:54 Lara (tester) r1 fast/sonnet: dispatched
- 2026-12-17 12:57 Lara (tester) r1 fast/sonnet: PASS; 4/4 ACs, 26/26 checks, breaks 10/10
- 2026-12-17 12:57 GLaDOS/Geralt/Snake/Isabelle r1 balanced/opus: dispatched
- 2026-12-17 12:58 Snake (security-reviewer) r1 balanced/opus: APPROVED; S1 nit (test hard-codes local playwright path)
- 2026-12-17 12:59 Isabelle (ux-reviewer) r1 balanced/opus: APPROVED; no findings (real-device try advised)
- 2026-12-17 12:59 Geralt (code-reviewer) r1 balanced/opus: APPROVED; C1-C3 minor (clamp dup, HAT_HEIGHT const, test script path/location), C4 nit
- 2026-12-17 13:01 GLaDOS (qa-reviewer) r1 balanced/opus: CHANGES_REQUESTED; Q1-Q4 major (test gaps, breaks B1-B3,B5 survived), Q5 minor
- 2026-12-17 13:01 Zelda (PM): snapshot check flags only TRACKER.md (PM bookkeeping), no restore
- 2026-12-17 13:01 Zelda (PM): round 2 routes C1,C2 to Steve; Q1-Q5,C3 to Lara; minors fixed before commit as in CHORE-008 D4; C4 nit not routed (plan step 3 keeps the reset, Q3 tests it)
- 2026-12-17 13:01 Steve (implementer WP1) r2 light/haiku: dispatched
- 2026-12-17 13:02 Steve (implementer WP1) r2 light/haiku: IMPLEMENTED; C1,C2 fixed
- 2026-12-17 13:02 Lara (tester) r2 fast/sonnet: dispatched (Q1-Q5, C3)
- 2026-12-17 13:05 Lara (tester) r2 fast/sonnet: PASS; 33/33 checks, QA breaks 5/5 caught; C3 placement open
- 2026-12-17 13:05 Zelda (PM): C3 decided: script moves to the item folder as evidence (architecture A5, user decision: no test framework; no tests/ folder in repo); README unchanged
- 2026-12-17 13:05 Lara (tester) r2 fast/sonnet: dispatched (move script per C3 decision)
- 2026-12-17 13:05 Lara (tester) r2 fast/sonnet: PASS; script moved to item folder (C3)
- 2026-12-17 13:05 GLaDOS/Geralt/Isabelle r2 balanced/opus: dispatched; Snake later
- 2026-12-17 13:06 Geralt (code-reviewer) r2 balanced/opus: APPROVED; C1-C3 resolved; C5 nit (unused imports in evidence script)
- 2026-12-17 13:06 Isabelle (ux-reviewer) r2 balanced/opus: APPROVED; no findings
- 2026-12-17 13:09 GLaDOS (qa-reviewer) r2 balanced/opus: CHANGES_REQUESTED; Q1-Q5 resolved; Q6,Q7 major test gaps (B6-B8 survived); code fine
- 2026-12-17 13:09 Lara (tester) r3 fast/sonnet: dispatched (Q6,Q7; tests-only round)
- 2026-12-17 13:15 Lara (tester) r3 fast/sonnet: PASS; 37/37 checks, breaks 8/8
- 2026-12-17 13:15 recheck r3: APPROVED (8/8 breaks caught)
- 2026-12-17 13:15 Snake (security-reviewer) r3 balanced/opus: dispatched (final check)
- 2026-12-17 13:16 Snake (security-reviewer) r3 balanced/opus: APPROVED; S1 resolved
- 2026-12-17 13:16 Zelda (PM): all reviews approved (plan r2, qa r3 recheck, code r2, ux r2, security r3), tests PASS 37/37; committed

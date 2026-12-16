---
id: BUG-002
name: Zoom, motion, contrast and small screens
key: BUG-002-zoom-motion-contrast
type: BUG
phase: done
size: M
security_sensitive: yes
ui_facing: yes
plan_round: 1
impl_round: 3
worktree: .work/BUG-002-zoom-motion-contrast
branch: devagents/BUG-002-zoom-motion-contrast
base_branch: main
base_commit: f179bcac7e2811e1e3d862843bc1c087ac2b12e8
blocked_by: none
---

# Status: BUG-002 Zoom, motion, contrast and small screens

## Work packages
| WP | Scope | Depends on | State |
|----|-------|------------|-------|
| WP1 | Zoom, motion, contrast, small screens, fonts, hints, messages | BUG-001 (D1) | done |

## Decisions
<!-- The user's answers to escalations. Every agent reads these as requirements.
     "D1 (2026-10-13): plan finding P2 (deadlocked: one table or two?) → planner is right: keep one table"
     "D2 (2026-10-13): Steve (WP2) DISPUTE on C3 (rename API) → drop the finding, keep the name" -->
D1 (2026-12-16): build order → "BUG-001, BUG-002, FEAT-001": all three change index.html and are built one after another
D2 (2026-12-16): GLaDOS (qa-reviewer) r2 Q2, E1.2 pinch zoom cannot be emulated → "Record as unverified": merge without it; noted in the report; the user tries pinch on a phone after deploy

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
- 2026-12-16 18:45 Zelda (PM): created (intake); user answered intake questions
- 2026-12-16 18:54 Layton (planner) r1 balanced/opus: dispatched — write the plan
- 2026-12-16 19:04 Layton (planner) r1 balanced/opus: PLAN WRITTEN — M, security-sensitive yes (429 retryAfter into innerHTML, CG32), UI-facing, WP1 after BUG-001; panels get a dark tint for contrast
- 2026-12-16 19:04 Phoenix (plan-reviewer) r1 balanced/opus: dispatched
- 2026-12-16 19:09 Phoenix (plan-reviewer) r1 balanced/opus: APPROVED — P1-P4 minor, P5 nit, open; consensus in round 1
- 2026-12-16 19:19 Zelda (PM): user approved the plan (approved 2026-12-16); P1-P4 minor folded into the build; blocked_by BUG-001 (shares index.html, D1)
- 2026-12-16 19:28 Zelda (PM): BUG-001 merged into main (f179bcac7e2811e1e3d862843bc1c087ac2b12e8); branch fast-forwarded to it, base_commit updated; unblocked
- 2026-12-16 19:28 Steve (implementer WP1) r1 fast/sonnet: dispatched — WP1 + P1-P4
- 2026-12-16 19:29 Steve (implementer WP1) r1 fast/sonnet: IMPLEMENTED — P1 fixed; P2-P4 test changes noted for the Tester in implementation/WP1.md
- 2026-12-16 19:29 Lara (tester) r1 fast/sonnet: dispatched
- 2026-12-16 19:52 Lara (tester) r1 fast/sonnet: FAIL — T1 major (Game Over title 2.77:1 at 390x844, needs 3:1; --shade 0.6 passes); 6/7 ACs pass in Chrome and Firefox; pinch, touch drag and P2 zoom-then-Play not verifiable in Playwright
- 2026-12-16 19:52 Steve (implementer WP1) r2 light/haiku: dispatched — T1
- 2026-12-16 19:52 Steve (implementer WP1) r2 light/haiku: IMPLEMENTED — T1 fixed (--shade 0.6, UX11 updated)
- 2026-12-16 19:52 Lara (tester) r2 fast/sonnet: dispatched
- 2026-12-16 19:56 Lara (tester) r2 fast/sonnet: PASS — 7/7 ACs; T1 closed (Game Over title >= 3.26:1 in Chrome and Firefox); pinch and touch drag not emulable
- 2026-12-16 19:56 Zelda (PM): snapshot saved r2 (4 files)
- 2026-12-16 19:56 GLaDOS (qa-reviewer) r2, Geralt (code-reviewer) r2, Snake (security-reviewer) r2, Isabelle (ux-reviewer) r2, all balanced/opus: dispatched
- 2026-12-16 19:57 Snake (security-reviewer) r2 balanced/opus: APPROVED — T3 risk lowered (429 innerHTML sink removed); S1 nit (stale line refs in security-model.md)
- 2026-12-16 19:57 Geralt (code-reviewer) r2 balanced/opus: APPROVED — C1 minor (catch comments, CG20), C2 nit (flash constants placement)
- 2026-12-16 19:58 GLaDOS (qa-reviewer) r2 balanced/opus: CHANGES_REQUESTED — Q1 major (CG20 why-comments missing on two catches; same as code C1), Q2 minor (E1.2 pinch not verifiable in emulator: user check or record unverified)
- 2026-12-16 19:59 Isabelle (ux-reviewer) r2 balanced/opus: APPROVED — U1 minor (focused Play Again pushed off screen when leaderboard loads on short viewports), U2 nit ("tap Retry" for mouse users)
- 2026-12-16 19:59 Zelda (PM): user decided (D2): E1.2 pinch recorded as unverified
- 2026-12-16 19:59 Zelda (PM): snapshot check r2: only docs/work/TRACKER.md differs (PM log), no restore
- 2026-12-16 19:59 Steve (implementer WP1) r3 light/haiku: dispatched — Q1/C1, C2, U1, U2
- 2026-12-16 20:00 Steve (implementer WP1) r3 light/haiku: IMPLEMENTED — Q1/C1 why-comments, C2 moved, U1 scrollIntoView, U2 "select Retry"
- 2026-12-16 20:00 Lara (tester) r3 fast/sonnet: dispatched
- 2026-12-16 20:05 Lara (tester) r3 fast/sonnet: PASS — U1 and U2 verified in Chrome and Firefox; E1.2/E1.3 unverified (D2)
- 2026-12-16 20:05 Zelda (PM): snapshot saved r3; round limit reached for production code (3 of 3)
- 2026-12-16 20:05 GLaDOS (qa-reviewer) r3, Geralt (code-reviewer) r3, Isabelle (ux-reviewer) r3, all balanced/opus: dispatched; Snake later
- 2026-12-16 20:06 Geralt (code-reviewer) r3 balanced/opus: APPROVED — C1, C2 resolved; no new findings
- 2026-12-16 20:06 GLaDOS (qa-reviewer) r3 balanced/opus: APPROVED — Q1 resolved, Q2 decided (D2); E1.3 touch drag verified by QA in r2
- 2026-12-16 20:06 Isabelle (ux-reviewer) r3 balanced/opus: APPROVED — U1, U2 fixed; no new findings
- 2026-12-16 20:06 Snake (security-reviewer) r3 balanced/opus: dispatched — final check
- 2026-12-16 20:07 Zelda (PM): all reviews approved (plan r1, QA r3, code r3, security r3, UX r3); E1.2 pinch unverified (D2); committed

---
id: FEAT-004
name: Link to the code on GitHub
key: FEAT-004-link-to-the-code-on-github
type: FEAT
phase: done  # intake | planning | plan-review | awaiting-approval | implementing | testing | review | done | needs-input | blocked | parked | cancelled | escalated
size: S  # S | M | L (PM estimate at intake; the plan's value once written)
security_sensitive: no
ui_facing: yes  # yes: the item gets a UX review
plan_round: 2
impl_round: 2
worktree: .work/FEAT-004-link-to-the-code-on-github
branch: devagents/FEAT-004-link-to-the-code-on-github
base_branch: main
base_commit: 300a9a2b3d13ee7f0cda025f00aeb772e8cea987
blocked_by: none  # ID of the item this one waits for
---

# Status: FEAT-004 Link to the code on GitHub

## Work packages
<!-- Copied from the plan once approved: WP, depends on, state (pending | running | done). -->
| WP1 | — | running |

## Decisions
<!-- The user's answers to escalations. Every agent reads these as requirements. -->
- D1 (2026-12-17): Q1 the repo is private, so the link would 404 → make the repository public (done by the PM outside this item, after the user decides about the personal email in the first commit)
- D2 (2026-12-17): Q2 where does the link go → both the start menu and the Game Over screen
- D3 (2026-12-17): the first commit carries the user's personal email; before going public → rewrite it to the noreply address; the user runs the force-push
- D4 (2026-12-17): who force-pushes the rewritten main → the PM does it (user: "you do that force push"), after FEAT-004 is merged, then makes the repo public

## Accepted risks
none

## Log
- 2026-12-17 13:00 Zelda (PM): created (intake)
- 2026-12-17 18:00 Layton (planner) r1 fast/sonnet: dispatched
- 2026-12-17 18:01 Layton (planner) r1 fast/sonnet: PLAN WRITTEN; S, WP1
- 2026-12-17 18:01 Phoenix (plan-reviewer) r1 balanced/opus: dispatched
- 2026-12-17 18:03 Phoenix (plan-reviewer) r1 balanced/opus: CHANGES_REQUESTED; P1,P2 major (accent colour, UX guideline update), P3,P4 minor, P5 nit
- 2026-12-17 18:03 Layton (planner) r2 fast/sonnet: dispatched
- 2026-12-17 18:04 Layton (planner) r2 fast/sonnet: PLAN WRITTEN; P1-P5 accepted
- 2026-12-17 18:04 Phoenix (plan-reviewer) r2 fast/sonnet: dispatched (verify fixes)
- 2026-12-17 18:04 Phoenix (plan-reviewer) r2 fast/sonnet: APPROVED; P1-P5 resolved
- 2026-12-17 18:04 Zelda (PM): approval gate
- 2026-12-17 18:28 User: approved plan
- 2026-12-17 18:28 Steve (implementer WP1) r1 light/haiku: dispatched
- 2026-12-17 18:29 Steve (implementer WP1) r1 light/haiku: IMPLEMENTED; no deviations
- 2026-12-17 18:29 Lara (tester) r1 fast/sonnet: dispatched
- 2026-12-17 18:37 Lara (tester) r1 fast/sonnet: PASS; 4/4 ACs, 24/24 checks, breaks 5/5
- 2026-12-17 18:37 GLaDOS/Geralt/Snake/Isabelle r1 balanced/opus: dispatched
- 2026-12-17 18:38 Geralt (code-reviewer) r1 balanced/opus: APPROVED; C1,C2 nits
- 2026-12-17 18:38 Snake (security-reviewer) r1 balanced/opus: APPROVED; S1 nit (T7 discloses old deployer principal)
- 2026-12-17 18:39 Isabelle (ux-reviewer) r1 balanced/opus: APPROVED; U1 nit (no new-tab cue)
- 2026-12-17 18:39 GLaDOS (qa-reviewer) r1 balanced/opus: CHANGES_REQUESTED; Q1-Q4 major test gaps (B1-B5 survived), Q5,Q6 minor, Q7 nit
- 2026-12-17 18:39 Zelda (PM): round 2 routes Q7, C1, S1 (T7 correction), U1 to Steve; Q1-Q6 to Lara; C2 left as is (optional); nits fixed before commit as in CHORE-008 D4
- 2026-12-17 18:39 Steve (implementer WP1) r2 light/haiku: dispatched
- 2026-12-17 18:40 Steve (implementer WP1) r2 light/haiku: IMPLEMENTED; S1, C1, Q7 fixed; U1 not changed
- 2026-12-17 18:40 Zelda (PM): U1 left as is (optional nit; link copy is the user's wording)
- 2026-12-17 18:40 Zelda (PM): checked federated credentials on emoji-hat-github: only github-main exists, no github-pull-request
- 2026-12-17 18:40 Steve (implementer WP1) r2 light/haiku: dispatched (github-pull-request statements)
- 2026-12-17 18:40 Lara (tester) r2 fast/sonnet: dispatched (Q1-Q6)
- 2026-12-17 18:41 Steve (implementer WP1) r2 light/haiku: IMPLEMENTED; AS7, T7 corrected; ESCALATION BLOCKED on README:175
- 2026-12-17 18:41 Zelda (PM): escalation decided: README step sits under "Moving from the CHORE-006 setup", a conditional migration guide for older setups, so it stays correct; README unchanged, out of scope
- 2026-12-17 18:44 Lara (tester) r2 fast/sonnet: PASS; 28/28 checks, QA breaks 5/5
- 2026-12-17 18:44 recheck r2: APPROVED (5/5 breaks caught)
- 2026-12-17 18:44 Geralt, Isabelle r2 balanced/opus: dispatched; Snake later
- 2026-12-17 18:45 Isabelle (ux-reviewer) r2 balanced/opus: APPROVED; no findings
- 2026-12-17 18:45 Geralt (code-reviewer) r2 balanced/opus: APPROVED; C1 fixed; C3 nit (README migration) left out of scope
- 2026-12-17 18:45 Snake (security-reviewer) r2 balanced/opus: dispatched (final check)
- 2026-12-17 18:45 Snake (security-reviewer) r2 balanced/opus: APPROVED; S1 nit (README migration) left out of scope
- 2026-12-17 18:45 Zelda (PM): all reviews approved (plan r2, qa r2 recheck, code r2, ux r2, security r2), tests PASS 28/28; committed

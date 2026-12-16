---
id: CHORE-006
name: Harden CI credentials and actions
key: CHORE-006-harden-ci
type: CHORE
phase: done
size: M
security_sensitive: yes
ui_facing: no
plan_round: 1
impl_round: 3
worktree: .work/CHORE-006-harden-ci
branch: devagents/CHORE-006-harden-ci
base_branch: devagents/CHORE-005-repo-hygiene
base_commit: 35f7dde5a6cce21594987c1a291a387202504397
blocked_by: none
---

# Status: CHORE-006 Harden CI credentials and actions

## Work packages
| WP | Depends on | State |
|----|-----------|-------|
| WP1 | - | done |

## Decisions
D1 (2026-12-16): how far the deploy identity's rights shrink → "Contributor on the RG only": the user creates rg-emoji-in-a-hat once by hand; the workflow switches to a resource-group deployment; the identity has no rights outside the RG
D2 (2026-12-16): OIDC federated login → "Yes, with README steps": remove the client secret; the team writes the workflow change and exact setup commands; the user runs them before merging
D3 (2026-12-16): approval gate → "Approve": build as planned; minor findings P1-P3 of plan-r1 folded into the build
D4 (2026-12-16): CHORE-005/006/007 overlap → "Stack on previous branch": build after CHORE-005, starting from its branch
D5 (2026-12-16): left for the user (not run by the team): the README one-time setup before opening the PR; manual checks E1.1 push, E1.2, E1.3, E2.1, E2.2; the migration block only after the first green deploy on main

## Accepted risks
none

## Log
- 2026-12-16 15:29 Zelda (PM): created (intake)
- 2026-12-16 15:29 Layton (planner) r1 balanced/opus: dispatched
- 2026-12-16 15:33 Layton (planner) r1 balanced/opus: PLAN WRITTEN — M, security-sensitive, WP1
- 2026-12-16 15:33 Phoenix (plan-reviewer) r1 balanced/opus: dispatched
- 2026-12-16 15:35 Phoenix (plan-reviewer) r1 balanced/opus: APPROVED — P1-P3 minor (folded into build)
- 2026-12-16 15:47 Zelda (PM): user approved the plan (D3); waits for CHORE-005, then stacks on its branch (D4)
- 2026-12-16 15:55 Zelda (PM): stacked on devagents/CHORE-005-repo-hygiene (base_commit 35f7dde, D4); deps installed (npm ci)
- 2026-12-16 15:55 Steve (implementer WP1) r1 fast/sonnet: dispatched — WP1 plus plan-r1 P1-P3
- 2026-12-16 15:56 Steve (implementer WP1) r1 fast/sonnet: IMPLEMENTED — P1, P2 addressed; lint/build clean; all uses: pinned by SHA
- 2026-12-16 15:56 Lara (tester) r1 fast/sonnet: dispatched
- 2026-12-16 15:57 Lara (tester) r1 fast/sonnet: FAIL — T1 major: workflow permissions lack id-token: write (AC1); test-report.md written
- 2026-12-16 15:57 Steve (implementer WP1) r2 light/haiku: dispatched — T1 (mechanical one-line fix)
- 2026-12-16 15:57 Steve (implementer WP1) r2 light/haiku: IMPLEMENTED — T1 fixed; ESCALATION BLOCKED: his own verification command was denied by the auto-mode classifier
- 2026-12-16 15:57 Zelda (PM): decided — not running the denied checks for him (reported to the user); the Tester verifies every round as usual
- 2026-12-16 15:57 Lara (tester) r2 fast/sonnet: dispatched
- 2026-12-16 15:58 Lara (tester) r2 fast/sonnet: PASS — T1 fixed, 5/5 ACs by static checks; E1.2, E1.3, E2.1, E2.2 left to the user
- 2026-12-16 15:58 Zelda (PM): snapshot r2 saved; scratch npm ci; GLaDOS, Geralt balanced/opus and Snake deep/opus dispatched
- 2026-12-16 15:59 GLaDOS (qa-reviewer) r2 balanced/opus: APPROVED — Q1 minor (T7 token permissions), Q2, Q3 nits; static checks re-run, all pass
- 2026-12-16 15:59 Geralt (code-reviewer) r2 balanced/opus: CHANGES_REQUESTED — C1 major (README migration: empty OLD_ID makes role delete remove all subscription-scope assignments), C2 minor (location description)
- 2026-12-16 16:00 Snake (security-reviewer) r2 deep/opus: CHANGES_REQUESTED — S1 major (same as C1), S2 minor (deploy step can mint OIDC token; justify), S3 minor (T7 until migration; id-token scope)
- 2026-12-16 16:00 Zelda (PM): snapshot check — only TRACKER.md (PM bookkeeping)
- 2026-12-16 16:00 Steve (implementer WP1) r3 balanced/opus: dispatched — C1/S1, C2/Q2, Q1/S3, Q3, S2 (up from fast: security flaw in README commands)
- 2026-12-16 16:01 Steve (implementer WP1) r3 balanced/opus: IMPLEMENTED — C1/S1 fixed (guarded, exact-name filter, --assignee-object-id + --role Contributor), C2/Q2, Q1/S3, Q3 fixed; S2 justified in notes + T7
- 2026-12-16 16:01 Lara (tester) r3 fast/sonnet: dispatched
- 2026-12-16 16:02 Lara (tester) r3 fast/sonnet: PASS — 5/5 ACs static; migration block guarded
- 2026-12-16 16:02 Zelda (PM): snapshot r3 saved (3 of 3 counted; next code round needs the user OK); GLaDOS, Geralt r3 dispatched
- 2026-12-16 16:02 Geralt (code-reviewer) r3 balanced/opus: APPROVED — C1, C2 fixed; C3 nit (optional && between deletes)
- 2026-12-16 16:03 GLaDOS (qa-reviewer) r3 balanced/opus: APPROVED — Q1-Q3 resolved
- 2026-12-16 16:03 Snake (security-reviewer) r3 deep/opus: dispatched — final check
- 2026-12-16 16:04 Snake (security-reviewer) r3 deep/opus: APPROVED — S1-S3 fixed; S4 nit (read both IDs from one call)
- 2026-12-16 16:04 Zelda (PM): all gates passed (tests PASS; qa r3, code r3, security r3 APPROVED); committed on devagents/CHORE-006-harden-ci

---
id: CHORE-003
name: UX guidelines
key: CHORE-003-ux-guidelines
type: CHORE
phase: done
size: S
security_sensitive: no
ui_facing: no
plan_round: 0
impl_round: 0
worktree: .work/CHORE-003-ux-guidelines
branch: devagents/CHORE-003-ux-guidelines
base_branch: main
base_commit: 1b23ef035348eabf819b01bbd4bf6872f587c962
blocked_by: none
---

# Status: CHORE-003 UX guidelines

## Work packages
none (set-up item)

## Decisions
D1 (2026-12-15): design documents and look → "check bjorndaniel.se for my aesthetic": the look follows the user's site https://bjorndaniel.se
D2 (2026-12-16): remaining UX questions → "defaults": players on phone and desktop; top tasks: play a round, enter a name, view the leaderboard; accessibility target WCAG 2.2 AA; English, playful tone; no pet peeves stated, the team's default UX rules (.devagents/ux-defaults.md) fill the gaps
D3 (2026-12-16): open question 1, look against bjorndaniel.se → "Keep game palette": purple aurora, gold-to-pink accent, glass panels; dark-only theme, typography, plain layout from the site
D4 (2026-12-16): open question 2, Roboto → "No download": Roboto when installed, otherwise system fonts; no web-font download
D5 (2026-12-16): open question 3, pause and quit → "Yes, add pause later": recorded as a guideline; a later item builds it
D6 (2026-12-16): approval → "Approve with answers": guidelines approved once D3-D5 are folded in

## Accepted risks
none

## Log
- 2026-12-15 17:58 Zelda (PM): created (intake)
- 2026-12-15 17:58 Zelda (PM): asked user the UX questions and the preview command
- 2026-12-16 14:02 Zelda (PM): user answered "defaults" (D2); preview set up (88bc6e5); Playwright loads from the next session
- 2026-12-16 15:27 Zelda (PM): handoff — next step: in a fresh session (Playwright MCP loaded), dispatch Isabelle (ux-reviewer) balanced/opus, Task "Draft the UX guidelines.", answers D1-D2
- 2026-12-16 16:04 Zelda (PM): handoff — still waiting for a fresh session (Playwright MCP); next: dispatch Isabelle (ux-reviewer) balanced/opus, Task "Draft the UX guidelines.", answers D1-D2. Note: worktree is based on ca529c9 (before the docs merge); consider recreating from main after merging devagents/CHORE-006-harden-ci
- 2026-12-16 18:22 Zelda (PM): fast-forwarded devagents/CHORE-003-ux-guidelines to main 1b23ef0 (no own commits; brings architecture, coding guidelines, security model); base_commit updated
- 2026-12-16 18:22 Isabelle (ux-reviewer) r1 balanced/opus: dispatched — Draft the UX guidelines. (D1-D2)
- 2026-12-16 18:26 Isabelle (ux-reviewer) r1 balanced/opus: draft returned (UX1-UX53, 4 open questions); saved verbatim to docs/ux-guidelines.md
- 2026-12-16 18:27 Zelda (PM): user answered open questions (D3-D5) and approved with answers (D6)
- 2026-12-16 18:27 Isabelle (ux-reviewer) r1 balanced/opus: dispatched — fold D3-D5 into the draft
- 2026-12-16 18:29 Isabelle (ux-reviewer) r1 balanced/opus: revised draft returned (D3-D5 folded in; adds UX6, UX29 pause with HUD button and End round to game over); saved verbatim to docs/ux-guidelines.md
- 2026-12-16 18:29 Zelda (PM): UX guidelines approved (D6) and committed on devagents/CHORE-003-ux-guidelines

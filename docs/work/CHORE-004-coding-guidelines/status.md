---
id: CHORE-004
name: Coding guidelines
key: CHORE-004-coding-guidelines
type: CHORE
phase: done
size: S
security_sensitive: no
ui_facing: no
plan_round: 0
impl_round: 0
worktree: .work/CHORE-004-coding-guidelines
branch: devagents/CHORE-004-coding-guidelines
base_branch: devagents/CHORE-001-architecture
base_commit: 0e5ca22656c5e16f06b2f4046df38110a1bd4c08
blocked_by: none
---

# Status: CHORE-004 Coding guidelines

## Work packages
none (set-up item)

## Decisions
D1 (2026-12-15): abbreviations → "Full words, few exceptions": should; full words, except one-letter loop/callback variables, dt, and agreed domain short forms (rl, lb, DPR)
D2 (2026-12-15): errors in the API (bare catch) → "Check the error (must)": a catch checks the error it expects and rethrows the rest; a deliberate swallow has a comment saying why
D3 (2026-12-15): encoding and line endings → "Text only + editorconfig": must: UTF-8 text, control characters as escapes; should: .editorconfig (UTF-8, LF, 2 spaces, final newline) and `* text=auto eol=lf`; fixing scores.js:30 is a follow-up item
D4 (2026-12-15): dependencies → "Commit lockfile (must)": commit api/package-lock.json; new runtime dependencies only through a plan; UI stays free of dependencies and CDN scripts
D5 (2026-12-15): the rest of the proposal (coding-guidelines-proposal.md), with each rule's level as proposed (shown to the user as a table), and no further pet peeves → "go": accepted as proposed

## Accepted risks
none

## Log
- 2026-12-15 18:37 Zelda (PM): created (intake), stacked on devagents/CHORE-001-architecture
- 2026-12-15 18:37 Geralt (code-reviewer) r1 balanced/opus: dispatched — Propose the coding guidelines.
- 2026-12-15 18:39 Geralt (code-reviewer) r1 balanced/opus: proposal returned; saved verbatim as coding-guidelines-proposal.md
- 2026-12-15 18:39 Zelda (PM): asked user the proposal questions (abbreviations, API catches, encoding, lockfile) and the rest of the table
- 2026-12-15 19:02 Zelda (PM): user answered the four questions (D1-D4); asked the rest of the table and levels
- 2026-12-15 19:14 Zelda (PM): user accepted the rest as proposed (D5)
- 2026-12-15 19:14 Geralt (code-reviewer) r1 balanced/opus: dispatched — Write the coding guidelines.
- 2026-12-15 19:16 Geralt (code-reviewer) r1 balanced/opus: guidelines written (CG1-CG63); saved verbatim to docs/coding-guidelines.md
- 2026-12-15 19:16 Zelda (PM): shown to user for approval
- 2026-12-16 07:28 Zelda (PM): user approved docs/coding-guidelines.md; committed on devagents/CHORE-004-coding-guidelines

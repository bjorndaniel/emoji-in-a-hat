# Request: FEAT-004 Link to the code on GitHub

**ID:** FEAT-004  **Type:** FEAT
**Requested by:** user, 2026-12-17

## What the user asked for
"add a Checkout the code on github with a link to github under the press enter or space in the men"

Clarified at intake: the link goes on both the start menu and the Game Over screen (D2). The repository is to be made public so the link works for players (D1; the visibility change is done by the PM outside this item, not by code).

## Problem / motivation
Players have no way to find the game's source code.

## Acceptance criteria
- [ ] AC1: A link with the text "Check out the code on GitHub" points to `https://github.com/bjorndaniel/emoji-in-a-hat` on the start menu and on the Game Over screen.
  - E1.1: Start menu → the link sits below the control hints (below "⬅️ ➡️ arrows / A · D · or drag / move mouse" on desktop, below "Drag to move the hat" on touch) (D2, user)
  - E1.2: Game Over screen → the link sits below "Press Enter or Space to play again" (user, D2)
  - E1.3: The link is shown on both touch and desktop, unlike the device hints (assumed)
  - E1.4: Pause screen and HUD → no link (assumed)
- [ ] AC2: The link opens GitHub in a new tab, so the game in the original tab is not lost.
  - E2.1: Click the link on Game Over with a score not yet saved → GitHub opens in a new tab; the game tab still shows Game Over with the same score and name field (assumed)
  - E2.2: The link has `target="_blank"` and `rel="noopener noreferrer"` (assumed, `docs/security-model.md` hygiene)
- [ ] AC3: Keyboard: the link is reachable with Tab and a focused link is never taken over by the global Enter/Space shortcut.
  - E3.1: Focus on the link, press Enter → GitHub opens; the game does not start or restart (`docs/ux-guidelines.md` UX31)
  - E3.2: Focus not on any control, press Enter or Space on the start menu → the game starts, as today (UX31, `index.html`)
  - E3.3: When the start menu or Game Over opens, focus still moves to its primary button (Play / Play again), not the link (UX31)
- [ ] AC4: The link is readable and fits the existing look.
  - E4.1: Link text contrast is at least 4.5:1 against the panel, and its focus outline is visible (UX32, UX34)
  - E4.2: At 320 px wide the link fits without horizontal scroll and is a comfortable tap target (UX35)

## Questions
- Q1: Repo is private; the link would 404 for players → D1: make it public.
- Q2: Where does the link go? → D2: both the start menu and the Game Over screen.
none open

## Project context
- `docs/ux-guidelines.md`: UX31 (every control reachable with Tab, global Enter/Space never takes over a focused control, focus moves to the primary button), UX32 (visible focus), UX34 (contrast), UX35 (tap targets), UX45 (device hints `.hint-fine`/`.hint-coarse`).
- `docs/security-model.md`: client-only change; external links should not give the opened page access to `window.opener`.
- `docs/architecture.md`: single `index.html`, no build step; A5 no test framework.
- `index.html`: start screen `#start-screen` (lines ~355-366), Game Over `#gameover-screen` with "Press Enter or Space to play again" (line ~383), menu keyboard handler (line ~647).

## Constraints and non-goals
- No change to game logic, scoring or the API.
- Changing the repository's visibility is not part of this item's code.

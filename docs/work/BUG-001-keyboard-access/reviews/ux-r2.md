VERDICT: APPROVED

# UX review: BUG-001 Keyboard and screen reader access, round 2

**Reviewed:** the changes since round 1 (`devagents changes BUG-001-keyboard-access --since 1`). In the UI that is `index.html` only: the `.lb .sc` colour, the `saving` flag on the global Enter/Space shortcut, and `MAX_LIVES` moved. I checked them against docs/ux-guidelines.md, D1 in status.md, the existing UI and .devagents/ux-defaults.md. I saw the running app in Playwright (Chromium) and used the keyboard.
**Reviewer:** Isabelle (UX Reviewer)

## Earlier findings
| ID | Status | Note |
|----|--------|------|
| U1 | fixed | `.lb .sc` now uses `var(--accent)` (index.html:267). `--accent` is `#ffd86f`, and the rendered colour is still rgb(255, 216, 111), so the player sees no change. The `rgba(255,216,111,…)` fill on `.lb li.me` is still there, as WP1.md says. That is fine: no alpha token exists, and the rule was there before this item. |

## Findings
none

## Checked and fine
- **Enter during "Saving…" (C1 fix, index.html:428, :814, :843):** on game over I focused Save and pressed Enter, with a save that takes 4 s. Focus went to the body, because the button becomes disabled. A second Enter while the button showed "Saving…" did not start a round, and the game-over screen stayed open. The save finished as "Saved ✓" and focus moved to Play Again. After that, Enter started a new round with the same emoji, as D1 says.
- Nothing else that the player sees changed. Moving `MAX_LIVES` has no visible effect, and the HUD lives still show 3 at the start of a round.

## Notes for the PM
- I tested the save by replacing `fetch` in the page with a slow fake response. No real backend was used. The single console error is the leaderboard fetch that the fake rejected on purpose.
- `preview --stop` reported no files changed while the app ran. Playwright wrote its snapshots under C:\Projects\bjorndaniel\emoji-in-a-hat\.devagents\runs\playwright\, as the tool requires.
- The brief contained only its template fields and the task.

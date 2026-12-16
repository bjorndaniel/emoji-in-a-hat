VERDICT: APPROVED

# Code review: BUG-002 Zoom, motion, contrast and small screens, round 3

**Reviewed:** the changes since round 2 (`node .devagents/devagents.mjs changes BUG-002-zoom-motion-contrast --since 2`). Only `index.html` changed (+7 -2), plus the PM's line in `docs/work/TRACKER.md`.
**Reviewer:** Geralt (Code Reviewer)

## Earlier findings
| ID | Severity | Status | Note |
|----|----------|--------|------|
| C1 | minor | resolved | Both catches that swallow errors now have a comment explaining why (CG20). The one in `loadLeaderboard` (index.html:838) cites UX2. The one in `submitScore` (index.html:878) cites UX44. Both reasons match what the code does: the game stays playable, and the typed name is kept for Retry. |
| C2 | nit | resolved | `FLASH_ALPHA`, `FLASH_ALPHA_REDUCED`, `reducedMotion` and `flashAlpha` now sit under `// ---------- Render loop ----------` (index.html:699). `let flash` stays in the HUD section, where it is written. |

## Findings
None.

## Checked and fine
- U1 fix (index.html:841-842). The `scrollIntoView({ block: "nearest" })` call runs after both the success path and the failure path. It only runs when Play Again still has focus, so it never takes focus or scroll away from a player who has moved on, for example into the name field. `againBtn` is declared at index.html:753, before the function can be called. The only caller is at index.html:793, which focuses Play Again right after it starts the load. By the time the fetch finishes, the focus check gives the expected result. `block: "nearest"` does not scroll when the button is already visible.
- U2 wording (index.html:881). "select Retry" works for mouse, touch and keyboard. The implementer left the UX44 rule example in `docs/ux-guidelines.md` with the old wording and explained why in implementation/WP1.md. That is acceptable: the example illustrates the rule and is not shown to players.
- No other code changed. Nothing new to review beyond the above.

Files reviewed: C:\Projects\bjorndaniel\emoji-in-a-hat\.work\BUG-002-zoom-motion-contrast\index.html

## Notes for the PM
- The brief contained only its template fields and the task. Nothing in it or in the item files told me which verdict to give.

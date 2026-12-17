VERDICT: APPROVED

# Code review: FEAT-002 Power-ups, round 1

**Scope:** the full diff against `f7aaf1a` in `.work/FEAT-002-power-ups`: `index.html`, `README.md` and `docs/ux-guidelines.md`. The item folder was skipped.

## Summary
The change matches the plan and how the project already writes code. Power-up timers tick only inside `update()`, so pausing and the countdown freeze them (E8.3). `startGame()` and `endGame()` clear them through `clearPowerUps()`, and catching a power-up that is already active restarts its timer without stacking. The hat width is set in one place, `setHatWidth()`, which also keeps the hat inside the canvas. Normal emoji and the power-up item now share one catch test, `isInHatMouth`. `update()` is split as CG17 asks. All new DOM text goes in through `textContent` (CG32).

I traced the edge cases:
- An item that is caught in the same frame the last life is lost: `endGame` runs inside `updateEmojis`, empties `powerUpItems`, and `updatePowerUpItems` then has nothing to do.
- `tickPowerUps` deletes and sets Map entries while looping over the Map. That is safe in JavaScript.
- An item falls for at most about H/160 seconds, well under the 15 s spawn delay, so the spawn timer cannot pile up a second item.
- Slow-mo slows gravity and position by the same factor, while `elapsed` keeps real time (E4.1).

The extracted script parses (`new Function` check), and `git diff --check` is clean. I found no blocker or major issues.

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| C1 | minor | index.html:221-231 | `.powerup` repeats five declarations from `.stat` (background, border, border-radius, backdrop-filter, box-shadow), against CG14. | Share the glass declarations through a grouped selector (`.stat, .powerup { ... }`) and keep only padding and font-size in `.powerup`. |
| C2 | minor | index.html:577, 849 | The float text after a catch is centred on the item's `x`. An item caught near the edge, for example at x=28 on a 390 px screen, shows "Double points" (about 175 px wide at bold 26px) partly off-canvas. | Clamp the float's `x` to half its measured width from each edge, or float the label at `hat.x`, which is already kept inside the canvas. |
| C3 | minor | index.html:535, 558, 935, 944 | The names `d`, `def` and `secs` are abbreviations that CG2 (should) asks to spell out. | Rename them to `distance`, `powerUp` and `seconds`. |
| C4 | nit | index.html:747 | The badge pulse is driven by `performance.now()`, so it keeps pulsing on the frozen round during pause and countdown. UX29 says pausing freezes the round. | Drive the pulse from round time, for example `elapsed`, so it freezes with everything else. |
| C5 | nit | index.html:736, 760 | The emoji font stack string appears twice (CG16). | Make it one constant, for example `EMOJI_FONT_STACK`. |

## Earlier findings
None. This is round 1.

## Notes for the PM
- The brief held only its template fields and the task. The extra context it carried (the user's messages to the coordinator) was background and did not shape this review.
- The implementation notes list two deviations: `clearPowerUps()` also resets the items and the spawn timer, and the pulse uses `performance.now()`. Both are sound. The second is what C4 is about.
- `test-report.md` is not in the item folder, although `status.md` logs Lara's PASS. Make sure it gets saved.

Files reviewed:
- C:\Projects\bjorndaniel\emoji-in-a-hat\.work\FEAT-002-power-ups\index.html
- C:\Projects\bjorndaniel\emoji-in-a-hat\.work\FEAT-002-power-ups\README.md
- C:\Projects\bjorndaniel\emoji-in-a-hat\.work\FEAT-002-power-ups\docs\ux-guidelines.md

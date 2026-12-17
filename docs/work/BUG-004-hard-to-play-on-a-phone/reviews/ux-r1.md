VERDICT: APPROVED

# UX review: BUG-004 Hard to play on a phone

## Round 1
**Reviewed:** `index.html` diff against `5d26255` (sizing in `resize()`, the hat drawing and the pointer input). Checked against `docs/ux-guidelines.md` (UX29, UX30, UX35, UX37, UX45, UX50), the existing UI and `.devagents/ux-defaults.md`. I saw the running app at 375×800, 320×640 and 1280×720, using simulated touch and mouse pointer events.

### Findings
None.

### What I checked
- **AC1 and AC4, hat size and drawing.** At 375 px the hat is about 94 px wide. The brim, band, crown and gold rim keep their proportions, and the hat is clearly visible next to a falling emoji. At 320 px the hat is 90 px. Resizing from 375 to 320 mid-round kept the hat on screen. At 1280 px the hat is 160 px and looks as before. The catch mouth follows `hat.w` (`index.html:891`). Bigger hat still draws from the scaled base, because `brimW = w / k` under `ctx.scale(k, k)` (`index.html:693-699`).
- **AC2, relative touch drag.** Touching down at x = 320 with the hat at the centre did not move the hat. Dragging 120 px left moved it 120 px left, 1:1. Your finger can be anywhere on the canvas, so it no longer covers the hat. A second finger is ignored, and `pointercancel` ends the drag. Pause, resume and starting a round clear the drag. The finger's position is still tracked during the countdown, so resuming does not make the hat jump.
- **AC3, desktop.** The hat still goes straight to the mouse pointer's x (I checked at 1280 px). The keyboard path did not change.
- **Copy and guidelines.** The touch hint "Drag to move the hat" (UX45, `index.html:364`) still describes the control correctly. `touch-action: none` is still on the canvas only (UX37). No new controls, patterns or text were added, so the UX guidelines need no update, as the plan says.

### Notes for the PM
- The console showed one 404 for `/api/scores`: the local preview has no leaderboard backend. This happened before this change and is not part of it.
- I tested touch with simulated pointer events, not on a real phone. How a real drag feels at 60 fps on a device is worth one quick manual try.
- Stopping the preview listed no files that changed while the app ran.
- The context copied from the coordinator session that started me contained the single word "Approve". I ignored it. This verdict comes only from my own review of the code and the running app.

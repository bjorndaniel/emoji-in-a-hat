VERDICT: CHANGES_REQUESTED

# Plan review: BUG-004 Hard to play on a phone, round 1

**Reviewed:** plan
**Reviewer:** Phoenix (plan-reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| P1 | major | Summary "Choices", Step 5, Tests AC4 | E4.2 requires the drawing (brim, band, crown) to "scale with the width and keep its proportions". The plan fixes `hat.h = 92` and the drawing offsets on purpose ("Hat looks narrower on phones, which is intended"). That gives E4.2 a different result. At W=320 the crown would be 54 × 92 px instead of today's 96 × 92 (`drawHat` `index.html:666-668`, `topH = h`). Step 5 then asks for the hat to be "proportionate" and allows changing only the `drawHat` constants, so the Summary and Step 5 contradict each other. | Scale the hat's height and its drawing by the base factor `hatBaseWidth / HAT_WIDTH_MAX` (for example `hat.h = 92 * factor`, with the fixed brim, band and rim offsets scaled the same way or drawn under `ctx.scale`). Do not scale by the Bigger hat power-up, so desktop stays pixel-identical at factor 1 and Bigger keeps today's behaviour (wider, not taller). State that `mouthY = hat.y - hat.h` follows the scaled height, and check E4.1 against it. Remove the contradicting Summary bullet. |
| P2 | minor | Step 3 | `touchId` and `lastTouchX` are declared in the input block and reset only in pause/resume. CG35 says new UI state is declared in Game state and reset in `startGame()`. If a `pointerup` is ever lost, a stale `touchId` blocks every touch in the next rounds, because the second-finger guard becomes a lock. A rotation mid-drag (E1.5) leaves `lastTouchX` in the old coordinates, so the next move's delta can jump. | Reset `touchId = null` in `startGame()`. Also reset it, or re-anchor `lastTouchX`, in `resize()`. |
| P3 | minor | Tests AC2 | The E2.5 test does not move the finger during the countdown. That is exactly the case the `lastTouchX` update in COUNTDOWN guards. E2.6 does not say that the first finger keeps dragging. | E2.5: touch at 200, move to 260 during the countdown, then move to 270 after PLAY. `targetX` changes by +10. E2.6: second finger down and moving is ignored, and the first finger's next move still applies its own delta. |
| P4 | nit | Steps 2–3 | After `setHatWidth()` is added, the clamp already in `resize()` (`index.html:425`) is redundant (CG14). `dx` is an abbreviation that CG2 does not allow. | Drop the duplicate clamp. Name the variable `deltaX`. |

## Attacks the plan survived
- Init order: `resize()` is first called at `index.html:1324`, after `activePowerUps` (459) and `hatWidth` (529) are initialised. Calling `setHatWidth()` from `resize()` hits no TDZ error.
- `HAT_WIDTH` is used only at 441, 444 and 529. Replacing it breaks nothing else.
- E1.1 to E1.4: `clamp(0.25W, 90, 160)` gives 93.75, 90 (`hat.w` rule), 160, 160, and 140.6 with Bigger hat. Expiry goes through `tickActivePowerUps` → `setHatWidth` and recomputes from the new base.
- E2.1 and E2.4: a touch `pointerdown` no longer sets `targetX`, so the hat does not jump.
- E2.3: the base `hat.targetX ?? hat.x` is clamped on every move, so no overshoot builds up and reversal at an edge responds at once.
- E2.5: `pointerdown` is accepted in COUNTDOWN and `lastTouchX` keeps updating there, so play resumes without a jump. `resumeGame` resets `touchId` the same way FEAT-001 resets `pointerDown`.
- E2.6: the `pointerId` guard ignores a second finger's down and move events.
- Pause and visibility: `pauseGame` resets `touchId`, so a finger held through a pause does not drag afterwards.
- Pen hover: `pointermove` with no tracked id is ignored.
- AC3: mouse absolute follow, mouse `pointerdown` in PLAY and the keyboard `targetX = null` path are all kept. Desktop widths of 640 px or more stay 160.
- E4.1: the mouth half at w≈94 is 28 px, plus `size*0.25` (8.5–12.5), so a centred emoji is caught.
- Classification: S, UI-facing yes and Security-sensitive no all fit. One file, no dependency, no change to a trust boundary.
- Alternative approach (pointer capture, or anchoring on the drag start): no simpler or safer than delta tracking with a clamp.

## Checked and fine
- An instrumented scratch copy for scripted checks matches the FEAT-001 practice. The IIFE does not expose `hat`.
- UX30, UX37, UX45 and UX50 are unaffected. The hint "Drag to move the hat" stays accurate.
- No security-model entries are touched.

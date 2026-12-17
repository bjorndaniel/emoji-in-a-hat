# Plan: BUG-004 Hard to play on a phone

| | |
|---|---|
| **ID** | BUG-004 |
| **Type** | BUG |
| **Status** | implemented 2026-12-17 |
| **Size** | S — one file, ~40 changed lines, existing patterns |
| **Security-sensitive** | no — no input parsing, data, network or dependency change |
| **UI-facing** | yes — hat size and touch control |
| **Opened** | 2026-12-17 |
| **Plan round** | 2 |

## Summary
Root cause: `HAT_WIDTH = 160` is fixed (`index.html:441`) and touch calls `setTargetFromClient(clientX)` (absolute) on pointerdown/move (`606-608`, `643-651`). Fix: a viewport-scaled base width `clamp(0.25*W, 90, 160)` recomputed in `resize()`, and relative drag for touch/pen (hat moves by finger delta). Mouse and keyboard paths are untouched.
- Choices: the whole hat scales by `factor = hatBaseWidth / 160` (width, height `92*factor`, drawing via `ctx.scale`), keeping proportions (E4.2). Bigger hat widens only, not taller. Desktop is pixel-identical at factor 1.
- Only the first touch pointer drags; extra fingers are ignored (E2.6).
- Security: none. UX: UX30, UX50, UX37 followed; no new controls.

## Context found
- `index.html` single file, no test framework (`docs/architecture.md`); manual/scripted checks (`docs/coding-guidelines.md` style: follow the code as it is, `.editorconfig`).
- `resize()` 415-426, `hatWidth()` 529 and `setHatWidth()` 552 (FEAT-002; already re-clamps `hat.x`/`targetX`), `moveHat()` 817-831, input 605-652, `pauseGame`/`resumeGame` reset `pointerDown` (1142, 1153), `isInHatMouth` 859.
- UX guidelines: UX30, UX37, UX45, UX50.

## Work packages
| WP | Scope | Size | Files (exclusive) | Depends on |
|----|-------|------|-------------------|------------|
| WP1 | Scaled hat width and relative touch drag | S | `index.html` | — |

## Steps
### WP1
1. **Base width** — `index.html`: replace `HAT_WIDTH` const with `HAT_WIDTH_MAX = 160`, `HAT_WIDTH_MIN = 90`, `HAT_WIDTH_RATIO = 0.25`, and `let hatBaseWidth`. Add `computeHatBaseWidth(w)` = `Math.min(MAX, Math.max(MIN, w*RATIO))`. Initialise `hat.w` with `HAT_WIDTH_MAX`. Add `hatScale()` = `hatBaseWidth / HAT_WIDTH_MAX`; `resize()` sets `hat.h = 92 * hatScale()` (not affected by Bigger hat). `mouthY = hat.y - hat.h` (859, 865, 904) follows the scaled height.
2. **Use it** — `hatWidth(active)` (529) uses `hatBaseWidth` instead of `HAT_WIDTH`. In `resize()` set `hatBaseWidth = computeHatBaseWidth(W)` then call `setHatWidth()` (power-ups are declared later; `resize` is first called after setup, so verify ordering, else call it from the init path) (it already clamps `hat.x`/`targetX`, so drop the duplicate clamp at 425) so `hat.w`, `hat.x`, `targetX` follow rotation/resizes (E1.4, E1.5).
3. **Relative drag** — input block: add `let touchId = null, lastTouchX = 0` (declared with Game state per CG35). `pointerdown` (touch/pen only; mouse keeps today's path): if `touchId === null` (ignores second finger), set `touchId = e.pointerId`, `lastTouchX = e.clientX`, `pointerDown = true`; do NOT set `targetX` (no jump). `pointermove`: for non-mouse with matching id, `deltaX = clientX - lastTouchX; lastTouchX = clientX`; only in `STATE.PLAY` set `hat.targetX = clamp((hat.targetX ?? hat.x) + deltaX)` — clamped each step, so reversal at an edge responds at once (E2.3). In COUNTDOWN still update `lastTouchX` so resuming does not jump (E2.5). `pointerup`/`pointercancel` for matching id: `touchId = null`, `pointerDown = false`. Reset `touchId = null` where `pointerDown = false` is reset (pause/resume, 1142/1153), in `startGame()` (1070), and in `resize()` (rotation mid-drag, E1.5); add `pointercancel`.
4. **Mouse unchanged** — mouse keeps `pointerDown || mouse` → `setTargetFromClient`; keyboard sets `targetX = null` as today. A mouse `pointerdown` still calls `setTargetFromClient` in PLAY.
5. **Drawing** — `drawHat`: `const k = hatScale()`; after `ctx.rotate(tilt)` call `ctx.scale(k, k)` and use `w / k`, `h / k` (= 92) so brim, band, crown and shadow offsets keep proportions. `isInHatMouth` needs no change (uses `hat.w`, `hat.h`); check E4.1 at W=375 (crown ≈ 56 wide, mouth half ≈ 28 + `size*0.25`).

## Tests
No test framework: scripted checks in the browser (devtools/Playwright-style emulation) plus manual.
| AC | Test | Type | WP |
|----|------|------|----|
| AC1 | E1.1 W=375 → `hat.w`≈93.75; E1.2 W=320 → 90; E1.3 W=640 and 1920 → 160; E1.4 W=375 Bigger → ≈140.6, expiry → ≈93.75; E1.5 resize 375→320 mid-round → 90, hat inside screen | scripted | WP1 |
| AC2 | E2.1 hat x=100, touch at 300 → `targetX` unchanged; E2.2 slide to 340 → 140; E2.3 drag past edge, reverse 10 px → moves immediately; E2.4 lift/touch elsewhere → no jump; E2.5 touch at 200, move to 260 during countdown, then 270 after PLAY → `targetX` +10; E2.6 second finger down/moving ignored, first finger's next move still applies its own delta | scripted (synthetic pointer events with `pointerType: "touch"`) | WP1 |
| AC3 | E3.1 mouse move → follows x; E3.2 arrow/A/D → `HAT_SPEED`; hat 160 at desktop width | scripted/manual | WP1 |
| AC4 | E4.1 W=375, emoji at hat centre → caught; E4.2 W=375 and 320: `hat.h` = 92*factor, crown/hat ratio 0.6 as at 160, visual check | scripted/manual | WP1 |

## Security considerations
None beyond ordinary client code: no new inputs beyond pointer coordinates (clamped), no auth, secrets, storage, network or dependencies. No `docs/security-model.md` entries affected.

## UX considerations
Playing screen only; no loading/empty/error states change. Follows UX30 (touch drag, mouse, keyboard all work), UX37 (`touch-action: none` stays on canvas only), UX50 (320 px up). The existing touch hint (UX45) "Drag to move the hat" stays accurate. No new pattern or guideline change.

## Risks
- Relative drag leaves the hat where it was when a finger lands; mitigated by 1:1 movement. `moveHat` smoothing (`HAT_FOLLOW_RATE`) adds slight lag; acceptable, same as today.
- Small hat plus unchanged emoji sizes may feel hard; AC4 check decides, tuning is out of scope unless it fails.
- Rollback: revert the single commit.

## Revisions
Round 2: P1 hat height and drawing scaled by factor (Summary, steps 1, 5); P2 `touchId` reset in `startGame()`/`resize()` (step 3); P3 E2.5/E2.6 tests extended; P4 duplicate clamp dropped, `deltaX`.

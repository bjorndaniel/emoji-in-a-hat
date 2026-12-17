VERDICT: APPROVED

# Plan review: FEAT-002 Power-ups, round 1

**Reviewed:** plan
**Reviewer:** Phoenix (Plan Reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| P1 | minor | Step 1 (constants in a new Power-ups section after `Particles`, "use `HAT_WIDTH` in the `hat` literal") | `const hat = { … w: 160 … }` is in the Game state section (index.html:416), and that section runs before the Particles section (index.html:458). If `HAT_WIDTH` is declared in the Power-ups section as written, the `hat` initializer reads it while it is still in its temporal dead zone. The result is a `ReferenceError` on load, and the game never starts. `HAT_SPEED` and `HAT_FOLLOW_RATE` are only read inside functions, so they are safe there. | Declare `HAT_WIDTH` (and, for CG13, `HAT_SPEED` and `HAT_FOLLOW_RATE`) in the Game state section, above `hat`. Do not give `powerUpDelayMs` an initializer that calls `nextPowerUpDelayMs()` at declaration, because that function reads the later `POWER_UP_*_DELAY_MS` constants. |
| P2 | minor | Step 3 ("after any change, `hat.w = hatWidth(...)`"), Step 4 order (`moveHat` before `updatePowerUpItems`) | The width changes in `activatePowerUp`, which `updatePowerUpItems` calls after `moveHat` has already clamped `hat.x` for the frame. When BIGGER is caught with the hat against a wall, the 240 px brim is drawn up to 40 px past the canvas edge for one frame. That breaks E2.3 ("never extends past"). | Whenever `hat.w` changes (activate, expire, clear), re-clamp `hat.x` by the new `hat.w / 2` in the same place, for example in one `setHatWidth()` helper. |
| P3 | nit | Tests, AC1 E1.3 row | "60 s of play → 2–3 items" can fail by chance. With delays of 15–20 s, the spawns can fall at 15/30/45/60 s, which is 4 items. | Check the spacing (15–20 s apart, never two on screen) rather than a fixed count, or accept 2–4. |
| P4 | nit | Whole plan | The plan is 14 KB against the ~10 KB budget for M. Step 1 spells out every constant name and value and every helper signature, which the implementer can work out. | Trim in a later revision if one is needed. No change is required for this round. |
| P5 | nit | Security considerations, "Actors and threats: AC1 unchanged" | "AC1" here means the security model's access-model actor, but it reads like acceptance criterion AC1. | Write "access model AC1". |

## Attacks the plan survived
- E2.1/E2.2 numbers: hat at x=400, emoji size 40 at x=465. Normal: \|65\| ≥ 48+10, so a miss. BIGGER: 65 < 72+10, so a catch. The plan's values are right.
- E8.3: all power-up timers and the spawn timer advance only inside `update()`, and `loop()` calls it only in `STATE.PLAY` (index.html:800). Pause and the countdown therefore freeze everything, and no wall-clock time leaks in.
- Losing the last life during `updateEmojis` calls `endGame()` in the middle of `update()`. Step 8 empties `powerUpItems`, so the `updatePowerUpItems` that runs afterwards in the same frame cannot activate a power-up on the game-over screen.
- E8.1: `Map.set` restarts the timer, and `hatWidth` is computed from the set of active kinds, not multiplied, so a second BIGGER stays 240 wide, not 360.
- E4.1: `spawnEmoji` takes `vy` from the real `elapsed` (index.html:450). Slow-mo scales only the movement step, so the speed-up over the round continues.
- E7.1 and slow-mo on items: items have their own list and update, so neither effect can reach them by accident.
- E1.2: missed items are removed without calling `loseLife`, so there is no flash and lives are unchanged.
- E1.3, a tall screen: an item takes about 5–9 s to fall at 160 px/s, which is less than the 15 s minimum delay. The "only when the list is empty" rule never stretches the spacing noticeably.
- AC5: LIFE has no timer and is never stored in the map, so no pill and no "ended" announcement appear. `addLife` caps at `MAX_LIVES`, and the "Lives full" message acknowledges the catch (E5.2).
- AC3 with a pointer: at ≤30 fps `dt*30` is already ≥1, so the hat snaps to the finger and FASTER changes nothing. The hat is already as fast as it can be, so this is not a defect.
- The live region sits outside `#hud`, so `display:none` and `inert` on the HUD do not silence announcements. The pills inherit `pointer-events: none`, so dragging over them still works.
- Magnet: `magnetStep` clamps to the target (398 → 400), so the emoji does not overshoot or jitter around the hat.
- AC10: the score submit path is untouched, and the server clamp (A20) still applies.
- Alternative: end timestamps with `performance.now()` would need pause bookkeeping. Ticking with dt inside `update()` is simpler and safer.

## Checked and fine
- Classification: M, not security-sensitive (client gameplay only; TB1 payload unchanged; T1 unchanged), UI-facing. One WP covers all three files.
- The icons 🎩 🚀 🐢 ❤️ 2️⃣ 🧲 are not in `EMOJIS` (index.html:386), so the items are distinct from normal emoji (AC1).
- UX doc updates cover the real departures: UX28 (HUD contents), UX33 (new announcements), UX36, UX27, UX43. The CSS reuses tokens (UX11) and the pills are 15 px (UX14).
- CG17 split of `update()`, CG14 shared catch test and `burst` text, CG35 state reset in `startGame()`, CG32 `textContent` only.
- README line 3 exists and fits a one-sentence addition.
- The FEAT-001 manual test approach (Playwright on a scratch copy with hooks) is already established in `docs/work/FEAT-001-pause/`.

Relevant files: C:/Projects/bjorndaniel/emoji-in-a-hat/.work/FEAT-002-power-ups/docs/work/FEAT-002-power-ups/plan.md, C:/Projects/bjorndaniel/emoji-in-a-hat/.work/FEAT-002-power-ups/index.html

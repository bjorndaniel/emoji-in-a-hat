# Plan: FEAT-001 Pause and end round

| | |
|---|---|
| **ID** | FEAT-001 |
| **Type** | FEAT |
| **Status** | implemented 2026-12-16 |
| **Size** | M — one file plus a guideline update, but a new game state machine (pause, countdown) across loop, input, render and screens |
| **Security-sensitive** | no — client-only game flow; no input parsing, network, storage or dependency change |
| **UI-facing** | yes — new HUD button, pause overlay, countdown, keyboard shortcuts |
| **Opened** | 2026-12-16 |
| **Plan round** | 1 |

## Summary
Add two round states to `index.html`, `STATE.PAUSE` and `STATE.COUNTDOWN`. The loop only calls `update()` in `STATE.PLAY`, so the falling emojis, spawn timer, `elapsed` (difficulty), score and lives freeze without saving or restoring anything. Escape, P, a ⏸ HUD button, a hidden tab or a lost window focus pause the round. The pause overlay offers **▶ Resume** (primary) and **End round** (secondary). Resume runs a 3-2-1 countdown (1.5 s, D2) over the frozen round. End round calls the existing `endGame()` (D1).
- Choices: the countdown is a DOM element (not canvas text), so screen readers hear it. Its time comes from the loop's clamped `dt`. Held keys and drags are cleared on pause, so the hat cannot run on after a focus loss. The damage flash still fades during a pause. The particles freeze.
- Departure, declared: UX31 lets only Escape work from the pause overlay's buttons. This plan lets P work there too (and on the ⏸ button), because focus starts on Resume (E3.1) and E3.2 needs P to resume from there. P never activates a button, so it takes no control over. The step updates UX31 and marks UX29 as built, with the countdown.
- WP1 (single package): `index.html` and `docs/ux-guidelines.md`. It is built after BUG-001 and BUG-002 (D3) and reuses their key handler, focus helper and any secondary-button style.
- Security: no new input, network, storage or dependency. T1 (faked scores) is unchanged.
- UX: UX20, UX21, UX28, UX29, UX31, UX35, UX36, UX41-UX43 and UX45. The pause screen uses the existing overlay and panel.

## Context found
- `index.html` (A3, single file, CG12 IIFE). Relevant parts at base `265d0d1`: `STATE` and the game state (:329-345), the keydown handler (:406-413, which BUG-001 replaces), the canvas pointer handlers (:419-425), `update(dt)` (:551, the only place `elapsed`, `spawnTimer` and emoji positions advance), `render()` (:655), `loop(t)` (:671, `dt` clamped to 0.05 s, particle tail for `state !== PLAY` at :681), `startGame()` (:700), `endGame()` (:712, best, 🏆, game-over screen and leaderboard), the HUD markup (:266) and CSS (:176, `pointer-events: none`), `.overlay` and `.panel` (:62, :76) and `.btn` (:152).
- Decisions: D1 (⏸ button, End round goes to game over and can be saved, with no confirmation), D2 (3-2-1, about 1.5 s, Escape or P during it pauses again) and D3 (built after BUG-001 and BUG-002).
- `docs/ux-guidelines.md`: UX6, UX20, UX21, UX28, UX29, UX31, UX33, UX35, UX36, UX41-UX43, UX45 and the open question on pause.
- `docs/architecture.md`: A3 (no framework, no build) and A24 (`eih_best` is written by `endGame()`, unchanged).
- `docs/coding-guidelines.md`: CG1 (`STATE.PAUSE`, UPPER_SNAKE constants), CG3 (`COUNTDOWN_MS`), CG4 (kebab-case ids), CG12, CG13 (code in its section, DOM lookups cached at the top of the section), CG14, CG16, CG17 (`loop` and `render` stay short, so the new logic goes in its own functions), CG32 (`textContent`), CG35 (new state declared in Game state and reset in `startGame()`), CG50 and CG51 (no automated tests, manual checks listed), CG62. `.editorconfig`: 2 spaces, LF.
- README documents no controls, so no change is needed (CG63).

## Work packages
| WP | Scope | Size | Files (exclusive) | Depends on |
|----|-------|------|-------------------|------------|
| WP1 | Pause, countdown, End round, guideline update | M | `index.html`, `docs/ux-guidelines.md` | — (item builds after BUG-001, BUG-002 per D3) |

## Steps
### WP1
0. **Rebase** — start from `main` after BUG-001 and BUG-002 are merged. Line numbers above are from the base commit. Find the code by function name.
1. **Markup** — files: `index.html`.
   - In `#hud`, put the lives and a new `<button id="pause-btn" class="hud-btn" aria-label="Pause">⏸️</button>` together in a right-hand group (UX28 top corners). Keep the lives' text equivalent if BUG-001 added one.
   - Add an `<div class="overlay hidden" id="pause-screen">` with one `.panel`: `<h1>Paused</h1>`, a short `.subtitle` ("Take a breather. Your round will wait. ☕"), `<button class="btn" id="resume-btn">▶ Resume</button>`, a secondary `<button id="end-round-btn">End round</button>` and `<p class="hint key-hint">Press Esc or P to resume</p>`.
   - Add `<div id="countdown" class="countdown hidden" aria-live="polite" aria-atomic="true"></div>` after the HUD.
2. **CSS** — files: `index.html` `<style>`.
   - `.hud-btn`: `pointer-events: auto`, at least 44×44 px (UX35), glass look like `.stat` (UX13), `cursor: pointer`, `font: inherit`. Focus stays visible (UX32).
   - The secondary button: reuse the secondary class if BUG-001 or BUG-002 added one (CG14). Otherwise add `.btn-secondary`: glass fill and border, white text, the same radius, padding and full width as `.btn`, and a top margin (UX21).
   - `.countdown`: fixed and centred, z-index between the HUD and the overlays, `pointer-events: none`, a large white bold number (`clamp()`), a soft text shadow, no gradient (UX14) and no animation (UX36). Add `.countdown.hidden { display: none; }`.
   - `@media (pointer: coarse) { .key-hint { display: none; } }` (UX45).
   - Use existing tokens or literals only through tokens (UX11).
3. **State** — Game state section. Add `PAUSE: 3, COUNTDOWN: 4` to `STATE`. Add the constants `COUNTDOWN_MS = 1500` and `COUNTDOWN_STEP_MS = 500` (CG16, CG3). Add `let countdownMs = 0`. Add a helper `isRoundFrozen()` (PAUSE or COUNTDOWN). `startGame()` resets `countdownMs` and hides `#pause-screen` and `#countdown` (CG35).
4. **Pause functions** — a new `// ---------- Pause ----------` section after Screens (CG13), with its DOM lookups cached at its top:
   - `pauseGame()`: does nothing unless the state is PLAY or COUNTDOWN. Sets PAUSE, clears `keys.left` and `keys.right` and `pointerDown`, hides `#countdown`, shows `#pause-screen` and focuses `#resume-btn` (UX31, E3.1). Reuse BUG-001's show-and-focus helper if there is one.
   - `resumeGame()`: does nothing unless PAUSE. Hides the overlay, sets COUNTDOWN, `countdownMs = COUNTDOWN_MS`, and shows `#countdown` with "3".
   - `endRound()`: does nothing unless PAUSE. Hides the overlay and calls `endGame()`. Score, best, 🏆 and the save flow are unchanged (E5.1-E5.3).
   - `tickCountdown(dt)`: lowers `countdownMs`. At zero or below it hides `#countdown` and sets PLAY. Otherwise it sets the label from a pure `countdownLabel(remainingMs, stepMs)` that returns `String(Math.ceil(remainingMs / stepMs))`, and writes `textContent` only when the label changes, so the live region speaks each number once.
   - `isPauseControl(el)`: true for `#pause-btn`, `#resume-btn` and `#end-round-btn`.
   - Wire the buttons: ⏸ → `pauseGame`, Resume → `resumeGame`, End round → `endRound`. Add `document` `visibilitychange` (when `document.hidden`, call `pauseGame`) and `window` `blur` → `pauseGame` (E1.4, E1.5, E4.3). Neither ever resumes (E3.3, E3.4).
5. **Keys** — in the global keydown handler, as BUG-001 left it:
   - On Escape or `KeyP`, with `!e.repeat`: act when focus is not on a control (BUG-001's check) or `isPauseControl(e.target)`. In PLAY or COUNTDOWN, `preventDefault` and `pauseGame()`. In PAUSE, `preventDefault` and `resumeGame()`. In MENU or OVER, do nothing (E1.6).
   - Make sure that Enter and Space still act only in MENU and OVER, so a focused Resume or End round gets its native activation (E3.5).
6. **Loop, render, pointer** — files: `index.html`.
   - `loop`: call `tickCountdown(dt)` in COUNTDOWN. Limit the particle tail to MENU and OVER, so nothing moves while frozen (E2.1, E4.4). The flash fade stays as it is.
   - `render`: draw the emojis and particles in every state except MENU, and the hat in PLAY and in frozen states.
   - The canvas `pointerdown` sets a target only in PLAY (E2.3: no jump when the countdown ends).
7. **Guidelines** — files: `docs/ux-guidelines.md`.
   - UX29: drop "(planned; a later item builds it)" and add the 3-2-1 countdown (D2).
   - UX28: drop "once pause exists".
   - UX31: "Escape and P also work when focus is on a pause control (⏸, Resume, End round)".
   - Remove the open-question bullet "A round cannot be paused or ended…".
   - Add a Revisions line for FEAT-001.

## Tests
There are no automated tests (A5, CG50). The Tester runs these manual checks in a desktop browser and in phone emulation (touch), and the implementation notes list them (CG51). `countdownLabel` is pure: `countdownLabel(1500, 500)` → "3", `1001` → "3", `1000` → "2", `1` → "1".

| AC | Check (values) | Type | WP |
|----|----------------|------|----|
| AC1 | E1.1: in a round, press Escape → the pause overlay shows and focus is on Resume. E1.2: press P → paused | manual | WP1 |
| AC1 | E1.3: phone emulation, tap ⏸ → paused | manual | WP1 |
| AC1 | E1.4: switch to another tab and back → paused, overlay shown. E1.5: click another window → paused | manual | WP1 |
| AC1 | E1.6: on the start screen and the game-over screen, press Escape and P → nothing changes | manual | WP1 |
| AC1 | E1.7: DevTools, `#pause-btn` is ≥ 44×44 px with accessible name "Pause". Clicking the score or lives pill does not pause and does not take focus | manual | WP1 |
| AC2 | E2.1: with an emoji falling, pause for 30 s, then resume → the emoji resumes from the same spot. Score and lives are unchanged | manual | WP1 |
| AC2 | E2.2: DevTools breakpoint in `update`: `elapsed` before pausing 30 s equals `elapsed` at the first frame after the countdown (± one frame) | manual | WP1 |
| AC2 | E2.3: while paused, move the mouse, drag and hold ← → → the hat stays put after the countdown too. Hold → and click another window, then resume → the hat does not run on its own | manual | WP1 |
| AC3 | E3.1: focus is on Resume when the overlay opens. E3.2: Escape, P (focus on Resume) and a click on Resume → each starts the countdown | manual | WP1 |
| AC3 | E3.3: pause by switching tab, return → still paused. E3.4: wait 5 min → still paused | manual | WP1 |
| AC3 | E3.5: Tab to End round, press Enter → game over (not the countdown). Space also | manual | WP1 |
| AC4 | E4.1: Resume → the overlay closes, 3, 2, 1 show over the frozen round for about 1.5 s, then play continues. E4.4: nothing moves and no emoji appears during it | manual | WP1 |
| AC4 | E4.2: during the countdown press Escape, then P → paused again, overlay shown. E4.3: switch tab during it → paused | manual | WP1 |
| AC5 | E5.1: set `localStorage.eih_best = 20` and reload; score 12, End round → shows 12 and "Best: 20". Save works | manual | WP1 |
| AC5 | E5.2: best 20, score 25 → 🏆 and "Best: 25". E5.3: score 0, End round → 0 | manual | WP1 |
| — | Regression: losing the last life still ends the round. After End round, Play Again or Enter starts a fresh round with no overlay or countdown left over | manual | WP1 |

## Security considerations
- Trust boundaries: TB3 is not touched. The new text is static and written with `textContent` (CG32). No other TB is crossed.
- Actors: AC1 is unchanged.
- Threats: T1 is unchanged. End round posts only a score the player could already reach, and the server still clamps it (A20).
- No new input parsing, network call, `localStorage` key, secret or dependency (CG42). The security model needs no update.

## UX considerations
- **HUD during play**: the ⏸ button (aria-label "Pause", 44 px), the only pointer target in the HUD (UX28, UX35).
- **Pause overlay**: a new screen in the existing overlay and panel (UX20). One primary action, ▶ Resume, and a secondary End round with glass styling (UX21). Focus goes to Resume (UX31). It has no loading, empty or error states. End round needs no confirmation, because nothing is lost (UX26, UX29).
- **Countdown**: large 3, 2, 1 over the frozen round, no animation (UX36), announced politely through a live region (UX33).
- **Keyboard**: Escape and P pause and resume (UX29, UX53). They also work from the pause controls (the declared UX31 change). Enter and Space on a focused button keep their native action. The key hint is hidden on touch (UX45).
- **Copy**: "Paused", "▶ Resume", "End round", "Take a breather. Your round will wait. ☕" and "Press Esc or P to resume". Sentence case, terms pause, resume and round, one emoji (UX41-UX43).

## Risks and rollback
- **Merge with BUG-001 and BUG-002**: all three change `index.html`'s key handler, HUD and screens. Step 0 rebases first, and steps 2, 4 and 5 reuse what those items added rather than duplicating it.
- **`blur` fires in edge cases** (DevTools focus, OS dialogs): the result is an extra pause, which is harmless because resuming is one key or tap away.
- **Browser focus on hidden elements**: when Resume hides, focus falls back to `body`, which the Escape/P check allows. Check this in E4.2.
- **Rollback**: revert the item's commit. No data or storage changes.

## Out of scope
- Pause from the start screen or the game-over screen, settings, sound, and a reduced-motion variant beyond "no countdown animation". The other open UX-guideline issues (BUG items).

## Revisions
- Round 1: first version.

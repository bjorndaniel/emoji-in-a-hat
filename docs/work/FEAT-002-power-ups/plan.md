# Plan: FEAT-002 Power-ups

| | |
|---|---|
| **ID** | FEAT-002 |
| **Type** | FEAT |
| **Status** | implemented 2026-12-17 |
| **Size** | M — one area (the game loop and HUD in `index.html`, about 250 changed lines), existing patterns, no dependency |
| **Security-sensitive** | no — client-only gameplay; no new input, network call, storage key or dependency; the server still clamps scores |
| **UI-facing** | yes — new falling items, HUD indicator, canvas feedback and screen reader announcements |
| **Opened** | 2026-12-16 |
| **Plan round** | 1 |

## Summary
Add six power-ups to `index.html` as a table of kinds (icon, label, duration) plus a map of active timers that tick only inside `update()`, so pause and the countdown freeze them for free and `startGame()`/`endGame()` clear them. A power-up item falls alongside the normal emoji (at most one, every 15–20 s); catching it activates it, missing it costs nothing.
- Icons: 🎩 Bigger hat, 🚀 Faster hat, 🐢 Slow-mo, ❤️ Extra life, 2️⃣ Double points, 🧲 Magnet; drawn inside a gold-ringed badge so they differ from normal emoji.
- Extra life is instant (no timer); with full lives it shows "Lives full" and scores nothing extra.
- Faster hat speeds both the keyboard speed and the pointer follow rate. Slow-mo and Magnet act on normal emoji only, not on power-up items.
- `update()` (already ~75 lines) is split into smaller functions (CG17).
- WP1 builds everything, including the UX guideline and README updates.
- Security: no trust boundary, actor or threat changes; score submission unchanged (T1, A20).
- UX: new HUD power-up pills under the score and a hidden polite live region; updates UX27, UX28, UX33, UX36, UX43.

## Context found
- `index.html`: one IIFE (CG12) with sections `Game state`, `Spawning`, `Drawing`, `Update`, `HUD updates`, `Render loop`, `Screens`, `Pause`. Key code: `hat` object (w 160) and clamping by `hat.w / 2` in `update()`, `setTargetFromClient()`, `resize()`; catch test `mouthHalf = hat.w * 0.6 / 2` plus `e.size * 0.25`; one normal emoji at a time; `score++` per catch with `burst()` floating a hard-coded "+1"; `loseLife()`, `renderLives()`, `MAX_LIVES = 3`; `update()` runs only in `STATE.PLAY` (`loop()`), so pause and countdown (FEAT-001) already freeze anything ticked there; `startGame()` resets state (CG35); `reducedMotion` media query already in the render section; the countdown element is the existing polite live region pattern.
- Architecture: A3 (single file, no build), A5 (no test framework), A24 (no new `localStorage` key needed).
- Coding guidelines: CG1, CG2, CG3 (`durationMs`, `remainingMs`), CG12, CG13, CG14 (shared catch test), CG16 (tuning constants), CG17 (split `update()`), CG24, CG32 (`textContent` only), CG35, CG42, CG50 (pure helpers taking parameters), CG51, CG62; `.editorconfig` (CG19, CG20a).
- UX guidelines: UX4, UX11 (CSS uses tokens; canvas may keep inline colours), UX12 (gold ring = accent on the player's things), UX13 (glass pills), UX14 (≥15px text), UX27, UX28, UX30, UX33, UX34, UX36, UX41–UX43, UX52.
- Security model: R1 and T1 (client untrusted, server clamps score 0..1,000,000), TB3 not touched.
- FEAT-001 (`docs/work/FEAT-001-pause/plan.md`): pause freezes the round by not calling `update()`; its manual test approach (Playwright on a scratch copy with hooks) is reused.

## Work packages
| WP | Scope | Size | Files (exclusive) | Depends on |
|----|-------|------|-------------------|------------|
| WP1 | Power-ups, HUD indicator, announcements, doc updates | M | `index.html`, `docs/ux-guidelines.md`, `README.md` | — |

## Steps
### WP1
1. **Power-up model** — `index.html`, new section `// ---------- Power-ups ----------` after `Particles`. Constants (CG16): `HAT_WIDTH = 160` (use it in the `hat` literal), `HAT_SPEED = 1500` (replaces `speed` in `update()`), `HAT_FOLLOW_RATE = 30`, `BIG_HAT_SCALE = 1.5`, `FAST_HAT_SCALE = 1.6`, `SLOW_MO_SCALE = 0.5`, `MAGNET_PULL_PX_PER_S = 240`, `POWER_UP_MIN_DELAY_MS = 15000`, `POWER_UP_MAX_DELAY_MS = 20000`, `POWER_UP_FALL_SPEED = 160`, `POWER_UP_RADIUS = 28`. `POWER_UPS` object keyed by kind (`BIGGER`, `FASTER`, `SLOW`, `LIFE`, `DOUBLE`, `MAGNET`), each `{ icon, label, durationMs }`: 8000, 8000, 6000, 0 (instant), 8000, 6000. Pure helpers (CG50): `hatWidth(active)`, `hatSpeedScale(active)`, `fallTimeScale(active)`, `catchPoints(active)` (2 with DOUBLE, else 1), `addLife(lives, max)` (`Math.min(max, lives + 1)`), `magnetStep(x, targetX, maxStep)`, `tickPowerUps(active, dtMs)` (decrements, deletes and returns expired kinds), `nextPowerUpDelayMs()`.
2. **State** — Game state section: `let activePowerUps = new Map()` (kind → remainingMs), `let powerUpItems = []`, `let powerUpTimerMs = 0`, `let powerUpDelayMs`. `startGame()` calls `clearPowerUps()` and resets the item list and timer with a fresh delay (CG35, E8.4).
3. **Activate, end, clear** — Power-ups section. `activatePowerUp(kind)`: LIFE → `lives = addLife(lives, MAX_LIVES)`, `renderLives()`, float "Extra life" or "Lives full" (E5.2) and announce; timed kinds → `activePowerUps.set(kind, durationMs)` (restart, never stack: E8.1), float the label, announce "<label> for <n> seconds". `endPowerUp(kind)` announces "<label> ended". `clearPowerUps()` empties the map silently. After any change, `hat.w = hatWidth(activePowerUps)` and the indicator re-renders. Generalise `burst(x, y, char)` to take the float text (CG14) instead of the hard-coded "+1".
4. **Split and extend `update()`** (CG17) — `update(dt)` becomes: `elapsed += …`, `tickActivePowerUps(dt)` (calls `tickPowerUps`, `endPowerUp` per expired kind, resets `hat.w`), `moveHat(dt)`, `spawnNormalEmoji(dt)` (existing logic unchanged), `spawnPowerUpItem(dt)`, `updateEmojis(dt)`, `updatePowerUpItems(dt)`, `updateEffects(dt)` (particles and floats).
   - `moveHat`: keyboard speed `HAT_SPEED * hatSpeedScale(...)`; pointer follow `Math.min(1, dt * HAT_FOLLOW_RATE * hatSpeedScale(...))`; clamp by `hat.w / 2` as now (E2.3).
   - Shared `isInHatMouth(x, y, size)` replaces the inline catch test (CG14), so a bigger `hat.w` widens the catch zone (E2.1).
   - `updateEmojis`: move with `dt * fallTimeScale(...)` for gravity, position and rotation; `elapsed` keeps real time so speed-up continues (E4.1). With MAGNET, `e.x = magnetStep(e.x, hat.x, MAGNET_PULL_PX_PER_S * dt)`. Catch: `score += catchPoints(...)`, `burst(..., "+" + points)`.
   - `spawnPowerUpItem`: `powerUpTimerMs += dt*1000`; when ≥ delay and `powerUpItems` is empty, reset the timer, push one item `{ kind: pick(Object.keys(POWER_UPS)), x, y, vy: POWER_UP_FALL_SPEED, phase }` and draw a new delay (E1.3, E1.4).
   - `updatePowerUpItems`: fall at real speed (no slow-mo, no magnet: E7.1); in the mouth → remove, `activatePowerUp`, small burst, no score (E1.1); past the bottom → remove only (E1.2).
5. **Draw items** — Drawing section `drawPowerUpItems()`, called from `render()` after `drawEmojis()`: dark translucent disc, 3px gold (`#ffd86f`) ring, icon centred, no rotation. Without reduced motion, the ring pulses gently (scale ±6%, about 1 Hz); with `reducedMotion.matches`, it is static (E9.3). Bigger hat is drawn by the existing `drawHat()` from `hat.w`, resized instantly, no animation.
6. **HUD indicator** — HTML: wrap the score `.stat` in `<div class="hud-left">` with `<ul id="powerups" class="powerups" aria-label="Active power-ups">` below it; `#hud` gets `align-items: flex-start`. CSS: `.hud-left` column with 8px gap, `.powerups` list reset, `.powerup` reuses the `.stat` glass look at 15px. HUD updates section: `renderPowerUps()` rebuilds the `<li>`s when the set changes (text "🎩 Bigger hat 8s", `textContent`, CG32), and `tickActivePowerUps` updates only a pill whose whole seconds (`Math.ceil(remainingMs / 1000)`) changed. Empty map → empty list, no pills (E9.1).
7. **Announcer** — HTML `<div id="announcer" class="visually-hidden" aria-live="polite"></div>` next to `#countdown`; CSS `.visually-hidden` (standard clip pattern). `announce(text)` clears the region and sets the text on a short `setTimeout`, so a restarted power-up with the same text is read again (E9.2). Several messages in one frame are joined with ". ".
8. **`endGame()`** — call `clearPowerUps()` and empty `powerUpItems` so nothing carries into game over or the next round (E8.4); no end announcements on that path.
9. **Docs** — `docs/ux-guidelines.md`: UX27 (power-up catch shows its label; double points shows "+2"), UX28 (HUD also lists active power-ups with seconds left, top left under the score), UX33 (power-up start and end are announced politely; emoji catches still not), UX36 (power-up badge pulse stops with reduced motion), UX43 (add term "power-up"), plus a Revisions line. `README.md` line 3: one sentence on power-ups.

## Tests
No automated tests (A5, CG50). The Tester runs these manual checks in desktop Chrome and Firefox and in phone emulation (390×780), as in FEAT-001: Playwright on a scratch copy of `index.html` that may add read/write hooks and shorten `POWER_UP_MIN/MAX_DELAY_MS` (never committed). The implementation notes list them (CG51).

Pure helper values: `addLife(2, 3)` → 3, `addLife(3, 3)` → 3; `catchPoints` → 1 normal, 2 with DOUBLE; `hatWidth` → 160, 240 with BIGGER; `fallTimeScale` → 1, 0.5 with SLOW; `magnetStep(100, 400, 4)` → 104, `magnetStep(398, 400, 4)` → 400; `tickPowerUps(new Map([["BIGGER", 100]]), 150)` → returns `["BIGGER"]`, map empty.

| AC | Check (values) | Type | WP |
|----|----------------|------|----|
| AC1 | E1.1: force a power-up item into the hat → its effect starts, score unchanged, no "+1" | manual | WP1 |
| AC1 | E1.2: let an item fall past the hat → it disappears, lives unchanged (3 → 3), no flash | manual | WP1 |
| AC1 | E1.3: 60 s of play with real delays → 2–3 items, spaced 15–20 s, never two on screen; the item has a gold ring and differs from normal emoji | manual | WP1 |
| AC1 | E1.4: spawn 60 items (hook) → all six kinds appear | manual | WP1 |
| AC2 | E2.1: hat at x=400, emoji size 40 landing at x=465 with BIGGER active → caught. E2.2: same after 8 s → missed. Hat is 240 wide for 8 s (± one frame), then 160 | manual | WP1 |
| AC2 | E2.3: BIGGER active, hold → or drag to the far edge on 320 px and wide screens → the brim stays inside the canvas; it shrinks back cleanly at the edge | manual | WP1 |
| AC3 | Hold → with FASTER: hat x moves 2400 px/s (vs 1500); pointer follow visibly quicker; back to normal after 8 s | manual | WP1 |
| AC4 | SLOW: a falling emoji's per-frame y change halves for 6 s. E4.1: `elapsed` = real play time and the next emoji after slow-mo has `vy` from the normal formula | manual | WP1 |
| AC5 | E5.1: lives 2 → catch ❤️ → 3, hearts and `aria-label` "Lives: 3 of 3". E5.2: lives 3 → stays 3, "Lives full" float and announcement | manual | WP1 |
| AC6 | E6.1: DOUBLE active, catch → score +2, float "+2". E6.2: after 8 s → +1 | manual | WP1 |
| AC7 | MAGNET: emoji x moves toward hat for 6 s, then drifts as before. E7.1: a power-up item's x is unchanged by the magnet | manual | WP1 |
| AC8 | E8.1: catch BIGGER at 3 s left → timer back to 8 s, width still 240 (not 360). E8.2: BIGGER, DOUBLE and MAGNET at once → three pills, all effects work | manual | WP1 |
| AC8 | E8.3: pause at 5 s left for 30 s, resume → still 5 s after the countdown; nothing ticks during the countdown | manual | WP1 |
| AC8 | E8.4: with power-ups active and an item falling: End round, losing the last life, and Play Again → no pills, hat 160, no item, normal speeds | manual | WP1 |
| AC9 | E9.1: each timed power-up shows a pill "icon label Ns" counting down; it disappears at 0. E9.2: live region text on start ("Bigger hat for 8 seconds"), restart (read again) and end ("Bigger hat ended") | manual | WP1 |
| AC9 | E9.3: emulate `prefers-reduced-motion: reduce` → item ring static, nothing flashes; pills meet UX34 contrast like the score pill | manual | WP1 |
| AC10 | Score 14 earned with DOUBLE, Save → POST body `score: 14`, leaderboard shows 14 | manual | WP1 |
| — | Regression: normal catch, miss, pause/resume, keyboard and touch movement and game over work as before | manual | WP1 |

## Security considerations
- Trust boundaries: none crossed or changed. TB1 sees the same `{name, score}` POST; TB3 untouched. New DOM text is constant or built from the `POWER_UPS` table and set with `textContent` (CG32).
- Actors and threats: AC1 unchanged. T1 unchanged: double points lets an honest player score faster, but any score was always forgeable and the server clamps it (A20, R1).
- No new input parsing, network call, `localStorage` key, secret or dependency (CG41, CG42). The security model needs no update.

## UX considerations
- **During play**: falling power-up badges (gold ring, distinct icons not in the emoji picker); canvas float with the label on catch (UX27). No new controls, so no focus or target-size changes.
- **HUD**: power-up pills stacked under the score, glass style (UX13), 15px (UX14), not interactive (UX28), notch-safe like the rest of the HUD (UX52). Empty state: no pills. They stay visible but frozen during pause.
- **Screen readers**: polite announcements on start, restart and end, and for extra life; per-second changes are not announced (UX33).
- **Reduced motion**: static badge ring, instant hat resize, no flashing (UX36).
- **Copy**: "Bigger hat", "Faster hat", "Slow-mo", "Extra life", "Lives full", "Double points", "Magnet", "<label> for <n> seconds", "<label> ended". Sentence case, no exclamation marks (UX41, UX42).

## Risks and rollback
- On a 320 px screen with five timed power-ups, the pill stack covers part of the top-left play area; emoji spawn across the width, so the cover is small and pills are semi-transparent. Accept.
- Splitting `update()` could change existing behaviour; the regression row covers it.
- Rollback: revert the item's commit; no data or server change.

## Out of scope
- Deploy workflow and Bicep alignment (a separate request), sound effects, persisting power-ups, server-side score checks.

## Revisions

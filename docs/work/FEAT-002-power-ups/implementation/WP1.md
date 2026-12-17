# Implementation: WP1

## Round 1
**Files:** `index.html`, `docs/ux-guidelines.md`, `README.md` (all modified).

**Done:** all nine plan steps. `update()` split into `tickActivePowerUps`, `moveHat`, `spawnNormalEmoji`, `spawnPowerUpItem`, `updateEmojis`, `updatePowerUpItems`, `updateEffects`; shared `isInHatMouth`; `burst` takes the float text; pills, announcer, UX doc and README updated.

**Findings addressed:**
- P1: `HAT_WIDTH`, `HAT_SPEED`, `HAT_FOLLOW_RATE` are in Game state above `hat`; `powerUpDelayMs` starts at 0 and `clearPowerUps()` (called from `startGame`) draws the first delay.
- P2: one `setHatWidth()` sets `hat.w` and re-clamps `hat.x` and `hat.targetX`; used on activate, expire and clear.
- P3: Tester should check spacing (15-20 s, never two on screen), not a fixed count.
- P4, P5: plan wording, no code change.

**Deviations from plan:** `clearPowerUps()` also empties `powerUpItems` and resets the spawn timer and delay (covers steps 2 and 8 in one place). The plan's `vy`/`phase` item fields are not used; the badge pulse uses `performance.now()`.

**Checks:** `node --check` on the extracted script passes; `git diff --check` clean. No browser run (Playwright not installed here); the Tester runs the manual checks in the plan.

## Round 2
**Files:** `index.html` (modified).

**Findings addressed:**
- C1: `.stat, .powerup` share the glass declarations; `.powerup` keeps padding and font-size.
- C2, U2: `burst` measures the text (`FLOAT_FONT`) and clamps the float's x inside the canvas.
- C3: `d`, `def`, `secs` renamed to `distance`, `powerUp`, `seconds`.
- C4, Q2: badge pulse uses `elapsed`, so it freezes with pause and countdown.
- C5: `EMOJI_FONT_STACK` constant (and `FLOAT_FONT`).
- U1: `.hud-right { flex-shrink: 0 }`, `.lives { white-space: nowrap }`, `.hud-left { min-width: 0 }` so pills wrap instead of squeezing the lives. Not checked in a browser.
- U3: Bigger hat icon is now "↔️" (badge and pill).
- U4: `clearPowerUps()` empties the announcer and its queue.

**Checks:** `node --check` on the extracted script passes; `git diff --check` clean.

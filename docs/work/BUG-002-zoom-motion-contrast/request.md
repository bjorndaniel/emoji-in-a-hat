# Request: BUG-002 Zoom, motion, contrast and small screens

**ID:** BUG-002  **Type:** BUG
**Requested by:** user, 2026-12-16

## What the user asked for
After CHORE-003 (UX guidelines), the user agreed ("yes") to track the places where the current UI departs from `docs/ux-guidelines.md` as new items. This item covers zoom, reduced motion, contrast, small screens, fonts, touch hints and the offline messages.

## Problem / motivation
Zoom is disabled. There is no reduced-motion handling. Muted text probably falls below 4.5:1 contrast. `body` has `overflow: hidden`, so a tall panel is cut off on short screens. The input and buttons render in Arial. Hints show keyboard keys on touch devices. The offline messages are aimed at developers.

## Acceptance criteria
- [ ] AC1: the page allows zoom; gesture blocking stays on the canvas only. (UX37)
  - E1.1: the viewport meta has no `maximum-scale=1.0` and no `user-scalable=no` (UX37; today `index.html` line 5)
  - E1.2: phone, pinch on the start screen panel → the page zooms (UX37)
  - E1.3: phone, drag on the canvas during a round → the hat moves and the page neither scrolls nor zooms (`touch-action: none` on the canvas, UX37)
- [ ] AC2: with `prefers-reduced-motion: reduce`, decorative motion stops; gameplay motion stays. (UX36)
  - E2.1: reduced motion on → the aurora does not drift, panels do not pop in, buttons do not lift on hover (UX36)
  - E2.2: reduced motion on, a miss → the damage flash is softer (lower peak opacity) than with reduced motion off (UX36, assumed: softer, not removed)
  - E2.3: reduced motion on → falling emoji and the hat move as before (UX36)
  - E2.4: reduced motion off → everything animates as today (assumed)
- [ ] AC3: text contrast is at least 4.5:1 (3:1 for large text), measured against the lightest backdrop it can sit on, opacity counted. (UX34)
  - E3.1: `.hint`, `.lb-title`, `.lb-empty` (today 55-60% white) → at least 70% white and at least 4.5:1 on the lightest panel area (UX34)
  - E3.2: name field placeholder → at least 4.5:1 (UX34)
- [ ] AC4: an overlay taller than the viewport scrolls, and its primary action stays reachable. (UX50)
  - E4.1: 320×480 viewport, game-over screen with a full leaderboard → the panel scrolls and Save and Play Again can be reached (UX50)
  - E4.2: 390×844 viewport → the layout looks as today, with no scrollbar on the start screen (assumed)
  - E4.3: during a round → the page does not scroll (assumed)
- [ ] AC5: form controls use the game's font stack. (UX14)
  - E5.1: the name field and every button render in `Roboto, "Segoe UI", system-ui, -apple-system, sans-serif` via `font: inherit`, not Arial (UX14, D4 of CHORE-003: no web-font download)
- [ ] AC6: control hints match the device. (UX45)
  - E6.1: touch device (`pointer: coarse`) → the start screen hint says "Drag to move the hat" and shows no keys (UX45)
  - E6.2: desktop with mouse (`pointer: fine`) → the hint shows the keys and mouse, as today (UX45)
  - E6.3: touch device, game-over screen → the "Press Enter or Space" hint is not shown (assumed)
- [ ] AC7: offline and error messages say what failed and what to do, in plain words. (UX44, UX24)
  - E7.1: leaderboard fails to load → "Leaderboard unavailable right now." (no "Azure", no "backend") (UX44, assumed wording)
  - E7.2: saving fails → "Couldn't save your score. Check your connection and tap Retry." and the Save button is enabled again as "Retry" (UX44, UX24)
  - E7.3: Retry after a failed save, network back → the score is saved and the button shows "Saved ✓" (UX24)

## Questions
none open

## Project context
- `docs/ux-guidelines.md`: UX14 (font stack, no download), UX24 (async button states), UX34 (contrast), UX36 (reduced motion), UX37 (zoom), UX44 (plain errors), UX45 (device hints), UX50 (overlays scroll)
- `docs/coding-guidelines.md`: CG50, no automated tests for now
- `docs/architecture.md`: single-file static front end `index.html`; the API under `api/` is optional for play (UX2)

## For bugs: reproduction
1. Open the game on a phone and pinch → expected: zoom; actual: nothing (`user-scalable=no`).
2. Turn on reduced motion in the OS → expected: the aurora stops; actual: it keeps drifting.
3. Open the game at 320×480 and finish a round → expected: Save reachable; actual: the panel is cut off (`body { overflow: hidden }`).
4. Run without the API, finish a round → expected: a plain message; actual: "Leaderboard offline (run on Azure to enable)." and "Could not save (backend offline)."

## Constraints and non-goals
- Keyboard and screen reader access, and Play Again, are BUG-001. Pause is FEAT-001.
- No web-font download and no font files (CHORE-003 D4). No new dependencies.
- Gameplay motion and difficulty do not change.

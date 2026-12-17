# Request: FEAT-002 Power-ups

**ID:** FEAT-002  **Type:** FEAT
**Requested by:** user, 2026-12-16

## What the user asked for
"add some power ups like bigger hat, faster hat and some other cool stuff"

At intake the user picked these power-ups: Bigger hat, Faster hat, Slow-mo, Extra life, Double points, Magnet (D1). Players get them by catching falling power-up items (D2).

## Problem / motivation
More variety and fun in a round: rewards for catching special items.

## Acceptance criteria
- [ ] AC1: Power-ups fall during a round as items that look different from normal emoji; catching one with the hat activates it (D2)
  - E1.1: a power-up item lands in the hat → its effect starts; it is not counted as a normal emoji catch (D2)
  - E1.2: a power-up item falls past the hat → it disappears, no life is lost, nothing else happens (assumed)
  - E1.3: about one power-up spawns every 15–20 s of play; at most one power-up item is falling at a time (assumed)
  - E1.4: which power-up spawns is random among the six (assumed)
- [ ] AC2: Bigger hat: the hat's catch width is about 1.5× normal for 8 s, then returns to normal (user, D1)
  - E2.1: an emoji that would land just outside the normal hat but inside the enlarged hat while active → caught (assumed)
  - E2.2: same emoji after the 8 s have ended → missed (assumed)
  - E2.3: the enlarged hat never extends past the play area edges (assumed)
- [ ] AC3: Faster hat: the hat moves about 1.6× faster for 8 s, then returns to normal (user, D1)
- [ ] AC4: Slow-mo: falling emoji move at about half speed for 6 s, then return to their normal speed (D1)
  - E4.1: the round's normal speed-up over time continues to apply once slow-mo ends (assumed)
- [ ] AC5: Extra life: +1 life, never above the starting maximum (MAX_LIVES = 3) (D1)
  - E5.1: 2 lives → 3 lives (D1)
  - E5.2: 3 lives (full) → stays 3; the catch is still acknowledged (e.g. small bonus or message) (assumed)
- [ ] AC6: Double points: every emoji catch scores 2× for 8 s (D1)
  - E6.1: a catch worth N points while active → 2N points (D1)
  - E6.2: the same catch after it ends → N points (D1)
- [ ] AC7: Magnet: falling emoji drift toward the hat horizontally for 6 s (D1)
  - E7.1: magnet does not pull power-up items, only normal emoji (assumed)
- [ ] AC8: Timers behave predictably
  - E8.1: catching a power-up that is already active restarts its timer; it does not double the effect (assumed)
  - E8.2: different power-ups can be active at the same time (assumed)
  - E8.3: pausing the round (FEAT-001) freezes all power-up timers; resuming continues them (assumed)
  - E8.4: ending a round, losing, or starting a new round clears all active power-ups (assumed)
- [ ] AC9: The player can see which power-ups are active and how long is left
  - E9.1: an on-screen indicator per active power-up with its remaining time (assumed)
  - E9.2: screen readers get a polite announcement when a power-up starts and when it ends (docs/ux-guidelines.md, assumed)
  - E9.3: with reduced motion preferred, power-up visuals avoid extra motion/flashing (docs/ux-guidelines.md, assumed)
- [ ] AC10: Scores earned with power-ups are submitted to the leaderboard as normal (assumed)

## Questions
- Q1: Which power-ups besides bigger and faster hat? → D1 (Slow-mo, Extra life, Double points, Magnet)
- Q2: How does the player get them? → D2 (catch falling items)
- none open

## Project context
- `README.md`: the whole game is `index.html` (HTML/CSS/Canvas JS); drops speed up over time; online leaderboard via `/api/scores`.
- `docs/architecture.md`: single-file client game plus a managed Azure Functions API.
- `docs/coding-guidelines.md`: project coding rules for `index.html` and tests.
- `docs/ux-guidelines.md`: keyboard, screen reader, zoom, reduced motion and contrast rules (BUG-001, BUG-002).
- `docs/security-model.md`: score submission is sanitized server-side (score clamped 0..1,000,000); client is untrusted.
- `docs/work/FEAT-001-pause/`: pause and end round; power-up timers must respect pause.

## Constraints and non-goals
- No changes to the API or leaderboard rules.
- No new runtime dependencies for the game.

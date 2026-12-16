# Request: FEAT-001 Pause and end round

**ID:** FEAT-001  **Type:** FEAT
**Requested by:** user, 2026-12-16

## What the user asked for
In CHORE-003 the user decided to plan pause for a later item (CHORE-003 D5), and then agreed ("yes") to track it. At intake the user kept the ⏸ HUD button and End round (D1) and chose a 3-2-1 countdown on resume (D2).

## Problem / motivation
A round cannot be paused or ended. A player who is interrupted loses lives, and a phone player has no way to stop at all. UX6 and UX29 in `docs/ux-guidelines.md` describe the planned behaviour.

## Acceptance criteria
- [ ] AC1: during a round the player can pause with Escape, P or a ⏸ button in the HUD; the game also pauses itself when the tab is hidden or the window loses focus. (UX29, D1)
  - E1.1: round running, press Escape → paused, pause overlay shown (UX29)
  - E1.2: round running, press P → paused (UX29)
  - E1.3: phone, round running, tap ⏸ → paused (UX29, D1)
  - E1.4: round running, switch to another tab and back → the round is paused and the pause overlay is shown (UX29)
  - E1.5: round running, click another window → paused (UX29)
  - E1.6: start screen or game-over screen, press Escape or P → nothing happens (assumed)
  - E1.7: the ⏸ button is at least 44×44 CSS px, named "Pause", and is the only HUD element that takes pointer input (UX28, UX35)
- [ ] AC2: while paused, the round is frozen. (UX29)
  - E2.1: paused for 30 s with 3 emoji falling → on resume they are where they were, score and lives unchanged (UX29)
  - E2.2: paused for 30 s → spawn rate and difficulty are as they were at the moment of pausing (elapsed time does not advance) (UX29)
  - E2.3: paused → moving the mouse, dragging or arrow keys do not move the hat (assumed)
- [ ] AC3: the pause overlay offers Resume (primary) and End round (secondary); resuming is always the player's choice. (UX29, UX20, UX21)
  - E3.1: pause overlay opens → focus on Resume (UX31)
  - E3.2: paused, press Escape or P, or click Resume → the 3-2-1 countdown starts (D2)
  - E3.3: paused by hiding the tab, come back → still paused; the round does not resume by itself (UX29)
  - E3.4: paused, nothing pressed for 5 minutes → still paused (UX29)
  - E3.5: focus on End round, press Enter → End round, not Resume (UX31)
- [ ] AC4: resuming shows a short 3-2-1 countdown, then the round continues. (D2)
  - E4.1: press Resume → the overlay closes, 3, 2, 1 show over the frozen round for about 1.5 s in total, then the round continues (D2)
  - E4.2: during the countdown, press Escape or P → paused again, the overlay is shown (D2)
  - E4.3: during the countdown, switch tabs → paused again (assumed, same as E1.4)
  - E4.4: during the countdown, nothing moves and no emoji spawn (D2)
- [ ] AC5: End round finishes the round as if the last life were lost, with no confirmation. (UX29, D1)
  - E5.1: score 12, best 20, click End round → game-over screen shows 12 and "Best: 20"; the score can be saved (UX29)
  - E5.2: score 25, best 20, End round → 🏆 and "Best: 25" (UX27, existing game-over rule)
  - E5.3: score 0, End round → game-over screen shows 0 (assumed)

## Questions
- Q1: keep the ⏸ HUD button and End round going to game over with the score saveable? → D1 (keep both), see E1.3, AC5
- Q2: on Resume, continue at once or after a countdown? → D2 (3-2-1 countdown), see AC4

## Project context
- `docs/ux-guidelines.md`: UX6 (player in control of a round), UX20 (overlay and panel), UX21 (primary and secondary buttons), UX28 (HUD, pause button only pointer target), UX29 (pause spec), UX31 (Escape/P only when focus not on a control; Escape also from pause overlay buttons; focus to primary), UX35 (44px targets), UX36 (reduced motion: countdown animation stays simple), UX43 (terms: pause, resume)
- `docs/coding-guidelines.md`: CG50, no automated tests for now; logic stays in functions that take their dependencies as parameters
- `docs/architecture.md`: single-file static front end `index.html`; game loop on `requestAnimationFrame`

## Constraints and non-goals
- Builds on BUG-001's key handler (Enter/Space only when no control has focus); FEAT-001 is built after BUG-001 and BUG-002.
- No pause from the start or game-over screens. No settings menu.
- No new dependencies.

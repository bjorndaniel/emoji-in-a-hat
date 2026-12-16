# Request: BUG-001 Keyboard and screen reader access

**ID:** BUG-001  **Type:** BUG
**Requested by:** user, 2026-12-16

## What the user asked for
After CHORE-003 (UX guidelines), the user agreed ("yes") to track the places where the current UI departs from `docs/ux-guidelines.md` as new items. This item covers keyboard and screen reader access, and the Play Again mismatch.

## Problem / motivation
The global Enter/Space handler takes over focused buttons, so Save and the emoji buttons cannot be used from the keyboard. The name field has only a placeholder as its label and no focus outline. The selected emoji, the lives and the player's own leaderboard row are shown by colour or emoji only. The Play Again button and the Enter key do different things.

## Acceptance criteria
- [ ] AC1: Enter and Space act on the focused button or input; as global shortcuts (start, restart) they act only when no button or input has focus. (UX31)
  - E1.1: game-over screen, focus on Save, press Enter → the score is saved; no new round starts (UX31; today it restarts, `index.html` keydown handler)
  - E1.2: start screen, focus on the 🐱 emoji button, press Space → 🐱 is selected; no round starts (UX31)
  - E1.3: game-over screen, nothing focused (focus on the page body), press Enter → a new round starts (UX1, D1)
  - E1.4: start screen, nothing focused, press Space → a round starts with the selected emoji (UX1)
  - E1.5: focus in the name field, press Enter → the score is saved (existing behaviour, UX23)
- [ ] AC2: when an overlay opens, focus moves to its primary button. (UX31)
  - E2.1: page loads → focus on Play (assumed)
  - E2.2: round ends, game-over screen opens → focus on Play Again, the panel's primary button (AC2, UX21, UX31; PM decision 2026-12-16, replaces the earlier assumed "focus on Save")
- [ ] AC3: the name field has an accessible label beyond its placeholder and a visible focus indicator. (UX23, UX32)
  - E3.1: screen reader focuses the name field → it announces a label such as "Your name" (UX23)
  - E3.2: Tab into the name field → an outline at least 2px wide in the accent colour, with an offset, is visible (UX32)
- [ ] AC4: state shown by emoji or colour has a text equivalent for assistive technology. (UX22, UX25, UX33)
  - E4.1: 🐱 selected in the picker → its button has `aria-pressed="true"`; every other emoji button has `aria-pressed="false"` (UX22)
  - E4.2: lives ❤️❤️🖤 → the lives element is named "Lives: 2 of 3" (UX33)
  - E4.3: lives ❤️❤️❤️ at round start → "Lives: 3 of 3" (UX33)
  - E4.4: the player's own row in the leaderboard → it shows the accent and the text "you" (UX25, assumed wording)
  - E4.5: another player's row → no "you" (UX25)
- [ ] AC5: Play Again and Enter/Space on the game-over screen do the same thing: start a new round with the same emoji; a secondary "Change emoji" button goes to the start screen. (D1)
  - E5.1: game over after playing with 🐱, click Play Again → a new round starts with 🐱 (D1)
  - E5.2: game-over screen, nothing focused, press Enter → a new round starts with 🐱, same as E5.1 (D1)
  - E5.3: game-over screen, click Change emoji → the start screen opens with 🐱 still selected and focus on Play (D1, UX5, AC2)
  - E5.4: Change emoji is a secondary button: glass fill and border, not the accent gradient (UX21)
  - E5.5: the hint under the buttons still matches what Enter and Space do (assumed)

## Questions
- Q1: Play Again opens the start screen, but Enter/Space start a new round. Which behaviour should both have? → D1, see AC5

## Project context
- `docs/ux-guidelines.md`: UX1 (Play as primary action, one key starts a round), UX5 (keep chosen emoji), UX21 (primary and secondary buttons), UX22 (`aria-pressed`), UX23 (labelled inputs), UX25 (own row not by colour alone), UX31 (shortcuts never take over focused controls; focus to primary button), UX32 (visible focus), UX33 (accessible names, lives text), UX42 (sentence case for new labels)
- `docs/coding-guidelines.md`: CG50, no automated tests for now; logic stays in functions that take their dependencies as parameters
- `docs/architecture.md`: single-file static front end `index.html`

## For bugs: reproduction
1. Play a round until game over.
2. Press Tab until Save has focus, then press Enter.
- Expected: the score is saved.
- Actual: a new round starts (`index.html`, the global keydown handler treats Enter/Space as restart unless the target is the name input).

Also: Tab to an emoji button on the start screen and press Space → expected: it is selected; actual: a round starts.

## Constraints and non-goals
- Zoom, reduced motion, contrast, small screens, fonts, touch hints and offline messages are BUG-002.
- Pause is FEAT-001; it builds on the key handler fixed here.
- No new dependencies; the front end stays a single `index.html`.

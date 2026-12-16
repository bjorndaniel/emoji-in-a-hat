VERDICT: APPROVED

# Plan review: FEAT-001 Pause and end round, round 1

**Reviewed:** plan (`.work/FEAT-001-pause/docs/work/FEAT-001-pause/plan.md`) against `index.html` at base `265d0d1`, `docs/ux-guidelines.md`, `docs/coding-guidelines.md`, request and Decisions D1-D3
**Reviewer:** Phoenix (plan-reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| P1 | minor | Step 5; Risks "Browser focus on hidden elements" | The Escape/P check counts on focus falling back to `body` when a focused button is hidden. `isPauseControl` handles that for Resume and End round, but not for ▶ Play or Play Again. On Windows, a mouse click focuses the button, and whether `activeElement` leaves a `display:none` element varies by engine (the reports I found disagree for Safari and Chrome). If focus stays on the hidden Play button, `e.target` is a control, so Escape and P do nothing during the round, which fails E1.1 and E1.2. | Have the Escape/P branch treat a focused element inside a hidden overlay as "no control" (for example `e.target.closest(".hidden")`), or blur `document.activeElement` when a round starts. Add a check: start the round by clicking ▶ Play (and Play Again) with the mouse, then press Escape, in Firefox and Safari as well as Chrome. |
| P2 | minor | Steps 1 and 4 (`pauseGame`) | The HUD stays in the DOM under the pause overlay (z-index 5 below 10), and it comes before `#pause-screen` in DOM order. Shift+Tab from Resume therefore focuses the ⏸ button behind the blurred overlay. That focus is obscured and does nothing (UX32 / WCAG 2.4.11). | In `pauseGame()`, set `hud.inert = true`. Clear it in `resumeGame()` and `startGame()`. Hiding the HUD instead would also work. |
| P3 | minor | Steps 1, 2 and 4 (`#countdown` live region) | `#countdown` is `display:none` while inactive, and `resumeGame()` writes "3" at the same moment it shows the element. A live region that is not in the accessibility tree when its content changes is often not announced, so screen readers tend to miss the first "3" (UX33). | Keep `#countdown` rendered at all times: empty text when inactive, `pointer-events: none`. Toggle its content instead of `display`. Alternatively, show it empty first and write "3" on the next tick. |
| P4 | minor | Step 5 | `KeyP` with Ctrl or Cmd (print) would pause the game and, through `preventDefault`, block the browser's print shortcut. That goes against web conventions (UX53). | Act on P only when none of `ctrlKey`, `metaKey` or `altKey` is pressed. |
| P5 | minor | Tests, E2.2 | A DevTools breakpoint in `update` fires every frame, and moving focus into DevTools triggers the new window `blur` pause, so this check fights the feature it tests. `elapsed` is inside the IIFE, so the console cannot read it directly. | Use a logpoint (for example in `update`: `elapsed`), and compare the last value before pausing with the first value after the countdown. |
| P6 | minor | Whole plan | The plan is 13.6 KB, against a budget of about 10 KB for M. **Context found** repeats line numbers that step 0 already says will be stale after the rebase, and **UX considerations** repeats steps 1, 2 and 7. | Trim **Context found** to the function names and rules, and **UX considerations** to the states and copy. |

## Attacks the plan survived
- Pausing twice, for example `blur` and `visibilitychange` together, or ⏸ pressed while already paused: `pauseGame` only acts from PLAY or COUNTDOWN, so it is idempotent.
- Pausing during the countdown by key, ⏸ tap or tab switch: COUNTDOWN is accepted, `#countdown` is hidden, and `resumeGame` resets `countdownMs`. E4.2, E4.3.
- Time jumps after hiding the tab: rAF stops, `lastT` keeps updating while frozen, and `dt` is clamped to 0.05, so there is no catch-up burst, and `elapsed` and `spawnTimer` advance only in `update`. E2.1, E2.2.
- Countdown boundaries: `countdownLabel` gives "3" for (1000,1500], "2" for (500,1000] and "1" for (0,500], about 1.5 s in total. E4.1.
- E3.5, Enter or Space on a focused End round: the window keydown runs before the native activation, and Enter/Space act only in MENU and OVER, so End round runs and Resume does not.
- Holding Escape or P: `!e.repeat` stops auto-repeat from toggling pause and resume.
- Stuck keys after a focus loss (keyup never arrives): `pauseGame` clears `keys` and `pointerDown`. E2.3.
- Moving the hat while frozen: pointermove is already PLAY-only, `pointerdown` gets the PLAY guard, the overlay covers the canvas, and arrow keydowns only set flags while `update` is skipped. E2.3, E4.4.
- Particles, floats and flash: floats move only in `update`, the particle tail is limited to MENU and OVER, and only the flash fades. Nothing moves in the round itself. E2.1, E4.4.
- End round: `endGame()` handles best, 🏆 (`isBest && score > 0`) and the save flow, and `submitScore` reads the live `score`. E5.1-E5.3 hold.
- Ending through game over: `startGame()` resets the countdown and hides both new elements, so nothing carries over into the next round.
- Window `blur` listener: element blur events do not bubble, so a non-capture window listener fires only when the window really loses focus.
- An alternative design, a `paused` flag instead of new states, is no simpler: `render` and the key handling need the same branching either way.

## Checked and fine
- Classification: M, not security-sensitive (no input, network, storage or dependency change; T1 unchanged), UI-facing. All three are correct.
- One package, WP1 (`index.html`, `docs/ux-guidelines.md`). Its dependency on BUG-001 and BUG-002 is declared through step 0 and D3.
- The UX31 departure (P from the pause controls) is needed for E3.1 combined with E3.2, is declared, and step 7 updates UX31. UX28 and UX29 are updated and the open-question bullet is removed.
- Every example E1.1-E5.3 has a manual check with its values. Under CG50/A5 there are no automated tests, and the pure `countdownLabel` keeps logic testable later.
- CG1, CG3, CG13, CG16, CG32 and CG35 are followed in steps 3 and 4.
- The ⏸ button is the only HUD pointer target, and E1.7 checks that the score and lives pills do not react (UX28, UX35).
- The copy meets UX41-UX43, and the key hint is hidden on touch (UX45).

The UI and code references are at `C:/Projects/bjorndaniel/emoji-in-a-hat/.work/FEAT-001-pause/index.html` (keydown :406, pointer :419-425, render :655, loop :671, startGame :700, endGame :712).

Sources (for the browser behaviour in P1):
- [Mozilla bug 570835](https://bugzilla.mozilla.org/show_bug.cgi?id=570835)
- [Mozilla bug 1740989](https://bugzilla.mozilla.org/show_bug.cgi?id=1740989)
- [WebKit bug 237273](https://bugs.webkit.org/show_bug.cgi?id=237273)
- [WebKit bug 112992](https://bugs.webkit.org/show_bug.cgi?id=112992)

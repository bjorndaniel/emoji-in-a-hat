VERDICT: APPROVED

# Plan review: BUG-001 Keyboard and screen reader access, round 1

**Reviewed:** plan
**Reviewer:** Phoenix (plan-reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| P1 | minor | Summary ("Open question Q1 ... See Escalation"), Step 4 ("depends on Q1", option B), Tests row E2.2 ("the Q1 button (A: Play Again)") | The PM settled the open question (status.md log 18:57). request.md E2.2 now says the game-over screen focuses Play Again. The plan still carries option B (focus Save, a different hint) and points to an escalation that is no longer in the plan. An implementer could read both options as still open. | Drop Q1 and option B. Step 4 focuses `againBtn`. The E2.2 test reads "focus on Play Again". The hint text in step 3 is final. |
| P2 | minor | Step 1 (`isControl`) | The shortcut is blocked only for `button, input, select, textarea, a[href]`. `#leaderboard` (`index.html:295`, CSS `max-height: 220px; overflow-y: auto` at :245) has no focusable children. Once it overflows, Firefox and Chromium (130 and later) put it in the Tab order. With focus on the list, Space starts a new round instead of scrolling it, and Enter restarts too. The AC's literal wording ("button or input") is met, but UX31's intent (never take over a focused element) is not. | Gate the global shortcuts on nothing being focused (`e.target` is `document.body` or `document.documentElement`), or have `isControl` also cover any focused element other than body. Add a manual check: a long leaderboard, Tab to the list, Space scrolls it. |
| P3 | nit | Step 5 | "Note whether `submitBtn` had focus at the start" does not say what that note controls. The step does not say whether a save started with Enter in the name field (E1.5) also moves focus to Play Again or Retry when the save ends. | Say it explicitly: move focus only when the save started from `submitBtn`. A save started from the name field leaves focus where it is. (Or state the other rule.) |

## Attacks the plan survived
- Native activation order: Enter on a focused button fires `click` on keydown and Space fires it on keyup. With the global handler skipping controls and calling `preventDefault` only in the shortcut branch, Save (E1.1), the 🐱 button (E1.2), Play Again and Change emoji each act once and never start a second round.
- Focus left on a hidden overlay button during play (Firefox keeps `activeElement` on an element that becomes `display:none`). Step 2 blurs it in `startGame()`, so Enter and Space during play still do nothing.
- Held or repeated Enter as the last life is lost: the new focus on Play Again restarts at once. Today's global handler does the same in `STATE.OVER`, so this is no regression.
- Enter or Space on the body while a save is still running (Save disabled, focus on the body): a new round starts, and step 5's `state === STATE.OVER` guard keeps the late save result from moving focus during play.
- TDZ (temporal dead zone) and ordering: `againBtn`/`playBtn` are cached at the top of Screens (:697), before `endGame`. `submitScore` and the keydown handler run only after boot, and boot calls `showStartScreen()` after `buildMenu()`.
- E5.3: `showStartScreen()` leaves `selectedEmoji` and the `.selected`/`aria-pressed` state alone, so 🐱 stays selected and focus lands on Play.
- E1.3, E1.4 and E5.2 ("nothing focused") are still reachable after AC2 moves focus. A click on empty panel space moves focus to the body, and the tests say so.
- Mouse user clicks 🐱 and then presses Space: 🐱 is re-selected and no round starts. This is what AC1/E1.2 require (a focused button keeps the key). Enter on Play still works, because focus starts there.
- E5.4: `.btn.secondary` overrides everything accent-coloured in `.btn` (:152-166): `color`, `background`, `border`, `box-shadow` and the hover shadow. It uses only `--glass` and `--glass-border`, which exist in `:root` (:9-10).
- E4.1 counts: `EMOJIS` has 24 entries (:309), so "the other 23 emojis and Random" is correct. Applying class and ARIA in one helper keeps them from disagreeing.
- E4.2/E4.3: `role="img"` is needed for `aria-label` on a `div`. `startGame()` calls `renderLives()`, so "Lives: 3 of 3" is set before the HUD shows.
- T3/TB3: the "you" span is a static literal, and names still go through `escapeHtml` (:748). Security-sensitive `no` holds.

## Checked and fine
- The plan's line references match the worktree: keydown handler :406-413, `outline: none` :226, `.btn` :152, `.lb li.me` :254, the Play Again listener :834-838.
- UX11: step 7 moves the touched `#ffd86f` literal in `.name-row input:focus` to `--accent`. Untouched literals stay as they are.
- Step 11 removes the right Open-question bullets in docs/ux-guidelines.md (:84, :85, :89, :90) and adds the token to the Sources row (:13).
- README has no control text, so no README change is needed (CG63).
- Classification: M, not security-sensitive, UI-facing yes; one WP with exclusive files. All appropriate.
- Tests cover every example. The regression for E1.1 and E1.2 runs on the base commit first.

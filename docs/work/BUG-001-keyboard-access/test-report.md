<!-- Saved verbatim by Zelda (PM) from Lara (tester) r1 final response; the tester did not write this file. -->
RESULT: PASS (round 1)
ACs verified: 5/5. I checked them in headless Chrome 159 over the DevTools protocol, using real key events and a scratch copy of index.html with a test hook. That copy is outside the worktree, at C:\Users\elici\AppData\Local\Temp\claude\s\279990285644\scratchpad\test.html. The plan's manual checks were not done in Firefox. I did not run `swa start`, so there was no live API.
- AC1:
  - E1.1: Enter on a focused Save did not restart the round. The screen stayed on game over and the button changed to "Retry", because the API was offline.
  - E1.2: Space on the focused 🐱 selected it, and the start screen stayed. Enter on the focused 🐱 did the same. Only that emoji button had `aria-pressed="true"`.
  - E1.3 and E5.2: Enter with nothing focused on game over started a new round.
  - E1.4: Space with nothing focused on the start screen started a round with 🐱.
  - During play, Enter did nothing.
  - E1.5: not run separately. The code still saves from the name field; the new `isControl` check makes the global handler ignore it.
- AC2:
  - E2.1: focus was on Play at page load.
  - E2.2: focus was on Play Again when game over opened.
  - Not run: focus after a successful save, which needs the API.
- AC3:
  - E3.1: the name field's `aria-label` is "Your name".
  - E3.2: checked in the CSS only (`outline: 2px solid var(--accent); outline-offset: 2px` on `:focus-visible`). I did not Tab into the field to confirm it renders.
- AC4:
  - E4.1: at load only Random had `aria-pressed="true"`, and after selecting 🐱 only 🐱 did.
  - E4.2 and E4.3: `#lives` has `role="img"`. Its label was "Lives: 3 of 3" at round start and "Lives: 1 of 3" after losing lives.
  - E4.4 and E4.5: only the player's own leaderboard row contains `<span class="you">you</span>`, and the other row has none.
- AC5:
  - E5.1: Play Again started a new round.
  - E5.3: Change emoji opened the start screen with 🐱 still selected and focus on Play.
  - E5.4: Change emoji has no gradient, a glass fill (`rgba(255,255,255,.12)`) and a 1px glass border.
  - E5.5: the hint reads "Press Enter or Space to play again", which matches what the keys do.
Suite: the plan has no automated tests (A5, CG50), and the repo has no package.json, lint, typecheck or build. The inline script is syntax-checked and loads and runs in Chrome with no errors.
Tests added: 0 (manual and CDP checks only; nothing was written to the worktree)
Breaks: not run, because there are no automated tests to catch them.
Failures: none
Pre-existing failures: none

## Round 2
RESULT: PASS

Scope: Q1 (reviews/qa-r1.md). Other ACs keep their round 1 result; round 1 checks (E1.1-E1.4, E2.x, E3.1, E4.x, E5.x) were not repeated. Q2 is fixed in code (`MAX_LIVES` now at index.html:349, `let lives = MAX_LIVES`).

Method: headless Chrome 159 over CDP, real key events, a scratch copy of the current index.html (outside the worktree) with a test hook and a stubbed POST `fetch` (success, 429, rejected).

| Q1 item | Case | Focus afterwards |
|---|---|---|
| 1 | Save button + Enter, success | Play Again, button "Saved ✓" |
| 1 | Save button + Enter, 429 | Save button (shows "Retry") |
| 1 | Save button + Enter, network failure | Save button (shows "Retry") |
| 1 | Save via click without focus on it, success/429/fail | stays on Play Again (focus from game over) |
| 2 | E1.5 name field + Enter, success/429/fail | stays in the name field in all three; saved or "Retry" as expected |
| 2 | Enter with nothing focused while a save is in flight | no new round (state stays game over) |
| 3 | E3.2 Tab into name field | `:focus-visible` true, outline solid 2px rgb(255,216,111), offset 2px |
| 4 | Play: Space and Enter | nothing; still playing, focus on body |
| 4 | Play: ArrowRight held, then A held | hat x 382 -> 684 -> 80 (moves) |
| 5 | Firefox | NOT RUN: Firefox is not installed here and I may not install tools. |

Observation (no change needed): if the user moves focus away while a save started from the button is in flight, focus still jumps to Play Again/Save on completion.

Suite: no automated tests, lint, typecheck or build exist (A5, CG50). Tests added: 0. Breaks: not run (no automated tests).
Failures: none. Pre-existing failures: none.

## Round 3
RESULT: PASS

Scope: Q1 item 5 (reviews/qa-r2.md), Firefox, per D2. Other ACs keep their round 1 and 2 results.

Method: Playwright Firefox 162.0 (headless, real key and mouse events), a scratch copy of the current index.html outside the worktree with a test hook, served at a fake http origin with `/api/scores` stubbed (success, 429, aborted, slow). No file in the worktree changed.

| Case | Result in Firefox |
|---|---|
| E2.1 load; Enter | focus on `play-btn`; Enter starts a round, focus on body |
| Play: Space, Enter | nothing; round continues. ArrowRight held: round still running, no errors |
| E2.2 game over | focus on Play Again |
| Save button + Enter: success / 429 / network failure | Play Again ("Saved ✓") / Save button ("Retry") / Save button ("Retry") |
| E1.5 name field + Enter: success / 429 / failure | focus stays in name field in all three; "Saved ✓" / "Retry" / "Retry"; still game over |
| E1.1 Tab from name field, Enter | Tab lands on Save; saved, still game over |
| E4.4 / E4.5 | rows `[Bob, Me]` have "you" flags `[0, 1]` |
| E1.3 / E5.2 click empty space, Enter | new round |
| E1.2 Space and Enter on an emoji button | selected (one `aria-pressed=true`), start screen stays |
| E1.4 start screen, nothing focused, Space | round starts |
| E5.1 / E5.3 | Play Again starts a round; Change emoji opens start screen, selection kept, focus on Play |
| E4.2 / E4.3 | "Lives: 3 of 3", "Lives: 2 of 3", "Lives: 1 of 3" |
| E3.1 / E3.2 | aria-label "Your name"; `:focus-visible` true, solid 2px rgb(255, 216, 111), offset 2px |
| E5.4 / E5.5 | Change emoji: no gradient, `rgba(255,255,255,.12)` fill, 1px border; hint "Press Enter or Space to play again" |
| Enter with nothing focused during a slow save | no new round (stays game over) |

Not run in Firefox: a screen reader (the name and label attributes were read from the DOM). Nothing differs from Chrome.
Suite: none exists (A5, CG50). Tests added: 0. Breaks: not run (no automated tests). Failures: none. Pre-existing failures: none.

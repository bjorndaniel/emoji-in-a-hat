# Plan: BUG-001 Keyboard and screen reader access

| | |
|---|---|
| **ID** | BUG-001 |
| **Type** | BUG |
| **Status** | implemented 2026-12-16 |
| **Size** | M — one file (`index.html`, ~100 lines) plus a doc update, but five behaviours (key handling, focus, ARIA state, a new button) to get right together |
| **Security-sensitive** | no — no new input, network call, storage or dependency; names stay escaped (T3) |
| **UI-facing** | yes — changes keyboard and focus behaviour, adds a button, a label, ARIA state and the "you" marker |
| **Opened** | 2026-12-16 |
| **Plan round** | 1 |

## Summary
Root cause: the window `keydown` handler (`index.html:409-412`) treats Enter/Space as start/restart for every target except the name input, and calls `preventDefault()`, so focused buttons never get their native activation. The fix: a small `isControl(el)` check makes the global shortcuts act only when no button or input has focus. Focus moves to the primary button when an overlay opens, and back to a sensible button after a save. The name field gets an `aria-label` and an accent outline. The emoji picker gets `aria-pressed`, the lives get `role="img"` with "Lives: N of 3", and your own leaderboard row gets a "you" tag. Play Again now starts a new round at once (D1), and a new secondary **Change emoji** button opens the start screen.
- Choices: one accent token `--accent` (#ffd86f) in `:root` for the new focus outline and "you" tag (UX11). A `.btn.secondary` modifier styled with the glass tokens. Game-over hint: "Press Enter or Space to play again".
- **Open question Q1:** the game-over screen focuses Play Again (the panel's primary button) or Save (E2.2). See Escalation. Only step 4 and the hint depend on it.
- WP1 (single package): `index.html` and `docs/ux-guidelines.md` (removes the open-question bullets this item resolves).
- Security: no new input or dependency. Leaderboard names still go through `escapeHtml`.
- UX: follows UX1, UX5, UX11, UX21-23, UX25, UX31-33, UX42. No new pattern.

## Context found
- `index.html`: the keydown handler (:406-413), `startGame` (:700), `endGame` (:712), `renderLives` (:648), `renderLeaderboard` (:738), `submitScore` (:768), `buildMenu` and the grid click handler (:806-831), Play/Play Again listeners (:833-838), name input styles (:218-228, `outline: none` :226), `.btn` (:152), `.lb li.me` (:254).
- `docs/ux-guidelines.md`: UX1, UX5, UX11 (colours as `:root` tokens, no new literals), UX12 (accent marks your own things), UX14 (no uppercase except section labels), UX21 (one primary `.btn` per panel, secondary = glass fill and border), UX22, UX23, UX25, UX31, UX32, UX33, UX38 (native elements), UX42 (sentence case). Its **Open questions** list these defects.
- `docs/coding-guidelines.md`: CG1, CG2, CG4 (kebab-case ids/classes), CG12 (all code in the IIFE), CG13 (section DOM lookups at the top), CG16 (named constants), CG17 (functions under ~40 lines), CG20a, CG32 (DOM text via `textContent`/`escapeHtml`), CG35 (new state reset in `startGame`), CG50/CG51 (no automated tests, logic in parameterised functions, manual checks listed). `.editorconfig`: LF, 2 spaces.
- `docs/architecture.md`: A3 (single `index.html`, no framework), A5 (no tests).
- Decision D1 (`status.md`): Play Again = Enter/Space = new round with the same emoji; secondary Change emoji opens the start screen.
- No README text describes the controls, so no README change (CG63).

## Work packages
| WP | Scope | Size | Files (exclusive) | Depends on |
|----|-------|------|-------------------|------------|
| WP1 | Key handling, focus, ARIA, Change emoji, doc update | M | `index.html`, `docs/ux-guidelines.md` | — |

## Steps
### WP1
1. **Global shortcuts yield to controls (AC1)** — `index.html`, Input section. Add `isControl(el)`: true when `el` is an Element that matches `button, input, select, textarea, a[href]`. In the keydown handler, replace `e.target !== nameInput` with `!isControl(e.target)`; keep the `preventDefault()` only in the shortcut branch. Native Enter/Space activation then works on every button, and the name field keeps its own Enter handler (:800). FEAT-001 reuses `isControl` for Escape/P.
2. **No focus left on hidden overlays** — `startGame()`: blur the active element if it is inside an overlay (`.overlay`), so a key press during play never reaches a hidden button. Pressing Enter/Space on the body then does nothing during play, as now.
3. **Screens and Change emoji (AC5, AC2)** — HTML: after `#again-btn`, add `<button class="btn secondary" id="change-emoji-btn">Change emoji</button>`. Hint (:297) becomes "Press Enter or Space to play again" (E5.5). Screens section: cache `playBtn`, `againBtn` and `changeEmojiBtn` at the top. Add `showStartScreen()`: hide the game-over overlay, show the start screen, set `state = STATE.MENU`, focus `playBtn`. Listeners: `againBtn` → `startGame`; `changeEmojiBtn` → `showStartScreen` (replaces :834-838). Boot: call `showStartScreen()` after `buildMenu()` (E2.1). The selected emoji is untouched (UX5, E5.3).
4. **Focus on game over (AC2, depends on Q1)** — at the end of `endGame()`, focus `againBtn` (option A). With option B: focus `submitBtn`, and the hint in step 3 becomes "Press Enter to save your score" instead.
5. **Focus after saving** — `submitScore()`: note whether `submitBtn` had focus at the start. Disabling it moves focus to the body. When the save ends and `state === STATE.OVER`: on success focus `againBtn`; on 429 or failure (`Retry`) focus `submitBtn`. Put this in a small helper so `submitScore` stays under ~40 lines (CG17).
6. **Secondary button style (E5.4)** — CSS `.btn.secondary`: `color: inherit`, `background: var(--glass)`, `border: 1px solid var(--glass-border)`, no shadow, `margin-top` from the existing spacing values. Its `:hover` drops the pink shadow. No new literal colours (UX11).
7. **Name field (AC3)** — add `aria-label="Your name"` to `#name-input`. Add `--accent: #ffd86f` to `:root`. In `.name-row input`, remove `outline: none`; `:focus` uses `border-color: var(--accent)`; add `.name-row input:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }`.
8. **Emoji picker state (E4.1)** — `buildMenu()`: give every button `aria-pressed` ("true" for Random, "false" for the rest). Move the selection in the click handler to `selectEmojiButton(grid, btn)`: it sets the `selected` class and `aria-pressed` on all buttons, so class and ARIA never disagree. CSS unchanged.
9. **Lives (E4.2, E4.3)** — add `const MAX_LIVES = 3` to the Game state section and use it in `startGame()` and `renderLives()`. `#lives` gets `role="img"`, because `aria-label` is ignored on a plain `div`. `renderLives()` sets `aria-label` from `livesLabel(lives, MAX_LIVES)`, which returns `"Lives: " + Math.max(0, lives) + " of " + max`.
10. **Your own row (E4.4, E4.5)** — `renderLeaderboard()`: for `mine` rows, add `<span class="you">you</span>` between `.nm` and `.sc` (static text, so no escaping is needed). Other rows get none. CSS `.lb .you`: `color: var(--accent)`, `font-weight: 700`, `flex: none`. No uppercase (UX14). Keep the `.me` accent.
11. **Guidelines doc** — `docs/ux-guidelines.md` **Open questions**: remove the bullets this item resolves (key handler, Play Again, name input label/outline, picker/own row/lives). Add a bullet saying the game-over result is not yet announced as a whole (UX33). Add `--accent` to the Sources row's token list. Add a **Revisions** line for BUG-001.

## Tests
No automated tests (A5, CG50). The Tester runs these manual checks in a current Chromium browser and in Firefox, by opening `index.html` (the leaderboard can be offline, except for E1.1 and E4.4, which need `swa start` with Azurite). A screen-reader check uses NVDA or Narrator, or the browser's accessibility tree. Regression: E1.1 and E1.2 fail on the base commit (a round starts), so the Tester runs them there first.
| AC | Test | Type | WP |
|----|------|------|----|
| AC1 | E1.1: game over, Tab to Save, Enter → the score is saved ("Saved ✓"), still on game over | manual | WP1 |
| AC1 | E1.2: start screen, Tab to 🐱, Space → 🐱 selected, start screen stays | manual | WP1 |
| AC1 | Also: Tab to 🐱, Enter → selected, no round | manual | WP1 |
| AC1 | E1.3 / E5.2: game over, click empty panel space (body focus), Enter → new round with the same emoji | manual | WP1 |
| AC1 | E1.4: start screen, click empty space, Space → round starts with the selected emoji | manual | WP1 |
| AC1 | E1.5: type a name in the field, Enter → saved | manual | WP1 |
| AC1 | Also: during play, Enter and Space do nothing; arrows/A·D still move the hat | manual | WP1 |
| AC2 | E2.1: load the page → focus on Play; Enter starts a round | manual | WP1 |
| AC2 | E2.2: lose all lives → focus on the Q1 button (A: Play Again) | manual | WP1 |
| AC2 | Also: Save succeeds → focus on Play Again; Save fails (API offline) → focus on Retry | manual | WP1 |
| AC3 | E3.1: the accessibility tree / screen reader gives the name field the name "Your name" | manual | WP1 |
| AC3 | E3.2: Tab into the name field → 2px gold outline with an offset | manual | WP1 |
| AC4 | E4.1: select 🐱 → its `aria-pressed="true"`, the other 23 emojis and Random "false"; at load only Random is "true" | manual | WP1 |
| AC4 | E4.2: miss one, then another → `#lives` named "Lives: 2 of 3", then "Lives: 1 of 3" | manual | WP1 |
| AC4 | E4.3: new round → "Lives: 3 of 3" | manual | WP1 |
| AC4 | E4.4 / E4.5: save a score → your row shows the accent and "you"; other rows have no "you" | manual | WP1 |
| AC5 | E5.1: play with 🐱, game over, click Play Again → new round with 🐱 | manual | WP1 |
| AC5 | E5.3: click Change emoji → start screen, 🐱 still selected (`aria-pressed="true"`), focus on Play | manual | WP1 |
| AC5 | E5.4: Change emoji has the glass fill and border, not the gradient | manual | WP1 |
| AC5 | E5.5: the hint text matches the result of E1.3 and E2.2 | manual | WP1 |

## Security considerations
- No trust boundary changes. TB3 (API → DOM) is touched only by adding a static "you" span. Names still go through `escapeHtml` (CG32), so T3 stays mitigated. No other threats apply.
- No new input, network call, `localStorage` key, secret or dependency (CG42). The security model needs no update.

## UX considerations
- Screens: start screen (focus on Play when it opens, picker state exposed), HUD (lives named), game over (focus per Q1, a new secondary button, the hint, the "you" row, focus after Saving…/Saved ✓/Retry, UX24). The loading, empty and offline leaderboard states are unchanged.
- Keyboard: Tab order on game over: name → Save → Play Again → Change emoji. Enter/Space act on the focused control. Global shortcuts apply only with no control focused (UX31). Focus stays visible: the browser default on buttons, the accent outline on the field (UX32).
- Text: "Change emoji", "you", "Lives: N of 3", "Your name", hint "Press Enter or Space to play again" (UX41-43). "Play Again" stays (UX42).

## Risks and rollback
- On page load, a mouse user may see the browser's focus ring on Play, because focus is moved by script. This is acceptable under UX32 and is the cost of UX31.
- Browsers differ when a focused button is disabled. Step 5 sets the focus explicitly at the end of a save, so the result does not depend on the browser.
- Rollback: revert the item's commit. There is no data or stored-state change.

## Out of scope
- Zoom, reduced motion, contrast, small screens, fonts, touch hints and offline wording (BUG-002). Pause (FEAT-001).
- Announcing the game-over result as a whole (UX33's "heading and score readable" beyond focus in the panel). It is not in this request's ACs. Step 11 adds it to the guidelines' open questions.

## Revisions

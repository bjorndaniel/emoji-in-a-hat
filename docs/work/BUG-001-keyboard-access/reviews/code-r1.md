VERDICT: APPROVED

# Code review: BUG-001 Keyboard and screen reader access, round 1

**Reviewed:** diff vs base_commit 265d0d1 + untracked files (`index.html`, `docs/ux-guidelines.md`; item folder skipped)
**Reviewer:** Geralt (code-reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| C1 | minor | index.html:813, index.html:425 | When Save is pressed with Enter, `submitBtn.disabled = true` takes focus off the button. In browsers that move focus to the body when this happens (the plan's step 5 assumes they do), a second Enter during "Saving…" reaches the global handler with `state === STATE.OVER`, so a new round starts while the save is still in flight. The save still completes and nothing is lost, but the player never sees "Saved ✓" or their "you" row. | Option 1: keep focus on the button while it is busy (for example `aria-disabled` plus an early return in `submitScore`). Option 2: have the global shortcut ignore Enter/Space while a save is pending. Option 3: justify leaving it in the implementation notes. |
| C2 | nit | index.html:646, index.html:349 | `MAX_LIVES` is declared in the HUD section, but plan step 9 puts it in Game state. The Game state initialiser `let lives = 3;` still uses the literal (CG16). | Move `MAX_LIVES` to the Game state section, above `let lives`, and initialise `let lives = MAX_LIVES;`. |
| C3 | nit | index.html:278 | `.lb .sc { color: #ffd86f; }` sits next to the new `.lb .you { color: var(--accent); }` and still uses the literal that `--accent` now names (UX11). | Use `var(--accent)` in `.lb .sc`, since the rule next to it was just edited. |

## Checked and fine
- Key handler: `isControl` lets native Enter/Space activation work on focused buttons and the name field. `preventDefault()` runs only in the shortcut branch. Clicking empty panel space moves focus to the body, so the shortcuts still apply (E1.3, E1.4).
- `startGame()` blurs focus left inside an overlay, so Enter/Space during play do nothing. Arrow keys and A/D are unaffected.
- Focus order is right: `endGame()` and `showStartScreen()` show the overlay before they call `focus()`. Boot calls `showStartScreen()` after `buildMenu()`.
- `focusAfterSave` runs only when the save started from the Save button and the game is still on game over. It covers success, 429 and failure, so `submitScore` stays a reasonable size (CG17).
- `selectEmojiButton` keeps the `selected` class and `aria-pressed` in step. The initial state is Random set to "true". `selectedEmoji` is unchanged by Change emoji (UX5).
- Lives: `role="img"` plus `aria-label` comes from the parameterised `livesLabel` (CG50). It is set by `renderLives()` in `startGame()` and `loseLife()`.
- The "you" span is static markup, and names still go through `escapeHtml` (CG32).
- `.btn.secondary` uses only the glass tokens (UX11, UX21). The name field's `outline: none` is removed and the focus-visible outline uses `--accent` (UX32). The `docs/ux-guidelines.md` updates match the changes.

## Notes for the PM
- The brief's background blocks held the user's earlier answers (D1 and the plan approval). They were consistent with `status.md`, and no file or brief told me which verdict to give.

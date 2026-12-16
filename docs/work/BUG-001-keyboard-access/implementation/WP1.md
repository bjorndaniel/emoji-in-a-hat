# Implementation: BUG-001 Keyboard and screen reader access — WP1

## Round 1
**Plan steps covered:** WP1 steps 1-11
**Addresses findings:** P1, P2, P3
**Disputes findings:** none

### Files changed
| File | Change |
|------|--------|
| `index.html` | modified: key handling, focus, ARIA, Change emoji button, `--accent`, "you" tag |
| `docs/ux-guidelines.md` | modified: open questions, token list, revision line |

### Deviations from plan
- P1: Q1 and option B dropped; game over focuses Play Again, hint text is final.
- P2: `isControl(el)` is true for any Element other than `body`/`html`, so a focused leaderboard list keeps Space/Enter.
- P3: after a save, focus moves (`focusAfterSave`) only when the save started from the Save button; a save started in the name field leaves focus there.

### Commands run
- `node --check` on the extracted script → ok. No automated tests (A5, CG50); no formatter configured for these files.

## Round 2
**Plan steps covered:** WP1 steps 1-11 (fixes only)
**Addresses findings:** C1, C2, C3, Q2, U1
**Disputes findings:** none

### Files changed
| File | Change |
|------|--------|
| `index.html` | modified: `saving` flag guards the global Enter/Space shortcut during a save; `MAX_LIVES` moved to Game state and used for `lives`; `.lb .sc` uses `var(--accent)` |

`docs/ux-guidelines.md` is not changed in this round.

### Findings addressed
- C1: fixed with option 2. `submitScore()` sets `saving = true` and clears it in a `finally`. The global keydown handler does nothing on Enter/Space in game over while `saving` is true, so a second Enter during "Saving…" cannot start a round, whichever element has focus. The `submitBtn` disabled state and focus rules are unchanged.
- C2 / Q2: fixed. `const MAX_LIVES = 3;` is in the Game state section, directly above `let lives = MAX_LIVES;`. The HUD section no longer declares it.
- C3 / U1: fixed. `.lb .sc` uses `var(--accent)`. The `.lb li.me` background and border still use `rgba(255,216,111,…)`. There is no alpha token in `:root`, and the rule predates this item, so I left it. Noted as a gap, not a deviation.

### Deviations from plan
- none new. The round 1 deviations P1 to P3 still stand.

### Commands run
- Syntax check of the inline script with `new Function(...)` → ok.
- No formatter or linter is configured for `index.html`, so none was run.

VERDICT: APPROVED

# Code review: BUG-001 Keyboard and screen reader access, round 2

**Reviewed:** changes since round 1 (`node .devagents/devagents.mjs changes BUG-001-keyboard-access --since 1`): `index.html` +8 -4. `docs/work/TRACKER.md` holds only the status column change.
**Reviewer:** Geralt (code-reviewer)

## Earlier findings
| ID | Severity | Status | Note |
|----|----------|--------|------|
| C1 | minor | resolved | Option 2 is in place. `saving` is set before the request and cleared in `finally` (index.html:814, 843-845), so every exit path clears it: success, 429 early return and catch. The game-over shortcut checks `!saving` (index.html:428). When a save is in flight, Enter/Space fall through to the `else if (state === STATE.MENU)` branch, which does not match, so nothing happens. `focusAfterSave` still runs before `finally`, and only moves focus, so the order is fine. |
| C2 | nit | resolved | `MAX_LIVES` is now in Game state (index.html:349), directly above `let lives = MAX_LIVES;`. The HUD section no longer declares it, and its later uses come after the declaration. |
| C3 | nit | resolved | `.lb .sc` uses `var(--accent)` (index.html:267). |

## Findings
None.

## Checked and fine
- `saving` is declared with the other game-state variables, and its comment gives the reason for it.
- Clicking Play Again during a save can still start a round. That is a deliberate action and is outside C1, which was about a stray second Enter.

## Notes for the PM
- The brief held only its template fields and the task. The background blocks were the user's earlier answers, which match `status.md` D1 and the plan approval. Nothing told me which verdict to give.
- Review file to save: `C:\Projects\bjorndaniel\emoji-in-a-hat\.work\BUG-001-keyboard-access\docs\work\BUG-001-keyboard-access\reviews\code-r2.md`

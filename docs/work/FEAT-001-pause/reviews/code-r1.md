VERDICT: APPROVED

# Code review: FEAT-001 Pause and end round, round 1

**Reviewed:** the diff against base_commit a5147fb, plus the untracked files. The untracked files are only the item folder, which I skipped.
**Reviewer:** Geralt (code-reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| C1 | minor | index.html:520-524 | `pointerdown` now does nothing outside PLAY, so `pointerDown` stays false for a finger placed during the countdown. A touch player who rests a finger on the canvas during 3-2-1 and drags once play resumes gets no movement until they lift and touch again. This is because `pointermove` (line 527) needs `pointerDown` for non-mouse pointers. The plan's goal for E2.3 (no jump when the countdown ends) only needs the target to be skipped. | In COUNTDOWN, set `pointerDown = true` but do not call `setTargetFromClient`. For example: `if (state !== STATE.PLAY && state !== STATE.COUNTDOWN) return; pointerDown = true; if (state === STATE.PLAY) setTargetFromClient(e.clientX);`. Or record in the implementation notes why re-touching is acceptable. |
| C2 | nit | index.html:837-838, 901-902 | The focused element is blurred in two ways: `startGame` checks `active.closest(".overlay")` and `resumeGame` checks `active !== document.body`. They do the same job with different conditions. | Optionally use one condition, or a small shared helper. |
| C3 | nit | index.html:493-496 | The comment on `allowsPauseKey` does not mention the `el.closest(".hidden")` case (focus left on an element inside a hidden overlay). That case is the non-obvious part (CG60). | Optionally add it to the comment. |

## Checked and fine
- State transitions: `pauseGame` runs only from PLAY or COUNTDOWN, and `resumeGame` and `endRound` only from PAUSE. `visibilitychange` and `blur` never resume. `window` `blur` fires only when the window itself loses focus (element blur does not bubble), so the `active.blur()` in `resumeGame` does not pause the game again.
- Freeze: `update` runs only in PLAY, and the particle tail is limited to MENU and OVER, so emojis, particles, floats, `elapsed` and the spawn timer all freeze. `dt` is clamped to 0.05, so the countdown takes at least 1.5 s of real time and a tab coming back from hidden does not skip it.
- Countdown labels: 1500 gives "3", 1000 gives "2", 1 gives "1", and 0 or below returns to PLAY. `setCountdownText` writes only when the text changes, so the live region announces each number once.
- Keys: Enter and Space are still limited to MENU and OVER when nothing is focused, so a focused Resume or End round keeps its native activation. Escape and P with `e.repeat` are ignored. Ctrl, Meta or Alt+P is ignored. P typed into the name field on game over does nothing.
- Order of definitions: `isPauseControl` and the Pause-section consts are used in the keydown handler before their declaration, but only when the handler runs, which is after the script has finished, so there is no TDZ error.
- `hud.inert` is set while paused and cleared in `resumeGame`, `endRound` and `startGame`. `startGame` also resets `countdownMs`, the countdown text and the pause screen (CG35).
- End round goes through the unchanged `endGame()`: best score, 🏆, save flow and focus on Play Again all behave as before.
- Coding rules: CG1, CG3, CG4, CG12, CG13, CG16, CG17, CG32 and CG62 are met. `git diff --check` is clean. `inert` is supported by evergreen browsers (CG38). The focus ring is the browser default, with no `outline: none` (UX32).

## Notes for the PM
- The brief carried copied coordinator-session context (the user's earlier answers and plan approvals). I treated it as background only. My findings come from the code.

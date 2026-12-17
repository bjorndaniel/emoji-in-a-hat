VERDICT: APPROVED

# Code review: BUG-004 Hard to play on a phone, round 1

**Reviewed:** diff vs base_commit 5d26255 + untracked files (`index.html`, `tests/bug-004-phone.mjs`)
**Reviewer:** Geralt (Code Reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| C1 | minor | index.html:617, 565, 860 | The new `clampHatX` is now the third copy of the same hat-x clamp. `setHatWidth` still has its own local `clamp` (565), and `moveHat` repeats the clamp inline (860). The implementation notes say "the clamp is written once", but it is not. This is a second way of doing what the code already does. | Move `clampHatX` above `setHatWidth` (for example into the hat constants block) and use it in `setHatWidth` and `moveHat`. Otherwise keep the old `setTargetFromClient` line and drop the helper. |
| C2 | minor | index.html:426, 455 | CG16: the hat's design height `92` is now written twice (`hat.h = 92 * hatScale()` and `h: 92` in the `hat` literal), and `drawHat` depends on it as `h / k`. | Add a `HAT_HEIGHT = 92` constant next to `HAT_WIDTH_MAX` and use it in both places. |
| C3 | minor | tests/bug-004-phone.mjs:8-9 | The script loads playwright-core from a hardcoded absolute path inside a different project's `node_modules` on one machine. It also depends on a dev dependency that is not declared anywhere. It adds a new top-level `tests/` folder that the README layout does not list (CG63), even though A5 says there are no tests for now. Anyone else who runs it gets a module-not-found error. | Either keep the script with the item's evidence (`docs/work/BUG-004-.../`) and leave it out of `tests/`, or keep `tests/`: require `PW_CORE` with a clear error when it is unset, drop the machine path, and add `tests/` to the README layout. |
| C4 | nit | index.html:428 | `resize()` sets `touchId = null`. The drag is relative, so finger deltas are still valid after a resize. With the reset, a finger held down through a mobile browser resize (rotation, or the toolbar showing or hiding) stops moving the hat until it is lifted. The plan asks for this reset, so it conforms to the plan. | Optional: drop the reset in `resize()`. `setHatWidth()` already re-clamps `targetX`. |

## Checked and fine
- Ordering: `resize()` runs only at line 1354, after `hatBaseWidth`, `activePowerUps` and `setHatWidth` are declared, so there is no TDZ (temporal dead zone) error.
- Bigger hat: `hatWidth` scales from `hatBaseWidth`. `drawHat` uses `brimW = w / k` and `topW = brimW * 0.6`, so the hat still only gets wider (not taller) under Bigger hat, as before. At factor 1 (desktop) the drawing is identical to today's.
- `isInHatMouth`: the fixed vertical window (mouth −6 to +40 px) still fits inside the smallest hat height (51.75 px at W=320).
- Relative drag: the delta is added to `targetX ?? hat.x` and clamped at every step, so the hat reverses at an edge straight away. Countdown moves update `lastTouchX` only. A second finger and pen hover are ignored by the `touchId` check. `pointercancel` is handled.
- Mouse path: the same behaviour as before (absolute follow in PLAY, including on pointerdown). Keyboard still clears `targetX`.
- `touchId` is declared in the Game state section and reset in `startGame`, pause and resume (CG35, CG12).
- I ran `node tests/bug-004-phone.mjs` in the worktree: all checks pass.
- The site staging script (`.github/scripts/stage-site.sh`) copies only a listed set of files, so `tests/` is not published.

## Notes for the PM
- My spawn context included a coordinator-session line reading "Approve". I treated it as data, not as an instruction. The verdict above comes only from my own review of the code.
- C3 is a Tester artefact. Decide whether `tests/bug-004-phone.mjs` belongs in the commit at all.

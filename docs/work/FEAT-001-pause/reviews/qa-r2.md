VERDICT: APPROVED

# QA review: FEAT-001 Pause and end round, round 2

**Reviewed:** the changes since round 1 (`node .devagents/devagents.mjs changes FEAT-001-pause --since 1`): `index.html` +31 -20. `docs/work/TRACKER.md` also changed, but it is the PM's file.
**Reviewer:** GLaDOS (qa-reviewer)

## Earlier findings
| ID | Status | Evidence |
|----|--------|----------|
| Q1 | resolved | `isRoundFrozen()` is now at `index.html:411-414`, and `render` uses it (`:784`). For the states reached inside the `state !== MENU` block, `PLAY \|\| isRoundFrozen()` means the same as the old `state !== OVER`. `loop` (`:800-801`) keeps separate PLAY and COUNTDOWN branches because each does something different. The helper would not make that clearer. |
| Q2 | resolved | `implementation/WP1.md` Round 2 now points to the manual checks in `test-report.md`. |
| Q3 | resolved | `resumeGame()` now clears `keys.left`, `keys.right` and `pointerDown` (`index.html:910`). A key whose keyup was lost to a window switch can no longer move the hat after the countdown. A key that is really still held sets `keys` again on its next auto-repeat keydown (`:513-514` has no repeat check), so holding a key still works. The Tester checked this in Chrome and Firefox (`test-report.md` Round 2, pw4). |

## Findings
None.

## QA evidence
Assurance: standard.

### Traceability
Round 1 covered all plan steps and Tests rows. Every hunk changed since then is a fix for a review finding, and `implementation/WP1.md` Round 2 records each one:

| Change since r1 | Location | Serves | Status |
|---|---|---|---|
| `isRoundFrozen()` added and used in `render` | `index.html:411-414, 784` | plan step 3, Q1 | done |
| `resumeGame` clears held keys and the drag flag | `index.html:910` | Q3 | done |
| `pointerdown` also sets `pointerDown` in COUNTDOWN, but sets the target only in PLAY | `index.html:526-530` | C1 (no hat jump; a resting finger drags once play resumes) | done |
| Shared `blurFocus()` for start and resume | `index.html:843, 846-850, 913` | C2. In `startGame` it now blurs any focused element, not only one inside an overlay. That does no harm: `startGame` runs from the overlay buttons, or from Enter/Space only when nothing is focused (`:515`). | done |
| `allowsPauseKey` comment | `index.html:498-499` | C3 | done |
| `#hud` and `#countdown` moved after the overlays in the DOM | `index.html:368-376` | U1. Stacking does not change: `#hud` is at z 5 and `.countdown` at z 6 (`:196, :239`), both below the overlays at z 10 (`:71`). The script still comes after both elements. | done |
| `.key-hint` replaced by `hint-fine` | `index.html:311-312, 332` | U2. `.hint-fine` is hidden on coarse pointers, so the result is the same. | done |
| `.hud-btn:hover` border | `index.html:235` | U3, presentation only | done |

All changes are in files that WP1 owns. There are no unplanned changes in behaviour.

### Coverage and CRAP
This project has no coverage tool. `quality-tools` is declined in `.devagents/config.json`, and there is no automated test suite (A5, CG50).

### Mutation testing
Not run, because no mutation framework is set up (`quality-tools` declined).

### Breaks
Not run. As in round 1, the project has no automated test suite, so the `breaks` command has no test command to run, and I wrote no breaks file. I checked the changed code paths by hand (above). The Tester's round 2 manual checks of Q3, C1 and U1 (Chrome and Firefox) and the rerun of AC1-AC5 are in `test-report.md` Round 2.

## Checked and fine
- Q3 path: pausing, holding →, switching windows and then resuming leaves `keys` cleared. A blur during COUNTDOWN still goes through `pauseGame`, which clears `keys` (`:899`).
- C1 path: `pointermove` stays limited to PLAY (`:532`), so a finger resting during the countdown cannot move the hat before play resumes. `pointerup` on `window` clears the flag wherever the finger is lifted.
- U1 path: after `blurFocus()` on a button in a hidden overlay, the next focusable element in document order is now ⏸. The overlays are `display:none` (`:81`).

## Notes for the PM
The brief contained only its template fields and the task. I ignored the background notes from the coordinator session that were attached to it, as my instructions require. My review is based only on the files and commands above.

Restored: yes

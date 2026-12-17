VERDICT: CHANGES_REQUESTED

# QA review: FEAT-002 Power-ups, round 1

**Reviewed:** diff vs base_commit f7aaf1a + untracked files
**Reviewer:** GLaDOS (qa-reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| Q1 | major | `C:\Projects\bjorndaniel\emoji-in-a-hat\.work\FEAT-002-power-ups\docs\work\FEAT-002-power-ups\test-report.md` (missing) | The plan has no automated tests (A5). Its whole Tests table is 18 manual rows that the Tester runs, and they are the only check of AC1–AC10. `status.md` logs "Lara (tester) r1: PASS — 10/10 ACs", but this item has no `test-report.md`. I ran `ls <item>` and `find . -iname "*test-report*"` across the repo and every worktree: no FEAT-002 report exists. Without it, no Tests row has recorded evidence (values seen, browser, hooks used), and the Tester's breaks are unknown. Every Tests row is therefore `no record` below. | The Tester writes `<item>/test-report.md` from the template, with one result per row of the plan's Tests table (the values seen, Chrome, Firefox and 390×780), the AC10 reasoning, and their Breaks section. Then QA reviews again. |
| Q2 | minor (presentation only, no AC about it) | `index.html:747` | The badge pulse is driven by `performance.now()` (a recorded deviation), not by game time. Pause and the countdown therefore freeze the item's position but not its ring: it keeps pulsing over the "frozen" round (UX29: pausing freezes the round). | Drive the pulse from a game-time value that `update()` advances, such as `elapsed`. The alternative is to treat `isRoundFrozen()` like reduced motion and draw a static ring. |

## QA evidence
Assurance: standard. `quality` tools are declined in `.devagents/config.json` (no mutation, coverage or complexity tool). The project has no automated tests or test runner (A5, CG50; `api/package.json` has only `start`).

### Traceability
| Plan step / test | Implemented at | Status |
|---|---|---|
| 1 Model: constants, `POWER_UPS`, pure helpers | `index.html:441-443`, `507-547` | done. Extra `POWER_UP_RING` constant (harmless). |
| 2 State and reset in `startGame` | `index.html:459-462`, `1069` | done |
| 3 activate / end / clear, `burst(text)` | `index.html:491`, `550-587` | done. `clearPowerUps` also resets items and the spawn timer (recorded deviation). |
| 4 Split `update()`: moveHat, isInHatMouth, updateEmojis, spawn/update items, effects | `index.html:795-930` | done. Faster hat scales keys and pointer follow; slow-mo uses `t`, magnet uses real `dt`, `elapsed` stays real time. |
| 5 `drawPowerUpItems`, reduced motion | `index.html:746-765`, `1019` | done (see Q2) |
| 6 HUD pills: HTML, CSS, render, seconds | `index.html:199`, `220-231`, `391-394`, `940-964` | done, `textContent` only |
| 7 Announcer | `index.html:232-240`, `401`, `967-976` | done |
| 8 `endGame` clears power-ups | `index.html:1099` (End round reaches it via `endRound`, losing via `loseLife`) | done |
| 9 Docs: UX27/28/33/36/43, Revisions, README | `docs/ux-guidelines.md`, `README.md:3` | done |
| Tests rows AC1 (×3), AC2 (×2), AC3, AC4, AC5, AC6, AC7, AC8 (×3), AC9 (×2), AC10, Regression | none on disk | no record (Q1) |
| Pure helper values (plan Tests preamble) | evaluated by QA, see below | values match |

Work packages: all changed production and doc files (`index.html`, `docs/ux-guidelines.md`, `README.md`) belong to WP1. `docs/work/TRACKER.md` is the PM's file.

Helper check (read-only): I extracted the Power-ups section of `index.html` and evaluated it in Node from my scratchpad (`C:\Users\elici\AppData\Local\Temp\claude\s\307066730037\scratchpad\qa\check.js`). Results:
- `addLife(2,3)`=3 and `addLife(3,3)`=3
- `catchPoints` 1/2, `hatWidth` 160/240, `fallTimeScale` 1/0.5, `hatSpeedScale` 1/1.6
- `magnetStep(100,400,4)`=104, `magnetStep(398,400,4)`=400, `magnetStep(400,100,4)`=396
- `tickPowerUps({BIGGER:100,DOUBLE:500},150)` returns `["BIGGER"]` and leaves DOUBLE at 350; an exact-zero expiry is removed
- `nextPowerUpDelayMs` stays within 15000–20000 over 10k draws
- durations 8000/8000/6000/0/8000/6000
- E2.1 catch-zone maths: an emoji at dx=65 (size 40) is missed with the normal hat and caught with the bigger one

### Coverage and CRAP
No coverage tool in this project (`quality` declined, no test runner).

### Mutation testing
Not run: `quality.mutation` is not set up (declined). `mutate --status`: "no mutation run yet".

### Breaks
None run. `breaks` needs a test command, and this project has none (A5, plan "No automated tests"). Every break would trivially survive and would only restate that approved decision. No breaks file was written. Behaviour is verified by the Tester's manual rows (Q1) and the helper evaluation above.

Recheck: review

## Checked and fine
- Pause and the countdown freeze power-up timers: `tickActivePowerUps` runs only inside `update()`, and `loop()` calls that only in `STATE.PLAY`.
- E8.4: `clearPowerUps` runs on `startGame`, `endGame`, End round and loss of the last life. An item cannot activate after `endGame` in the same frame, because the list has already been emptied.
- E2.3: `setHatWidth` re-clamps `hat.x` and `targetX`. `moveHat`, `resize` and `setTargetFromClient` all clamp by the current `hat.w`.
- E8.1: `Map.set` restarts the timer without stacking, and the width stays 240.
- E1.2: a missed item is removed with no `loseLife`. E1.1: a caught item adds no score and floats its label.
- E7.1: magnet and slow-mo act on normal emoji only. Items fall at `POWER_UP_FALL_SPEED * dt`.
- E1.3: at most one item, and the delay is redrawn at spawn.
- `burst`'s old `char` field was never read, so removing it leaves no dead code.

Restored: yes

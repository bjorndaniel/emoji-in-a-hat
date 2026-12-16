VERDICT: APPROVED

# QA review: FEAT-001 Pause and end round, round 1

**Reviewed:** diff vs base_commit a5147fb plus untracked files (`index.html`, `docs/ux-guidelines.md`; `docs/work/TRACKER.md` is the PM's)
**Reviewer:** GLaDOS (qa-reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| Q1 | minor | `index.html:406-425` (plan step 3) | The plan's `isRoundFrozen()` helper is missing, and its absence is not listed under Deviations in `implementation/WP1.md`. Behaviour is not affected: `render` (:775-778) and `loop` (:794-799) check the states inline and give the same result. | Add the helper and use it in `render`/`loop`, or record the omission under Deviations. |
| Q2 | minor | `docs/work/FEAT-001-pause/implementation/WP1.md` "Commands run" | CG51 (should) and the plan's Tests section say the implementation notes list the manual checks that were run. The notes say "No browser run". | List the manual checks that were run, or point to `test-report.md` for them. |
| Q3 | minor | `index.html:882-893` (`pauseGame`), `:505-517` | Keys are cleared only when the round goes from PLAY or COUNTDOWN to PAUSE. Repro: pause, then hold →, then switch to another window (the `keyup` goes elsewhere, and `blur` calls `pauseGame`, which does nothing in PAUSE). `keys.right` stays true, so after Resume and the countdown the hat runs right on its own. This is the "runs on" case behind E2.3, reached from PAUSE instead of PLAY. It is an edge case and a gap in the plan, not a deviation from it. | Clear `keys` and `pointerDown` in `resumeGame()` too, or on every window `blur` whatever the state. |

## QA evidence
Assurance: standard.

### Traceability
| Plan step / test | Implemented at | Status |
|---|---|---|
| 0 Rebase | base a5147fb includes BUG-001 and BUG-002 (status log) | done |
| 1 Markup: HUD right group, ⏸ button | `index.html:328-331` | done |
| 1 Pause overlay (copy as planned) | `index.html:335-343` | done |
| 1 `#countdown` live region | `index.html:333` (always rendered, no `hidden` class: P3, recorded) | done, recorded deviation |
| 2 `.hud-btn` | `index.html:221-234` (44×44 min, `pointer-events:auto`, glass; default focus ring kept, no `outline:none`; `font: inherit` replaced by `font-size`, harmless for an emoji label) | done |
| 2 Secondary button | reuses BUG-002's `.btn.secondary` (`:176-183`), recorded | done |
| 2 `.countdown` | `index.html:235-247` (z 6, between the HUD at 5 and the overlays at 10; no animation, no gradient) | done |
| 2 `.key-hint` hidden on coarse pointers | `index.html:312` | done |
| 3 STATE, `COUNTDOWN_MS`, `COUNTDOWN_STEP_MS`, `countdownMs` | `index.html:406-408, 425` | done |
| 3 `isRoundFrozen()` | none | missing (Q1) |
| 3 `startGame` resets countdown, pause screen, inert | `index.html:830-833` | done |
| 4 `pauseGame`/`resumeGame`/`endRound`/`tickCountdown`/`countdownLabel`/`isPauseControl` | `index.html:868-920` | done |
| 4 Wiring: buttons, `visibilitychange`, `blur` | `index.html:922-926` | done |
| 4/5 P1 (hidden-overlay focus), P2 (`hud.inert`), P4 (modifier keys), blur on resume | `:494-496`, `:890/899/909/832`, `:500`, `:900-901` | done, recorded |
| 5 Keys: Escape/P, `!repeat`, PLAY/COUNTDOWN pause, PAUSE resume, MENU/OVER nothing | `index.html:498-506` | done |
| 5 Enter/Space only in MENU/OVER | `index.html:509-512` (unchanged) | done |
| 6 loop: `tickCountdown`, particle tail only in MENU/OVER | `index.html:795, 799` | done |
| 6 render: emojis/particles except MENU; hat except MENU/OVER | `index.html:775-778` | done |
| 6 canvas `pointerdown` only in PLAY | `index.html:520-524` | done |
| 7 Guidelines: UX28, UX29, UX31, open question removed, revision | `docs/ux-guidelines.md:48-49, 55, 84, 90` | done |
| Tests table, all 16 rows (manual, CG50) | `test-report.md`: every row PASS in Chrome, Chrome touch and Firefox | done; E1.4 simulated (real tab switch unverified), E3.4 waited 3 s, not 5 min |
| `countdownLabel` values | `node -e` with the same expression: 1500→3, 1001→3, 1000→2, 501→2, 500→1, 1→1 | matches plan |

No unplanned hunks of production code. Every changed file belongs to WP1, apart from TRACKER.md, which is the PM's.

I also checked resume paths in the code: only the PAUSE branch of the keydown handler (`:502`) and the Resume click (`:924`) call `resumeGame`. No timer resumes a paused round, so E3.3 and E3.4 hold whatever the wait.

### Coverage and CRAP
The project has no coverage tool. `quality` is declined in `.devagents/config.json`, and there are no automated tests (A5, CG50).

### Mutation testing
Not run: no mutation framework is set up (`quality-tools` declined).

### Breaks
Not run. The project has no automated test suite (A5, CG50 "no automated tests for now"), so the `breaks` command has no test command to run, and a surviving break could not lead to a test the Tester is allowed to add. No breaks file was written. Test evidence consists only of the Tester's manual checks in `test-report.md`, driven by Playwright scripts outside the repository. I reviewed the code paths behind each AC by hand (see Traceability and Checked and fine).

## Checked and fine
- `pauseGame` can be called many times safely: `blur` and `visibilitychange` together, or ⏸ while already paused. Pausing in COUNTDOWN clears the label, and resuming resets `countdownMs`.
- Frozen round: `update` runs only in PLAY, so emojis, `elapsed`, `spawnTimer`, floats, score and lives cannot change in PAUSE or COUNTDOWN. Particles freeze, and only the flash fades (as planned).
- E3.5: Enter or Space on a focused End round fall through to the button's native activation. The global handler leaves them alone because the target is a control, and the state is not MENU or OVER.
- E1.6: Escape and P do nothing in MENU or OVER, whatever has focus.
- Ctrl/Cmd/Alt+P leave the browser's shortcut alone (P4).
- `endRound` → `endGame()` is unchanged, so best score, 🏆 (`isBest && score > 0`) and the save flow behave as in E5.1-E5.3.
- `startGame` clears the countdown text, `hud.inert` and the pause screen, so nothing carries over into the next round.
- The countdown element has `pointer-events:none` and z 6, below the overlays, so ⏸ stays clickable during the countdown (E4.2 by tap).
- Copy and UX31 departure match the plan, and the guideline update is consistent with D1 and D2.

Restored: yes

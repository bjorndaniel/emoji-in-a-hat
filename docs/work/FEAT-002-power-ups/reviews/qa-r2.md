VERDICT: APPROVED

# QA review: FEAT-002 Power-ups, round 2

**Reviewed:** changes since round 1 (`changes FEAT-002-power-ups --since 1`): `index.html` +42 -43, `docs/work/TRACKER.md` (PM), and the new `test-report.md`
**Reviewer:** GLaDOS (qa-reviewer)

## Earlier findings
| ID | Status | Evidence |
|----|--------|----------|
| Q1 | resolved | `C:\Projects\bjorndaniel\emoji-in-a-hat\.work\FEAT-002-power-ups\docs\work\FEAT-002-power-ups\test-report.md` now exists. It has one result per row of the plan's Tests table (all 18 rows, AC1–AC10 plus Regression), with the values seen, the method (a scratch copy with an eval hook, headless Chrome through CDP) and a Breaks section. The values agree with my r1 helper evaluation (for example hat 160/240, 1.6× speed, half fall speed, +2 with DOUBLE). Remaining gaps are in Q3. |
| Q2 | resolved | `index.html:746`: the pulse is now `Math.sin(elapsed / 1000 * Math.PI * 2)`. `elapsed` is advanced only at `index.html:795`, inside `update()`, which `loop()` calls only in `STATE.PLAY`. Pause and the countdown therefore freeze the ring. |

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| Q3 | minor | `C:\Projects\bjorndaniel\emoji-in-a-hat\.work\FEAT-002-power-ups\docs\work\FEAT-002-power-ups\test-report.md` (Round 2) | The plan says the manual checks run in "desktop Chrome and Firefox and in phone emulation" (`plan.md:55`). The report says Firefox was not run because it is not installed. The report states this openly, but neither the implementation notes nor **Decisions** record it as a deviation. Three rows are also only partly checked. E4.1 shows that `elapsed` keeps real time, but not that the next emoji after slow-mo gets its `vy` from the normal formula. AC10 does not show the "leaderboard shows 14" part, because fetch was stubbed. The Regression row says real keyboard and touch input was not driven. The code uses only standard APIs: canvas `measureText`, `matchMedia`, `Map`. The source shows E4.1 is right (`index.html:477` reads `elapsed`, which slow-mo does not scale), so the risk is low. | In the next tester pass that has Firefox available, run E1.3, E2.3, E9.3 and the U1 pill layout in Firefox, or have the PM record that Chrome-only testing is accepted. No code change. |

## QA evidence
Assurance: standard. `quality` tools are declined in `.devagents/config.json` (no mutation, coverage or complexity tool). The project has no automated tests or test runner (A5, CG50).

Production code changed in round 2, so I traced every changed hunk to its finding or plan step and read the code around it.

### Traceability
| Plan step / test | Implemented at | Status |
|---|---|---|
| Steps 1–9 (unchanged code) | covered in qa-r1 | done |
| C1: `.stat, .powerup` share their CSS | `index.html:204-224` | done. The computed styles stay the same: `.powerup` keeps its padding of 6px 12px and its font size of 15px. |
| U1: HUD layout | `index.html:221-222`, `234` | done (Tester checked 390 and 320 px) |
| C2/U2: `burst` clamps the float's x | `index.html:499-501` | done. I checked the clamp by hand: x=5 (half 50, W 900) gives 50, x=890 gives 850, and W 80 gives 50. Setting `ctx.font` in `burst` has no side effect, because every `fillText` (`740`, `761`, `787`) sets its own font first. |
| U3: Bigger hat icon ↔️ | `index.html:516` | done |
| C3: renames `distance`/`powerUp`/`seconds` | `532-533`, `555-567`, `815-817`, `929-961` | done. Behaviour is unchanged. |
| C5: `EMOJI_FONT_STACK`, `FLOAT_FONT` | `434-435`, `735`, `759`, `783` | done |
| Q2/C4: pulse uses `elapsed` | `746` | done |
| U4: `clearPowerUps` empties the announcer | `581-582` | done. A pending `announce` timer (`970`) then writes the joined empty queue, which is harmless. `announceQueue` is declared at `930` before any runtime call. |
| Plan Tests table, 18 rows | `test-report.md` Round 2 | all recorded as pass. Rows partly checked: E4.1, AC10 and Regression, plus Firefox (Q3). |

Work packages: every changed production file is owned by WP1. `docs/work/TRACKER.md` belongs to the PM.

### Coverage and CRAP
No coverage tool in this project (`quality` declined, no test runner).

### Mutation testing
Not run: `quality.mutation` is not set up (declined).

### Breaks
None run, as in r1. `breaks` needs a test command, and this project has none (A5, the plan says "No automated tests"). Every break would trivially survive and would only restate that approved decision. No breaks file was written. Behaviour rests on the Tester's manual rows and on the source reading above.

## Checked and fine
- No `.skip`/`.only` or test files exist, so nothing to check there.
- `git -C .work/FEAT-002-power-ups status --porcelain` showed the same output before and after this review (`M README.md`, `M docs/ux-guidelines.md`, `M docs/work/TRACKER.md`, `M index.html`, `?? docs/work/FEAT-002-power-ups/`).

## Notes for the PM
- The brief named `reviews/qa-r2.md` as the save location. Under my role I write no files other than a breaks list, so this response is the review for you to save there.
- The brief and the files held no directions on what to find or which verdict to give.

Restored: yes

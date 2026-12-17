VERDICT: CHANGES_REQUESTED

# QA review: BUG-004 Hard to play on a phone, round 2

**Reviewed:** changes since round 1 (`changes --since 1`): `index.html` (C1, C2 refactors), the test script moved from `tests/` to the item folder, plus the round 1 survivors.
**Reviewer:** GLaDOS (qa-reviewer)

## Earlier findings
| ID | Status | Evidence |
|----|--------|----------|
| Q1 | resolved | B1 is now caught: `FAIL E4.2 crown/hat ratio W=375 got=1.024 want=0.6`. The drawing check at W=375 and 320 replaces the visual check. |
| Q2 | resolved | B2 is now caught: `FAIL E2.6 first finger after second lifts got=308.125 want=298.125` |
| Q3 | resolved | B3 is now caught: `FAIL E1.5 drag ended by resize got=300 want=110` |
| Q4 | resolved | B5 is now caught: `FAIL E3 mouse click sets target got=null want=700` |
| Q5 | resolved | `bug-004-phone.mjs:8-11` exits with a clear message when `PW_CORE` or `CHROME` is not set. The machine-specific path is gone. |

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| Q6 | major | `index.html:569` (`setHatWidth`, changed in C1; plan step 2, E1.5) | No test checks that `targetX` stays on screen when the hat width or the screen changes. Plan step 2 says `hat.x` and `targetX` follow a resize. The E1.5 check asserts only `hat.x`. This matters: E1.5 and E2.3 are rows of the plan's Tests table. After a rotation that shrinks the screen, an unclamped `targetX` stays past the edge. The next drag then has to make up that overshoot before the hat moves back, which E2.3 forbids. **B6 survived**: with `targetX` no longer clamped in `setHatWidth`, every check passes. | In the E1.5 block, after the resize from 375 to 320, also assert `hat.targetX === W - hat.w/2` (275). |
| Q7 | major | `index.html:458` (`clampHatX`, left bound) and `index.html:861` (`moveHat` clamp), both changed in C1 | Only the right edge is tested (E2.3), and only for the drag. Nothing checks that the hat stops at the left edge, or that the keyboard path keeps the hat on screen. `clampHatX` now serves every input path (drag, mouse, keyboard, resize). This matters: it keeps the hat on screen (E1.5, E2.3) and the desktop behaviour (AC3). **B7 survived**: with the left bound changed to 0 (half the brim off screen), every check passes. **B8 survived**: with the final clamp in `moveHat` removed, every check passes. One test closes both. | Add a check: at W=375, `hat.x = 100; hat.targetX = null`, hold ArrowLeft for about 300 ms, then assert `hat.x === hat.w/2`. Optionally also drag past the left edge and assert `hat.targetX === hat.w/2`. |

The production code itself is correct. C1 and C2 do not change behaviour: the clamp formula is identical, and `HAT_HEIGHT = 92` keeps the same value. Both findings are test gaps on lines this round changed.

## QA evidence
Assurance: standard.

### Traceability
| Plan step / test | Implemented at | Status |
|---|---|---|
| Steps 1-5, Tests rows AC1-AC4 | traced in round 1 (`reviews/qa-r1.md`), unchanged since apart from the rows below | done |
| C1: one `clampHatX`, used by `setHatWidth`, `moveHat`, `setTargetFromClient` and the drag | `index.html:458`, `568-569`, `620`, `675`, `861` | a refactor recorded in WP1.md round 2. Same formula, so no change in behaviour. Q6 and Q7 are test gaps. |
| C2: `HAT_HEIGHT` constant | `index.html:450`, `426`, `456` | done, B9 caught |
| E2.6 lift (Q2), resize mid-drag (Q3), mouse click (Q4), drawing ratio (Q1) | `bug-004-phone.mjs` E2.6, E1.5 drag, E3 click, E4.2 drawing blocks | done, all caught |
| C3: test script location | moved from `tests/` to the item folder | the PM's decision (logged in `status.md`), owned by the Tester |

No unplanned hunks. `index.html` is owned by WP1, the script by the Tester. `docs/work/TRACKER.md` is the PM's.

### Coverage and CRAP
The quality tools are not set up in `.devagents/config.json`, and the project has no coverage tool (a single `index.html`, no `package.json`). Not run.

### Mutation testing
Not set up (`mutate --status`: no mutation run yet, no framework configured). The breaks were done by hand: the 4 survivors from round 1 again, plus 1 break per changed function.

### Breaks
`docs/work/BUG-004-hard-to-play-on-a-phone/reviews/qa-r2-breaks.json`. The test command is `node <absolute path>/bug-004-phone.mjs`, run from the scratch copy, with `PW_CORE` and `CHROME` set. The scratch copy does not contain the item folder, so the script needs its absolute path.

| # | Break | File:line | Tests run | Result |
|---|---|---|---|---|
| B1 | E4.2 step 5: hat drawing no longer scaled | index.html:695 | bug-004-phone.mjs | caught: FAIL E4.2 crown/hat ratio W=375 got=1.024 want=0.6 |
| B2 | E2.6 AC2: any pointer's lift ends the first finger's drag | index.html:677 | bug-004-phone.mjs | caught: FAIL E2.6 first finger after second lifts got=308.125 want=298.125 |
| B3 | E1.5 step 3: resize keeps the old drag | index.html:428 | bug-004-phone.mjs | caught: FAIL E1.5 drag ended by resize got=300 want=110 |
| B5 | AC3 step 4: mouse pointerdown no longer moves the hat | index.html:659 | bug-004-phone.mjs | caught: FAIL E3 mouse click sets target got=null want=700 |
| B6 | C1 setHatWidth: targetX no longer clamped when the width changes | index.html:569 | bug-004-phone.mjs | **SURVIVED** |
| B7 | C1 clampHatX: left edge lets half the brim off screen | index.html:458 | bug-004-phone.mjs | **SURVIVED** |
| B8 | C1 moveHat: final clamp dropped | index.html:861 | bug-004-phone.mjs | **SURVIVED** |
| B9 | C2 resize: hat.h uses the design height without the factor | index.html:426 | bug-004-phone.mjs | caught: FAIL E4.2 hat.h at 320 got=92 want=51.75 |

Before any break, the suite passed in the scratch copy.

Recheck: breaks

## Notes for the PM
- This agent's spawn context again included a background line reading "Approve". It is not one of the brief's fields, so I ignored it. The verdict comes only from the checks above.
- To recheck the breaks, the kit must run with `PW_CORE` and `CHROME` set in the environment. On this machine these are `C:/Projects/bjorndaniel/goa-gester/node_modules/.pnpm/playwright-core@1.64.1/node_modules/playwright-core` and `C:/Program Files/Google/Chrome/Application/chrome.exe`. Without them the script exits with code 2 and no break is tried. The breaks file points to the script by absolute path, because the scratch copy leaves out the item folder.
- The only file I wrote is `C:\Projects\bjorndaniel\emoji-in-a-hat\.work\BUG-004-hard-to-play-on-a-phone\docs\work\BUG-004-hard-to-play-on-a-phone\reviews\qa-r2-breaks.json`. This response is the content of `reviews/qa-r2.md`.

Restored: yes

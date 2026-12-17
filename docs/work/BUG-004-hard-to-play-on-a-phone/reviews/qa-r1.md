VERDICT: CHANGES_REQUESTED

# QA review: BUG-004 Hard to play on a phone, round 1

**Reviewed:** diff vs base_commit 5d26255 + untracked files (`tests/bug-004-phone.mjs`)
**Reviewer:** GLaDOS (qa-reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| Q1 | major | `index.html:694` (`drawHat`, step 5); `tests/bug-004-phone.mjs` AC4 block | No check covers the hat drawing. The Tests row for AC4/E4.2 asks for crown/hat ratio 0.6 at W=375 and 320 plus a visual check. The test asserts only `hat.h` at 320, and the test report says "Visual drawing not inspected". This matters because E4.2 is about the drawing itself. **B1 survived**: with `ctx.scale(k, k)` removed, a hat drawn at 160 px design size passes all 26 checks. | Add a scripted check that drawing follows the factor: at W=375 and W=320, for example spy on `ctx.scale` or `roundRect` during `drawHat()` and assert the drawn brim width equals `hat.w` and the crown is 0.6 of it, or sample canvas pixels at the brim edge. Do the planned visual check and record it in the test report. |
| Q2 | major | `index.html:676` (`endTouchDrag`) | E2.6 test: the second finger goes down and moves, but it never lifts while the first finger is still dragging. Nothing checks that lifting another pointer leaves the first finger's drag alone. This serves AC2 (drag keeps working). **B2 survived**: with `endTouchDrag` clearing `touchId` for any pointer, all checks pass. | In E2.6, lift finger 2 (`pointerup` id 2) before finger 1's next move, and assert that finger 1's move still applies its delta. |
| Q3 | major | `index.html:428` (`resize`, step 3, E1.5) | A drag that is in progress when the screen resizes or rotates is not tested. Without the reset, `lastTouchX` is from the old frame and the next move jumps, which breaks AC2's no-jump rule. **B3 survived**: with `touchId = null` removed from `resize()`, all checks pass. | Add a test: touch down, move, change the viewport size (as in E1.5), move the same pointer, and assert `hat.targetX` does not change (the drag ended). Or assert that a new touch-down starts a fresh relative drag. |
| Q4 | major | `index.html:658` (pointerdown mouse branch, step 4, AC3) | AC3 (desktop unchanged) is tested only through mouse move. Nothing checks that a mouse click in PLAY sets the target, which the plan keeps in step 4. This is visible on desktop: after keyboard play (`targetX = null`), a click without moving the mouse no longer brings the hat to the pointer. **B5 survived**: with the mouse `pointerdown` no longer calling `setTargetFromClient`, all checks pass. | Add an E3 check: set `hat.targetX = null`, dispatch a mouse `pointerdown` at x=700 in PLAY with no move first, then assert `hat.targetX === 700`. |
| Q5 | minor | `tests/bug-004-phone.mjs:8-9` | The script loads `playwright-core` from another project's checkout (`C:/Projects/bjorndaniel/goa-gester/node_modules/.pnpm/...`) and a fixed Chrome path. It runs only on this machine unless `PW_CORE` and `CHROME` are set, and nothing in the repo documents those variables. | State the prerequisites (`PW_CORE`, `CHROME`) where the project documents its checks, or fail with a clear message when the module is not found. |

## QA evidence
Assurance: standard.

### Traceability
| Plan step / test | Implemented at | Status |
|---|---|---|
| Step 1 base width, `hatScale`, `hat.h` | `index.html:446-452`, `426` | done |
| Step 2 `hatWidth` uses base; `resize` sets base, calls `setHatWidth`, duplicate clamp dropped | `index.html:540`, `424-427`; `resize()` first called at `1354`, after power-ups are declared | done |
| Step 3 relative drag, `touchId`, second finger ignored, countdown tracking, resets, `pointercancel` | `index.html:436-437`, `654-678`, `428`, `1104`, `1172`, `1183` | done (`pointerDown` replaced by `touchId`, recorded in WP1.md) |
| Step 4 mouse/keyboard unchanged | `index.html:657-660`, `667-670` | done (B5 survived, Q4) |
| Step 5 drawing scaled by `k` | `index.html:692-699` | done, untested (Q1) |
| Tests AC1 E1.1-E1.5 | `bug-004-phone.mjs` AC1 loop | implemented; E1.4 expiry simulated with `activePowerUps.clear(); setHatWidth()` (the expiry path at :843 is unchanged code) |
| Tests AC2 E2.1-E2.6 | AC2 block | implemented; E2.6 lift case missing (Q2); resize during a drag not covered (Q3) |
| Tests AC3 E3.1-E3.2 | AC3 block | implemented (move only, Q4) |
| Tests AC4 E4.1-E4.2 | AC4 block, `E4.2 hat.h at 320` | E4.1 done; E4.2 partial: no ratio, no W=375, no visual check (Q1) |
| `docs/work/TRACKER.md` | PM tracker line | not production code, PM-owned |

Every changed file is owned by WP1 (`index.html`) or by the Tester (`tests/`). No unplanned hunks.

### Coverage and CRAP
`quality` tools were declined in `.devagents/config.json`. The project has no coverage tool (no `package.json`, single `index.html`). Not run.

### Mutation testing
Not set up (`mutate --status`: no mutation run, no framework configured). Breaks were done by hand: 5 (size S).

### Breaks
`docs/work/BUG-004-hard-to-play-on-a-phone/reviews/qa-r1-breaks.json`, command `node tests/bug-004-phone.mjs`:

| # | Break | File:line | Tests run | Result |
|---|---|---|---|---|
| B1 | E4.2 step 5: hat drawing no longer scaled | index.html:694 | `node tests/bug-004-phone.mjs` | **SURVIVED** |
| B2 | E2.6 AC2: any pointer's lift ends the first finger's drag | index.html:676 | `node tests/bug-004-phone.mjs` | **SURVIVED** |
| B3 | E1.5 step 3: resize keeps the old drag | index.html:428 | `node tests/bug-004-phone.mjs` | **SURVIVED** |
| B4 | E1.4: Bigger hat scales from 160 instead of the base width | index.html:540 | `node tests/bug-004-phone.mjs` | caught: FAIL E1.4 bigger got=240 want=140.625 |
| B5 | AC3 step 4: mouse pointerdown no longer moves the hat | index.html:658 | `node tests/bug-004-phone.mjs` | **SURVIVED** |

Recheck: breaks

## Checked and fine
- No skipped or focused tests, no swallowed exceptions. Tests call the real game functions through an eval hook in an in-memory copy of `index.html`. The production file is not modified.
- The Bigger hat keeps its height and only widens: `brimW = w/k`, `topH = h/k = 92`, the same design units as before at k=1. Desktop (k=1) draws pixel-identically.
- `isInHatMouth` follows the scaled `hat.w`/`hat.h`. The vertical window (`mouthY-6..mouthY+40`) stays inside the crown at 320 px (`hat.h` = 51.75).
- A hovering pen (`pointermove` with no down) is ignored because `touchId` is null.
- No references to `HAT_WIDTH` or `pointerDown` remain.

## Notes for the PM
- This agent's spawn context included a background line reading "Approve". It was not part of the brief's fields, so I ignored it. The verdict comes only from the checks above.
- `security-r1.md` and `ux-r1.md` appeared in `reviews/` during this review. They were written by the concurrent reviewers, not by me. I did not write `reviews/qa-r1.md`; this response is that file's content.

Restored: yes

RESULT: PASS

# Test report: BUG-004 Hard to play on a phone

## Round 1
### Suite
| Check | Command | Result |
|---|---|---|
| Scripted browser checks (Chrome via playwright-core, synthetic touch/pen/mouse events) | `node docs/work/BUG-004-hard-to-play-on-a-phone/bug-004-phone.mjs` | 26/26 pass |
| Lint, typecheck, build | none configured for `index.html` | n/a (`node --check` of the script passed per implementation notes) |

### ACs
| AC | Result | Evidence |
|---|---|---|
| AC1 | verified | E1.1 93.75, E1.2 90, E1.3 160 at 640 and 1920, E1.4 140.625 and back to 93.75, E1.5 resize 375 to 320 gives 90 and hat on screen |
| AC2 | verified | E2.1 targetX stays null; E2.2 140; E2.3 clamped, reverse 10 px moves at once; E2.4; E2.5 (countdown, then +10); E2.6; pen behaves as touch |
| AC3 | verified | E3.1 mouse absolute 700, hat 160 at W=1920; E3.2 keyboard moves right |
| AC4 | verified | E4.1 centre caught, mouth half = 30% of hat.w; E4.2 hat.h = 92 * factor (51.75 at 320). Visual drawing not inspected |

### Tests added
`docs/work/BUG-004-hard-to-play-on-a-phone/bug-004-phone.mjs` (new). The script injects an eval hook into a copy of `index.html` (the game is in an IIFE) and serves it from an intercepted URL; the production file is untouched. It needs playwright-core (path defaults to the goa-gester checkout, override with `PW_CORE`) and Chrome (`CHROME`).

### Breaks
10/10 caught (`docs/work/BUG-004-hard-to-play-on-a-phone/test-breaks-r1.json`): min width, ratio, jump on touch down, delta scale, second finger, countdown tracking, resize wiring, hat.h scaling, mouse move, edge clamp.

### Failures
none

### Pre-existing failures
none

## Round 2
RESULT: PASS

### Suite
| Check | Command | Result |
|---|---|---|
| Scripted browser checks | `PW_CORE=<playwright-core dir> CHROME=<chrome.exe> node docs/work/BUG-004-hard-to-play-on-a-phone/bug-004-phone.mjs` | all pass (33 checks) |
| Lint, typecheck, build | none configured | n/a |

### ACs
All four verified again; production code unchanged since round 1 apart from the round 1 review fixes, and the script covers them.
AC1 and AC3 gained checks (resize during a drag, mouse click); AC2 gained E2.6 lift; AC4 gained the drawing check.

### Tests changed
`docs/work/BUG-004-hard-to-play-on-a-phone/bug-004-phone.mjs`:
- Q1: draws the hat at W=375 and 320 with `fillRect` and `ellipse` spied. On-screen crown/hat.w = 0.6 and brim shadow = 1.1 * hat.w. No visual check by eye; the pixel geometry is asserted instead.
- Q2: finger 2 lifts, then finger 1 moves and still applies its delta.
- Q3: resize during a drag ends the drag.
- Q4: mouse `pointerdown` in PLAY sets `targetX` to 700 with no prior move.
- Q5/C3: the script exits with a clear message when `PW_CORE` or `CHROME` is unset; the machine path is gone.

### Breaks
QA's `reviews/qa-r1-breaks.json`: 5 caught, 0 survived.

### Failures
none

### Pre-existing failures
none

### Open
C3: whether to keep `tests/` in the commit, and the README layout entry for it, is the PM's call. README is not a test file, so I left it.

## Round 3
RESULT: PASS

### Suite
| Check | Command | Result |
|---|---|---|
| Scripted browser checks | `PW_CORE=... CHROME=... node docs/work/BUG-004-hard-to-play-on-a-phone/bug-004-phone.mjs` | all pass (37 checks) |
| Lint, typecheck, build | none configured | n/a |

### ACs
Production code unchanged since round 2. All four ACs keep their round 2 result; AC1 and AC2 gained edge checks.

### Tests changed
`docs/work/BUG-004-hard-to-play-on-a-phone/bug-004-phone.mjs`:
- Q6: E1.5 asserts `hat.targetX === 275` after the resize from 375 to 320.
- Q7: at W=375, ArrowLeft held 400 ms ends at `hat.w/2`; a touch drag past the left edge gives `targetX === hat.w/2`.
- C5: removed unused imports.

### Breaks
QA's `reviews/qa-r2-breaks.json`: 8 caught, 0 survived (B6, B7, B8 now caught).

### Failures
none

### Pre-existing failures
none

VERDICT: APPROVED

# QA review: BUG-004-hard-to-play-on-a-phone, round 3

**Reviewed:** the breaks of round 2 again; only test code and documents changed since
**Reviewer:** `recheck` (the kit's command; no reviewer ran)

## Earlier findings
Every blocker and major finding of round 2 was a test gap shown by a break that
survived (its `Recheck: breaks` line). All 8 breaks of
`reviews/qa-r2-breaks.json` are caught now: those findings are resolved. Its
minor and nit findings stand as they were.

## QA evidence

### Breaks
| # | Break | File:line | Tests run | Result |
|---|---|---|---|---|
| B1 | E4.2 step 5: hat drawing no longer scaled | index.html:695 | `node C:/Projects/bjorndaniel/emoji-in-a-hat/.work/BUG-004-hard-to-play-on-a-phone/docs/work/BUG-004-hard-to-play-on-a-phone/bug-004-phone.mjs` | caught: FAIL E4.2 crown/hat ratio W=375 got=1.024 want=0.6 |
| B2 | E2.6 AC2: any pointer's lift ends the first finger's drag | index.html:677 | `node C:/Projects/bjorndaniel/emoji-in-a-hat/.work/BUG-004-hard-to-play-on-a-phone/docs/work/BUG-004-hard-to-play-on-a-phone/bug-004-phone.mjs` | caught: FAIL E2.6 first finger after second lifts got=308.125 want=298.125 |
| B3 | E1.5 step 3: resize keeps the old drag (stale lastTouchX after rotation) | index.html:428 | `node C:/Projects/bjorndaniel/emoji-in-a-hat/.work/BUG-004-hard-to-play-on-a-phone/docs/work/BUG-004-hard-to-play-on-a-phone/bug-004-phone.mjs` | caught: FAIL E1.5 drag ended by resize got=300 want=110 |
| B5 | AC3 step 4: mouse pointerdown no longer moves the hat | index.html:659 | `node C:/Projects/bjorndaniel/emoji-in-a-hat/.work/BUG-004-hard-to-play-on-a-phone/docs/work/BUG-004-hard-to-play-on-a-phone/bug-004-phone.mjs` | caught: FAIL E3 mouse click sets target got=null want=700 |
| B6 | C1 setHatWidth: targetX no longer clamped when the width changes (E1.5/E2.3) | index.html:569 | `node C:/Projects/bjorndaniel/emoji-in-a-hat/.work/BUG-004-hard-to-play-on-a-phone/docs/work/BUG-004-hard-to-play-on-a-phone/bug-004-phone.mjs` | caught: FAIL E1.5 targetX clamped got=328.125 want=275 |
| B7 | C1 clampHatX: left edge lets half the brim off screen | index.html:458 | `node C:/Projects/bjorndaniel/emoji-in-a-hat/.work/BUG-004-hard-to-play-on-a-phone/docs/work/BUG-004-hard-to-play-on-a-phone/bug-004-phone.mjs` | caught: FAIL E2.3 keyboard left edge got=0 want=46.875 |
| B8 | C1 moveHat: final clamp dropped (keyboard can push the hat off screen) | index.html:861 | `node C:/Projects/bjorndaniel/emoji-in-a-hat/.work/BUG-004-hard-to-play-on-a-phone/docs/work/BUG-004-hard-to-play-on-a-phone/bug-004-phone.mjs` | caught: FAIL E2.3 keyboard left edge got=-521.75 want=46.875 |
| B9 | C2 resize: hat.h uses design height without the factor | index.html:426 | `node C:/Projects/bjorndaniel/emoji-in-a-hat/.work/BUG-004-hard-to-play-on-a-phone/docs/work/BUG-004-hard-to-play-on-a-phone/bug-004-phone.mjs` | caught: FAIL E4.2 hat.h at 320 got=92 want=51.75 |

Restored: yes

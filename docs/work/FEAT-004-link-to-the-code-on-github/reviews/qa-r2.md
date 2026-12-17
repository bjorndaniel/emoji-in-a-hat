VERDICT: APPROVED

# QA review: FEAT-004-link-to-the-code-on-github, round 2

**Reviewed:** the breaks of round 1 again; only test code and documents changed since
**Reviewer:** `recheck` (the kit's command; no reviewer ran)

## Earlier findings
Every blocker and major finding of round 1 was a test gap shown by a break that
survived (its `Recheck: breaks` line). All 5 breaks of
`reviews/qa-r1-breaks.json` are caught now: those findings are resolved. Its
minor and nit findings stand as they were.

## QA evidence

### Breaks
| # | Break | File:line | Tests run | Result |
|---|---|---|---|---|
| B1 | AC4 E4.1 focus outline removed | index.html:206 | `node C:/Projects/bjorndaniel/emoji-in-a-hat/.work/FEAT-004-link-to-the-code-on-github/docs/work/FEAT-004-link-to-the-code-on-github/feat-004-link.mjs` | caught: FAIL E4.1 focus outline >= 2px, not none {"c":"rgba(255, 255, 255, 0.7)","ow":3,"os":"none","fv":tru |
| B2 | AC4 E4.1 link colour drops to 30% white (contrast below 4.5:1) | index.html:203 | `node C:/Projects/bjorndaniel/emoji-in-a-hat/.work/FEAT-004-link-to-the-code-on-github/docs/work/FEAT-004-link-to-the-code-on-github/feat-004-link.mjs` | caught: FAIL E4.1 link contrast >= 4.5:1 2.19 rgba(255, 255, 255, 0.3) |
| B3 | AC3 Game Over link taken out of Tab order (tabindex -1) | index.html:395 | `node C:/Projects/bjorndaniel/emoji-in-a-hat/.work/FEAT-004-link-to-the-code-on-github/docs/work/FEAT-004-link-to-the-code-on-github/feat-004-link.mjs` | caught: FAIL E3.1 Tab reaches Game Over link |
| B4 | Plan step 4 / AC3: keyboard activation (detail 0) also blurs the link | index.html:1367 | `node C:/Projects/bjorndaniel/emoji-in-a-hat/.work/FEAT-004-link-to-the-code-on-github/docs/work/FEAT-004-link-to-the-code-on-github/feat-004-link.mjs` | caught: FAIL E3.1 focus stays on link after Enter |
| B5 | AC3 E3.3 start menu no longer focuses Play | index.html:1141 | `node C:/Projects/bjorndaniel/emoji-in-a-hat/.work/FEAT-004-link-to-the-code-on-github/docs/work/FEAT-004-link-to-the-code-on-github/feat-004-link.mjs` | caught: FAIL E3.3 menu focus = Play |

Restored: yes

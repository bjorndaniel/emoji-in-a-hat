RESULT: PASS

# Test report: FEAT-004

## Round 1
Script: `docs/work/FEAT-004-link-to-the-code-on-github/feat-004-link.mjs` (new). Playwright is not installed, so it drives Chrome headless through raw DevTools Protocol (Node 22 WebSocket) on a copy of `index.html` with an eval hook; production file untouched. Run: `node docs/work/FEAT-004-link-to-the-code-on-github/feat-004-link.mjs` (`CHROME` optional).

### Suite
| Check | Result |
|---|---|
| Browser script (24 checks, desktop 1000px and touch 320px) | ALL PASS |
| Unit tests, lint, typecheck, build | none exist (A5) |

### Acceptance criteria
| AC | Result | How |
|---|---|---|
| AC1 E1.1, E1.2 | PASS | link text, href, DOM after hints and rendered below visible hints on both screens |
| AC1 E1.3 | PASS | link visible on touch emulation (hint-coarse shown) on both screens |
| AC1 E1.4 | PASS | exactly 2 `.code-link`; none in pause screen or HUD |
| AC2 E2.1 | PASS | mouse click opens a github tab; original stays Game Over, score 7, input kept |
| AC2 E2.2 | PASS | both links `_blank`, rel has noopener and noreferrer |
| AC3 E3.1 | PASS | focused link + Enter opens tab, state stays OVER; Space does nothing; after a mouse click Enter restarts (blurred) |
| AC3 E3.2, E3.3 | PASS | Enter from body starts game; Game Over focus is Play again |
| AC4 E4.1 | PASS | colour `rgba(255,255,255,.7)` over darkest-to-lightest backdrop stop rgb(48,43,99) gives about 7:1 (computed by hand); focus outline 2px solid, `:focus-visible` true |
| AC4 E4.2 | PASS | 320px: no horizontal scroll, link inside viewport, height >= 44 |

### Breaks
| # | Break | Result |
|---|---|---|
| B1 | Game Over link rel drops noopener | caught |
| B2 | click blur removed | caught |
| B3 | min-height 44 to 20 | caught |
| B4 | Game Over href wrong | caught |
| B5 | Enter shortcut ignores isControl | caught |

Tests added: 24 checks in 1 script. Breaks file: `test-breaks-r1.json` (the test command uses an absolute worktree path because the scratch copy lacks untracked item files).

### Failures
none
### Pre-existing failures
none

## Round 2
RESULT: PASS

Only `feat-004-link.mjs` changed (Q1-Q6). Production code unchanged; ACs not touched by the script changes keep their round 1 result.

### Suite
| Check | Result |
|---|---|
| Browser script (now 28 checks) | ALL PASS |
| Unit tests, lint, typecheck, build | none exist (A5) |

### Findings addressed
| ID | Fix |
|---|---|
| Q1 | AC4 E4.1 now asserts contrast >= 4.5:1 (computed from the link's colour over #302b63 and a lighter tint) and focus outline >= 2px, not none, with `:focus-visible` |
| Q2 | Tab from Change emoji must land on the Game Over link |
| Q3 | focus asserted still on the link after Enter; the re-focus before Space is removed |
| Q4 | menu focus must be `play-btn`, no body fallback |
| Q5 | a typed name "Ada" must survive the link click |
| Q6 | Space from the menu starts the game |
| Q7 | already fixed in docs/ux-guidelines.md:55 |

### Breaks
QA's `qa-r1-breaks.json` (B1-B5): 5/5 caught. My `test-breaks-r1.json`: 5/5 caught.

Failures: none
Pre-existing failures: none

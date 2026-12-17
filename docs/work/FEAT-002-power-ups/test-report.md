# Test report: FEAT-002 Power-ups

## Round 2
RESULT: PASS

Method (no automated tests, A5/CG50): scratch copy of `index.html` with an eval hook (`window.__e`), driven in headless Chrome 159 through CDP (Playwright is not installed); `update()` and helpers stepped directly at 1/60 s. Not committed. Firefox is not installed here: not run. Phone size: 390×780 and 320×780 viewport emulation, desktop 900×700.

### Acceptance criteria
| AC | Row | Values seen | Result |
|----|-----|-------------|--------|
| AC1 | E1.1 | BIGGER active, score 0, only float "Bigger hat" (no "+1"), pill "↔️ Bigger hat 8s" | pass |
| AC1 | E1.2 | item falls past: items 0, lives 3, flash 0 | pass |
| AC1 | E1.3 | 60 s with real delays: spawns at 17.1, 35.0, 53.1 s (gaps 17.9, 18.1), max 1 on screen; gold ring `#ffd86f` and dark disc in `drawPowerUpItems` | pass |
| AC1 | E1.4 | 60 spawns: BIGGER, DOUBLE, FASTER, LIFE, MAGNET, SLOW | pass |
| AC2 | E2.1/2.2 | emoji size 40 at x=465, hat 400: caught with BIGGER (+1), missed without (0). Width 240, expires after 480 frames = 8.0 s, then 160 | pass |
| AC2 | E2.3 | BIGGER, hat dragged to x=W+500: brim inside 0..W (x=780 at W=900); width 160 after clear, still inside | pass |
| AC3 | FASTER | keyboard 0.1 s: 150 px normal, 240 px fast (1.6×); pointer follow 200 vs 320 px | pass |
| AC4 | SLOW | y change per frame 2.517 normal, 1.254 slow (half); `elapsed` +16.67 ms per 1/60 s (real time) | pass |
| AC5 | E5.1/5.2 | lives 2→3, aria-label "Lives: 3 of 3"; again at 3: stays 3, floats "Extra life", "Lives full", announcer "Extra life. Lives full" | pass |
| AC6 | E6.1/6.2 | DOUBLE: score +2, float "+2"; without: +1, "+1" | pass |
| AC7 | MAGNET | emoji x +24 toward hat in 0.1 s (240 px/s); power-up item x unchanged (100) | pass |
| AC8 | E8.1 | catch at 3000 ms left: timer 8000, width 240, one pill | pass |
| AC8 | E8.2 | BIGGER+DOUBLE+MAGNET: 3 pills, width 240, points 2, magnet on | pass |
| AC8 | E8.3 | pause at 5000 ms, 60 loop frames of 500 ms: 5000 still; resume, 3 s countdown: 5000 still | pass |
| AC8 | E8.4 | End round, last life lost, Play Again: pills 0, hat 160, items 0, active 0 | pass |
| AC9 | E9.1/9.2 | pill "🐢 Slow-mo 6s" → "3s" after 3 s → gone at 0; announcer "Slow-mo for 6 seconds", then "Slow-mo ended"; second catch re-announces | pass |
| AC9 | E9.3 | `prefers-reduced-motion` emulated: `drawPowerUpItems` pulse is 1 (static ring); pill uses the same colour/background as the score pill (white on rgba(15,12,41,.6)), 15 px | pass |
| AC10 | score | 14 earned with DOUBLE; `submitScore()` POST body `{"name":"Lara","score":14}` (fetch stubbed, live leaderboard not run) | pass |
| — | Regression | normal catch +1, miss loses a life, pause/resume, End round, restart all behave as before in the checks above; real keyboard/touch not driven | pass |

Round 2 changes: U1 at 390 and 320 px with five pills: lives (114 px wide, three hearts) not squeezed, no horizontal scroll, pills stack under the score (bottom 264 / 364 px), screenshot checked. U3 icon "↔️" in badge and pill. Q2/C4: pulse is `elapsed / 1000` (frozen by pause; seen in source). U4: `clearPowerUps` empties the announcer (E8.4 runs clean).

### Suite
| Check | Command | Result |
|-------|---------|--------|
| unit tests | none in project | n/a |
| lint / typecheck / build | none in project | n/a |

### Breaks
Not run: no test command exists (A5), every break would survive; see GLaDOS r1.

### Tests added
None (manual rows only; harness was scratch).

### Failures
None

### Pre-existing failures
None

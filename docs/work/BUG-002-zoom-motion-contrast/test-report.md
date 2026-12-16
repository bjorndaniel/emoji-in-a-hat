# Test report: BUG-002 Zoom, motion, contrast and small screens

## Round 1
RESULT: FAIL

No automated tests exist (A5, CG50), so every check is manual, scripted with Playwright (Chrome 159 and Firefox 162, scratch scripts, not committed) against a throwaway Node stub for `/api/scores`. P1 to P4 checks included.

### Acceptance criteria
| AC | Verified by | Result |
|----|-------------|--------|
| AC1 | E1.1 meta read: `width=device-width, initial-scale=1.0`. Computed `touch-action`: canvas `none`, panel and body `auto`. | pass. E1.2 pinch and E1.3 touch drag, and the P2 zoom-in/out-then-Play check, not run: Playwright cannot emulate pinch. Only the CSS/meta evidence above. |
| AC2 | Chrome and Firefox: reduced off: aurora `drift`, panel `pop`, Play hover `translateY(-2px)`. Reduced on: both `none`, Play and emoji hover `none`, selected emoji keeps `scale(1.06)`. Flash alpha sampled from canvas `fillStyle` over a round: peak 0.181 off vs 0.068 on (0.2 vs 0.075 theoretical). Emoji fall unchanged (round plays to game over in both). | pass |
| AC3 | Aurora paused at 18 drift phases, panel contents hidden, lightest pixel per element region; contrast computed. Viewports 320x480, 390x844, 1280x800, 768x1024, 844x390. Placeholder 4.91 to 5.36 (min 4.91), muted text, hints, label, subtitle, best, `.lb` rows, gold on `.me` (min 5.01), HUD white (min 7.68) and HUD label (min 5.30) all pass. `.final-score` gradient passes (min 4.77). Game Over `h1` gradient (needs 3:1): 390x844 **2.77** fails; 768x1024 3.23, 1280x800 3.79, 320x480 3.42, start h1 min 3.32 pass. 844x390 game-over rows below the fold, not measured per element (whole-panel check showed muted 5.26). Re-run with `--shade` 0.6: Game Over h1 at 390x844 3.06, 768x1024 3.49, all others still pass. | **fail** at 390x844 (T1) |
| AC4 | 320x480, 10 leaderboard rows: overlay `scrollHeight` 642 > 480, `scrollWidth` = `clientWidth` = 320 (no horizontal scroll, P1), Save fully on screen (x 198-267), focus on `#again-btn` fully reachable, scrolling to top shows the emoji at y 57 (P3). 390x844 start: scroll 844 = 844, no scrollbar, panel centred (182 above, 134 below). Round at 320x480: wheel does not scroll, body `overflow: hidden`. | pass |
| AC5 | Computed font-family of `#name-input`, `#submit-score`, `#play-btn`, `#again-btn`, `#change-emoji-btn`, `.emoji-btn` is `Roboto, "Segoe UI", system-ui, -apple-system, sans-serif`. | pass |
| AC6 | `pointer: coarse` (mobile emulation): start shows only `hint-coarse` ("Drag to move the hat"), game over `hint-fine` hidden. Desktop: `hint-fine` shown, `hint-coarse` hidden. | pass |
| AC7 | Stub: GET 500 gives "Leaderboard unavailable right now."; POST 500 gives "Couldn't save your score. Check your connection and tap Retry." with button "Retry" enabled; POST 429 (body `retryAfter` set to an `<img onerror>` string) gives "Too many saves in a row. Try again in 1 minute.", Retry enabled, no `img` in the list; after switching the stub to success, Retry gives "Saved ✓" and the row "Zed" shown. Same results in Chrome and Firefox. | pass |

Firefox: placeholder colour `rgba(255,255,255,0.7)` with opacity 1; all of AC1/2/4/5/6/7 checks above give the same values as Chrome.

### Suite
| Check | Command | Result |
|-------|---------|--------|
| unit tests, lint, typecheck, build | none exist (A5, CG50) | n/a |

### Breaks
Not run: the item has no automated tests, so there is nothing for a break to fail.

### Tests added
None (no test framework in the repo; scratch scripts live outside the worktree).

### Failures
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| T1 | major | `index.html` `:root --shade` | AC3/UX34: the "Game Over" title (large text, needs 3:1) reaches 2.77:1 at 390x844 at the worst aurora phase, with `--shade` 0.5. | Raise `--shade` alpha to 0.6 (plan step 5 allows up to 0.6): re-measured 3.06 at 390x844, and all other measured text stays at or above its threshold. |

### Pre-existing failures
None

## Round 2
RESULT: PASS

Changed since round 1: `--shade` alpha 0.5 to 0.6 (`index.html`) and UX11 wording. All text is light on the tinted panel, so a darker tint only raises its contrast. Re-verified AC3 (the failing one); AC1, AC2, AC4 to AC7 keep their round 1 results (their code is unchanged).

| AC | Verified by | Result |
|----|-------------|--------|
| AC3 | Chrome 159 and Firefox 162, aurora paused at 18 phases, Game Over `h1` gradient (needs 3:1) against the lightest background pixel in 8 column bands. Chrome: 390x844 3.40, 768x1024 3.80, 1280x800 4.06, 320x480 3.80, 360x640 3.30. Firefox: 3.35, 3.79, 4.04, 3.80, 3.26. Before: 2.77 at 390x844. | pass (T1 closed) |
| AC1, AC2, AC4-AC7 | unchanged since round 1 | pass (round 1 result kept) |

### Suite
No automated tests, lint, typecheck or build exist (A5, CG50). Scratch script outside the worktree.

### Breaks
Not run: no automated tests.

### Tests added
None.

### Failures
none (T1 closed)

### Pre-existing failures
None

## Round 3
RESULT: PASS

Changed since round 2: `loadLeaderboard` scrolls Play Again into view when it still has focus (U1), save error wording "select Retry" (U2). Both re-verified; AC1 to AC6 keep their round 1/2 results (code unchanged), AC7 re-checked for wording.

| AC | Verified by | Result |
|----|-------------|--------|
| U1 (AC4) | Chrome 159 and Firefox 162, stubbed `/api/scores` (600 ms delay, 10 rows), real round to game over. 320x480: Play Again focused, y 422.6-479.6 (Chrome), 422-478 (Firefox), inside the 480 viewport. 844x390: y 330.6-387.6 and 334-390, inside 390. Before: y 584-641 at 320x480. | pass |
| U2 (AC7) | Stub POST 500: "Couldn't save your score. Check your connection and select Retry.", button "Retry". Both browsers. | pass |
| AC1 | E1.2 pinch and E1.3 touch drag not run: cannot be emulated. Recorded as unverified per D2. Meta and `touch-action` evidence from round 1 stands. | unverified (D2) |

### Suite
No automated tests, lint, typecheck or build exist (A5, CG50). Scratch script outside the worktree.

### Breaks
Not run: no automated tests.

### Tests added
None.

### Failures
none

### Pre-existing failures
None

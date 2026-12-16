# Implementation: BUG-002 Zoom, motion, contrast and small screens — WP1

## Round 1
**Plan steps covered:** WP1 steps 1-10
**Addresses findings:** P1 (`min-width: 0` on `.name-row input`), P2 to P4 are Tester checks and risk notes (see below)
**Disputes findings:** none

### Files changed
| File | Change |
|------|--------|
| `index.html` | modified: tokens, zoom, reduced motion (CSS and flash), tint, scrolling overlays, fonts, hints, `renderLbMessage` and plain messages |
| `docs/ux-guidelines.md` | modified: UX11, UX13, UX45, open questions, revisions |
| `README.md` | modified: "offline" wording |

### Deviations from plan
None. P2: zoomed-round limitation (a player zoomed in at round start cannot zoom out until game over; FEAT-001's pause gives a place to zoom out) is recorded here, not in plan.md. P2/P3/P4 add Tester checks: zoom in, out, then Play shows full canvas and visible hat; E4.1 expects the focused button visible and the score reachable by scrolling up (BUG-001 focus move); AC3 also measures 768×1024 and 844×390; E4.1 also checks no horizontal scroll and a fully visible Save at 320px.

### Commands run
- Node syntax check of the inline script: ok. No automated tests (A5). `prettier --check` warns on the two Markdown files already at base, so they were not reformatted.

## Round 2
**Plan steps covered:** WP1 step 5 (contrast fallback, the plan's allowed `--shade` step)
**Addresses findings:** T1 (Game Over title 2.77:1 at 390x844)
**Disputes findings:** none

### Files changed
| File | Change |
|------|--------|
| `index.html` | modified: `--shade` alpha 0.5 to 0.6 in `:root` |
| `docs/ux-guidelines.md` | modified: UX11 tint now described as 60% |

### Deviations from plan
None. The plan's step 5 allows `--shade` up to 0.6; no text colour changed.

### Commands run
- Node syntax check of the inline script: ok. No automated tests (A5).
- `prettier --check`: warns on `index.html`, `docs/ux-guidelines.md` and `README.md`, and all three already differ from their base-commit content under prettier, so they were not reformatted (no churn outside the change).
- Tester's re-measurement (test-report, round 1): Game Over h1 at 390x844 3.06 with 0.6; other measured text unchanged and passing.

## Round 3
**Plan steps covered:** WP1 step 9 (CG20 comments, re-done)
**Addresses findings:** Q1 and C1 (catch comments, both sites), U1 (focus kept visible after leaderboard rows arrive), C2 (flash constants moved under the Render loop heading), U2 (save error now says "select Retry")
**Disputes findings:** none

### Files changed
| File | Change |
|------|--------|
| `index.html` | modified: why-comments on the two swallowing catches; `scrollIntoView` for Play Again at the end of `loadLeaderboard`; flash constants and `reducedMotion` moved under the Render loop heading; save error wording |

### Deviations from plan
None. U2 changes "tap Retry" to "select Retry" in the save error. The UX44 example in `docs/ux-guidelines.md` still quotes the older wording as an example; it is a rule example, not UI text, so it is left as is.

### Commands run
- Node syntax check of the inline script: ok. No automated tests (A5).
- `prettier --check index.html` warns, as at base (already non-conforming before this item), so the file was not reformatted.

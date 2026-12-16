VERDICT: APPROVED

# Plan review: BUG-002 Zoom, motion, contrast and small screens, round 1

**Reviewed:** plan
**Reviewer:** Phoenix (plan-reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| P1 | minor | Step 6 / Tests AC4 E4.1; `index.html:217-238` | The name row does not fit at 320px wide. A flex `input` keeps its `min-width: auto` (its intrinsic width at the default `size=20`), so it does not shrink. I measured it in headless Chrome at 320×480 with the step 6 and step 7 CSS applied. The input stays 206px wide, the row needs 297px but has 199px, and the Save/Retry button ends at x=342, past the 320px viewport. Today `body { overflow: hidden }` cuts this off. With step 6, `overflow-y: auto` makes `overflow-x` compute to `auto`, so the overlay scrolls sideways (scrollWidth 342 > clientWidth 305) and Save is half off-screen. You can still reach it, so E4.1 passes only barely. | In step 6, add `min-width: 0` to `.name-row input`. In E4.1, add a check: no horizontal scroll, and the whole Save button visible at 320px. |
| P2 | minor | Risks / UX considerations; Tests AC1 | Once zoom is allowed, a player can pinch-zoom on the start screen and then tap Play. The round then runs in a zoomed view: the hat sits at `H - 90` and may be off-screen. The canvas (`touch-action: none`) and the HUD (`pointer-events: none`) cover the whole screen, so nothing accepts a pinch-out until game over. This is new on Android; iOS already ignores `user-scalable=no`. Separately, `resize()` reads `innerWidth`/`innerHeight`, and some engines (iOS Safari) report the visual viewport there, so the canvas size after zooming in and back out is unverified. UX37 keeps `touch-action: none`, so the plan's approach stands. | Record the zoomed-round limitation under Risks (FEAT-001's pause overlay will give the player a place to zoom out). Add an AC1 test: zoom in on the start screen, zoom back out, press Play. Expected: the canvas fills the screen and the hat is visible at the bottom. |
| P3 | minor | Tests AC4 E4.1 | E4.1 expects the panel's top to be visible at scroll 0. UX31 moves focus to the primary button when an overlay opens (BUG-001 builds first). At 320×480 that `focus()` scrolls the overlay down to Play Again, so game over opens with the heading and score scrolled out of view and the Tester will not see scroll 0. | Make E4.1 say what is expected after BUG-001's focus move: the score can be reached by scrolling up, and the focused button is visible. Without that, the Tester will report a failure that is not one. |
| P4 | minor | Tests AC3 | The lightest backdrop depends on the viewport, because the aurora blobs are sized in `vmax`, placed in % and blurred 80px. At 768×1024 the pink blob's centre falls just inside the panel's left edge, near full intensity. The plan samples only 320×480, 390×844 and 1280×800, and its margins are thin (`.me` gold 4.55, title red 3.12). | Add a portrait tablet (768×1024) and a landscape phone (844×390) to the AC3 measurement. |
| P5 | nit | plan.md | 13.8 KB against the ~10 KB budget for an M plan. The Context and Tests sections repeat line references and measured values. | None needed for this round. |

## Attacks the plan survived
- Independent contrast maths: the plan's measured values check out. Untinted `rgb(143,73,135)` gives 3.85:1 for 70% white, and tinted `rgb(98,55,103)` gives 5.49:1. A full overlap of all three blobs would fail even with the tint (about 4.1:1), but the blob positions cannot produce that overlap.
- Step 6 centring, measured in headless Chrome. At 390×844 the start screen has no scroll (scrollHeight = clientHeight = 844) and the panel is centred. At 320×480 the overlay scrolls and the panel's top is not cut off.
- Reduced-motion specificity: `.emoji-btn:hover:not(.selected)` (0,3,0) leaves the selected emoji at `scale(1.06)`. The `.btn:hover` override comes later at equal specificity, so it wins. `#gameover-emoji` is covered.
- `font: inherit` on `button, input`: the class rules (`.btn`, `.emoji-btn`, `.name-row *`) have higher specificity and keep their sizes and weights. Only the family changes.
- Damage flash: the peak goes from 0.2 to 0.075, with the same 1.5/s decay and no added flashing. Reading `matchMedia` live handles a toggle mid-session.
- 429 wording: `RL_WINDOW_MS = 60_000` and `retryAfter` is at most 60 (`api/src/functions/scores.js:11,45-46`), so "Try again in 1 minute" is always true. The concurrency branch returns 1 s, which "1 minute" also covers.
- E7.3: on success `submitBtn` stays disabled and its label becomes `Saved ✓` (`index.html:771,791`), so Retry after a failure ends in the right state.
- The `pointer: coarse` swap hides only hints, never controls. A hybrid device follows its primary pointer, as UX45 says.
- E4.3: `html, body { overflow: hidden }` stays, and overlays are hidden during play, so nothing scrolls during a round.
- The `--shade` background shorthand is valid: a `var()` colour as the final layer works as the background colour.

## Checked and fine
- Every AC and every example maps to a step and a manual test (A5, CG50).
- CG14, CG16, CG20, CG32, CG38 and CG50 say what the plan says they do. `renderLbMessage` with `textContent`/`replaceChildren` meets CG32 and CG38.
- TB3 and T3 exist in the security model (`docs/security-model.md:42,52`). Rows keep `escapeHtml`, and no boundary or threat changes, so the document needs no update.
- The UX13 departure (the `--shade` tint) is declared in the Summary and updated in step 10. The UX11 tokens and the UX45 classes are documented.
- `README.md:40` mentions "offline" as the plan says.
- Classification: M, security-sensitive yes (TB3 rendering), UI-facing yes. One WP covers all three files and depends on BUG-001 (D1).
- Nothing in the plan goes beyond the request. The out-of-scope list (font sizes under 15px, canvas font, safe areas) is reasonable.

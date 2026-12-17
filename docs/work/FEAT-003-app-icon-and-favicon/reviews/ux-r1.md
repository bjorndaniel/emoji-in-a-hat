VERDICT: APPROVED

# UX review: FEAT-003 App icon and favicon, round 1

**Reviewed:** diff vs base_commit + untracked files. Sources: `docs/ux-guidelines.md` (UX11, UX12, UX16), request D1/D2, goa-gester `web/public/` icons, the in-game hat in `index.html`, `.devagents/ux-defaults.md`. I saw the running app with Playwright and looked at the icons at 16, 32, 128, 180 and 512 px.
**Reviewer:** Isabelle (UX Reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| U1 | nit | icon.svg:146-147, index.html:8 | The simplified small variant (bolder rim, no streaks) exists only in `favicon.ico`. Chrome, Edge and Firefox use `icon.svg` for the tab, because it is linked first with an SVG type. At 16 px the gold streaks and the pink band turn into specks. Hat and logo can still be told apart, so E1.3 holds. | Optional: make the streaks thicker or shorter in `icon.svg` so they still read at 16 px, or leave as is. |

## Checked and fine
- AC1 / D1: the white-to-grey globe drops into a black top hat, and the logo stays whole apart from the edge that sinks into the hat opening. The hat uses the in-game hat's colours (`#3a3a4a`/`#15151f` gradient, `#ff5d8f` band, index.html:681-696), so the icon looks like the game. The approach (one added element, motion streaks) matches goa-gester's icon.
- E1.3: in the ICO frames at 16 and 32 px, and in the SVG at 16 and 32 px, the hat and the globe can be told apart on light (#fff, #dee1e6) and dark (#202124) tab strips.
- E2.1: the maskable 512 keeps the hat, the globe and the streaks well inside the centre 80% circle, with a full-bleed background.
- `apple-touch-icon.png` is opaque and full-bleed, as iOS expects.
- E2.2: `manifest.json` has the name, `start_url` `/`, `standalone`, and `#0f0c29` colours that match the backdrop (UX11, UX13). `theme-color` is the same value.
- E3.1: on the preview, all 7 files return 200 with the right content type (`image/svg+xml`, `image/x-icon`, `image/png`, `application/json`). The console has no errors or warnings.
- The start screen looks the same as before, because only `<head>` changed. The UX16 update and its revision line declare the new image assets.

## Notes for the PM
- The Playwright tool saved its snapshots and screenshots in `C:\Projects\bjorndaniel\emoji-in-a-hat\.devagents\runs\playwright\`, its configured output folder in the main checkout. I wrote nothing else, and the preview stopped without listing any changed files.
- I did not open bjorndaniel.se, because my role keeps me off other sites. For E1.1 I relied on the plan's description of the logo (white to light grey) and on the implementer's note that the shapes are traced from the site's own vector mark.
- I could not see the real browser tab or the install prompt. I checked the favicon by rendering the ICO frames and the SVG inside the page instead.

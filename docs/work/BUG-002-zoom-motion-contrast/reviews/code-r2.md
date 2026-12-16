VERDICT: APPROVED

# Code review: BUG-002 Zoom, motion, contrast and small screens, round 2

**Reviewed:** the diff against base_commit f179bca plus the untracked files. This is my first review of the item, so I reviewed the whole change.
**Reviewer:** Geralt (Code Reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| C1 | minor | index.html:836, index.html:873 | Step 9 of the plan says the swallowing catches keep or get a `/* why */` comment (CG20). This change rewrites both catch bodies (`loadLeaderboard`, `submitScore`) but adds no comment. The failure does reach the player as a message, so the catches do not hide it. That is why this is minor and not a `must` departure. | Add a one-line reason to each catch, for example `// any network/HTTP failure: show a plain message, the game stays playable (UX2)`. |
| C2 | nit | index.html:697-704 | `FLASH_ALPHA`, `FLASH_ALPHA_REDUCED` and the `reducedMotion` lookup sit at the end of the HUD updates section, beside `let flash`. They are not at the top of the Render loop section, which is the only place that reads them (CG13, plan step 4). | Optionally move the three lines under `// ---------- Render loop ----------`. |

## Checked and fine
- Viewport meta no longer blocks zoom. `touch-action: none` is still only on `#game`.
- Reduced motion. The selectors cover the aurora, panel pop, `#gameover-emoji` pop and hover lifts. `.emoji-btn:hover:not(.selected)` has specificity (0,3,0), so it overrides the hover lift and a selected emoji keeps `scale(1.06)`. `.btn:active` and gameplay feedback are unchanged. `reducedMotion.matches` is read on every frame, so an OS toggle takes effect at once.
- `flashAlpha(level, reduced)` is pure (CG50) and the peaks are named constants (CG16).
- Scrolling overlays. `.overlay` uses `justify-content: flex-start` and `overflow-y: auto`, and `.panel` uses `margin-block: auto`. The panel is centred when it fits, and its top stays reachable when it does not. `html, body` keep `overflow: hidden`. `min-width: 0` on the input keeps the name row inside 320px.
- Contrast tint. `.panel` and `.stat` put the glass over `--shade`. `.btn.secondary` keeps plain glass, which is fine because it already sits on a tinted panel. Muted text now uses `--text-muted` instead of `opacity`. The placeholder sets `opacity: 1` for Firefox. `color-scheme: dark` is set.
- Fonts. `button, input { font: inherit; }` comes after the reset. The class rules are more specific and keep their own sizes and weights.
- Device hints. `.hint-coarse` is hidden by default, and the `@media (pointer: coarse)` block comes later, so its swap wins. Both key hints carry `hint-fine`.
- `renderLbMessage` writes constant text with `textContent`, so the CG32 `innerHTML` writes of `retryAfter` and of the status messages are gone. The unused `res.json()` read in the 429 branch is removed (CG14). Button states and `focusAfterSave` calls are unchanged.
- The `README.md` wording and the UX11, UX13 and UX45 updates in `docs/ux-guidelines.md` match the code. The open-question bullets this item resolves are removed.

Files reviewed: C:\Projects\bjorndaniel\emoji-in-a-hat\.work\BUG-002-zoom-motion-contrast\index.html, C:\Projects\bjorndaniel\emoji-in-a-hat\.work\BUG-002-zoom-motion-contrast\docs\ux-guidelines.md, C:\Projects\bjorndaniel\emoji-in-a-hat\.work\BUG-002-zoom-motion-contrast\README.md

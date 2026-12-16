VERDICT: APPROVED

# Security review: BUG-002 Zoom, motion, contrast and small screens, round 2

This is my first security review of this item, so I audited the whole change from `f179bca`: `index.html`, `docs/ux-guidelines.md` and `README.md`. I also checked the item folder for secrets.

## Threat model
- Trust boundary: TB3 (API response → browser DOM), which applies to threat T3 (stored XSS). The change lowers T3 risk. The 429 branch used to put `retryAfter` from the response into `innerHTML`. That value is now gone, and every status line is constant text written with `textContent` through `renderLbMessage` (`index.html:804-809`).
- No new input, network call, storage key, auth path, actor or dependency. Zoom, the `color-scheme` setting, the font stack (local Roboto only, no web-font request) and the CSS changes do not cross any boundary.
- The access model and threats in `docs/security-model.md` are unchanged, so leaving that document as it is is correct.

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| S1 | nit | docs/security-model.md:42,52 | [info] The `escapeHtml` line references (`index.html:747, 752`) are stale. The function is now at `index.html:825`, and the leaderboard sink is at `:817`. This was already approximate before this change, and the plan says so. | Optional: point to the function name instead of a line number the next time the security model is edited. |

## Checked and fine
- **DOM sinks:** the four status messages (loading, empty, unavailable, rate-limited and save failed) now go through `textContent` and `replaceChildren`. The only `innerHTML` writes left are the leaderboard rows (`:817`, names escaped, unchanged) and a constant button label (`:894`). This change adds no new sink.
- **429 handling:** the client no longer parses the response body. This removes a sink that the server controlled. The fixed "1 minute" wording is a UX matter, not a security one.
- **Error messages:** the developer-facing text ("run on Azure", "backend offline") is gone. The new text reveals nothing about the backend.
- **Viewport:** removing `maximum-scale=1.0, user-scalable=no` has no security effect.
- **Fonts:** `Roboto` in `font-family` only uses a font already installed on the device. There is no `@font-face` and no third-party request, which matches decision D4 from CHORE-003.
- **`matchMedia` and `flashAlpha`:** these are local and the user cannot inject anything into them. The flash alpha is a numeric constant multiplied by `flash`, which the game sets.
- **Dependencies, CI, config:** no change to `api/`, the lockfiles, the workflows or `staticwebapp.config.json`.
- **Secrets:** nothing in the item folder `docs/work/BUG-002-zoom-motion-contrast/`.
- **Prompt injection:** none in the changed files or the item files.

## Notes for the PM
- The brief contained only the template fields and the task, so there was nothing to ignore. No project scanners were run, because this change adds no dependency and no new code path that a scanner would cover.
- Worktree: `C:\Projects\bjorndaniel\emoji-in-a-hat\.work\BUG-002-zoom-motion-contrast`. Save this review as `reviews/security-r2.md`.

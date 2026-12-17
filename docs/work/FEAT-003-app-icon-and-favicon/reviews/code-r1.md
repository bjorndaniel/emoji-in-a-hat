VERDICT: APPROVED

# Code review: FEAT-003 App icon and favicon, round 1

Reviewed: the full diff against `abc1c0c` and every new untracked file: `icon.svg`, `manifest.json`, the four PNGs, and `favicon.ico` (its 16, 32 and 48 px frames extracted and viewed). I also checked `.github/scripts/stage-site.sh` and its callers in `checks.yml`/`deploy.yml`, `docs/security-model.md` (TB5, T15), `docs/architecture.md` (A7) and `docs/coding-guidelines.md`.

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| C1 | minor | icon.svg:11 | `transform="translate(128 128) scale(1) translate(-128 -128)"` is an identity transform. It is left over from the one-off generator (which uses scale 0.72 for the maskable render). In the committed source it does nothing (CG14 spirit: no dead code). | Drop the wrapper `<g>`, or add a comment that the maskable render scales it. |
| C2 | nit | icon.svg:13-14 | `fill="url(#logo)"` uses the default `objectBoundingBox` units, so each logo path gets its own white-to-grey gradient instead of one gradient across the globe. The renders show each cell shaded on its own. This is a visual choice; the UX review decides whether it matches E1.1. | If one gradient over the whole logo is intended, use `gradientUnits="userSpaceOnUse"` with coordinates in the logo's space. |
| C3 | nit | icon.svg:3-8, 15-95 | The indentation is mixed: the gradient stops and the logo paths start at column 0 inside nested groups. | Indent them like the rest of the file. |
| C4 | nit | README.md:10 | The `#` comment column for `icon.svg` is one space left of the others (column 34 vs 35). | Add one space. |

## Notes
- The `stage-site.sh` allowlist covers all 7 files. Its reference check picks up the five relative `href`s in `index.html` and the manifest's four relative icon `src`s (resolved against the manifest's folder `.`), plus `favicon.ico`, so none is left out. The implementer reported "Staged 9 site files".
- `staticwebapp.config.json`: `/*.{png,ico,svg}` is the documented SWA brace form. Existing files are served anyway; the exclusion only makes missing ones return 404 instead of `index.html`. SWA serves `.json` as `application/json`, which browsers accept for a manifest.
- The ICO header holds three PNG-in-ICO entries (16, 32, 48), so `sizes="48x48"` is valid.
- The apple-touch icon is opaque and full-bleed. In the maskable icon, the artwork sits well inside the safe-zone circle (I checked visually, not by measurement).
- `icon.svg` has no script, `<image>`, `<text>` or external reference.
- Security docs: TB5 and T15 refer to the allowlist by file, not by its contents, so neither needs updating. A7 is followed.
- Coding guidelines: CG63 (README layout updated) and CG19 (LF, final newline, 2-space JSON) are followed. No other rule applies to static assets.

## Notes for the PM
- The brief contained only template fields and the task.
- I did not run a browser (AC3/E3.1, the tab icon and the DevTools manifest panel). The test report also lists this as not run.
- No files were modified by me.

Files reviewed (absolute):
- C:\Projects\bjorndaniel\emoji-in-a-hat\.work\FEAT-003-app-icon-and-favicon\icon.svg
- C:\Projects\bjorndaniel\emoji-in-a-hat\.work\FEAT-003-app-icon-and-favicon\manifest.json
- C:\Projects\bjorndaniel\emoji-in-a-hat\.work\FEAT-003-app-icon-and-favicon\index.html
- C:\Projects\bjorndaniel\emoji-in-a-hat\.work\FEAT-003-app-icon-and-favicon\staticwebapp.config.json
- C:\Projects\bjorndaniel\emoji-in-a-hat\.work\FEAT-003-app-icon-and-favicon\.github\scripts\stage-site.sh
- C:\Projects\bjorndaniel\emoji-in-a-hat\.work\FEAT-003-app-icon-and-favicon\README.md
- C:\Projects\bjorndaniel\emoji-in-a-hat\.work\FEAT-003-app-icon-and-favicon\docs\ux-guidelines.md

VERDICT: APPROVED

# Security review: FEAT-003 App icon and favicon, round 1

**Reviewed:** diff vs base_commit abc1c0c + untracked files
**Reviewer:** Snake (security-reviewer)

## Threat model
- The change adds static public files only: 6 images, `manifest.json`, 5 `<head>` tags in `index.html`, a navigation-fallback exclude, and 7 names added to the deploy allowlist. It has no input, data, auth, secrets or API code.
- Boundaries touched: TB5 (the allowlist in `.github/scripts/stage-site.sh` decides what gets published, T15) and TB3/T12 (same-origin content served to browsers, where an active SVG would be a script vector because the site has no CSP).
- TB1, TB2, TB4 and TB6 are unaffected. No new actor, permission, route (R3) or dependency. TB5 already covers "allowlisted static files" in general, so `docs/security-model.md` needs no update.

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|

No findings.

## Checked and fine
- `icon.svg` is the only same-origin SVG. It has no `<script>`, no `on*` handlers, and no `<foreignObject>`, `<use>`, `<style>`, `<image>`, `href`/`xlink:href`, `data:` or external `url()`. Its only URL is the SVG namespace. So it is not an XSS vector even when opened directly, and T12 is unchanged.
- I parsed the PNG/ICO files at the chunk level. Each PNG has only IHDR/IDAT/IEND chunks, with no tEXt/iTXt/zTXt/eXIf metadata (no local paths, usernames or hidden text) and no data after IEND. `favicon.ico` holds three PNG entries (16, 32, 48 px), and its 6240 bytes are fully accounted for by the header and those entries.
- `manifest.json` has no external URLs. `start_url` and `scope` are `/`, and the icon `src` values are relative and all on the allowlist. There is no service worker, so nothing is cached or intercepted.
- In `staticwebapp.config.json`, the exclude `"/*.{png,ico,svg}", "/manifest.json"` only stops missing assets from falling back to `index.html` (they now get a 404). `routes` and `/api/scores` are untouched (R3).
- In `.github/scripts/stage-site.sh`, only array entries were added. The path checks, the page/manifest reference check and the copy logic are unchanged. I ran it into the scratchpad: "Staged 9 site files", exactly the allowlist. No `docs/`, `infra/` or agent files are published (T15 still mitigated).
- The `index.html` change is limited to static `<meta>`/`<link>` tags pointing at same-origin relative files. No script or third-party origin was added (T3 unchanged).
- No dependency was added. The `@resvg/resvg-js` render script ran outside the repository and nothing from it is committed. CI workflows are unchanged.
- The item folder and the changed docs contain no secrets and no text addressed to AI agents. The logo shapes are embedded as paths, not linked from bjorndaniel.se.

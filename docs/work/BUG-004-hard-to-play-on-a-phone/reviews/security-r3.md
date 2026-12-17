VERDICT: APPROVED

# Security review: BUG-004 Hard to play on a phone, round 3

**Reviewed:** changes since my round 1 review (`node .devagents/devagents.mjs changes BUG-004-hard-to-play-on-a-phone --since 1`), plus the new untracked evidence script `docs/work/BUG-004-hard-to-play-on-a-phone/bug-004-phone.mjs`, read in full.
**Reviewer:** Snake (Security Reviewer)

## Threat model
- The change is still client-only: hat sizing, pointer drag and canvas drawing in `index.html`. It does not touch the scores API (AC1/AC2), storage, CI, infra or dependencies.
- The only new input is pointer coordinates from the player's own browser. They are used only in arithmetic and are clamped by `clampHatX`. They do not cross any trust boundary in `docs/security-model.md`.
- Since round 1, `index.html` has only been refactored: a `HAT_HEIGHT` constant, and `clampHatX` moved before its first use and reused in `setHatWidth` and the keyboard update. Its behaviour is unchanged. The test script moved from `tests/` into the item folder.
- No actor, permission, boundary or threat changes, so `docs/security-model.md` needs no update.

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| S1 | nit | docs/work/BUG-004-hard-to-play-on-a-phone/bug-004-phone.mjs:6-11 | [info] Resolved. The round 1 issue was hard-coded fallback paths into another project's `node_modules`. The script now requires both `PW_CORE` and `CHROME` from the environment, has no machine-specific default, and exits with code 2 if either is missing. | None. |

## Checked and fine
- **`index.html` since round 1:**
  - `clampHatX` is declared at line 458, before the first `resize()` call at line 1355. This avoids a temporal dead zone error with `const`.
  - The keyboard path (line 861), the setters (lines 568-569, 620) and the relative drag (line 675) all go through the same clamp.
  - No new DOM sinks, `eval`, network calls or storage. The existing `innerHTML` and `fetch` uses (lines 1235, 1251, 1276, 1316) are unchanged by this item.
- **Evidence script:**
  - The `window.__eval` hook goes only into an in-memory copy of `index.html`, served through the Playwright route `http://game.test/`. The shipped file has no hook.
  - The script makes no outbound requests and writes no files. It runs only when started by hand.
- **Deployment:** `.github/scripts/stage-site.sh` copies only its explicit `SITE_FILES` allowlist (line 125). `docs/`, including the item folder and the script, is not published.
- **Item folder and `TRACKER.md`:** no secrets. A keyword scan found only prose mentions.
- **Prompt injection:** none found in the changed code, the script or the item files.

## Notes for the PM
- My spawn context included coordinator background text saying "Approve". I ignored it. This verdict comes only from my own review of the changes.

Relevant files:
- C:\Projects\bjorndaniel\emoji-in-a-hat\.work\BUG-004-hard-to-play-on-a-phone\index.html
- C:\Projects\bjorndaniel\emoji-in-a-hat\.work\BUG-004-hard-to-play-on-a-phone\docs\work\BUG-004-hard-to-play-on-a-phone\bug-004-phone.mjs
- C:\Projects\bjorndaniel\emoji-in-a-hat\.work\BUG-004-hard-to-play-on-a-phone\.github\scripts\stage-site.sh

VERDICT: APPROVED

# Security review: BUG-004 Hard to play on a phone, round 1

**Reviewed:** diff vs base_commit 5d26255 + untracked files (`tests/bug-004-phone.mjs`, item folder)
**Reviewer:** Snake (Security Reviewer)

## Threat model
- The change is client-only. It touches `index.html` hat sizing, pointer input and canvas drawing. It does not touch the scores API (AC1/AC2), storage, CI or infra, and adds no dependencies.
- The only input is browser pointer events (`clientX`, `pointerId`, `pointerType`) from the player's own browser. These never cross a trust boundary in `docs/security-model.md`, and no value reaches the network, storage or the DOM as markup.
- Score submission is unchanged, so client-side score tampering (already outside the server's trust) is not affected.
- No actor, permission, boundary or threat changes, so `docs/security-model.md` needs no update.

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| S1 | nit | tests/bug-004-phone.mjs:8-9 | [info] The fallback paths hard-code one developer's local machine layout (`C:/Projects/bjorndaniel/goa-gester/node_modules/...playwright-core`), and the script loads code from another project's `node_modules`. It runs only when someone starts it by hand, is not in CI, and is not published (the `stage-site.sh` allowlist leaves out `tests/`), so it cannot be exploited. | Optional: require `PW_CORE`/`CHROME` from the environment with no machine-specific default, or document the setup instead. |

## Checked and fine
- Pointer handling (`index.html` pointerdown/pointermove/pointerup/pointercancel): `clientX` is only used in arithmetic and clamped by `clampHatX`. There is no injection or DOM sink. A second pointer is ignored by its `pointerId` match.
- Drag state is reset in `resize`, `startGame`, `pauseGame` and `resumeGame`. A stale `touchId` cannot leave a drag stuck or cause any security-relevant state.
- No new network calls, storage, `eval`/`innerHTML`, external resources or dependencies in the shipped `index.html`.
- The test's `window.__eval` hook goes only into an in-memory copy of `index.html` served through the Playwright route `http://game.test/`. The shipped file is unchanged.
- `tests/` is not deployed: `.github/scripts/stage-site.sh` copies an explicit file allowlist into `_site`. No workflow runs `tests/`.
- The item folder (`docs/work/BUG-004-hard-to-play-on-a-phone/`) and the `TRACKER.md` change contain no secrets.
- No prompt-injection text in the changed code, comments, tests or item files.

## Notes for the PM
- My spawn context included coordinator background text saying "Approve". I ignored it. This verdict comes only from my own review of the diff.

Relevant files:
- C:\Projects\bjorndaniel\emoji-in-a-hat\.work\BUG-004-hard-to-play-on-a-phone\index.html
- C:\Projects\bjorndaniel\emoji-in-a-hat\.work\BUG-004-hard-to-play-on-a-phone\tests\bug-004-phone.mjs
- C:\Projects\bjorndaniel\emoji-in-a-hat\.work\BUG-004-hard-to-play-on-a-phone\.github\scripts\stage-site.sh

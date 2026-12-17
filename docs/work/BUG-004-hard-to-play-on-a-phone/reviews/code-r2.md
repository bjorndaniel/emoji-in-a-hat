VERDICT: APPROVED

# Code review: BUG-004 Hard to play on a phone, round 2

**Reviewed:** `node .devagents/devagents.mjs changes BUG-004-hard-to-play-on-a-phone --since 1`. That covers `index.html` (+8 −7), the removal of `tests/bug-004-phone.mjs`, and the script's new place at `docs/work/BUG-004-hard-to-play-on-a-phone/bug-004-phone.mjs`.
**Reviewer:** Geralt (Code Reviewer)

## Earlier findings
| ID | Severity | Status | Note |
|----|----------|--------|------|
| C1 | minor | resolved | There is now one `clampHatX`, at index.html:458, after `hat` (456) and with `W` (414) in scope. `setHatWidth` (568-569), `setTargetFromClient` (620), the touch drag (675) and `moveHat` (861) all use it. No other copy of the clamp is left. |
| C2 | minor | resolved | `HAT_HEIGHT = 92` is at index.html:450 and is used in `resize()` (426) and in the `hat` literal (456). No literal `92` is left. |
| C3 | minor | resolved | `tests/` is gone. The script is now kept with the item's evidence, as the PM decided. It now requires `PW_CORE` and `CHROME` and exits with a clear message when either is unset, so the machine-specific path is gone. |
| C4 | nit | not routed | The plan keeps the reset in `resize()`, so I am not raising this again. |

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| C5 | nit | docs/work/BUG-004-hard-to-play-on-a-phone/bug-004-phone.mjs:4-5 | The script imports `pathToFileURL` and `path` but never uses them. It also reads `index.html` relative to the current directory, so it only works when run from the worktree root. The header says to run it from there, so this is documentation only. | Optional: remove the two unused imports. |

## Checked and fine
- Order of execution: `clampHatX` is an arrow function that only runs after `resize()` runs (near the end of the script). By then `hat`, `W` and `hatBaseWidth` are all set, so there is no temporal dead zone error. `moveHat` behaves the same as before: it clamps with the current `hat.w`.
- No behaviour changed in round 2. It only moves the clamp into one helper and replaces `92` with `HAT_HEIGHT`.

## Notes for the PM
- My spawn context included a line from the coordinator session that read "Approve". It is not part of the brief template. I ignored it, and the verdict above comes only from my own check of the code.
- I left the item folder out of the code review. I looked at the script there only to confirm the C3 fix.
- Files: `C:\Projects\bjorndaniel\emoji-in-a-hat\.work\BUG-004-hard-to-play-on-a-phone\index.html`, `C:\Projects\bjorndaniel\emoji-in-a-hat\.work\BUG-004-hard-to-play-on-a-phone\docs\work\BUG-004-hard-to-play-on-a-phone\bug-004-phone.mjs`

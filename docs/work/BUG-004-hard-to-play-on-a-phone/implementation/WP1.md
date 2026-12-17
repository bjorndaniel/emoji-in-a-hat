# Implementation: BUG-004 Hard to play on a phone — WP1

## Round 1
**Plan steps covered:** WP1 steps 1, 2, 3, 4, 5
**Addresses findings:** n/a
**Disputes findings:** none

### Files changed
| File | Change |
|------|--------|
| `index.html` | modified — hat base width `clamp(0.25*W, 90, 160)` in `resize()`; relative touch/pen drag with `touchId`; mouse and keyboard paths unchanged; hat drawing scaled by `hatScale()` |

### Deviations from plan
- `pointerDown` removed; `touchId` (the dragging pointer's id, or null) replaces it. Mouse never used `pointerDown` to move (it always moved in PLAY), so the mouse path is unchanged.
- `resize()` resets `touchId` as the plan says; `startGame()` and pause/resume reset it too.
- The `pointercancel` listener is added beside `pointerup`, both calling the same `endTouchDrag`.
- `setTargetFromClient` now calls a shared `clampHatX` helper, so the clamp is written once.

### Findings with no change, and disputed findings
n/a

### Minor findings not fixed
n/a

### Commands run
- `git -C <wt> branch --show-current` → `devagents/BUG-004-hard-to-play-on-a-phone`
- Extracted the inline `<script>` and ran `node --check` → passes.
- No formatter, linter or test framework is configured for `index.html` (no `package.json`), so no formatter run. Browser checks of E1–E4 are left to the Tester.

## Round 2
**Plan steps covered:** WP1 steps 1–5 (fixes only)
**Addresses findings:** C1, C2
**Disputes findings:** none

### Files changed
| File | Change |
|------|--------|
| `index.html` | modified — `clampHatX` moved up beside the hat constants and used by `setHatWidth` and `moveHat` (C1); `HAT_HEIGHT = 92` added and used for `hat.h` and the `hat` literal (C2) |

### Findings addressed
- **C1** — fixed. The local clamp in `setHatWidth` and the inline clamp in `moveHat` now call the single `clampHatX`. `setTargetFromClient` uses it as before.
- **C2** — fixed. `HAT_HEIGHT` replaces both literal `92` values. No other `92` remains in the file.
- **C3, C4** — not routed to this round; not changed.

### Deviations from plan
none

### Commands run
- Inline `<script>` extracted and `node --check` → passes.
- `node tests/bug-004-phone.mjs` → ALL PASSED.
- `grep` for `92` and the old clamp → no leftovers.

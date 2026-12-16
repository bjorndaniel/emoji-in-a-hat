# Implementation: FEAT-001 Pause and end round — WP1

## Round 1
**Plan steps covered:** WP1 steps 1-7 (step 0: base already contains BUG-001 and BUG-002)
**Addresses findings:** P1-P6 (plan review)
**Disputes findings:** none

### Files changed
| File | Change |
|------|--------|
| `index.html` | modified: pause/countdown states, ⏸ button, pause overlay, countdown element, keys, loop/render/pointer |
| `docs/ux-guidelines.md` | modified: UX28, UX29, UX31, open question removed, revision line |

### Deviations from plan
- Reused BUG-002's `.btn.secondary` and the `.hint-coarse` media block (no new `.btn-secondary`).
- P1: Escape/P also act when focus is inside a hidden overlay (`allowsPauseKey`).
- P2: `hud.inert` set in `pauseGame`, cleared in `resumeGame`, `endRound`, `startGame`.
- P3: `#countdown` is always rendered, empty when idle (no `hidden` class).
- P4: P is ignored with Ctrl, Meta or Alt.
- P5: for E2.2 use a logpoint on `elapsed` in `update`, not a breakpoint.
- P6: plan trimming is the Planner's file, not changed.
- Added `tickCountdown` call in `loop`; `resumeGame` blurs the focused element so Escape/P work from body.

### Commands run
- `node --check` on the extracted script → ok. Prettier warns on `docs/ux-guidelines.md` (pre-existing style, not reformatted to avoid unrelated changes). No browser run.

## Round 2
**Plan steps covered:** fixes only (no new plan steps)
**Addresses findings:** Q1, Q2, Q3 (qa-r1); C1, C2, C3 (code-r1); U1, U2, U3, U4 (ux-r1)
**Disputes findings:** none

### Files changed
| File | Change |
|------|--------|
| `index.html` | modified: `isRoundFrozen()` helper; `blurFocus()` shared by start and resume; resume clears held keys and drag; countdown drag fix; HUD markup moved after the overlays; `.key-hint` replaced by `hint-fine`; ⏸ hover border |

### Findings addressed
- Q1: fixed. `isRoundFrozen()` added in Game state and used by `render` for the hat.
- Q2: point to the manual checks in `test-report.md` (round 1 rows, all PASS). No browser run in this round.
- Q3: fixed. `resumeGame()` clears `keys.left`, `keys.right` and `pointerDown`, so a key held through a window switch in PAUSE cannot run the hat after the countdown.
- C1: fixed. `pointerdown` in COUNTDOWN sets `pointerDown` and does not set the target, so a resting finger drags once PLAY starts and the hat does not jump.
- C2: fixed. `startGame` and `resumeGame` both call `blurFocus()`.
- C3: fixed. The `allowsPauseKey` comment names the hidden-overlay case.
- U1: fixed. `#hud` and `#countdown` moved after the overlays in the markup. Both are `position: fixed` with z-index, so stacking is unchanged, and Tab during play reaches ⏸.
- U2: fixed. The pause hint is `hint hint-fine`; the `.key-hint` rule is removed.
- U3: fixed. `.hud-btn:hover` brightens the border.
- U4: no change needed. The countdown's `rgba(0,0,0,0.6)` text shadow follows the existing literal shadows (`.stat` and `.hud-btn` use `rgba(0,0,0,...)`), which UX11 does not tokenize. A token would be a separate change.

### Deviations from plan
- None new. Round 1 deviations stand.

### Commands run
- `node --check` on the extracted script → ok.
- `git diff --check` → clean.
- `prettier --check index.html` → warns. The base commit `a5147fb` warns the same way, so the file is hand-formatted and was not reformatted.

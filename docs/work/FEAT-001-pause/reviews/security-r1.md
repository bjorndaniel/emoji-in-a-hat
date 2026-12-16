VERDICT: APPROVED

# Security review: FEAT-001 Pause and end round, round 1

**Reviewed:** diff vs base_commit a5147fb + untracked files (index.html, docs/ux-guidelines.md, docs/work/TRACKER.md; item folder checked for secrets only)
**Reviewer:** Snake (Security Reviewer)

## Threat model
- The change is client-side only, in `index.html`: new game states (PAUSE, COUNTDOWN), a ⏸ HUD button, a pause overlay, a countdown live region, Escape/P key handling, and `visibilitychange`/`blur` listeners.
- TB1 (POST `/api/scores`) is reached only through the existing `endGame` → Save path. End round reuses `endGame` unchanged, so the score it posts is one the player already reached. T1 (faked scores) stays open with the same exposure: the server never verified play, so pausing adds no new way to inflate a score.
- TB3 (API → DOM) is not touched. All new text is static markup or set with `textContent`.
- No actor, permission, boundary or threat changes, so `docs/security-model.md` needs no update.

## Findings
None.

## Checked and fine
- DOM writes: `countdownEl.textContent` gets only `String(Math.ceil(...))` of an internal number. The pause overlay copy is static HTML. There is no `innerHTML` and no new sink.
- State guards: `pauseGame`, `resumeGame` and `endRound` check `state`. So `blur` or `visibilitychange` on the menu or game-over screen does nothing, and End round cannot fire twice or outside PAUSE (index.html:886-912).
- Key handling: Escape/P ignore `e.repeat`, Ctrl/Meta/Alt+P is excluded, and the shortcuts act only from the page body or pause controls (`allowsPauseKey`). They cannot take over the name input.
- `hud.inert` is set and cleared on every path (pause, resume, end round, start), so no control stays stuck inert or reachable when it should not be.
- Resource use: no new timers or intervals. The countdown runs in the existing rAF loop, and particles are frozen, not piling up, during PAUSE/COUNTDOWN.
- No new network call, `localStorage` key, dependency, CI or infra change.
- Item folder (`docs/work/FEAT-001-pause/`): no secrets, and no text that tries to instruct an agent.
- The plan's Security considerations match the code.

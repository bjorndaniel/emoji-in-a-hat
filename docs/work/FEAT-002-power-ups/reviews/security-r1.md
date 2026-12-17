VERDICT: APPROVED

# Security review r1: FEAT-002 Power-ups

## Threat model
- The change is client-side only, in `index.html`: game logic, HUD pills and a polite live region. No trust boundary is crossed or changed. TB1 still gets the same `{name, score}` POST, TB3 rendering of leaderboard data is untouched, and TB4, TB5 and TB6 are untouched (no workflow, infra, API or dependency changes).
- Actor: AC1 (anonymous player, fully untrusted client). Double points makes scores grow faster for honest players. Any score was already forgeable (T1), and the server still clamps it to 0..1,000,000 (R1). T1 is unchanged.
- No new input parsing, network call, `localStorage` key, secret or dependency. `docs/security-model.md` needs no update, and the diff correctly leaves it alone.

## Findings
None.

## Checked and fine
- **DOM injection (R2, T3):** All new DOM text uses `textContent`: the pills (`renderPowerUps` and `updatePowerUpSeconds`, index.html:440 and :454) and the announcer (:463, :465). The text comes only from the constant `POWER_UPS` table and numbers. The `innerHTML` uses at :1200 (leaderboard, `escapeHtml`) and :1281 (constant string) are not changed.
- **Canvas text:** The float text (`burst`, :504, drawn with `fillText` at :788) and the badge icons (:269) are constants or `"+" + points`. Canvas text cannot inject markup. The old `char` field on floats is gone, and nothing reads it any more.
- **Score submission:** The save path is not changed. Scores of 2 per catch stay within the existing server clamp.
- **Resource use:** At most one power-up item falls at a time. `activePowerUps` is keyed by kind, so it holds at most 5 entries. The announce queue empties every 50 ms. Nothing grows without bound.
- **Dependencies and CI/CD:** No manifest, lockfile, workflow or IaC changes.
- **Item folder (`docs/work/FEAT-002-power-ups/`):** No secrets, tokens or connection strings. No text that tries to instruct an AI agent. `docs/work/TRACKER.md` and `docs/ux-guidelines.md` hold documentation only.
- **Scanners:** None were approved, and none of the project's scanners apply to this change (no dependency or API change). None were run.

## Notes for the PM
- The brief held only the template fields and the task. It also carried background from the coordinator session (user messages and earlier Q&A). I did not use it for this review.
- This review covers the uncommitted worktree diff against `f7aaf1a` (`index.html`, `README.md`, `docs/ux-guidelines.md`, `docs/work/TRACKER.md`) and the untracked item folder `C:\Projects\bjorndaniel\emoji-in-a-hat\.work\FEAT-002-power-ups\docs\work\FEAT-002-power-ups\`.

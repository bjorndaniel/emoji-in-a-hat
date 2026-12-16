VERDICT: APPROVED

# Security review: FEAT-001 Pause and end round, round 2

**Reviewed:** the changes since round 1 (`node .devagents/devagents.mjs changes FEAT-001-pause --since 1`): `index.html` (+31 -20) and `docs/work/TRACKER.md` (status cell only). I also checked the item folder for secrets.
**Reviewer:** Snake (Security Reviewer)

## Threat model
- All the changes since round 1 are client-side, in `index.html`: the HUD and countdown markup moved after the overlays, the key-hint CSS and class changed, and `isRoundFrozen()` and `blurFocus()` were added. Held keys and pointer state are now cleared on resume, and `pointerdown` is accepted during COUNTDOWN.
- TB1 (POST `/api/scores`) and TB3 (API → DOM) are not touched. There is no new sink, network call, storage key or dependency.
- No actor, permission, boundary or threat changes, so `docs/security-model.md` needs no update.

## Findings
None.

## Earlier findings
Round 1 had no findings, so there is nothing to verify.

## Checked and fine
- The moved markup is static HTML: the same elements as in round 1, now after the overlays. `role`, `aria-live` and `aria-label` are unchanged, and no element takes dynamic content.
- `blurFocus()` (index.html:847) only calls `blur()` on the active element. It runs in `startGame` and `resumeGame`, and it cannot be used to take over the name input or any other control.
- `allowsPauseKey` is unchanged in logic; only its comment changed. The comment explains the stale-focus case and holds no instructions to an agent.
- Pointer state: `pointerdown` during COUNTDOWN only sets a flag. The window-level `pointerup` (index.html:535) still clears it in every state, and `resumeGame`/`endRound` reset `keys` and `pointerDown` (index.html:899, 910). No input state gets stuck in a way that changes the score or the save path.
- `drawHat` gating through `isRoundFrozen()` is rendering only.
- The item folder (`docs/work/FEAT-001-pause/`) holds no secrets, credentials or text that tries to instruct an agent.

## Notes for the PM
- The brief held only its template fields and the task. Nothing in it or in any file told me what to find or which verdict to give.
- Files reviewed: C:\Projects\bjorndaniel\emoji-in-a-hat\.work\FEAT-001-pause\index.html and C:\Projects\bjorndaniel\emoji-in-a-hat\.work\FEAT-001-pause\docs\work\FEAT-001-pause\. Save this review as reviews/security-r2.md.

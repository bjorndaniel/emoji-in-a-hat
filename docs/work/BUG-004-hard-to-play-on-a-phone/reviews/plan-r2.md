VERDICT: APPROVED

# Plan review: BUG-004 Hard to play on a phone, round 2

**Reviewed:** plan (verification of round-1 fixes)
**Reviewer:** Phoenix (plan-reviewer)

## Earlier findings
| ID | Status | Note |
|----|--------|------|
| P1 | resolved | Step 1 sets `hat.h = 92 * hatScale()`, and Step 5 draws under `ctx.scale(k, k)` using `w/k` and `h/k`. This keeps the E4.2 proportions. Bigger hat does not affect height, and desktop is identical at factor 1. `mouthY` follows the scaled height. The contradicting Summary bullet is replaced. |
| P2 | resolved | Step 3 resets `touchId` in `startGame()`, `resize()` and pause/resume, and adds `pointercancel`. |
| P3 | resolved | The Tests AC2 row now has the E2.5 move during the countdown and the E2.6 first-finger delta. |
| P4 | resolved | The duplicate clamp is dropped and the variable is named `deltaX`. |

## Findings
None new.

## Attacks the plan survived
- Scaling under `ctx.scale` while using `w/k` and `h/k`: with Bigger hat, `w/k` stays at most 1.5x the base and height stays 92, so the hat gets wider but not taller. This matches today's behaviour.
- `isInHatMouth` uses `hat.w` and `hat.h`, which are both scaled, so the hit area matches the drawing.
- The ordering hedge in Step 2 (`resize` called after the power-up and `hatWidth` declarations) was already verified in round 1.
- Resetting `touchId` in `resize()` removes the rotation jump and the stale-lock risk.

## Minor, non-blocking
- Step 2 contains an inline hedge ("verify ordering, else call it from the init path"). Round 1 confirmed the order is fine, so the implementer can ignore it.

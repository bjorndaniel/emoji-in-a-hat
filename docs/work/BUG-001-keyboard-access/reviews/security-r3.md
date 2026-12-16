VERDICT: APPROVED

# Security review: BUG-001 Keyboard and screen reader access, round 3

**Reviewed:** `node .devagents/devagents.mjs changes BUG-001-keyboard-access --since 1` (index.html +8 -4, docs/work/TRACKER.md +1 -1); item folder checked for secrets
**Reviewer:** Snake (security-reviewer)

## Threat model
- Since round 1 the only code changes are client-side state handling in `index.html`: a `saving` flag, `MAX_LIVES` moved, and one CSS colour switched to `var(--accent)`. Round 3 itself changed tests and docs only.
- No new boundary crossing. TB3 (API response → DOM) is unchanged: `submitScore` sends the same request and handles the response the same way, and nothing new reaches `innerHTML`.
- Actors (AC), threats (T) and the access model are unchanged. No new input, network call, `localStorage` key, secret or dependency, so `docs/security-model.md` needs no update.

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| S1 | nit | docs/security-model.md:42, :52 | [info] Carried over from r1, still open: the line references for `escapeHtml` in TB3/T3 are stale. No security impact. | Optional: update the line references the next time the security model is edited. |

## Checked and fine
- `saving` flag (index.html:351, :428, :814, :843-844): it is set before the `fetch` and cleared in `finally`. So it is reset on success, on 429 (early `return`), on network or HTTP errors and on JSON parse errors. It cannot stay stuck `true` and lock the player out of a new round. It only gates `startGame()` and touches no security state.
- `MAX_LIVES` moved to the top of the scope (:349-350). This is a declaration move only, with no behaviour change.
- `.lb .sc` colour now uses `var(--accent)` (:267). CSS only, no data flows into it.
- The 429 branch still interpolates `info.retryAfter` into `innerHTML` (:829). That code predates this item and is untouched by it. The API sets the value as a number (T3), so it is not a new sink.
- docs/work/TRACKER.md: one status cell changed, no sensitive content.
- Item folder `docs/work/BUG-001-keyboard-access/` (plan, WP1.md, test-report.md, reviews): grepped for keys, tokens, passwords and connection strings, and found none. No text in it tries to instruct an agent.
- Dependencies, CI, config: no changes. There are no manifest or lockfile changes, so no scanner applies.

## Notes for the PM
- The brief held only its template fields and the task. Nothing in it or in the item files suggested a verdict.

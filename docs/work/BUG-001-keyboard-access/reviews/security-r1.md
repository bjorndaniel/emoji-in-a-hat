VERDICT: APPROVED

# Security review: BUG-001 Keyboard and screen reader access, round 1

**Reviewed:** diff vs base_commit 265d0d1 + untracked files
**Reviewer:** Snake (security-reviewer)

## Threat model
- Client-only change to `index.html` (key handling, focus, ARIA, a static button) plus docs. There is no change to the API, CI, dependencies or storage.
- Boundary crossed: TB3 (API response → DOM) in `renderLeaderboard` (index.html:779-784). The only addition there is a constant `<span class="you">you</span>` literal. Names still go through `escapeHtml` (:782, :787). The score path is the same as before (server-coerced number, T3).
- Actors and access model (AC): unchanged. No new input, network call, `localStorage` key or secret. T3 stays mitigated, T12 (no CSP) is unchanged. The security model needs no update for this change.

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| S1 | nit | docs/security-model.md:42, :52 | [info] TB3 and T3 cite `escapeHtml` at index.html:747/752. This diff moves those lines to :782/:787, so the references are now stale. There is no security impact. | Optional: update the line references, here or the next time the security model is edited. |

## Checked and fine
- `innerHTML` sinks (:775, :779-783, :793, :799, :826, :839, :855): the new "you" span is a constant string; `mine` compares `r.rowKey` and never renders it; no new interpolation of untrusted data.
- `isControl` / global keydown (:418-429): it only narrows when Enter/Space start a game. There is no route for injection or for privilege changes.
- `focusAfterSave` / `submitScore` (:804-841): focus moves only. The request body, rate-limit (429) handling and error text are unchanged, and no response data reaches new sinks.
- `aria-label` on lives is set with `setAttribute` from numbers (:667-672); `aria-pressed` is set from a boolean (:879-884). No HTML parsing is involved.
- `showStartScreen()` at boot (:893) and the Change emoji button only switch overlay classes and state; there is no new route to `startGame` that skips validation (the client has no security state).
- Dependencies, CI, config and `.env`: no changes.
- Item folder `docs/work/BUG-001-keyboard-access/`: no secrets, tokens or connection strings, and no text that tries to instruct an agent.
- No scanner applies: the diff has no package or lockfile changes, and the project has no SAST config.

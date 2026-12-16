# Request: CHORE-005 Repo hygiene: text files and API lockfile

**ID:** CHORE-005  **Type:** CHORE
**Requested by:** user, 2026-12-16

## What the user asked for
Follow-up from CHORE-002/CHORE-004: rewrite the literal control characters at api/src/functions/scores.js:30 as escapes, add .editorconfig and text=auto eol=lf, commit api/package-lock.json. User: "yes" to starting it.

## Problem / motivation
See the security model and coding guidelines entries under Project context.

## Acceptance criteria
- [ ] AC1: api/src/functions/scores.js is stored and diffed by git as text, and the rate-limit key sanitizer behaves exactly as before (CG18, T8)
  - E1.1: `git ls-files --eol api/src/functions/scores.js` → `i/lf` (not `-text`) (docs/coding-guidelines.md)
  - E1.2: x-forwarded-for value containing a NUL (0x00) or 0x1F byte → replaced exactly as now (code: scores.js:30)
  - E1.3: x-forwarded-for "203.0.113.7" or "2001:db8::1" → key unchanged from today (code: scores.js)
- [ ] AC2: .editorconfig sets UTF-8, LF, 2-space indent, final newline; .gitattributes adds `* text=auto eol=lf` and keeps `docs/work/TRACKER.md merge=union` (D3 of CHORE-004, CG19)
  - E2.1: after the change, `git add --renormalize .` → no unintended content changes (repo already stores LF) (assumed)
- [ ] AC3: api/package-lock.json is committed, resolved within the current caret ranges (@azure/functions ^4.5.0, @azure/data-tables ^13.3.0) (D4 of CHORE-004, CG40, T10)
  - E3.1: `npm ci` in api/ → succeeds from the lockfile (assumed)

## Questions
none open

## Project context
- `docs/architecture.md`: A1 (Node 22 target, code pins node:18), A5 (no automated tests), A6 (no linter), A7 (GitHub Actions + Bicep deploy), A12 (Bicep IaC).
- `docs/coding-guidelines.md`: CG18 (no literal control characters), CG19 (.editorconfig, text=auto eol=lf), CG38 (pinned runtime), CG40 (lockfile committed), CG43 (pinned versions, no new latest), CG51 (manual checks listed), CG63 (README updated with run/deploy changes).
- `docs/security-model.md`: T7 (CI secret, subscription Contributor), T8 (scores.js shown as binary), T10 (no lockfile), T11 (node:18 end of life), TB4, TB6.
- `README.md`: run and deploy steps (service principal with --json-auth, AZURE_CREDENTIALS secret).

## Constraints and non-goals
Not in scope: the other CG open questions (bare catches, duplicate code, inline "rl" partition key) and any behaviour change.

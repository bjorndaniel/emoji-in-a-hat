# Request: CHORE-007 Raise API runtime to Node 22

**ID:** CHORE-007  **Type:** CHORE
**Requested by:** user, 2026-12-16

## What the user asked for
Follow-up from CHORE-001 (D1: Node 22 is the target) and CHORE-002 (T11: node:18 end of life). User: "yes" to starting it.

## Problem / motivation
See the security model and coding guidelines entries under Project context.

## Acceptance criteria
- [ ] AC1: staticwebapp.config.json sets `"apiRuntime": "node:22"` (D1 of CHORE-001, T11)
- [ ] AC2: README's local run steps, docs/architecture.md A1 and docs/coding-guidelines.md CG38 say Node 22 (CG63)
  - E2.1: A1 no longer says the code pins node:18 (docs/architecture.md)
- [ ] AC3: the API still works on Node 22 (CG51, manual check)
  - E3.1: GET /api/scores → 200 with the top list (code: scores.js)
  - E3.2: POST /api/scores {"name":"Ada","score":42} → accepted as today (code: scores.js)

## Questions
none open

## Project context
- `docs/architecture.md`: A1 (Node 22 target, code pins node:18), A5 (no automated tests), A6 (no linter), A7 (GitHub Actions + Bicep deploy), A12 (Bicep IaC).
- `docs/coding-guidelines.md`: CG18 (no literal control characters), CG19 (.editorconfig, text=auto eol=lf), CG38 (pinned runtime), CG40 (lockfile committed), CG43 (pinned versions, no new latest), CG51 (manual checks listed), CG63 (README updated with run/deploy changes).
- `docs/security-model.md`: T7 (CI secret, subscription Contributor), T8 (scores.js shown as binary), T10 (no lockfile), T11 (node:18 end of life), TB4, TB6.
- `README.md`: run and deploy steps (service principal with --json-auth, AZURE_CREDENTIALS secret).

## Constraints and non-goals
Not in scope: dependency upgrades beyond what Node 22 requires.

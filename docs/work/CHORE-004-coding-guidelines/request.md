# Request: CHORE-004 Coding guidelines

**ID:** CHORE-004  **Type:** CHORE
**Requested by:** user, 2026-12-15

## What the user asked for
Write the project's coding guidelines (docs/coding-guidelines.md): how the code is written beyond what tools enforce. Chosen by the user at the start of the session, from the set-up items preflight offered; settled after the architecture (CHORE-001).

## Problem / motivation
The document is missing, so plans and code reviews have no shared baseline for how code is written.

## Acceptance criteria
- [ ] AC1: docs/coding-guidelines.md exists, follows .devagents/templates/coding-guidelines.md, each rule with an ID (CG1, ...), a source and a level (must | should)
  - E1.1: a rule the code follows consistently → recorded from the code (WORKFLOW.md → Coding guidelines)
  - E1.2: an area the code is inconsistent or silent on → a question to the user, then the user's answer (WORKFLOW.md → Coding guidelines)
- [ ] AC2: the user approves the document before it is committed

## Questions
none open

## Project context
- `docs/architecture.md`: stack and conventions A1-A24 (CHORE-001): plain JS on Node (target 22), Azure Functions v4, Table Storage, single index.html, no tests (A5) and no linter (A6) for now.
- `README.md`: Emoji in a Hat, single-page game with an SWA managed Functions API (/api/scores, rate-limited leaderboard).

## Constraints and non-goals
The Code Reviewer proposes (Task `Propose the coding guidelines.`), the PM walks the user through it, then the Code Reviewer writes it. Documentation only. Stacked on devagents/CHORE-001-architecture (not merged yet), so the architecture document is present.

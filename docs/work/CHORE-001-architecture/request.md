# Request: CHORE-001 Architecture

**ID:** CHORE-001  **Type:** CHORE
**Requested by:** user, 2026-12-15

## What the user asked for
Document the architecture patterns, frameworks and conventions the project uses, and why (docs/architecture.md), so every plan builds on the same choices. Chosen by the user at the start of the session, from the set-up items preflight offered.

## Problem / motivation
The document is missing, so plans and reviews have no shared baseline for it.

## Acceptance criteria
- [ ] AC1: docs/architecture.md exists, follows .devagents/templates/architecture.md, and records each area that applies with an ID (A1, ...) and a reason
  - E1.1: an area the existing code already settles → recorded as the code does it, unless the user chose otherwise (WORKFLOW.md → Architecture)
  - E1.2: an area the code does not settle → the user's answer from the proposal (assumed)
- [ ] AC2: the user approves the document before it is committed (WORKFLOW.md → Architecture)

## Questions
none open

## Project context
- `README.md`: Emoji in a Hat, a single-page game (index.html) with an Azure Static Web Apps managed Functions API (/api/scores, rate-limited leaderboard on Table Storage), infrastructure in Bicep, deployed by GitHub Actions.

## Constraints and non-goals
Existing project: the Planner proposes from the code (Task `Propose the architecture.`), the PM walks the user through it one area at a time, then the Planner writes the document. Documentation only: no source code changes, no plan review, tests or code review (WORKFLOW.md).

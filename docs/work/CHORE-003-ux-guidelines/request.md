# Request: CHORE-003 UX guidelines

**ID:** CHORE-003  **Type:** CHORE
**Requested by:** user, 2026-12-15

## What the user asked for
Draft the project's UX guidelines (docs/ux-guidelines.md) and set up the UX preview so the UX Reviewer can see the running app. Chosen by the user at the start of the session, from the set-up items preflight offered.

## Problem / motivation
The document is missing, so plans and reviews have no shared baseline for it.

## Acceptance criteria
- [ ] AC1: docs/ux-guidelines.md exists, follows .devagents/templates/ux-guidelines.md, each guideline with an ID (UX1, ...)
  - E1.1: a question the user answers "don't know" → filled from .devagents/ux-defaults.md (WORKFLOW.md → UX guidelines)
- [ ] AC2: the UX preview is set up (preview --set, preview --playwright) on the user's OK (WORKFLOW.md → UX guidelines)
- [ ] AC3: the user approves the document before it is committed

## Questions
none open

## Project context
- `README.md`: Emoji in a Hat, a single-page game (index.html) with an Azure Static Web Apps managed Functions API (/api/scores, rate-limited leaderboard on Table Storage), infrastructure in Bicep, deployed by GitHub Actions.

## Constraints and non-goals
The PM asks the UX questions and proposes the preview command; the UX Reviewer drafts the guidelines. Documentation only: no source code changes, no plan review, tests or code review (WORKFLOW.md).

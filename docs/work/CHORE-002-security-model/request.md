# Request: CHORE-002 Security model

**ID:** CHORE-002  **Type:** CHORE
**Requested by:** user, 2026-12-15

## What the user asked for
Draft the project's security model (docs/security-model.md): access model, trust boundaries, threat model. Chosen by the user at the start of the session, from the set-up items preflight offered.

## Problem / motivation
The document is missing, so plans and reviews have no shared baseline for it.

## Acceptance criteria
- [ ] AC1: docs/security-model.md exists, follows .devagents/templates/security-model.md, with access model (AC<n>), trust boundaries (TB<n>) and threat model (T<n>) entries, each with an ID
  - E1.1: anonymous players submitting scores to /api/scores → an actor and a trust boundary (code: api/src/functions/scores.js)
  - E1.2: GitHub Actions deploying with AZURE_CREDENTIALS → an actor (code: .github/workflows/azure-static-web-apps.yml)
- [ ] AC2: the user approves the document before it is committed (WORKFLOW.md → Security model)

## Questions
none open

## Project context
- `README.md`: Emoji in a Hat, a single-page game (index.html) with an Azure Static Web Apps managed Functions API (/api/scores, rate-limited leaderboard on Table Storage), infrastructure in Bicep, deployed by GitHub Actions.

## Constraints and non-goals
The PM asks the user the security questions; the Security Reviewer drafts from the code and the answers. Documentation only: no source code changes, no plan review, tests or code review (WORKFLOW.md).

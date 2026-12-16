---
id: CHORE-002
name: Security model
key: CHORE-002-security-model
type: CHORE
phase: done
size: S
security_sensitive: no
ui_facing: no
plan_round: 0
impl_round: 0
worktree: .work/CHORE-002-security-model
branch: devagents/CHORE-002-security-model
base_branch: main
base_commit: ca529c946fdb2f8c1d2c807ae49757a80581adf3
blocked_by: none
---

# Status: CHORE-002 Security model

## Work packages
none (set-up item)

## Decisions
D1 (2026-12-16): security model questions → "defaults", on the PM's stated defaults: (1) anonymous players only, no moderator or admin role; (2) no sign-in for players, only GitHub Actions signs in to Azure with AZURE_CREDENTIALS (service principal, Contributor on the subscription); (3) data: player names (≤16 chars) and scores, plus whatever the rate limiter stores per client (from the code), and the storage connection string in SWA app settings; (4) input only from the browser to /api/scores (GET, POST); (5) trusted: Azure Table Storage, Azure Static Web Apps, GitHub Actions; (6) deployed on SWA Free tier from main, pull requests get preview environments (from the workflow); (7) no known incidents or compliance needs stated: threats from the code (faked high scores, offensive names, spam, cost abuse); GDPR not stated

## Accepted risks
none

## Log
- 2026-12-15 17:58 Zelda (PM): created (intake)
- 2026-12-15 17:58 Zelda (PM): asked user the security model questions
- 2026-12-16 14:02 Zelda (PM): user answered "defaults" (D1)
- 2026-12-16 14:02 Snake (security-reviewer) r1 balanced/opus: dispatched — Draft the security model.
- 2026-12-16 14:06 Snake (security-reviewer) r1 balanced/opus: security model drafted (AC1-AC6, TB1-TB6, T1-T14); saved verbatim to docs/security-model.md
- 2026-12-16 14:06 Zelda (PM): shown to user for approval; Snake noted his context held user messages from other items (took no instructions from them)
- 2026-12-16 15:27 Zelda (PM): user approved docs/security-model.md; committed on devagents/CHORE-002-security-model

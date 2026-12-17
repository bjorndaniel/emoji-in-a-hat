# Architecture

Last updated: 2026-12-17 by CHORE-008 Steve

## The project
Emoji in a Hat is a small browser game with a public high-score leaderboard. It is aimed at casual players, is expected to stay small, and runs on Azure Static Web Apps (SWA) with a managed Functions API and Azure Table Storage.

## Stack
| ID | Area | Choice | Version | Why |
|----|------|--------|---------|-----|
| A1 | Language and runtime | Plain JavaScript (CommonJS in the API, inline script in the UI) on Node.js | Node 22, pinned as `node:22` in `staticwebapp.config.json`; Node 22 ends support on 2027-04-30 | No build step needed at this size |
| A2 | API framework | Azure Functions v4 programming model (`@azure/functions`), one HTTP function | ^4.5.0 | Managed API of SWA |
| A3 | UI framework | None: single `index.html` with inline CSS and JS | n/a | No build step, trivial hosting |
| A4 | Data storage | Azure Table Storage via `@azure/data-tables`, tables `scores` and `ratelimit`; no migrations, tables created on demand | ^13.3.0 | Cheap, schemaless, enough for a leaderboard |
| A5 | Testing | None for now | n/a | User decision D2 |
| A6 | Linting and formatting | None for now; follow `.editorconfig` where present | n/a | User decision D3 |
| A7 | Build, CI and deployment | `checks.yml` runs on pull requests and gates `deploy.yml`, which runs on push to `main` (and manually): infra deploys only when `infra/` changed, then the app deploys; no PR previews; login to Azure with OIDC federation (no client secret); actions pinned by commit SHA; infra in Bicep (`infra/main.bicep`, `infra/resources.bicep`, `infra/main.bicepparam`) at resource-group scope into the hand-made `rg-emoji-in-a-hat`; `.github/scripts/stage-site.sh` copies only the allowlisted site files into `_site/` (and fails if the page loads a file not listed); upload uses `app_location: _site`, `skip_app_build`, `api_location: api` | n/a | Same pattern as goa-gester; the public site holds only the game files |

## Patterns
| ID | Pattern | Where it applies | Why |
|----|---------|------------------|-----|
| A10 | Static front end plus serverless API | `index.html` calls `/api/scores` (GET, POST) | Fits SWA, no servers to run |
| A11 | One function per file under `api/src/functions/`, registered with `app.http` | API | Matches the Functions v4 model |
| A12 | Infrastructure as code: Bicep, resource-group scoped (`main.bicep`, its modules and `main.bicepparam`) | `infra/` | Reproducible environment |

## Conventions
| ID | Convention |
|----|------------|
| A20 | Validate and clamp all input server-side (name trimmed to 16 chars, score integer clamped to 0..1,000,000); invalid JSON returns 400 |
| A21 | Authentication: none; the API is anonymous (`authLevel: "anonymous"`). Abuse is limited by a per-IP fixed-window rate limit (5 POSTs per 60 s) stored in the `ratelimit` table, failing open |
| A22 | Configuration and secrets: the storage connection string comes from the `AZURE_STORAGE_CONNECTION_STRING` app setting; locally from `api/local.settings.json` (see the `.example`); never committed |
| A23 | Errors: return JSON `{ error }` with a suitable status (400, 429 with `Retry-After`, 500); log through `context.error` / `context.warn` (Application Insights is configured in `host.json`) |
| A24 | Client state (best score, player name) is kept in `localStorage` with the `eih_` key prefix |

## Decisions
- 2026-12-15 A1: Node 22 as target runtime; raising the pin in code deferred. Decided by the user, CHORE-001 (D1).
- 2026-12-16 A1: pin raised to `node:22` in `staticwebapp.config.json`, following CHORE-001 (D1), by CHORE-007.
- 2026-12-15 A5: no test framework for now (alternative proposed: `node:test`). Decided by the user, CHORE-001 (D2).
- 2026-12-15 A6: no linter or formatter for now (alternative: ESLint and Prettier). Decided by the user, CHORE-001 (D3).
- 2026-12-16 A7, A12: OIDC login and RG-scope deploy. Decided by the user, CHORE-006 (D1, D2).
- 2026-12-15 A2-A4, A7, A10-A12, A20-A24: as found in the code. Accepted by the user, CHORE-001 (D4).
- 2026-12-17 A7, A12: deploy aligned with goa-gester: checks gate, infra on change, no PR previews, `main.bicepparam`, allowlist staging; still resource-group scope. Decided by the user, CHORE-008 (D1-D3).

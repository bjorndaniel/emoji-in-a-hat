# Security model: Emoji in a Hat

**Last updated:** 2026-12-16, by CHORE-006

## Scope and assets
Emoji in a Hat is a single-page browser game (`index.html`) on Azure Static Web Apps (SWA), Free tier. It has a managed Azure Functions API, `GET`/`POST /api/scores` (`api/src/functions/scores.js`), which keeps a leaderboard in Azure Table Storage (tables `scores` and `ratelimit`, storage account in swedencentral). Bicep (`infra/`) defines the infrastructure. GitHub Actions (`.github/workflows/azure-static-web-apps.yml`) provisions and deploys it. A push to `main` goes to production. Pull requests get preview environments.

| ID | Asset | Why it matters |
|----|-------|----------------|
| AS1 | Leaderboard entries: player name (≤16 chars), score, rowKey | The game's integrity and the owner's reputation (it is shown to every player) |
| AS2 | Storage connection string with the account key (`AZURE_STORAGE_CONNECTION_STRING` in SWA app settings) | Full control of the storage account: it can read, change or delete all scores and rate-limit data |
| AS3 | OIDC-federated app registration `emoji-hat-github` (no secret; Contributor on `rg-emoji-in-a-hat`) | Can create, change and delete any resource in the resource group, including the storage key and the SWA deploy token. This means money, data and availability of the game |
| AS4 | SWA deployment token (fetched during CI with `az staticwebapp secrets list`) | Lets the holder deploy any content and API code to the public site |
| AS5 | Client IP addresses (rowKey of the `ratelimit` table) | Personal data that is kept with no expiry |
| AS6 | Availability and Azure cost (storage transactions, SWA Free quotas) | The game stays playable and the bill stays small |
| AS7 | Source, workflow and infra definitions in the repository | Whatever is in `main` (or in a same-repo PR branch) runs with AS3 and AS4 |

## Access model
| ID | Actor | Authenticated by | May | May not |
|----|-------|------------------|-----|---------|
| AC1 | Anonymous client: a player's browser, or any script calling the API directly | Nothing (`authLevel: "anonymous"`, scores.js:81; no SWA auth routes) | Load the site; `GET /api/scores` (top 10); `POST /api/scores` with `{name, score}`, limited to 5 per IP per 60 s window | Update or delete entries; read the `ratelimit` table; reach any other API route (only `/api/scores` exists, staticwebapp.config.json) |
| AC2 | Scores API function (scores.js) | The storage account key from SWA app settings | Read and write the `scores` and `ratelimit` tables; create the tables | Anything beyond those two tables by design. The account key does not enforce this limit |
| AC3 | GitHub Actions workflow | A GitHub OIDC token, accepted by Entra ID only for the subjects `main` and `pull_request` (service principal Contributor on `rg-emoji-in-a-hat`); `GITHUB_TOKEN` with `contents: read`, `pull-requests: write` and `id-token: write` | Provision storage and SWA in the existing resource group (push to `main` only); read the SWA deploy token; deploy to production (push) or to a preview environment (PR); close previews; comment on PRs | Assign Azure roles (Contributor cannot); touch anything outside the resource group; push to the repository |
| AC4 | Repository collaborators with write access | GitHub account | Push to `main`, which deploys to production and re-provisions infrastructure; open same-repo PRs, which run the workflow with secrets | No technical limit below the resource group: in effect they have the power of AC3 (see T8) |
| AC5 | Authors of PRs from forks | GitHub account | Open PRs. The workflow runs without secrets and without an ID token, so Azure login fails and nothing is deployed | Get secrets or deploy (GitHub's default for `pull_request` from forks) |
| AC6 | Azure subscription owner (the project owner) | Microsoft Entra ID | Everything in Azure, out of band | n/a |

There is no player sign-in, moderator or admin role (D1).

**Rules:**
- R1: The server cannot tell a real player from a script. Every API caller is AC1, and nothing in the request is trusted. The server trims the name and cuts it to 16 chars. It clamps the score to an integer from 0 to 1,000,000 (scores.js:122-123). The server generates every `scores` rowKey.
- R2: Data from the API is rendered only through `escapeHtml` or `textContent` (index.html:747, 752). New rendering of API data must do the same.
- R3: The API's only surface is `GET`/`POST /api/scores`. A new route, method or table is a change to this model.
- R4: Secrets live only in GitHub secrets and SWA app settings (AS2). The GitHub secrets hold only identifiers (client, tenant and subscription IDs); there is no long-lived Azure credential (AS3). The deploy token (AS4) is fetched at run time and masked. Nothing secret is committed. Local development uses Azurite, and `api/local.settings.json` is git-ignored.
- R5: Write access to the repository is equivalent to production deploy rights and to Contributor on `rg-emoji-in-a-hat`. Grant it on that basis.

## Trust boundaries
| ID | Boundary | What crosses it | Checked where, and how |
|----|----------|-----------------|------------------------|
| TB1 | Internet → SWA edge → `/api/scores` function | JSON body `{name, score}`, method, headers (including `x-forwarded-for`) | scores.js: invalid JSON → 400 (:117); name and score sanitized (:122-123); rate limit per IP on POST only (:34-68, :98-115), which fails open; no CORS config, so same-origin is enforced by the browser only for preflighted requests |
| TB2 | Function → Azure Table Storage | Entity reads and writes with the account key, over HTTPS (TLS 1.2 minimum, `supportsHttpsTrafficOnly`, resources.bicep) | Lookups by key only, no OData filter strings, so no query injection. The `ratelimit` rowKey comes from `x-forwarded-for`, with `/ \ # ?` and 0x00-0x1F replaced, cut to 64 chars (:25-31) |
| TB3 | API response → browser DOM | Names and scores from storage, written into `innerHTML` | `escapeHtml` on names (index.html:747); the score is a number coerced on the server |
| TB4 | GitHub repository (push or PR) → GitHub Actions with secrets → Azure control plane | Workflow, Bicep and API code from `main` or from a same-repo PR branch, run with a short-lived OIDC token for the deploy identity (AS3) | GitHub: fork PRs get no secrets and no ID token. Repository permissions and branch protection on `main` are not visible in the code (open question 3). Secrets are masked in logs |
| TB5 | GitHub Actions → SWA (deploy token) → public site | Static files and API code; build by SWA (Oryx), including `npm install` in `api/` | Deploy token check by the SWA service only |
| TB6 | Third-party code → API runtime and CI | npm `@azure/functions ^4.5.0` and `@azure/data-tables ^13.3.0`; actions `actions/checkout` v4.4.0, `azure/login` v2.3.1, `azure/cli` v2.2.0, `Azure/static-web-apps-deploy` v1, all pinned by commit SHA with the version in a comment, and the az CLI image fixed with `azcliversion: 2.94.1` | npm tree pinned with integrity hashes by `api/package-lock.json`; actions pinned by SHA. Residual risk: the `staticappsclient:stable` image used by the SWA deploy action and the Bicep CLI that `az` installs on first use are not pinned |

## Threat model
| ID | Threat | Boundary | Impact | Mitigation | Status |
|----|--------|----------|--------|------------|--------|
| T1 | Faked high scores: anyone POSTs any score up to 1,000,000 with curl, or from another site with a `text/plain` body, since `request.json()` ignores the content type. The server does not verify that a game was played | TB1 | Medium: the leaderboard is meaningless | Clamp to 0..1,000,000 only (:123) | open |
| T2 | Offensive or abusive names (16 chars of free text). There is no filter, and no way to delete an entry other than editing the table by hand | TB1, TB3 | Medium: reputation | None | open |
| T3 | Stored XSS through a name or score shown on the leaderboard | TB3 | High if missed: script runs in every visitor's browser | `escapeHtml` (index.html:747, 752); score coerced with `Number` on the server (:123); no third-party scripts | mitigated |
| T4 | Bypassing the rate limit to spam POSTs. (a) The IP is the first `x-forwarded-for` entry (:26-28). If SWA appends the real IP to a header the client supplied, a client can rotate fake values (open question 1). (b) The limiter fails open on any storage error (:112-115). A header value containing bytes 0x7F-0x9F, which the sanitizer does not strip and which Table rowKeys reject, could trigger that error on purpose. (c) Many IPs, IPv6 ranges or botnets | TB1, TB2 | Medium: leaderboard flooding, storage growth, cost | Fixed window of 5 per 60 s per IP; ETag optimistic concurrency against bursts (:49-57) | partly |
| T5 | Resource exhaustion and cost. `GET` has no rate limit. Every GET and POST reads the whole `scores` table to find the top 10 (:70-77) and calls `createTable` (:87, :100). Neither table has retention, and a spoofed IP (T4a) adds one `ratelimit` row per value | TB1, TB2 | Medium: slower responses and cost that grow with table size; SWA Free quotas | None | open |
| T6 | Storage key exposure. The connection string carries the account key, which gives full control (AS2). Anyone who can read SWA app settings (Contributor on the resource group, so AC3 and AC4) or any code running in the function can take it | TB2, TB4 | High: all leaderboard data can be read, changed or deleted | Not in the repository; local development uses Azurite; error responses are generic (:90, :130). No managed identity (SWA Free managed functions do not offer it) and no SAS scoped to tables | partly |
| T7 | Misuse of the CI deploy identity. Anyone who can push a branch (AC4), or a compromised action or unpinned component, can run code that gets an OIDC token for the deploy identity. A `pull_request` from a same-repo branch runs that branch's own version of the workflow | TB4, TB6 | Medium: Contributor on `rg-emoji-in-a-hat` only (resources, cost, all game data). There is no long-lived secret to steal and nothing outside the resource group is reachable | Fork PRs get no secrets; `GITHUB_TOKEN` is limited to `contents: read`, `pull-requests: write` and `id-token: write`; the deploy token is masked. OIDC federation (no client secret), tokens only for the subjects `main` and `pull_request`, rights limited to the resource group, actions pinned by SHA, az CLI version fixed. Gaps: push rights and same-repo PRs still get RG Contributor (T8, open question 3); the mutable `staticappsclient:stable` image and the Bicep CLI are not pinned, and `id-token: write` covers whole jobs, so the SWA deploy container can itself mint the token; until the README migration is run, the old `emoji-hat-deployer` principal (subscription Contributor) and its `AZURE_CREDENTIALS` secret still exist and any same-repo branch can read that secret | partly |
| T8 | Unreviewed changes reach production. A push to `main` deploys and re-provisions with no gate in the workflow. Also, git treated `api/src/functions/scores.js` as binary because the rate-limit regex on line 30 contained literal NUL and 0x1F bytes. So `git diff`, `git log -p` and PR diffs showed changes to the main security boundary file as "Binary files differ", and they could go through review unseen | TB4 | High: malicious or broken code goes live unnoticed | Binary-diff part fixed by the `\x00-\x1f` escapes and `.gitattributes` (CHORE-005). Unreviewed-push part depends on branch protection (open question 3) | open |
| T9 | Preview environments. PR previews are public URLs that run PR code. If they get the production `AZURE_STORAGE_CONNECTION_STRING`, PR code reads and writes production tables | TB4, TB5 | Medium: production data changed from unmerged code | Only same-repo PRs deploy previews (T7). Whether previews get the app setting is not known (open question 2) | open |
| T10 | Supply-chain attack on the API dependencies. Caret ranges in `api/package.json` resolve again at every SWA build, so a compromised or broken release runs in the function with the storage key | TB5, TB6 | High: AS2 compromised; malicious API responses | `api/package-lock.json` committed (CHORE-005): transitive versions and integrity hashes are fixed, so caret ranges no longer resolve at each build. Lockfile diffs are reviewed like code (`resolved` URLs on registry.npmjs.org, integrity present) | mitigated |
| T11 | Runtime with no support. An `apiRuntime` past end of life (staticwebapp.config.json) gets no security fixes, and the platform may retire it | TB1 | Medium: unpatched runtime vulnerabilities; deploys may break | Runtime pinned to `node:22` (CHORE-007). Node 22 ends support on 2027-04-30: this row reopens then, and the pin needs a new item | mitigated |
| T12 | No browser security headers. There is no `globalHeaders` in staticwebapp.config.json, so no CSP, `X-Content-Type-Options`, `frame-ancestors` or `Referrer-Policy`. Clickjacking and a missing second defence for T3 | TB3 | Low | None | open |
| T13 | Personal data. Client IPs are kept in `ratelimit` with no expiry, and players may enter real names. There is no way to delete them on request and no privacy notice. GDPR obligations were not stated (D1) | TB2 | Medium: compliance, if EU players are in scope | None | open |
| T14 | Malformed body. A valid JSON body of `null` makes `body.name` throw (:122), which returns an unhandled 500. A non-object body is coerced and stored as `Anon`/0 | TB1 | Low: noisy errors, no data exposed | The Functions host returns a generic 500 | open |

## Assumptions and out of scope
- The Azure platform (SWA edge and Functions host, Table Storage) and GitHub Actions are trusted (D1). TLS is terminated at the SWA edge.
- The game client is fully untrusted. The score, lives and `localStorage` (`eih_best`, `eih_name`) are under the player's control and are not security relevant beyond T1.
- SWA's built-in `/.auth` endpoints exist on the platform but are unused. No route requires a role.
- Out of scope: the security of the Azure tenant and of the maintainers' GitHub accounts (MFA, etc.), volumetric DDoS (handled by the platform), and local development with Azurite.

## Open questions
1. Does SWA forward a client-supplied `X-Forwarded-For` to managed functions and append the real IP, so that the first entry is spoofable? Azure Front Door documents append behaviour. No SWA-specific documentation was found. The answer decides whether T4a and part of T5 are real. If it is spoofable, key the limiter on the entry the platform adds, or on a header the platform sets.
2. Do PR preview environments get `AZURE_STORAGE_CONNECTION_STRING`? The Bicep `config/appsettings` sets it on the SWA resource. Whether previews inherit it decides T9.
3. Is `main` protected (required PR review, no direct pushes), and who has write access? This decides T7 and T8.
4. Are players in the EU in scope? The storage in swedencentral suggests so. If yes: retention for `ratelimit` rows and names, and a privacy notice (T13).
5. Are faked scores and offensive names (T1, T2) accepted for a casual game, or is moderation wanted later? D1 rules out an admin role for now.
6. Where the code and D1 differ: D1 (4) says input comes only from the browser. The API cannot tell a browser from a script (R1), and the CI path (TB4) is also an input. D1 (5) trusts GitHub Actions, but this model treats the third-party actions and the npm packages as a separate boundary (TB6).

## Revisions
- 2026-12-16 CHORE-002: first draft, from the code and D1.
- 2026-12-16 CHORE-007: T11 mitigated by the `node:22` pin; reopens at Node 22 end of support (2027-04-30).
- 2026-12-16 CHORE-006: AS3, AC3-AC5, R4, R5, TB4, TB6, T6, T7 updated for OIDC login, RG-scope Contributor and SHA-pinned actions.
- 2026-12-16 CHORE-005: T10 mitigated by the committed `api/package-lock.json`; T8 binary-diff part fixed by escapes and `.gitattributes`; TB6 controls updated.

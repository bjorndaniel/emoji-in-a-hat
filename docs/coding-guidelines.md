# Coding guidelines: Emoji in a Hat

**Last updated:** 2026-12-16, by CHORE-006

## Tools
New code passes these checks. A rule is never switched off in code unless a comment says why. Nothing checks the JavaScript, HTML or CSS (A6), so review checks every rule below.

| Language | Tool | Config | Check command (read-only) |
|----------|------|--------|---------------------------|
| JavaScript (API) | Node syntax check only | none | `node --check api/src/functions/<name>.js` |
| JavaScript, HTML, CSS (UI) | none | none | n/a |
| Bicep | Built-in Bicep linter, default rules | none (no `bicepconfig.json`) | `az bicep lint --file infra/main.bicep`, `az bicep build-params --file infra/main.bicepparam` |
| GitHub Actions | none | none | `.github/workflows/checks.yml` (gates `deploy.yml`) |
| All text files | `.editorconfig` (CG19) | `.editorconfig`, `.gitattributes` | n/a |

## Naming
| ID | Rule | Level | Source |
|----|------|-------|--------|
| CG1 | Functions, variables, Bicep params and Bicep symbolic names use camelCase. Module-level constants and enum-like objects use UPPER_SNAKE (`TOP_N`, `RL_WINDOW_MS`, `STATE.PLAY`). | must | code: `api/src/functions/scores.js`, `index.html`, `infra/main.bicep` |
| CG2 | Use full words in names. Allowed exceptions: one-letter loop and callback variables (`e`, `p`, `f`, `i`, `r`), `dt`, and these domain short forms: `rl` (rate limit), `lb` (leaderboard), `DPR`. Any other abbreviation (`nm`, `grd`, `sp`, `xff`) is spelled out. | should | user (D1) |
| CG3 | A name for a time or a duration includes its unit (`windowMs`, `gapMs`). The one exception is the game loop's `dt`, which is always in seconds. Stored timestamps are epoch milliseconds from `Date.now()`. | should | user (D5), code: `scores.js` (`RL_WINDOW_MS`, `windowStart`) |
| CG4 | An API file has the same lowercase name as its function and route (`scores.js` → `app.http("scores")`, route `scores`). This completes A11. HTML ids and CSS classes use kebab-case. | should | user (D5), code: `scores.js`, `index.html` |

## Structure
| ID | Rule | Level | Source |
|----|------|-------|--------|
| CG10 | An API file is laid out in this order: requires, constants, helper functions, then the `app.http` registration. The handler stays short. Its logic goes in named functions that receive their clients as parameters (`checkRateLimit(rl, ip)`, `topScores(client)`). | should | user (D5), code: `scores.js` |
| CG11 | When a second API function needs a helper, move the helper to `api/src/lib/<name>.js` and import it from there. Do not copy it. | should | user (D5) |
| CG12 | The UI has no globals. All script code goes inside the single `"use strict"` IIFE in `index.html`. | must | user (D5), code: `index.html`, A3 |
| CG13 | New UI code goes in the section it belongs to. A new section uses the existing marker `// ---------- Name ----------`. Each section caches its DOM lookups in `const`s at its top. | should | user (D5), code: `index.html` |
| CG14 | A block longer than about 3 lines that appears more than once is moved into a function. No dead variables (variables that are set but never read). | should | user (D5) |
| CG15 | Some limits are enforced in both the client and the server: the name length (16) and the score range (0..1,000,000). A change to one of them changes `index.html` and `api/src/functions/scores.js` in the same change. The server stays the authority (A20). | must | user (D5), A20 |
| CG16 | A limit, a tuning setting, or a value used more than once is a named UPPER_SNAKE constant at the top of its file or section. Drawing coordinates may stay inline. | should | user (D5) |
| CG17 | A new function stays under about 40 lines. When a change extends a function that is already longer, the change splits it. | should | user (D5) |
| CG18 | Source files are UTF-8 text with no literal control characters. A control character is written as an escape (`\x00-\x1f`). | must | user (D3) |
| CG19 | Text files follow `.editorconfig`: UTF-8, LF line endings, 2-space indent, final newline. `.gitattributes` sets `* text=auto eol=lf`. | should | user (D3), A6 |
| CG20a | Format code the way the code is formatted now: 2-space indent, double quotes, semicolons, and trailing commas in multi-line literals. | should | code: `scores.js`, `index.html` |

## Errors and logging
| ID | Rule | Level | Source |
|----|------|-------|--------|
| CG20 | A `catch` that gives an error a specific meaning checks for that error (for example `err.statusCode === 404`) and rethrows anything else. A `catch` that swallows an error on purpose has a comment saying why (as the fail-open catch in `scores.js` does). | must | user (D2) |
| CG21 | The API logs only through `context.error`, `context.warn` and the other `context.*` methods, with a short lowercase message followed by `err`. It never logs the connection string, the request body, player names or client IPs. | must | user (D5), A23 |
| CG22 | An API response body never contains `err.message` or a stack trace. Errors return `{ error }` (A23). | must | user (D5), A23 |
| CG23 | Every network call in the UI handles failure in a way the player can see (for example "offline" or "Retry"). The game stays playable without the API. | must | user (D5), code: `index.html` |
| CG24 | No `console.*` calls are left in the code. | should | user (D5) |

## Data, types and state
| ID | Rule | Level | Source |
|----|------|-------|--------|
| CG30 | Values from a request, a storage row or `localStorage` are coerced with `Number()` or `String()` and given a default before use (`Number(x) \|\| 0`, `String(x ?? "Anon")`). | must | user (D5), code: `scores.js` |
| CG31 | Use `Number()` to convert to a number, not unary `+`. | should | user (D5) |
| CG32 | Dynamic values go into the DOM through `textContent`, or through `escapeHtml()` when the code builds an HTML string. Data never goes into `innerHTML` unescaped. | must | user (D5), code: `index.html` |
| CG33 | The API keeps no mutable module-level state. Function instances are reused across invocations and run them concurrently. | must | user (D5) |
| CG34 | A promise is awaited or returned, unless the function that creates it handles its own errors. Use async/await, not `.then` chains. | must (await or return), should (async/await style) | user (D5) |
| CG35 | New UI state is declared in the Game state section and reset in `startGame()`. | should | user (D5), code: `index.html` |
| CG36 | Table names and partition keys are named constants. A change that renames a stored property, a table or a `localStorage` key also handles the data that already exists, because there are no migrations (A4). | must | user (D5), A4, A24 |
| CG37 | Table entity properties use camelCase (`windowStart`, `count`, `name`, `score`). | should | code: `scores.js` |
| CG38 | The API uses only syntax and Node APIs that run on the pinned runtime: `node:22` (A1). The UI uses only features that current evergreen browsers support, with no transpiling. | must | user (D5), A1, A3 |

## Dependencies
| ID | Rule | Level | Source |
|----|------|-------|--------|
| CG40 | `api/package-lock.json` is committed, and a change that changes the API's dependencies updates it. | must | user (D4) |
| CG41 | A new runtime dependency is added only through a plan, and only when the platform or the standard library cannot do the job in a little code. | must | user (D4) |
| CG42 | The UI has no dependencies and loads no CDN scripts. | must | user (D4), A3 |
| CG43 | Bicep resource API versions are pinned (`@2023-05-01`), and actions are pinned to a full 40-character commit SHA with the version in a trailing comment (`@<sha> # v4.4.0`). `azcliversion` is a fixed version. No new `latest` versions are added. | should | user (D5), user (CHORE-006), code: `infra/*.bicep`, `.github/workflows/*.yml` |

## Tests
| ID | Rule | Level | Source |
|----|------|-------|--------|
| CG50 | There are no automated tests for now (A5). Logic stays in functions that receive their dependencies as parameters, so tests can be added later without rewriting it. | should | user (D5), A5 |
| CG51 | The implementation notes list the manual checks that were run (for an API change, for example: `swa start`, then a GET, a POST, a 400 and a 429). | should | user (D5) |

## Comments and documentation
| ID | Rule | Level | Source |
|----|------|-------|--------|
| CG60 | Comments explain why the code does something, or a constraint that is not obvious. They do not repeat what the code does. | should | user (D5), code: `scores.js` |
| CG61 | Every Bicep param has a `@description`, and each Bicep file starts with a header comment. | should | code: `infra/main.bicep`, `infra/resources.bicep` |
| CG62 | No commented-out code. | must | user (D5) |
| CG63 | A change to the API contract (route, body, response or limits), the project layout, or the run or deploy steps updates `README.md` in the same change. | must | user (D5) |

## Open questions
- The code does not yet follow some rules. Each fix is a follow-up item. Until a fix lands, review holds only new and changed code to the rule:
  - CG20: `checkRateLimit` uses bare catches.
  - CG14: duplicate code (the particle loop, `getClient`/`getRlClient`) and a dead variable (`spawnInterval`).
  - CG36: the partition key `"rl"` is written inline.
- CG38 follows the pin in A1: a future raise (Node 22 ends support 2027-04-30) also raises this rule.

## Revisions
2026-12-15 CHORE-004: first version, from the proposal and the user's decisions D1-D5.
2026-12-16 CHORE-007: CG38 pin raised to `node:22` (A1).
2026-12-16 CHORE-006: CG43 changed from major tags to full commit SHAs.
2026-12-16 CHORE-005: CG18, CG19 and CG40 met; removed from open questions.
2026-12-17 CHORE-008: Tools table lists `build-params` and the `checks.yml` gate; CG43 source is `.github/workflows/*.yml`.

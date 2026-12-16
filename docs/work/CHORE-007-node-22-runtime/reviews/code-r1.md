VERDICT: APPROVED

# Code review: CHORE-007 Raise API runtime to Node 22, round 1

**Reviewed:** diff vs base_commit 1b23ef0, plus untracked files (the item folder is skipped because it holds work records)
**Reviewer:** Geralt (Code Reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| C1 | minor | docs/architecture.md:36 | The 2026-12-15 entry in the decision log was edited after the fact: the clause "raising the pin in code deferred" was removed. That entry recorded what the user decided in CHORE-001 on that date. The new 2026-12-16 line on :37 already supersedes it, so the edit also loses the history. | Restore the original wording of the 2026-12-15 line and keep the new 2026-12-16 line as the record that the deferral is over. |
| C2 | minor | docs/coding-guidelines.md:91 | "Raising the pin (a later item) also raises this rule" still reads as though raising the pin is pending, but this item just raised it. Plan step 4 said to remove or reword this note. | Reword it, for example "CG38 follows the pin in A1: a future raise (Node 22 ends support 2027-04-30) also raises this rule.", or drop the parenthesis. |

## Checked and fine
- `staticwebapp.config.json:7` is `"apiRuntime": "node:22"`. The JSON is valid and the index keeps LF (`git ls-files --eol`: i/lf; the w/crlf in the working tree comes from core.autocrlf=true).
- No other Node pin exists in the repo: no `engines` field in `api/package.json`, no node-version in `.github`, no `linuxFxVersion` in `infra`. `local.settings.json.example` sets only `FUNCTIONS_WORKER_RUNTIME=node`.
- Microsoft Learn's SWA languages/runtimes page lists `node:22` as a supported `apiRuntime` value (Functions 4.x).
- The API (CommonJS, `@azure/functions` ^4.5.0, `@azure/data-tables` ^13.3.0) needs no change for Node 22. The item changes no dependencies, as the request requires.
- README:26 (CG63), A1 (E2.1) and CG38 no longer mention node:18. `git diff --check` is clean.
- T11 is set to `mitigated` with a dated condition for reopening. Node 22's end of support on 2027-04-30 matches the Node.js release schedule. The Revisions and Last updated lines are updated in all three documents.
- The status line for T11 is written the same way as the other mitigated row (T3).

Sources:
- [Azure Static Web Apps: languages and runtimes](https://learn.microsoft.com/azure/static-web-apps/languages-runtimes)

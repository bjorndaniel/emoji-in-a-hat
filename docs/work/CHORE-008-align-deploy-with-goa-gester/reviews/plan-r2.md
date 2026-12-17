VERDICT: CHANGES_REQUESTED

# Plan review: CHORE-008 Align deploy with goa-gester, round 2

**Reviewed:** plan
**Reviewer:** Phoenix (Plan Reviewer)

## Earlier findings
| ID | Severity | Status | Note |
|----|----------|--------|------|
| P1 | major | resolved | Step 3 keeps `'emojihat-resources'`, which is the literal at `infra/main.bicep:30`. The AC3 test row checks that the compiled module name is that literal and is not `[deployment().name]` |
| P2 | minor | resolved | The E1.4 row exempts `uses:` jobs. `checks.yml`'s own job keeps `timeout-minutes: 10` (step 1) |
| P3 | minor | resolved | Step 2 now has one retry loop (about 60 s) over `/`, the API and the forbidden paths. The E7.2 test makes the retry budget short via an env var |
| P4 | minor | resolved | Step 5 now covers AS7. The current AS7 text is at `docs/security-model.md:16` |
| P5 | minor | resolved | The plan went from 19 KB to 16 KB and keeps the Tests table whole so the example values stay. That is still over the M budget, but the reason is acceptable. Do not let the P6 fix grow it much more |

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| P6 | major | Step 2 "Stage site files", Context found ("`index.html` loads no local files"), Tests (no E7.3 row), Revisions (no E7.3 entry) | The plan does not handle E7.3 anywhere. The allowlist is fixed at `index.html staticwebapp.config.json`. The worktree is based on `f7aaf1a`, which has no icons. **Scenario A, FEAT-003 merges first:** CHORE-008's allowlist never lists `favicon.ico`, `manifest.json` or the icon PNG/SVG files (goa-gester's "full set" in `goa-gester/web/public` is `favicon.ico`, `icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, `manifest.json`), so after CHORE-008 merges they stop being published. **Scenario B, CHORE-008 merges first:** FEAT-003 must remember to edit the allowlist, and only a README sentence says so. In both scenarios nothing detects the gap. `staticwebapp.config.json` sends every non-`/api/*` path to `/index.html` with a 200 (`navigationFallback`, exclude only `/api/*`). A missing `/favicon.ico` or `/manifest.json` therefore returns the HTML page with a 200, the smoke test passes, and the icons are silently broken. This fails E7.3 | (1) In step 2, or better as a `checks.yml` step so it runs on PRs and gates deploy, add a guard that fails, naming the file, if a file is referenced but not allowlisted. "Referenced" means: a local (non-`http`, non-`data:`) `src`/`href` in `index.html`; an icon `src` in `manifest.json` if that file exists; or a root `favicon.ico` if it exists. The guard should also fail if an allowlisted file is missing (already planned). (2) Add a step note that if FEAT-003 is on `main` at implementation or merge time, its files join the allowlist in this item. Qualify the "loads no local files" line as true at base only. (3) Add an E7.3 test row. In a temp copy of the worktree, add `favicon.ico`, `icon-192.png`, a `manifest.json` that lists it, and `<link rel="icon">`/`<link rel="manifest">` in `index.html`. Once allowlisted, `_site/` holds them byte-identical. With `icon-192.png` (only referenced from the manifest) left off the allowlist, the guard fails naming it. (4) Update README/A7 to point at the guard. Add a Revisions entry |

## Attacks the plan survived
- P1 fix: the parent deployment `infra-<sha>` and the module deployment `emojihat-resources` are separate `Microsoft.Resources/deployments` IDs in `rg-emoji-in-a-hat`. Concurrent runs are serialised by `cancel-in-progress: false`, so the fixed module name cannot collide either.
- P3 fix: one loop that passes only when every condition holds on the same pass. If the edge is stale at first, it converges inside the budget. A real leak still fails and names the path. The env-var budget lets the Tester exercise the failure branch quickly.
- P2 fix: the `uses:` exemption cannot hide a job without a timeout, because the only `uses:` job is `checks`, and its callee job has a timeout in step 1.
- P4 fix: the AS7 change matches the actual post-change behaviour. Only `push`/`workflow_dispatch` on `main` reach `id-token: write`, and the README removes the PR subject.
- The trimming for P5 removed no step content that the implementer needs: SHA pins, the `azure/cli` `RUNNER_TEMP` workaround, the what-if guard and the allowlist mechanics are all still there.

All paths: plan `C:\Projects\bjorndaniel\emoji-in-a-hat\.work\CHORE-008-align-deploy-with-goa-gester\docs\work\CHORE-008-align-deploy-with-goa-gester\plan.md`; config `C:\Projects\bjorndaniel\emoji-in-a-hat\.work\CHORE-008-align-deploy-with-goa-gester\staticwebapp.config.json`; module name `C:\Projects\bjorndaniel\emoji-in-a-hat\.work\CHORE-008-align-deploy-with-goa-gester\infra\main.bicep:30`.

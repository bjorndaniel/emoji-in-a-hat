VERDICT: APPROVED

# QA review: CHORE-006 Harden CI credentials and actions, round 2

**Reviewed:** the diff against base_commit 35f7dde plus untracked files. This is my first QA round on this item (there is no `reviews/qa-r1.md`), so I reviewed the whole change.
**Reviewer:** GLaDOS (QA Reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| Q1 | minor | `docs/security-model.md:56` (T7, Mitigation) | It still says "`GITHUB_TOKEN` is limited to `contents: read` and `pull-requests: write`". AC3 on line 23 and the workflow (line 13) now also grant `id-token: write`, so the document contradicts itself on the token's permissions. | Add `id-token: write` to the T7 mitigation text. |
| Q2 | nit | `infra/main.bicep:10` | The `location` param description still says "Region for the resource group + storage". The template no longer creates the resource group. | Change it to "Region for storage (where high scores live)." |
| Q3 | nit | `README.md:120-129` | The migration block uses `$SUBSCRIPTION_ID`, but it runs "only after the first green deploy", probably in a new shell where the variable is not set. `az role assignment delete --scope "/subscriptions/"` would then fail or not match. | Repeat `SUBSCRIPTION_ID=<SUBSCRIPTION_ID>` at the top of the migration block. |

## QA evidence
Assurance: standard

### Traceability
| Plan step / test | Implemented at | Status |
|---|---|---|
| Step 1: Bicep at RG scope | `infra/main.bicep:1-41` (`targetScope = 'resourceGroup'`, no RG param or resource, no module `scope:`, output is `resourceGroup().name`, header comment updated) | done |
| Step 2: OIDC | workflow `:13` `id-token: write`; `:32-34` and `:78-80` client, tenant and subscription IDs | done |
| Step 3: RG deploy | workflow `:36-45` `az deployment group create --resource-group "$RESOURCE_GROUP"`; `LOCATION` removed | done |
| Step 4: pins | 8 `uses:` lines with SHA and version comment; `azcliversion: 2.94.1` at `:40,:51,:85` | done |
| Step 5: README | `README.md:46-130` | done. Double-quoted JSON and `--assignee-object-id` differ from the plan; both are recorded in WP1 notes (P1) |
| Step 6: security model | AS3, AC3-AC5, R4, R5, TB4, TB6, T6, T7, revision line | done (see Q1) |
| Step 7: architecture | A7, A12, Last updated, decision line | done |
| Step 8: coding guidelines | CG43, Last updated, revision line | done |
| Test AC1/E1.1 static | I ran it: YAML parses; permissions are `{contents: read, pull-requests: write, id-token: write}`; `AZURE_CREDENTIALS` and `creds:` have 0 hits in `.github` | pass |
| Test AC2 static | I ran it: `az bicep build --stdout` gives schema `2019-04-01/deploymentTemplate.json#` and the only resource is `Microsoft.Resources/deployments` (no resourceGroups). `az bicep lint` gives no warnings (only a notice that a Bicep upgrade is available). Workflow has no `deployment sub` | pass |
| Test AC3/E3.1 static | I ran it: 8 of 8 `uses:` lines match `@[0-9a-f]{40} # v[0-9]`. `git ls-remote` confirms checkout v4.4.0 = 11d5960…, login v2.3.1^{} = 7184910…, cli v2.2.0^{} = 9f7ce6f…, static-web-apps-deploy refs/heads/v1 = 4d27395…. The only `latest` is `ubuntu-latest` | pass |
| Test AC4 review | README has the RG, the app/SP, the RG-scope role assignment, 2 federated credentials, 3 secrets and the OIDC subject-format check. `AZURE_CREDENTIALS` appears only at `:120,:129`; `--json-auth` has 0 hits | pass |
| Test AC5 review | No "Contributor on the subscription" remains for the deploy identity | pass (Q1 minor) |
| Manual tests E1.1 push, E1.2, E1.3, E2.1, E2.2 | user-run after the README setup; listed in WP1 notes (CG51) | not run (manual, by plan) |

Work packages: all 6 changed production and doc files belong to WP1. `docs/work/TRACKER.md` is the PM's file. No unplanned hunks.

### Coverage and CRAP
None: `quality` is not configured in `.devagents/config.json`, and the project has no tests or coverage tool (A5). The change is CI YAML, Bicep and docs, with no executable application code.

### Mutation testing
Not run: no `quality.mutation` is configured, and there are no automated tests (A5).

### Breaks
Not run: no breaks file written. There is no automated test suite to catch a break (A5, a user decision), so every break would survive by construction and prove nothing. The plan's checks are static and manual, so I ran the static ones myself (see Traceability).

## Checked and fine
- Working copy and index are LF for the workflow, Bicep, README and security model (`git ls-files --eol`), as CG19 requires.
- The Bicep module name `emojihat-resources` and `resources.bicep` are unchanged, so the resource names stay the same (`uniqueString(resourceGroup().id)`).
- Both jobs sign in with OIDC. The top-level `id-token: write` covers `close_pull_request`.
- The README's subject strings match the default GitHub OIDC subjects for push to main (`repo:<owner>/<repo>:ref:refs/heads/main`) and for `pull_request`.
- Implementer round 2 could not verify its own fix. I ran the checks myself: `id-token: write` appears once and the YAML parses.

Restored: yes

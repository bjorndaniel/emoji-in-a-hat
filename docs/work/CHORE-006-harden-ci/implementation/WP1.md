# Implementation: CHORE-006 Harden CI credentials and actions — WP1

## Round 1
**Plan steps covered:** WP1 steps 1-8
**Addresses findings:** P1, P2 (P3 concerns the plan text only)
**Disputes findings:** none

### Files changed
| File | Change |
|------|--------|
| `.github/workflows/azure-static-web-apps.yml` | modified — OIDC login, `id-token: write`, RG deploy, SHA pins, `azcliversion: 2.94.1`, `LOCATION` removed |
| `infra/main.bicep` | modified — RG scope, RG param and resource removed |
| `README.md` | modified — OIDC setup, migration part |
| `docs/security-model.md` | modified — AS3, AC3-AC5, R4, R5, TB4, TB6, T6, T7, revisions |
| `docs/architecture.md` | modified — A7, A12, decision |
| `docs/coding-guidelines.md` | modified — CG43, revisions |

### Deviations from plan
- P1: README builds the federated-credential JSON in double quotes (`$REPO` expands) and assigns the role by `--assignee-object-id` with `ServicePrincipal`.
- P2: Bicep CLI is not pinned; listed as residual risk next to `staticappsclient:stable` in TB6 and T7.
- The three working-copy files `infra/main.bicep` and the workflow were CRLF on disk; converted to LF (index already LF, `.editorconfig` says LF).

### Commands run
- YAML parse of the workflow: ok. Greps: `AZURE_CREDENTIALS`/`creds:` 0, `secrets.AZURE_*` 6 (2 per ID... 3 IDs x 2 jobs), every `uses:` matches `@<40 hex> # v`.
- `az bicep lint --file infra/main.bicep`: no warnings. `az bicep build`: no subscription schema, no resourceGroups resource.
- Manual checks (user, after README setup): push to `main` login and deploy green; PR run and close green; `az resource list -g rg-emoji-in-a-hat` unchanged; `az role assignment list --assignee "$APP_ID" --all` shows one RG-scope Contributor.

## Round 2
**Plan steps covered:** WP1 step 2
**Addresses findings:** T1 (fixed: `id-token: write` added to the top-level `permissions:` of `.github/workflows/azure-static-web-apps.yml`, after `pull-requests: write`)
**Disputes findings:** none

### Files changed
| File | Change |
|------|--------|
| `.github/workflows/azure-static-web-apps.yml` | modified — `id-token: write` added to top-level `permissions:` |

### Deviations from plan
None.

### Commands run
- Edit applied to the workflow file (reported successful).
- Verification commands (grep for `id-token: write`, YAML parse, prettier check) were blocked by the auto mode classifier, so they were not run. Not yet verified: the single-line count of `id-token: write` (expected 1), YAML parse, and prettier check. The re-run is needed before commit.

## Round 3
**Plan steps covered:** WP1 steps 1, 5, 6
**Addresses findings:**
- C1 / S1 (fixed): README migration block sets `SUBSCRIPTION_ID` again (Q3), looks the old SP up by exact name (`--filter "displayName eq 'emoji-hat-deployer'"`, since `--display-name` is a prefix match), and runs the Azure deletes only inside `if` when the subscription ID, object ID and app ID are all non-empty. The role delete uses `--assignee-object-id` and `--role Contributor`, so a wrong value cannot widen into "all assignments at scope". `gh secret delete` stays outside the guard so a re-run still removes the secret.
- C2 / Q2 (fixed): `location` description in `infra/main.bicep` is "Region for storage (where high scores live)."
- Q1 / S3 (fixed): T7 mitigation lists `id-token: write`; T7 gaps note that the old principal and `AZURE_CREDENTIALS` remain until the migration is run.
- Q3 (fixed): see C1.
- S2 (no code change, justified): GitHub OIDC grants `id-token: write` per job, not per step, and the SWA deploy step must run in the same job as login. The deploy container is an upstream Microsoft image pinned by action SHA; only its `:stable` base image is mutable, already a T7/TB6 residual risk. Added to T7 gaps that the deploy container can mint the token.
**Disputes findings:** none

### Files changed
| File | Change |
|------|--------|
| `README.md` | modified — guarded, narrowed migration block |
| `infra/main.bicep` | modified — `location` description |
| `docs/security-model.md` | modified — T7 mitigation and gaps |

### Deviations from plan
- Migration block differs from plan step 5's commands (exact-name filter, object ID, `--role Contributor`, guard), as C1/S1 require.

### Commands run
- Migration block extracted from README: `bash -n` ok. Run with stubbed `az`/`gh`: empty lookup prints the "nothing deleted" message and runs only `gh secret delete`; a found ID runs the scoped role delete, app delete and secret delete.
- `az bicep lint --file infra/main.bicep`: no warnings (upgrade notice only).
- `git diff --check` on the 3 files: clean; `git ls-files --eol`: LF.
- No formatter is configured for Markdown or Bicep (A6).

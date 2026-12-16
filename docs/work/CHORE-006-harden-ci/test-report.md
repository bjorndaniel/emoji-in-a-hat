## Round 1
RESULT: FAIL

### Suite
| Check | Result |
|---|---|
| YAML parse of workflow | pass |
| `az bicep lint infra/main.bicep` | pass (no warnings; only upgrade notice) |
| `az bicep build` | pass; schema `deploymentTemplate.json#`, no resourceGroups resource |
| Unit tests / typecheck | none exist (A5, A6) |

### ACs
- AC1: FAIL. `id-token: write` appears nowhere in `.github` (plan expects 1 hit). Without it azure/login OIDC cannot get a token. Other parts pass: no `AZURE_CREDENTIALS` or `creds:` in workflow; each of the 3 secrets referenced 2 times.
- AC2: static pass (`az deployment group create --resource-group "$RESOURCE_GROUP"`, no `deployment sub`, Bicep RG scoped). E2.1/E2.2 manual (user).
- AC3: pass. 8 `uses:` lines pinned to 40-char SHAs with version comments; SHAs for checkout v4.4.0, login v2.3.1, cli v2.2.0 verified with `git ls-remote` (peeled). `azcliversion: 2.94.1` x3; the only `latest` is `ubuntu-latest`.
- AC4: pass by review. `AZURE_CREDENTIALS` only in the migration section (README lines 120-129).
- AC5: partial review. The security model R4 is updated, no stale "Contributor on the subscription" line found by grep.

### Failures
- T1 (major) `.github/workflows/azure-static-web-apps.yml` top-level `permissions:` lacks `id-token: write`. Add it (AC1, plan step 2).

### Not run
Manual checks (push/PR login, E1.2, E1.3, E2.1, E2.2): user-run after README setup.

### Breaks
Not run: no automated tests exist (A5), so there is nothing to catch them.

## Round 2
RESULT: PASS

### Suite
| Check | Result |
|---|---|
| YAML parse of workflow | pass |
| Unit tests / typecheck / lint | none exist (A5, A6) |
| Bicep lint/build | unchanged since round 1 (pass) |

### ACs
- AC1: pass. `id-token: write` now at workflow line 13; no `AZURE_CREDENTIALS` or `creds:` in `.github`; each of the 3 secrets referenced twice.
- AC2, AC3, AC4, AC5: unchanged from round 1 (pass). Re-checked: 8 `uses:` pinned to SHAs, `azcliversion: 2.94.1` x3, `az deployment group create`, `AZURE_CREDENTIALS` only in README migration section.
- E1.2, E1.3, E2.1, E2.2: manual, user-run after README setup.

### Failures
none

### Breaks
Not run: no automated tests exist (A5).

## Round 3
RESULT: PASS

### Suite
| Check | Result |
|---|---|
| YAML parse of workflow | pass |
| `az bicep lint infra/main.bicep` | pass (upgrade notice only) |
| Unit tests / typecheck / lint | none exist (A5, A6) |

### ACs
- AC1: pass. `id-token: write` at workflow line 13; no `AZURE_CREDENTIALS` or `creds:` in `.github`.
- AC2: pass. `az deployment group create`, no subscription-scope deployment; bicep lint clean after the location change.
- AC3: pass. Every `uses:` pinned to a 40-char SHA; `azcliversion: 2.94.1` x3.
- AC4: pass by review. README migration block is guarded: it deletes nothing if the principal or SUBSCRIPTION_ID is empty, and uses `--assignee-object-id` with `--role Contributor` (C1/S1 fixed). `AZURE_CREDENTIALS` appears only in the migration section.
- AC5: pass by review of the security-model diff (T7 updated).
- E1.2, E1.3, E2.1, E2.2: manual, user-run after README setup.

### Failures
none

### Breaks
Not run: no automated tests exist (A5).

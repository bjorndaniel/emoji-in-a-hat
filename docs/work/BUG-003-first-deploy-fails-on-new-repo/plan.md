# Plan: BUG-003 First deploy fails on a new repo

| | |
|---|---|
| **ID** | BUG-003 |
| **Type** | BUG |
| **Status** | implemented 2026-12-17 |
| **Size** | S — one workflow step, two doc sections; existing pattern, no dependency |
| **Security-sensitive** | yes — changes a T6 secret-leak guard in CI/CD and the OIDC credential setup (TB4, AC3) |
| **UI-facing** | no — CI workflow and README only |
| **Opened** | 2026-12-17 |
| **Plan round** | 1 |

## Summary
The what-if guard in `deploy.yml` refuses any output containing `AccountKey=`, so a first deploy (where Azure shows the unevaluated `format('…AccountKey={1}…', listKeys(…))` expression) can never pass. The guard becomes: drop every `AccountKey={<digits>}` format placeholder, then refuse if any `AccountKey=` is left (case-insensitive) or any 88-character base64 key (`[A-Za-z0-9+/]{86}==`) appears anywhere. Everything else stays fail-closed: a real key, an empty value or a masked value is refused, nothing printed.
README step 2 builds the federated credential subject from GitHub's own `sub_claim_prefix` (`GET repos/{repo}/actions/oidc/customization/sub`), which gives the immutable form `repo:owner@id/repo@id` on repos created after 2026-07-15 and the name form otherwise, and adds a fix for AADSTS700213.
- WP1 (single): `deploy.yml` "Show what-if" step, README Deploy steps 2 and 4, security model T6/AC3/T7 lines.
- Security: still never prints a key (T6); the immutable subject narrows T7 (no subject recycling). No new dependency.

## Context found
- Root cause, guard: `.github/workflows/deploy.yml` "Show what-if" step, `if grep -q 'AccountKey=' …` refuses any match. `infra/resources.bicep:62` builds `storageConn` with `storage.listKeys()`; what-if cannot evaluate `listKeys` for a storage account that does not exist, so it prints the template expression with the `{1}` placeholder (request, run 50022198048).
- Root cause, OIDC: README:88-101 hard-codes `repo:$REPO:ref:refs/heads/main`. Checked read-only: `gh api repos/bjorndaniel/emoji-in-a-hat/actions/oidc/customization/sub` → `{"use_default":true,"use_immutable_subject":true,"sub_claim_prefix":"repo:bjorndaniel@802037/emoji-in-a-hat@1500448166"}`, matching the subject GitHub sent. GitHub REST docs (`/rest/actions/oidc`) list `use_immutable_subject` and `sub_claim_prefix` on that endpoint; GitHub's OIDC reference: repos created after 2026-07-15 default to `repo:OWNER@OWNER-ID/REPO@REPO-ID:ref:refs/heads/BRANCH`. `az ad app federated-credential update --id --federated-credential-id --parameters` exists (az CLI help).
- `docs/security-model.md`: T6 (AS2 key exposure), R4, AC3 (token accepted "only for the subject `main`"), T7, TB4.
- `docs/architecture.md`: A7 (OIDC, RG-scope Bicep, `deploy.yml`/`checks.yml`), A5 (no test framework: tests are script and static checks, as in CHORE-008's plan).
- CHORE-008 plan: guard and `changes` job origin; its Tests table is the pattern for extracting a `run:` script from YAML and running it with fixtures.
- Coding guidelines: CG18 (no literal control characters), CG19 (`.editorconfig`: LF, 2-space indent, final newline). Workflow `defaults.run.shell: bash` on `ubuntu-latest` (GNU sed/grep).

## Work packages
| WP | Scope | Size | Files (exclusive) | Depends on |
|----|-------|------|-------------------|------------|
| WP1 | What-if guard, README OIDC setup, security model | S | `.github/workflows/deploy.yml`, `README.md`, `docs/security-model.md` | — |

## Steps
### WP1
1. **Guard** — `.github/workflows/deploy.yml`, step "Show what-if" only. Keep the subscription-ID `sed` mask and the print/summary block. Replace the `grep -q 'AccountKey='` test with: refuse if `sed -E 's/AccountKey=\{[0-9]+\}//Ig' what-if.txt | grep -qi 'AccountKey='` **or** `grep -Eq '[A-Za-z0-9+/]{86}==' what-if.txt`. Same `::error::` message and `exit 1`, nothing printed. Add a two-line comment: placeholders like `AccountKey={1}` are the unevaluated `format()` from `resources.bicep` when the storage account does not exist yet; anything else after `AccountKey=` is treated as a key. No other step or job changes (E2.3 relies on `changes` staying as is).
2. **README step 2** — `README.md`, "Deploy to Azure" step 2: keep the `use_default` check (a custom template is not covered: stop). Read `SUB_PREFIX=$(gh api "repos/$REPO/actions/oidc/customization/sub" --jq '.sub_claim_prefix // empty')`, set `SUBJECT="${SUB_PREFIX:-repo:$REPO}:ref:refs/heads/main"`, `echo` it, and use `$SUBJECT` in the credential JSON. Replace the sentence about `repo:<owner>/<repo>` with both forms: `repo:<owner>@<owner_id>/<repo>@<repo_id>:ref:refs/heads/main` (repos created after 2026-07-15, or opted in) and `repo:<owner>/<repo>:ref:refs/heads/main`.
3. **README troubleshooting** — after step 4 (or as a short "If Azure login fails" paragraph): AADSTS700213 means the credential subject differs; the failed `azure/login` step's log quotes the presented subject; update the credential with `az ad app federated-credential update --id "$APP_ID" --federated-credential-id github-main --parameters "{…\"subject\": \"<presented subject>\"…}"`. Also note that a repo renamed or transferred after 2026-07-15 switches format. In step 4's `infra` bullet, add that the what-if is not printed, and the run fails, if it contains a storage key.
4. **Security model** — `docs/security-model.md`: T6 Mitigation adds "the deploy what-if is printed only when it holds no storage key: `AccountKey=` followed by anything but a `{n}` template placeholder, or an 88-char base64 key, fails the step (CHORE-008, BUG-003)". AC3 and T7: the subject for `main` includes the immutable owner and repo IDs when GitHub sends them (no subject recycling). Revisions line `2026-12-17 BUG-003: …`.

## Tests
No test framework (A5). The Tester extracts the "Show what-if" `run:` script with Python `yaml` and runs it with `bash`, `RUNNER_TEMP` and `GITHUB_STEP_SUMMARY` in a temp dir and a fixture `what-if.raw`. Fake keys are generated (`head -c 64 /dev/urandom | base64 -w0`, 88 chars), never real ones. "Refused" = exit ≠ 0, `::error::` line, and neither stdout nor the summary contains the key or the fixture text.
| AC | Test | Type | WP |
|----|------|------|----|
| E1.1 | Fixture line `AZURE_STORAGE_CONNECTION_STRING: "[format('DefaultEndpointsProtocol=https;AccountName={0};AccountKey={1};EndpointSuffix={2}', 'emojihat6asqw7iw5prtg', listKeys('…', '2023-05-01').keys[0].value, …)]"` plus a `/subscriptions/<guid>/…` id → exit 0, printed, in summary, guid shown as `***` | script | WP1 |
| E1.2 | `…AccountName=a;AccountKey=<88-char key>;EndpointSuffix=…` → refused | script | WP1 |
| E1.3 | E1.1 fixture + E1.2 line → refused | script | WP1 |
| E1.4 | What-if text with no `AccountKey=` → exit 0, printed | script | WP1 |
| AC1 (extra) | `accountkey=<key>` (lower case) → refused; `AccountKey=` at line end → refused; `AccountKey=***` → refused; a bare 88-char key without `AccountKey=` → refused; `AccountKey={1}` repeated twice with no key → passes | script | WP1 |
| E2.2 | Fixture as Azure would show a modify on an existing account: before `"DefaultEndpointsProtocol=…AccountKey=<key>…"` ⇒ after the `format(…)` expression → refused | script | WP1 |
| E2.3 | `git diff <base> -- .github/workflows/deploy.yml` touches only the "Show what-if" step; the `changes` job and `deploy.needs` are unchanged | static | WP1 |
| E2.1 | Live: after merge and push (user's say-so), run on `main` with infra, deploy and smoke test green. Watched by the PM/user, not the Tester | manual | WP1 |
| E3.1 | Run README step 2's subject lines with a stub `gh` printing `repo:bjorndaniel@802037/emoji-in-a-hat@1500448166` → `SUBJECT` = `repo:bjorndaniel@802037/emoji-in-a-hat@1500448166:ref:refs/heads/main`, and that string is in the expanded JSON | script | WP1 |
| E3.2 | Stub `gh` printing `repo:octo/app` → `repo:octo/app:ref:refs/heads/main`; stub printing nothing (field absent) with `REPO=octo/app` → same | script | WP1 |
| E3.3 | README contains `AADSTS700213`, says where the presented subject is shown, and gives `az ad app federated-credential update … --federated-credential-id github-main` | static | WP1 |
| all | `deploy.yml` parses as YAML; no new `uses:`; files end with LF and a final newline (CG19) | static | WP1 |

## Security considerations
- TB4, AC3, T6, T7, R4. The guard stays fail-closed: only the exact `AccountKey={digits}` placeholder is allowed, which a base64 key cannot contain (`{` is not in the base64 alphabet); the extra 88-char base64 check catches a key that shows up without the `AccountKey=` label. A refused output is never echoed; the raw file stays on the ephemeral runner as before.
- The README subject comes from GitHub's own API for the repo; the immutable form binds the credential to repo and owner IDs, so a renamed or re-created repo cannot reuse it (narrows T7). No change to roles, scope or the OIDC model; no stored secret. Security model updated (step 4).
- No new dependency or action. No input from outside the repo/Azure reaches the step.

## UX considerations
None: not UI-facing.

## Risks and rollback
- If Azure shows the current app-setting value (the real key) in what-if's before-state once the storage account exists, later infra runs are refused (safe, but they block on infra changes). E2.2 allows this; it would need a follow-up item (for example filtering that resource out of the printed what-if).
- The 88-char base64 check could, in theory, refuse an unrelated value of that shape; a refusal is safe and visible.
- `sub_claim_prefix` is a newer GitHub API field; the README falls back to `repo:$REPO` when it is absent, and step 3 covers a mismatch.
- Rollback: revert the commit; the previous guard blocks first deploys again but never leaks.

## Out of scope
- goa-gester's guard; CI checks of workflow contents; the live run itself (after merge, user's say-so); the existing `github-main` credential (already fixed by hand by the PM).

## Revisions

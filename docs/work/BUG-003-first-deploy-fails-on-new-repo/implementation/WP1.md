# Implementation: BUG-003 First deploy fails on a new repo — WP1

## Round 1
**Plan steps covered:** WP1 steps 1, 2, 3, 4
**Addresses findings:** P1 (plan-r1, minor): folded in as the README step 4 note, which says that after one refused what-if every later push runs `infra` again and fails until it is fixed. The plan.md risk bullet itself is not edited (not in my files).
**Disputes findings:** none

### Files changed
| File | Change |
|------|--------|
| `.github/workflows/deploy.yml` | modified: "Show what-if" step only; the guard tests `AccountKey=` after removing `AccountKey={n}` placeholders (case-insensitive), or an 88-char base64 key; same error text and `exit 1` |
| `README.md` | modified: Deploy step 2 (subject from `sub_claim_prefix`, both forms), step 4 `infra` bullet (what-if refusal, later runs), new "If Azure login fails with AADSTS700213" paragraph with the `az ad app federated-credential update` command |
| `docs/security-model.md` | modified: T6 mitigation, AC3 subject, T7 mitigation, Last updated line, revisions line for BUG-003 |

### Deviations from plan
- Step 4 of the plan says the storage-key refusal is in the `infra` bullet; the P1 consequence is written there too, as the plan's review asked.
- The README troubleshooting is a bold paragraph after the step 4 list, not a numbered step.
- Prettier: the repo has no Prettier config and no `package.json`; `npx prettier` (3.10.3) would reformat unrelated parts of README.md and docs/security-model.md (base README already differs by 10 lines, base security model by 105). I matched the surrounding style and did not reformat whole files.

### Findings with no change, and disputed findings
none

### Minor findings not fixed
none

### Commands run
- `git branch --show-current` → `devagents/BUG-003-first-deploy-fails-on-new-repo`
- Python `yaml` parse of `deploy.yml` → ok; the "Show what-if" `run:` extracted to a script and run with `bash -eo pipefail`, `RUNNER_TEMP` and `GITHUB_STEP_SUMMARY` in a scratch dir, fixtures with generated 88-char fake keys:
  - E1.1 placeholder-only `format(... AccountKey={1} ... listKeys(...))` with a masked subscription path → exit 0, printed, GUID shown as `***`
  - E1.2 `AccountKey=<88-char key>` → exit 1, `::error::` line, key not in output
  - E1.3 placeholder plus key → exit 1
  - E1.4 `Resource changes: no change` → exit 0
  - AC1 extra: `accountkey=<key>` → refused; `AccountKey=` at line end → refused; `AccountKey=***` → refused; bare 88-char key without label → refused; two `AccountKey={1}` with no key → exit 0
  - E2.2 before value with a real key, after value the placeholder → refused
- E2.3 `git diff -U0 -- .github/workflows/deploy.yml` → one hunk, at line 130 (the what-if guard); `changes` job and `deploy.needs` unchanged
- E3.1 / E3.2 subject logic with the `sub_claim_prefix` JSON shapes: immutable form → `repo:bjorndaniel@802037/emoji-in-a-hat@1500448166:ref:refs/heads/main`; `repo:octo/app` → `repo:octo/app:ref:refs/heads/main`; field absent with `REPO=octo/app` → `repo:octo/app:ref:refs/heads/main`
- E3.3 static: README contains AADSTS700213, the `azure/login` log as the place for the presented subject, and `--federated-credential-id github-main`
- CRLF check on the three files → none; files end with LF
- `npx --no-install prettier --check` → warns on README.md and docs/security-model.md, pre-existing (see Deviations). `deploy.yml` passes the check.
- Live E2.1 / E2.2 / E2.3 not run: they need the merge, the push and the user's say-so (plan)

## Round 2
**Plan steps covered:** WP1 steps 1-4 (fixes only)
**Addresses findings:** C1 and Q1 (fixed: troubleshooting paragraph and code block moved after step 4's closing paragraph, so the job list stays together); C2 (fixed: error text now "contains a storage key or connection string"); S1 (fixed: README now asks to check that the presented subject names the repo and ends in `:ref:refs/heads/main` before the `update`)
**Disputes findings:** none

### Files changed
| File | Change |
|------|--------|
| `.github/workflows/deploy.yml` | modified: error text in "Show what-if" step (C2) |
| `README.md` | modified: AADSTS700213 paragraph moved after the job list; subject check added (S1) |

### Deviations from plan
- C2 changes the `::error::` text, which plan step 1 said to keep. The reviewer listed it as optional; the text now also covers a bare base64 key, and nothing printed changes.

### Findings with no change, and disputed findings
none

### Minor findings not fixed
none

### Commands run
- `python -c "yaml.safe_load(...)"` on deploy.yml → ok
- No CR characters in the changed files; README.md ends with LF

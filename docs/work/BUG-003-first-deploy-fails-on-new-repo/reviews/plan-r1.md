VERDICT: APPROVED

# Plan review: BUG-003 First deploy fails on a new repo, round 1

Reviewer: Phoenix (Plan Reviewer)
Plan: `C:/Projects/bjorndaniel/emoji-in-a-hat/.work/BUG-003-first-deploy-fails-on-new-repo/docs/work/BUG-003-first-deploy-fails-on-new-repo/plan.md`

## Findings

| ID | Severity | Location | Finding | Required change |
|----|----------|----------|---------|-----------------|
| P1 | minor | Plan, Risks and rollback, bullet 1 | The plan says a refused what-if on a later run only "blocks on infra changes". That understates it. A refusal fails the run. The `changes` job (`deploy.yml:61-63`) then sets `infra=true` for every later push while the latest completed run is not a success, and `deploy` needs `infra` (`deploy.yml:153`). So once one refusal happens, every later push, including site-only pushes, is refused again and nothing deploys until a follow-up item changes the workflow. E2.2 allows refusal, so this does not block the plan. The user should still see the real consequence at the approval gate. | Reword the risk: "after one refusal, all later runs are refused and nothing deploys until a follow-up item". Optionally add one line to the README step 4 note that the step text already plans. |
| P2 | minor | Whole plan | The plan is about 10 KB, against a budget of about 4 KB for S. The Tests table (for example the long E1.1 fixture text and the AC1 (extra) row) and steps 2 and 3 give more detail than the implementer and tester need. | Trim it in a later revision if there is one. Not needed for approval. |

## Earlier findings
None (round 1).

## Attacks the plan survived
- I ran the proposed guard (GNU `sed -E 's/AccountKey=\{[0-9]+\}//Ig' | grep -qi`, plus `grep -Eq '[A-Za-z0-9+/]{86}=='`) in bash on these inputs:
  - E1.1 `format(... AccountKey={1} ... listKeys(...))` passes.
  - A labelled 88-char key is refused.
  - `accountkey={1}<key>` (placeholder then key) is refused.
  - A partly evaluated `format('AccountKey={1}', 'x', '<key>')` is refused by the bare-key check.
  - `AccountKey={ 1 }` and `AccountKey="<key>"` are refused.
- E1.3 (a placeholder and a key together): removing the placeholder leaves the real `AccountKey=`, so it is refused.
- A key with no label: storage keys are 64 bytes, so they are always 88 base64 characters ending in `==`. The second check catches them. `{` is not in the base64 alphabet, so a key cannot pass for a placeholder.
- False positives on a first deploy: the masked resource IDs, names and the `listKeys(...)` text hold `-`, `.`, `*` and `(`, and never 86 base64 characters followed by `==`. I found no realistic false refusal.
- E2.2: the before/after fixture with a real key in the before value is refused, and the plan tests that case.
- E2.3: the `changes` job and `deploy.needs` stay unchanged, and a static diff test checks this.
- The `sub_claim_prefix` claim: I ran `gh api repos/bjorndaniel/emoji-in-a-hat/actions/oidc/customization/sub` read-only. It returns `use_default:true, use_immutable_subject:true, sub_claim_prefix:"repo:bjorndaniel@802037/emoji-in-a-hat@1500448166"`, which is the subject from the failed run (E3.1).
- E3.2: if the field is missing, `.sub_claim_prefix // empty` falls back to `repo:$REPO`, and the plan tests both branches with a stub `gh`.
- E3.3: `az ad app federated-credential update --id --federated-credential-id --parameters` exists in the installed az CLI. The AADSTS700213 error quotes the presented subject.
- The rename/transfer note in step 3: GitHub's OIDC reference says "Repository renames and transfers after July 15, 2026 also move to the immutable subject format."
- Security model: T6, AC3, T7 and the Revisions line are all updated in step 4. No trust boundary or access-model change is missed, there is no new action or dependency, and the OIDC model and scope are unchanged, as the request's constraints require.
- Classification: S, security-sensitive and not UI-facing all fit (3 files, one workflow step, CI/CD secret guard). One WP owns all files.
- Architecture: A5 (no test framework, script tests) and A7 (OIDC, RG scope) are followed. The plan introduces no new pattern.
- I looked at another approach: filtering the `appsettings` resource out of the printed what-if. It would add complexity and print less. The plan's placeholder exception is simpler and stays fail-closed.

## Notes
- Nothing in the brief needed to be ignored. The coordinator's background notes were about earlier items (FEAT-003, Azure setup), and I did not use them.
- Sources checked: [GitHub OIDC reference](https://docs.github.com/en/actions/reference/security/oidc). A web search on whether what-if evaluates `listKeys` for an existing account gave no clear answer (for example [Storage Accounts - List Keys](https://learn.microsoft.com/rest/api/storagerp/storageaccounts/listkeys)). That question is what P1 is about, and E2.2 allows either outcome.
- I changed no files.

VERDICT: APPROVED

# Plan review: CHORE-007 Raise API runtime to Node 22, round 1

**Reviewed:** plan
**Reviewer:** Phoenix (Plan Reviewer)

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| P1 | minor | Step 5 (T11) | The plan marks T11 `mitigated` without a date, but Node 22 itself goes out of support on 2027-04-30, about 4.5 months from now. A bare `mitigated` would hide that the same threat returns in April 2027. The step also says to "reword the threat to past tense per the document's convention for closed rows", and no such convention exists: T3, the only `mitigated` row, is in present tense (docs/security-model.md:52). | In the T11 mitigation, state the pin `node:22` (CHORE-007) and Node 22's end of life on 2027-04-30, so the row shows when it reopens. Drop the past-tense instruction. Update the security model's **Last updated** line and add a **Revisions** entry. Do the same housekeeping for `docs/architecture.md` (Last updated, line 3) and the **Revisions** section of `docs/coding-guidelines.md`. |
| P2 | minor | Tests, AC3 / E3.1-E3.2; Risks | Under `func start` / `swa start`, the API runs on whatever Node is installed locally; the SWA CLI does not read `apiRuntime`. So the local check proves the code works on Node 22, but nothing checks that the AC1 change is accepted by SWA and its Oryx build. That check exists only as a note under Risks, after merge, when a push to `main` is already production. Also, "accepted as today" gives no expected values for E3.2. | Add a post-deploy smoke check to the manual checks (CG51): GET and POST `/api/scores` on the PR preview environment, which the workflow deploys for same-repo PRs, or on production right after merge. Give E3.2 its expected result as it is today: `201` with `{ rowKey, top }`, and `Ada`/`42` in `top` (scores.js:133). |

## Attacks the plan survived
- **`node:22` might not be a valid SWA value.** Microsoft Learn's "Supported languages and runtimes" page lists `node:22` (Linux, Functions 4.x) with no end-of-support date, so AC1 can be deployed.
- **Other Node 18 pins the plan could have missed.** The workflow has no `setup-node`, `api/package.json` has no `engines` field, and neither Bicep file sets a runtime. `README.md:26` is the only other mention of Node 18. The plan's inventory is complete.
- **scores.js using something that breaks on Node 22.** It uses numeric separators, `??`, `for await` and `request.headers.get`, all fine on Node 22. `@azure/functions` v4 and `@azure/data-tables` 13.x support Node 22, so no dependency upgrade is needed and the non-goal holds.
- **The AC2 grep failing on history lines.** The test is scoped to A1, CG38 and the README, so a decision-log line that still mentions node:18 does not make it fail.
- **E2.1.** Step 3 removes "code still pins `node:18`" from A1.
- **CG38's dependent note (coding-guidelines:91).** Step 4 covers it.
- **Classification.**
  - Security-sensitive `no`: considered `yes` under "infrastructure". `staticwebapp.config.json` is platform app config, not CI or IaC, and nothing changes in the access model, boundaries, inputs or dependencies. Choosing the lower reading, `no` holds.
  - Size S: five files, but four get one-line doc edits.
- **Rollback.** Reverting one config line restores `node:18`; no data or schema is involved.
- **scores.js binary-diff issue (T8/CG18).** The file is not touched, so the problem does not affect this item.

## Checked and fine
- `staticwebapp.config.json:7` holds `"apiRuntime": "node:18"`, as the plan says.
- docs/architecture.md:11 and :36, docs/coding-guidelines.md:59 and :91, and docs/security-model.md:60 match the plan's line references.
- The plan stays within the request: no dependency, lockfile or other threat work (T7, T8, T10, T12-T14 are out of scope).
- The plan is 3.97 KB, within the S budget.
- One work package; every touched file appears in it once.

## Notes for the PM
- Node 22 reaches end of life on 2027-04-30. The user already chose Node 22 (CHORE-001 D1), so this review does not reopen that. Still, a follow-up to Node 24 may be worth putting on the tracker; P1 makes the date visible in T11.

VERDICT: APPROVED

# Plan review: CHORE-005 Repo hygiene: text files and API lockfile, round 2

**Reviewed:** plan
**Reviewer:** Phoenix (Plan Reviewer)

## Earlier findings
| ID | Severity | Status | Note |
|----|----------|--------|------|
| P1 | major | resolved | The header and WP1 both say Security-sensitive: yes. The reason names T10/TB6, the `x-forwarded-for` sanitizer (T4/T8) and the changes to threat statuses. status.md agrees (`security_sensitive: yes`). |
| P2 | minor | resolved | Step 6 now covers TB6 (`docs/security-model.md:45`) and adds a Revisions line. The new step 7 matches `docs/coding-guidelines.md`: line 14 has ", once added", and the CG18/CG19/CG40 bullets are at :85-87, with CG20/CG14/CG36 kept. The file is in WP1. |
| P3 | minor | resolved | Step 8 and E1.1 check only the `i/` and `attr/` columns, and say not to re-checkout. The renormalize check now runs right after step 3. E2.1 marks the `docs/work/` changes from `--renormalize` (implied `-u`) as expected. |
| P4 | minor | resolved | A Risks bullet now covers engines >=20 and >=22 against the `node:18` pin, says not to downgrade, and points to A1/T11. Step 4 and E3.1 record the Node version and any `EBADENGINE` warnings. |

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| P5 | nit | Step 6, TB6 controls | TB6's row also covers the GitHub Actions. Its controls cell then names only the npm lockfile, so it could read as if the whole row is controlled. | Optionally write the actions part as well, e.g. "npm tree pinned ... by `api/package-lock.json`; actions pinned by tag only". |

## Attacks the plan survived
- Step 7's targets exist as described. Removing exactly three bullets leaves the intro sentence and the CG38 note intact.
- Step 6 sets TB6 controls without touching the actions list. This is consistent with T7 and CI being out of scope.
- Moving the renormalize check before step 4 means the lockfile and the doc edits cannot appear in the E2.1 diff, so the expected list stays exact.
- With Security-sensitive set to yes, the security considerations still match TB1/TB2/TB6 and T4/T8/T10 in `docs/security-model.md`. Step 6 covers every security-model change.
- The size stays S: step 7 adds a small doc edit, and the plan is still about 5 KB.

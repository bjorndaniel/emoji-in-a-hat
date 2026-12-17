# Test report: BUG-003 First deploy fails on a new repo

## Round 1
RESULT: PASS

### Suite
| Check | Result |
|---|---|
| Project test/lint/typecheck/build | none exist (no package.json, A5); static and script checks below |
| deploy.yml parses as YAML | pass |
| "Show what-if" `run:` extracted and run with bash (generated fake 88-char keys) | pass, 10 cases |
| README step 2 subject lines with prefix values | pass |

### ACs
| AC | Result | Evidence |
|---|---|---|
| E1.1 placeholder only | pass | exit 0, printed, in summary, GUID masked `***` |
| E1.2 real key | pass | exit 1, `::error::`, key not in stdout or summary |
| E1.3 placeholder + key | pass | refused |
| E1.4 no AccountKey | pass | printed |
| extra: lower case, line-end `AccountKey=`, `***`, bare 88-char key, two `{n}` placeholders | pass | first four refused, last passes |
| E2.2 before key / after format() | pass | refused |
| E2.3 only the step changed | pass | one hunk at line 130; no `needs`/`uses:` changes |
| E2.1 live deploy | not automated | manual, by PM/user after push |
| E3.1 immutable prefix | pass | `repo:bjorndaniel@802037/emoji-in-a-hat@1500448166:ref:refs/heads/main` |
| E3.2 classic prefix / empty prefix | pass | `repo:octo/app:ref:refs/heads/main` both |
| E3.3 AADSTS700213 | pass | README has it, the `federated-credential update ... github-main` command |
| LF / final newline | pass | README.md and deploy.yml end with LF |

ACs verified: 11/12 (E2.1 live, manual).

### Tests added
None in the repo (no test framework, per the plan). The verification script is in the Tester's scratch dir.

### Breaks
Not run: S item; no unit test framework, checks are one-off script runs.

### Failures
none

### Pre-existing failures
none

## Round 2
RESULT: PASS

Changed since round 1: error text in the guard step (C2), README AADSTS700213 paragraph moved after the job list plus a subject check (C1, Q1, S1). Guard logic unchanged.

### Suite
| Check | Result |
|---|---|
| deploy.yml parses as YAML; "Show what-if" step extracted and run with bash (generated fake keys) | pass, 10 cases |
| README.md / deploy.yml: no CR, LF final newline | pass |
| Project test/lint/typecheck/build | none exist (A5) |

### ACs
| AC | Result | Evidence |
|---|---|---|
| E1.1, E1.4, two `{n}` placeholders | pass | exit 0, printed; GUID masked `***` |
| E1.2, E1.3, E2.2, lower case, line-end `AccountKey=`, `***`, bare 88-char key | pass | exit 1, new `::error::` text "storage key or connection string", key not in stdout or summary |
| E3.3 AADSTS700213 | pass (re-checked) | paragraph now after the job list, has the presented-subject check and the `update ... github-main` command |
| E2.3, E3.1, E3.2, E2.1 | unchanged from round 1 (E2.1 manual, live) | the round 2 diff touches neither the changes job nor README step 2 |

ACs verified: 11/12 (E2.1 live, manual).

### Tests added
None in the repo (no test framework, per the plan).

### Breaks
Not run: S item, no unit test framework. The r1 QA breaks file is not testable by repo tests; the scripted cases above exercise the same guard conditions.

### Failures
none

### Pre-existing failures
none

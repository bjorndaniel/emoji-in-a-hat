VERDICT: APPROVED

# Security review: FEAT-004 Link to the code on GitHub, round 1

**Reviewed:** diff vs base_commit 300a9a2 + untracked files
**Reviewer:** Snake (Security Reviewer)

## Threat model
- The change is client-only static markup in `index.html`: two `<a>` elements with a fixed, hard-coded https href, `target="_blank" rel="noopener noreferrer"`, plus a click handler that only calls `blur()`. It takes no input, handles no data or secrets, and adds no dependency.
- Trust boundaries: the code crosses none. TB3 (browser to site) is unchanged, and the link is a user-initiated navigation to github.com. TB5 is unchanged: `index.html` is already on the allowlist, and nothing new is served.
- Making the repository public (D1) is a decision taken outside the code. It widens AC5 to any GitHub account and makes `docs/` (T15 impact, T4b/T7 details) readable on GitHub. The diff updates `docs/security-model.md` for both, as the method requires.
- The affected actor is AC5 (fork PR authors). `checks.yml` runs on `pull_request` only (no `pull_request_target`), with `contents: read`, no secrets and no ID token, so a public fork PR gets nothing new.

## Findings
| ID | Severity | Location | Problem | Required change |
|----|----------|----------|---------|-----------------|
| S1 | nit | docs/security-model.md:56 (T7) | [info] After D1, the public model documents that the old `emoji-hat-deployer` principal (subscription Contributor) and its `AZURE_CREDENTIALS` secret still exist. Going public does not widen who can read that secret: fork PRs get no secrets, and same-repo branches still need write access (AC4). It only discloses the weakness. | Optional: run the README migration that deletes the old principal and the `AZURE_CREDENTIALS` secret before or soon after the repo goes public. |

## Checked and fine
- Both links: hard-coded `https://github.com/bjorndaniel/emoji-in-a-hat`, `rel="noopener noreferrer"`. There is no reverse tabnabbing through `window.opener` and no Referer leak. The href is built from no dynamic or user data.
- Blur handler (`index.html:1364-1368`) calls only `blur()` and reads `e.detail`. It touches no DOM HTML and no navigation.
- Global key handler (`index.html:654-661`): `isControl` treats a focused link as a control, so Enter on the link is not taken over.
- `docs/security-model.md`: AC5, the T15 impact and the Revisions entry are updated for the public repo. Nothing else in the model needs a change for this diff.
- CI with a public repo: `checks.yml` uses `pull_request` (not `pull_request_target`) with `permissions: contents: read`. It has no self-hosted runners and no caches or artifacts that fork code could poison. Secrets and `id-token: write` appear only in `deploy.yml` jobs.
- Git history (all refs), read-only grep for storage account keys, connection strings, client secrets, GitHub PATs, private keys and SWA deploy tokens: none found. The only settings file ever committed is `api/local.settings.json.example`, which holds `UseDevelopmentStorage=true` only.
- Untracked item files (`feat-004-link.mjs`, `test-breaks-r1.json`, test report, reviews) contain no secrets. The test script's `eval` hook is injected only into a temporary copy in `os.tmpdir()`, not into shipped code. `docs/` is not deployed (stage-site allowlist).
- No AI-agent instructions are embedded in the changed code or docs.

## Notes for the PM
- History scan scope: I ran a pattern grep, not a full scanner (gitleaks and semgrep are not installed). Before the repo goes public under D1/D4, run `gitleaks detect` over the rewritten history if you can.
- Also check, under the repo's Actions settings, that "Require approval for fork pull request workflows" stays at least at "first-time contributors" once it is public. This setting is not visible in the code.

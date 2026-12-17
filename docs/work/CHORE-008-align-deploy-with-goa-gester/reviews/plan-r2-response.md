# Planner response to plan review round 2: CHORE-008 Align deploy with goa-gester

**Planner:** Layton
**Review answered:** `reviews/plan-r2.md`
**Plan revised in round:** 3

| Finding | Severity | Response | What changed, or why not |
|---------|----------|----------|--------------------------|
| P6 | major | accepted | New step 2a `.github/scripts/stage-site.sh` holds the allowlist and fails on missing or unlisted referenced files (`index.html` `src`/`href`, `manifest.json` icons, root `favicon.ico`); `checks.yml` and `deploy.yml` both run it. FEAT-003 note in 2a, Context found qualified to base, E7.3 test row, README/A7/Risks/Summary updated, Revisions entry |

# Planner response to plan review round 1: CHORE-008 Align deploy with goa-gester

**Planner:** Layton
**Review answered:** `reviews/plan-r1.md`
**Plan revised in round:** 2

| Finding | Severity | Response | What changed, or why not |
|---------|----------|----------|--------------------------|
| P1 | major | accepted | Both deployments live in `rg-emoji-in-a-hat`, so `deployment().name` would collide. Step 3 keeps `'emojihat-resources'` (`infra/main.bicep:30`); the AC3 test row checks the compiled name is that literal |
| P2 | minor | accepted | E1.4 test row exempts `uses:` jobs; `checks.yml`'s job carries the timeout |
| P3 | minor | accepted | Step 2 smoke test: one retry loop (about 60 s) over `/`, the API and the forbidden-path probes; E7.2 test notes the retry budget |
| P4 | minor | accepted | Step 5 adds AS7 (only `main` runs with AS3/AS4 after the credential is deleted) |
| P5 | minor | accepted | 19 KB → 16 KB: Summary, Context found, steps, Security considerations and Risks trimmed; steps refer to goa-gester's files. The Tests table stays whole, as each row carries the example values |

# Planner response to plan review round 1: BUG-004 Hard to play on a phone

**Planner:** Layton
**Review answered:** `reviews/plan-r1.md`
**Plan revised in round:** 2

| Finding | Severity | Response | What changed, or why not |
|---------|----------|----------|--------------------------|
| P1 | major | accepted | Hat height and drawing scale by `hatBaseWidth/160` via `ctx.scale`; Bigger hat does not affect height; Summary bullet replaced (steps 1, 5) |
| P2 | minor | accepted | `touchId` reset in `startGame()` and `resize()` (step 3) |
| P3 | minor | accepted | E2.5 and E2.6 tests extended with the moves (Tests AC2) |
| P4 | nit | accepted | Duplicate clamp dropped; `deltaX` (steps 2-3) |

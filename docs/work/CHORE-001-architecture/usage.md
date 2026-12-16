# Token usage: CHORE-001-architecture

Every agent run on this work item: the model it used, its tokens, and the estimated
API cost in USD at the prices in the DevAgents config. Rows are added automatically.
The PM refreshes the totals when the item is committed (`node .devagents/devagents.mjs usage CHORE-001-architecture --write`).

<!-- devagents:usage-totals -->
**Total: $0.74** · 6 runs · 1.13M input (incl. cache) · 13.3k output

| Agent | Role | Model | Runs | Input | Cache write | Cache read | Output | Cost |
|---|---|---|---|---|---|---|---|---|
| Zelda | pm | claude-opus-5-5 | 4 | 24 | 28.7k | 925.0k | 8.3k | $0.58 |
| Layton | planner | claude-sonnet-5-5 | 2 | 16 | 38.4k | 137.5k | 5.0k | $0.16 |
<!-- /devagents:usage-totals -->

## Runs

| Time | Agent | Role | Run | Tier | Model | Input | Cache write | Cache read | Output | Cost USD | Source |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-12-15 17:58 | Zelda | pm | turn (1/3) |  | claude-opus-5-5 | 11 | 18601 | 352402 | 3272 | 0.2848 | claude |
| 2026-12-15 17:58 | Layton | planner | r1 | fast | claude-sonnet-5-5 | 8 | 19204 | 67727 | 2568 | 0.0805 | claude |
| 2026-12-15 17:59 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 4816 | 164187 | 1891 | 0.1092 | claude |
| 2026-12-15 18:35 | Zelda | pm | turn (1/2) |  | claude-opus-5-5 | 3 | 1755 | 132060 | 1808 | 0.0766 | claude |
| 2026-12-15 18:35 | Layton | planner | r1 | fast | claude-sonnet-5-5 | 8 | 19169 | 69744 | 2458 | 0.0795 | claude |
| 2026-12-15 18:35 | Zelda | pm | turn |  | claude-opus-5-5 | 6 | 3554 | 276317 | 1294 | 0.1096 | claude |

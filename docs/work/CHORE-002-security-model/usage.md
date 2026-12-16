# Token usage: CHORE-002-security-model

Every agent run on this work item: the model it used, its tokens, and the estimated
API cost in USD at the prices in the DevAgents config. Rows are added automatically.
The PM refreshes the totals when the item is committed (`node .devagents/devagents.mjs usage CHORE-002-security-model --write`).

<!-- devagents:usage-totals -->
**Total: $2.47** · 4 runs · 1.32M input (incl. cache) · 26.4k output

| Agent | Role | Model | Runs | Input | Cache write | Cache read | Output | Cost |
|---|---|---|---|---|---|---|---|---|
| Zelda | pm | claude-opus-5-5 | 3 | 20 | 190.3k | 791.1k | 11.3k | $1.91 |
| Snake | security-reviewer | claude-opus-5-5 | 1 | 22 | 39.5k | 294.1k | 15.1k | $0.56 |
<!-- /devagents:usage-totals -->

## Runs

| Time | Agent | Role | Run | Tier | Model | Input | Cache write | Cache read | Output | Cost USD | Source |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-12-15 17:58 | Zelda | pm | turn (1/3) |  | claude-opus-5-5 | 11 | 18601 | 352402 | 3272 | 0.2848 | claude |
| 2026-12-16 14:02 | Zelda | pm | turn (1/2) |  | claude-opus-5-5 | 7 | 165405 | 301704 | 2104 | 1.4257 | claude |
| 2026-12-16 14:05 | Snake | security-reviewer | r1 | balanced | claude-opus-5-5 | 22 | 39526 | 294122 | 15103 | 0.5586 | claude |
| 2026-12-16 14:06 | Zelda | pm | turn |  | claude-opus-5-5 | 2 | 6335 | 136973 | 5917 | 0.1964 | claude |

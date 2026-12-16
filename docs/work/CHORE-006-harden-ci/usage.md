# Token usage: CHORE-006-harden-ci

Every agent run on this work item: the model it used, its tokens, and the estimated
API cost in USD at the prices in the DevAgents config. Rows are added automatically.
The PM refreshes the totals when the item is committed (`node .devagents/devagents.mjs usage CHORE-006-harden-ci --write`).

<!-- devagents:usage-totals -->
**Total: $7.18** · 30 runs · 14.09M input (incl. cache) · 117.9k output

| Agent | Role | Model | Runs | Input | Cache write | Cache read | Output | Cost |
|---|---|---|---|---|---|---|---|---|
| Zelda | pm | claude-opus-5-5 | 16 | 65 | 54.1k | 9.82M | 17.9k | $2.75 |
| Layton | planner | claude-opus-5-5 | 1 | 32 | 71.7k | 753.7k | 23.5k | $0.98 |
| Snake | security-reviewer | claude-opus-5-5 | 2 | 32 | 71.4k | 546.8k | 16.1k | $0.79 |
| GLaDOS | qa-reviewer | claude-opus-5-5 | 2 | 32 | 64.8k | 540.3k | 10.4k | $0.64 |
| Geralt | code-reviewer | claude-opus-5-5 | 2 | 28 | 66.4k | 457.1k | 9.7k | $0.62 |
| Phoenix | plan-reviewer | claude-opus-5-5 | 1 | 20 | 40.6k | 342.0k | 13.9k | $0.55 |
| Steve | implementer | claude-opus-5-5 | 1 | 20 | 40.1k | 333.8k | 6.7k | $0.40 |
| Steve | implementer | claude-sonnet-5-5 | 1 | 26 | 39.6k | 417.4k | 10.3k | $0.24 |
| Lara | tester | claude-sonnet-5-5 | 3 | 24 | 44.3k | 241.6k | 6.2k | $0.20 |
| Steve | implementer | claude-haiku-5-5 | 1 | 12 | 18.4k | 133.0k | 3.3k | $0.01 |
<!-- /devagents:usage-totals -->

## Runs

| Time | Agent | Role | Run | Tier | Model | Input | Cache write | Cache read | Output | Cost USD | Source |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-12-16 15:29 | Zelda | pm | turn (1/5) |  | claude-opus-5-5 | 2 | 2452 | 189437 | 1852 | 0.0945 | claude |
| 2026-12-16 15:33 | Layton | planner | r1 | balanced | claude-opus-5-5 | 32 | 71727 | 753681 | 23451 | 0.9785 | claude |
| 2026-12-16 15:33 | Zelda | pm | turn |  | claude-opus-5-5 | 2 | 1846 | 180816 | 638 | 0.0637 | claude |
| 2026-12-16 15:35 | Phoenix | plan-reviewer | r1 | balanced | claude-opus-5-5 | 20 | 40625 | 342005 | 13921 | 0.5500 | claude |
| 2026-12-16 15:36 | Zelda | pm | turn |  | claude-opus-5-5 | 2 | 2669 | 202000 | 337 | 0.0685 | claude |
| 2026-12-16 15:47 | Zelda | pm | turn (1/3) |  | claude-opus-5-5 | 6 | 3854 | 766522 | 2293 | 0.2300 | claude |
| 2026-12-16 15:55 | Zelda | pm | turn (1/2) |  | claude-opus-5-5 | 5 | 3705 | 747535 | 1581 | 0.2108 | claude |
| 2026-12-16 15:56 | Steve | implementer | WP1 r1 | fast | claude-sonnet-5-5 | 26 | 39583 | 417450 | 10276 | 0.2435 | claude |
| 2026-12-16 15:56 | Zelda | pm | turn |  | claude-opus-5-5 | 6 | 4645 | 913616 | 1522 | 0.2503 | claude |
| 2026-12-16 15:57 | Lara | tester | r1 | fast | claude-sonnet-5-5 | 8 | 18348 | 88011 | 2542 | 0.0801 | claude |
| 2026-12-16 15:57 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 3119 | 616795 | 1030 | 0.1689 | claude |
| 2026-12-16 15:57 | Steve | implementer | WP1 r2 | light | claude-haiku-5-5 | 12 | 18376 | 133032 | 3275 | 0.0053 | claude |
| 2026-12-16 15:58 | Zelda | pm | turn |  | claude-opus-5-5 | 2 | 1439 | 310870 | 754 | 0.0888 | claude |
| 2026-12-16 15:58 | Lara | tester | r2 | fast | claude-sonnet-5-5 | 8 | 10408 | 74182 | 1638 | 0.0498 | claude |
| 2026-12-16 15:58 | Zelda | pm | turn |  | claude-opus-5-5 | 8 | 6514 | 1258216 | 1959 | 0.3430 | claude |
| 2026-12-16 15:59 | GLaDOS | qa-reviewer | r2 | balanced | claude-opus-5-5 | 20 | 41956 | 387704 | 7057 | 0.4285 | claude |
| 2026-12-16 15:59 | Geralt | code-reviewer | r2 | balanced | claude-opus-5-5 | 18 | 41992 | 338745 | 6852 | 0.4148 | claude |
| 2026-12-16 15:59 | Zelda | pm | turn |  | claude-opus-5-5 | 2 | 2858 | 318823 | 209 | 0.0908 | claude |
| 2026-12-16 15:59 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 2877 | 644138 | 575 | 0.1634 | claude |
| 2026-12-16 16:00 | Snake | security-reviewer | r2 | deep | claude-opus-5-5 | 20 | 50452 | 399276 | 11561 | 0.5634 | claude |
| 2026-12-16 16:00 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 4048 | 649938 | 1436 | 0.1911 | claude |
| 2026-12-16 16:01 | Steve | implementer | WP1 r3 | balanced | claude-opus-5-5 | 20 | 40113 | 333802 | 6699 | 0.4014 | claude |
| 2026-12-16 16:01 | Zelda | pm | turn |  | claude-opus-5-5 | 6 | 5448 | 991879 | 1302 | 0.2680 | claude |
| 2026-12-16 16:02 | Lara | tester | r3 | fast | claude-sonnet-5-5 | 8 | 15496 | 79400 | 2011 | 0.0668 | claude |
| 2026-12-16 16:02 | Zelda | pm | turn |  | claude-opus-5-5 | 6 | 4320 | 1005992 | 1388 | 0.2635 | claude |
| 2026-12-16 16:02 | Geralt | code-reviewer | r3 | balanced | claude-opus-5-5 | 10 | 24389 | 118327 | 2888 | 0.2034 | claude |
| 2026-12-16 16:03 | Zelda | pm | turn |  | claude-opus-5-5 | 2 | 1723 | 338374 | 195 | 0.0854 | claude |
| 2026-12-16 16:03 | GLaDOS | qa-reviewer | r3 | balanced | claude-opus-5-5 | 12 | 22816 | 152621 | 3359 | 0.2118 | claude |
| 2026-12-16 16:03 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 2575 | 680954 | 841 | 0.1736 | claude |
| 2026-12-16 16:03 | Snake | security-reviewer | r3 | deep | claude-opus-5-5 | 12 | 20955 | 147551 | 4489 | 0.2241 | claude |

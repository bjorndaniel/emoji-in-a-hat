# Token usage: FEAT-001-pause

Every agent run on this work item: the model it used, its tokens, and the estimated
API cost in USD at the prices in the DevAgents config. Rows are added automatically.
The PM refreshes the totals when the item is committed (`node .devagents/devagents.mjs usage FEAT-001-pause --write`).

<!-- devagents:usage-totals -->
**Total: $8.49** · 31 runs · 15.91M input (incl. cache) · 143.8k output

| Agent | Role | Model | Runs | Input | Cache write | Cache read | Output | Cost |
|---|---|---|---|---|---|---|---|---|
| Zelda | pm | claude-opus-5-5 | 16 | 77 | 69.8k | 10.46M | 22.7k | $3.11 |
| Isabelle | ux-reviewer | claude-opus-5-5 | 2 | 80 | 120.4k | 1.78M | 18.7k | $1.33 |
| GLaDOS | qa-reviewer | claude-opus-5-5 | 2 | 30 | 93.6k | 499.3k | 15.7k | $0.88 |
| Geralt | code-reviewer | claude-opus-5-5 | 2 | 28 | 83.2k | 382.2k | 13.2k | $0.76 |
| Layton | planner | claude-opus-5-5 | 1 | 16 | 64.0k | 321.9k | 17.3k | $0.73 |
| Phoenix | plan-reviewer | claude-opus-5-5 | 1 | 14 | 60.4k | 258.6k | 17.2k | $0.70 |
| Snake | security-reviewer | claude-opus-5-5 | 2 | 22 | 52.3k | 236.6k | 4.2k | $0.39 |
| Lara | tester | claude-sonnet-5-5 | 3 | 44 | 68.9k | 649.9k | 14.6k | $0.38 |
| Steve | implementer | claude-sonnet-5-5 | 1 | 12 | 43.3k | 188.4k | 6.0k | $0.19 |
| Steve | implementer | claude-haiku-5-5 | 1 | 22 | 54.8k | 424.9k | 14.0k | $0.02 |
<!-- /devagents:usage-totals -->

## Runs

| Time | Agent | Role | Run | Tier | Model | Input | Cache write | Cache read | Output | Cost USD | Source |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-12-16 18:54 | Zelda | pm | turn (1/7) |  | claude-opus-5-5 | 4 | 4063 | 236139 | 2556 | 0.1309 | claude |
| 2026-12-16 18:56 | Layton | planner | r1 | balanced | claude-opus-5-5 | 16 | 64005 | 321929 | 17310 | 0.7307 | claude |
| 2026-12-16 18:57 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 3834 | 260535 | 972 | 0.1022 | claude |
| 2026-12-16 19:00 | Phoenix | plan-reviewer | r1 | balanced | claude-opus-5-5 | 14 | 60444 | 258643 | 17240 | 0.6988 | claude |
| 2026-12-16 19:05 | Zelda | pm | turn (1/3) |  | claude-opus-5-5 | 7 | 6769 | 541968 | 2349 | 0.2095 | claude |
| 2026-12-16 19:28 | Zelda | pm | turn (1/3) |  | claude-opus-5-5 | 5 | 3130 | 602797 | 1799 | 0.1816 | claude |
| 2026-12-16 20:07 | Zelda | pm | turn (1/2) |  | claude-opus-5-5 | 5 | 3458 | 709682 | 1925 | 0.2081 | claude |
| 2026-12-16 20:08 | Steve | implementer | WP1 r1 | fast | claude-sonnet-5-5 | 12 | 43299 | 188381 | 6049 | 0.1876 | claude |
| 2026-12-16 20:08 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 3758 | 577063 | 1080 | 0.1671 | claude |
| 2026-12-16 20:13 | Lara | tester | r1 | fast | claude-sonnet-5-5 | 26 | 38231 | 458467 | 9777 | 0.2392 | claude |
| 2026-12-16 20:13 | Zelda | pm | turn |  | claude-opus-5-5 | 6 | 8537 | 879462 | 4093 | 0.3261 | claude |
| 2026-12-16 20:14 | Snake | security-reviewer | r1 | balanced | claude-opus-5-5 | 12 | 31641 | 143604 | 2230 | 0.2316 | claude |
| 2026-12-16 20:14 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 2553 | 601548 | 285 | 0.1464 | claude |
| 2026-12-16 20:15 | Geralt | code-reviewer | r1 | balanced | claude-opus-5-5 | 16 | 49514 | 250003 | 9530 | 0.4882 | claude |
| 2026-12-16 20:15 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 2982 | 607043 | 376 | 0.1528 | claude |
| 2026-12-16 20:15 | GLaDOS | qa-reviewer | r1 | balanced | claude-opus-5-5 | 18 | 52713 | 345303 | 10185 | 0.5364 | claude |
| 2026-12-16 20:15 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 4672 | 614439 | 665 | 0.1736 | claude |
| 2026-12-16 20:16 | Isabelle | ux-reviewer | r1 | balanced | claude-opus-5-5 | 46 | 77563 | 1249430 | 13038 | 0.8986 | claude |
| 2026-12-16 20:22 | Zelda | pm | turn |  | claude-opus-5-5 | 8 | 5944 | 1251597 | 2375 | 0.3454 | claude |
| 2026-12-16 20:24 | Steve | implementer | WP1 r2 | light | claude-haiku-5-5 | 22 | 54777 | 424934 | 14023 | 0.0181 | claude |
| 2026-12-16 20:24 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 3308 | 633616 | 974 | 0.1727 | claude |
| 2026-12-16 20:27 | Lara | tester | r2 | fast | claude-sonnet-5-5 | 14 | 25534 | 160015 | 4747 | 0.1273 | claude |
| 2026-12-16 20:27 | Lara | tester | r2 | fast | claude-sonnet-5-5 | 4 | 5143 | 31462 | 36 | 0.0164 | claude |
| 2026-12-16 20:27 | Zelda | pm | turn |  | claude-opus-5-5 | 6 | 6927 | 963057 | 1892 | 0.2859 | claude |
| 2026-12-16 20:28 | Geralt | code-reviewer | r2 | balanced | claude-opus-5-5 | 12 | 33637 | 132178 | 3650 | 0.2677 | claude |
| 2026-12-16 20:28 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 2676 | 654419 | 277 | 0.1578 | claude |
| 2026-12-16 20:28 | GLaDOS | qa-reviewer | r2 | balanced | claude-opus-5-5 | 12 | 40886 | 154035 | 5534 | 0.3460 | claude |
| 2026-12-16 20:28 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 3279 | 660371 | 288 | 0.1641 | claude |
| 2026-12-16 20:29 | Isabelle | ux-reviewer | r2 | balanced | claude-opus-5-5 | 34 | 42859 | 525583 | 5660 | 0.4327 | claude |
| 2026-12-16 20:29 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 3926 | 666649 | 842 | 0.1816 | claude |
| 2026-12-16 20:29 | Snake | security-reviewer | r2 | balanced | claude-opus-5-5 | 10 | 20634 | 92976 | 2013 | 0.1621 | claude |

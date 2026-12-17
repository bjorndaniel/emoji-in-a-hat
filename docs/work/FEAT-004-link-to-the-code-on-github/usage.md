# Token usage: FEAT-004-link-to-the-code-on-github

Every agent run on this work item: the model it used, its tokens, and the estimated
API cost in USD at the prices in the DevAgents config. Rows are added automatically.
The PM refreshes the totals when the item is committed (`node .devagents/devagents.mjs usage FEAT-004-link-to-the-code-on-github --write`).

<!-- devagents:usage-totals -->
**Total: $7.50** · 32 runs · 14.37M input (incl. cache) · 118.6k output

| Agent | Role | Model | Runs | Input | Cache write | Cache read | Output | Cost |
|---|---|---|---|---|---|---|---|---|
| Zelda | pm | claude-opus-5-5 | 16 | 126 | 183.5k | 9.73M | 27.5k | $3.96 |
| Isabelle | ux-reviewer | claude-opus-5-5 | 2 | 48 | 75.3k | 727.0k | 7.0k | $0.66 |
| Phoenix | plan-reviewer | claude-opus-5-5 | 1 | 24 | 54.4k | 429.4k | 13.1k | $0.62 |
| Lara | tester | claude-sonnet-5-5 | 2 | 70 | 72.5k | 1.10M | 22.3k | $0.51 |
| Snake | security-reviewer | claude-opus-5-5 | 2 | 26 | 62.5k | 303.5k | 7.0k | $0.51 |
| GLaDOS | qa-reviewer | claude-opus-5-5 | 1 | 20 | 48.8k | 324.9k | 9.3k | $0.49 |
| Geralt | code-reviewer | claude-opus-5-5 | 2 | 18 | 66.2k | 166.5k | 4.8k | $0.46 |
| Layton | planner | claude-sonnet-5-5 | 2 | 16 | 36.3k | 155.7k | 6.6k | $0.17 |
| Phoenix | plan-reviewer | claude-sonnet-5-5 | 1 | 4 | 24.4k | 16.4k | 1.3k | $0.08 |
| Steve | implementer | claude-haiku-5-5 | 3 | 56 | 93.1k | 702.9k | 19.8k | $0.03 |
<!-- /devagents:usage-totals -->

## Runs

| Time | Agent | Role | Run | Tier | Model | Input | Cache write | Cache read | Output | Cost USD | Source |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-12-17 18:00 | Layton | planner | r1 | fast | claude-sonnet-5-5 | 8 | 21954 | 72669 | 3251 | 0.0947 | claude |
| 2026-12-17 18:01 | Zelda | pm | turn |  | claude-opus-5-5 | 50 | 125207 | 3005631 | 10918 | 1.8213 | claude |
| 2026-12-17 18:03 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 1156 | 298166 | 658 | 0.0821 | claude |
| 2026-12-17 18:03 | Phoenix | plan-reviewer | r1 | balanced | claude-opus-5-5 | 24 | 54366 | 429426 | 13071 | 0.6192 | claude |
| 2026-12-17 18:03 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 5142 | 302916 | 1446 | 0.1307 | claude |
| 2026-12-17 18:04 | Layton | planner | r2 | fast | claude-sonnet-5-5 | 8 | 14371 | 83012 | 3304 | 0.0773 | claude |
| 2026-12-17 18:04 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 3203 | 311626 | 867 | 0.1053 | claude |
| 2026-12-17 18:04 | Phoenix | plan-reviewer | r2 | fast | claude-sonnet-5-5 | 4 | 24446 | 16355 | 1299 | 0.0757 | claude |
| 2026-12-17 18:04 | Zelda | pm | turn |  | claude-opus-5-5 | 6 | 3315 | 479393 | 1288 | 0.1482 | claude |
| 2026-12-17 18:28 | Zelda | pm | turn |  | claude-opus-5-5 | 6 | 1274 | 487733 | 822 | 0.1242 | claude |
| 2026-12-17 18:29 | Steve | implementer | WP1 r1 | light | claude-haiku-5-5 | 24 | 39099 | 324633 | 7315 | 0.0118 | claude |
| 2026-12-17 18:29 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 3282 | 328822 | 846 | 0.1090 | claude |
| 2026-12-17 18:37 | Lara | tester | r1 | fast | claude-sonnet-5-5 | 56 | 46850 | 918416 | 16286 | 0.3719 | claude |
| 2026-12-17 18:37 | Zelda | pm | turn |  | claude-opus-5-5 | 6 | 5136 | 503760 | 1980 | 0.1815 | claude |
| 2026-12-17 18:38 | Geralt | code-reviewer | r1 | balanced | claude-opus-5-5 | 10 | 38225 | 103048 | 2832 | 0.2684 | claude |
| 2026-12-17 18:38 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 2615 | 346006 | 282 | 0.0958 | claude |
| 2026-12-17 18:38 | Snake | security-reviewer | r1 | balanced | claude-opus-5-5 | 16 | 37644 | 203709 | 4297 | 0.3150 | claude |
| 2026-12-17 18:38 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 6531 | 351594 | 1155 | 0.1457 | claude |
| 2026-12-17 18:39 | Isabelle | ux-reviewer | r1 | balanced | claude-opus-5-5 | 38 | 45424 | 627525 | 5408 | 0.4609 | claude |
| 2026-12-17 18:39 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 2890 | 364574 | 280 | 0.1017 | claude |
| 2026-12-17 18:39 | GLaDOS | qa-reviewer | r1 | balanced | claude-opus-5-5 | 20 | 48800 | 324909 | 9254 | 0.4941 | claude |
| 2026-12-17 18:39 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 6035 | 371601 | 1661 | 0.1558 | claude |
| 2026-12-17 18:40 | Steve | implementer | WP1 r2 | light | claude-haiku-5-5 | 16 | 33785 | 188597 | 6732 | 0.0095 | claude |
| 2026-12-17 18:40 | Zelda | pm | turn |  | claude-opus-5-5 | 6 | 4545 | 574228 | 1902 | 0.1893 | claude |
| 2026-12-17 18:41 | Steve | implementer | WP1 r2 | light | claude-haiku-5-5 | 16 | 20181 | 189710 | 5788 | 0.0073 | claude |
| 2026-12-17 18:41 | Zelda | pm | turn |  | claude-opus-5-5 | 6 | 3072 | 588302 | 802 | 0.1583 | claude |
| 2026-12-17 18:43 | Lara | tester | r2 | fast | claude-sonnet-5-5 | 14 | 25613 | 184024 | 6029 | 0.1428 | claude |
| 2026-12-17 18:44 | Zelda | pm | turn |  | claude-opus-5-5 | 8 | 4580 | 798638 | 1643 | 0.2293 | claude |
| 2026-12-17 18:45 | Isabelle | ux-reviewer | r2 | balanced | claude-opus-5-5 | 10 | 29826 | 99453 | 1614 | 0.2013 | claude |
| 2026-12-17 18:45 | Geralt | code-reviewer | r2 | balanced | claude-opus-5-5 | 8 | 27931 | 63463 | 1952 | 0.1914 | claude |
| 2026-12-17 18:45 | Zelda | pm | turn |  | claude-opus-5-5 | 6 | 5561 | 612942 | 946 | 0.1860 | claude |
| 2026-12-17 18:45 | Snake | security-reviewer | r2 | balanced | claude-opus-5-5 | 10 | 24836 | 99804 | 2718 | 0.1985 | claude |

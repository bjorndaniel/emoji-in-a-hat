# Token usage: BUG-001-keyboard-access

Every agent run on this work item: the model it used, its tokens, and the estimated
API cost in USD at the prices in the DevAgents config. Rows are added automatically.
The PM refreshes the totals when the item is committed (`node .devagents/devagents.mjs usage BUG-001-keyboard-access --write`).

<!-- devagents:usage-totals -->
**Total: $7.63** · 30 runs · 12.10M input (incl. cache) · 137.8k output

| Agent | Role | Model | Runs | Input | Cache write | Cache read | Output | Cost |
|---|---|---|---|---|---|---|---|---|
| Zelda | pm | claude-opus-5-5 | 14 | 80 | 72.2k | 7.27M | 23.8k | $2.51 |
| GLaDOS | qa-reviewer | claude-opus-5-5 | 3 | 36 | 116.3k | 458.9k | 19.3k | $1.06 |
| Isabelle | ux-reviewer | claude-opus-5-5 | 2 | 74 | 89.4k | 1.22M | 12.4k | $0.94 |
| Layton | planner | claude-opus-5-5 | 1 | 20 | 68.4k | 462.2k | 22.0k | $0.88 |
| Geralt | code-reviewer | claude-opus-5-5 | 2 | 24 | 73.6k | 303.4k | 8.6k | $0.60 |
| Lara | tester | claude-sonnet-5-5 | 3 | 54 | 104.5k | 763.8k | 22.7k | $0.57 |
| Phoenix | plan-reviewer | claude-opus-5-5 | 1 | 22 | 36.9k | 357.9k | 13.0k | $0.52 |
| Snake | security-reviewer | claude-opus-5-5 | 2 | 18 | 55.9k | 167.6k | 3.8k | $0.39 |
| Steve | implementer | claude-sonnet-5-5 | 1 | 12 | 39.6k | 150.7k | 5.2k | $0.17 |
| Steve | implementer | claude-haiku-5-5 | 1 | 18 | 34.1k | 261.4k | 6.9k | $0.01 |
<!-- /devagents:usage-totals -->

## Runs

| Time | Agent | Role | Run | Tier | Model | Input | Cache write | Cache read | Output | Cost USD | Source |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-12-16 18:54 | Zelda | pm | turn (1/7) |  | claude-opus-5-5 | 4 | 4063 | 236139 | 2556 | 0.1309 | claude |
| 2026-12-16 18:57 | Layton | planner | r1 | balanced | claude-opus-5-5 | 20 | 68401 | 462194 | 22024 | 0.8750 | claude |
| 2026-12-16 18:57 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 3998 | 267920 | 1435 | 0.1143 | claude |
| 2026-12-16 19:00 | Phoenix | plan-reviewer | r1 | balanced | claude-opus-5-5 | 22 | 36910 | 357903 | 13033 | 0.5169 | claude |
| 2026-12-16 19:05 | Zelda | pm | turn (1/3) |  | claude-opus-5-5 | 7 | 6769 | 541968 | 2349 | 0.2095 | claude |
| 2026-12-16 19:05 | Steve | implementer | WP1 r1 | fast | claude-sonnet-5-5 | 12 | 39649 | 150665 | 5219 | 0.1664 | claude |
| 2026-12-16 19:05 | Zelda | pm | turn |  | claude-opus-5-5 | 2 | 1314 | 157431 | 699 | 0.0560 | claude |
| 2026-12-16 19:06 | Lara | tester | r1 | fast | claude-sonnet-5-5 | 14 | 40746 | 212198 | 5506 | 0.1782 | claude |
| 2026-12-16 19:07 | Zelda | pm | turn |  | claude-opus-5-5 | 8 | 9414 | 644648 | 3879 | 0.2819 | claude |
| 2026-12-16 19:07 | Snake | security-reviewer | r1 | balanced | claude-opus-5-5 | 10 | 28444 | 101618 | 2084 | 0.2043 | claude |
| 2026-12-16 19:07 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 2639 | 338215 | 351 | 0.0958 | claude |
| 2026-12-16 19:08 | Geralt | code-reviewer | r1 | balanced | claude-opus-5-5 | 16 | 47046 | 237589 | 6913 | 0.4211 | claude |
| 2026-12-16 19:08 | Zelda | pm | turn |  | claude-opus-5-5 | 2 | 2115 | 170798 | 240 | 0.0559 | claude |
| 2026-12-16 19:09 | GLaDOS | qa-reviewer | r1 | balanced | claude-opus-5-5 | 14 | 46836 | 215934 | 11327 | 0.5040 | claude |
| 2026-12-16 19:09 | Isabelle | ux-reviewer | r1 | balanced | claude-opus-5-5 | 44 | 56959 | 850735 | 8580 | 0.6267 | claude |
| 2026-12-16 19:09 | Zelda | pm | turn |  | claude-opus-5-5 | 6 | 5113 | 523852 | 734 | 0.1604 | claude |
| 2026-12-16 19:09 | Steve | implementer | WP1 r2 | light | claude-haiku-5-5 | 18 | 34115 | 261357 | 6851 | 0.0103 | claude |
| 2026-12-16 19:19 | Zelda | pm | turn (1/2) |  | claude-opus-5-5 | 5 | 6506 | 457210 | 2272 | 0.1890 | claude |
| 2026-12-16 19:20 | Lara | tester | r2 | fast | claude-sonnet-5-5 | 14 | 34469 | 160214 | 6047 | 0.1627 | claude |
| 2026-12-16 19:20 | Zelda | pm | turn |  | claude-opus-5-5 | 8 | 8484 | 774957 | 2392 | 0.2707 | claude |
| 2026-12-16 19:20 | Geralt | code-reviewer | r2 | balanced | claude-opus-5-5 | 8 | 26541 | 65807 | 1654 | 0.1790 | claude |
| 2026-12-16 19:20 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 2475 | 400782 | 280 | 0.1056 | claude |
| 2026-12-16 19:21 | GLaDOS | qa-reviewer | r2 | balanced | claude-opus-5-5 | 12 | 35434 | 137890 | 5446 | 0.3137 | claude |
| 2026-12-16 19:21 | Isabelle | ux-reviewer | r2 | balanced | claude-opus-5-5 | 30 | 32406 | 367066 | 3869 | 0.3129 | claude |
| 2026-12-16 19:23 | Zelda | pm | turn |  | claude-opus-5-5 | 14 | 11358 | 1455292 | 4347 | 0.4689 | claude |
| 2026-12-16 19:26 | Lara | tester | r3 | fast | claude-sonnet-5-5 | 26 | 29310 | 391407 | 11173 | 0.2242 | claude |
| 2026-12-16 19:27 | Zelda | pm | turn |  | claude-opus-5-5 | 6 | 3841 | 644091 | 1230 | 0.1842 | claude |
| 2026-12-16 19:27 | GLaDOS | qa-reviewer | r3 | balanced | claude-opus-5-5 | 10 | 34040 | 105115 | 2550 | 0.2423 | claude |
| 2026-12-16 19:27 | Zelda | pm | turn |  | claude-opus-5-5 | 6 | 4097 | 656688 | 1036 | 0.1849 | claude |
| 2026-12-16 19:27 | Snake | security-reviewer | r3 | balanced | claude-opus-5-5 | 8 | 27479 | 65956 | 1739 | 0.1854 | claude |

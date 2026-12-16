# Token usage: BUG-002-zoom-motion-contrast

Every agent run on this work item: the model it used, its tokens, and the estimated
API cost in USD at the prices in the DevAgents config. Rows are added automatically.
The PM refreshes the totals when the item is committed (`node .devagents/devagents.mjs usage BUG-002-zoom-motion-contrast --write`).

<!-- devagents:usage-totals -->
**Total: $9.74** · 32 runs · 18.78M input (incl. cache) · 193.0k output

| Agent | Role | Model | Runs | Input | Cache write | Cache read | Output | Cost |
|---|---|---|---|---|---|---|---|---|
| Zelda | pm | claude-opus-5-5 | 16 | 79 | 70.4k | 9.26M | 22.2k | $2.86 |
| Layton | planner | claude-opus-5-5 | 1 | 48 | 97.5k | 1.48M | 45.5k | $1.69 |
| Isabelle | ux-reviewer | claude-opus-5-5 | 2 | 78 | 97.5k | 1.52M | 14.9k | $1.09 |
| Lara | tester | claude-sonnet-5-5 | 3 | 138 | 115.3k | 3.29M | 43.0k | $1.05 |
| Phoenix | plan-reviewer | claude-opus-5-5 | 1 | 28 | 64.8k | 641.0k | 26.7k | $0.99 |
| GLaDOS | qa-reviewer | claude-opus-5-5 | 2 | 42 | 88.3k | 754.3k | 16.4k | $0.92 |
| Geralt | code-reviewer | claude-opus-5-5 | 2 | 26 | 72.7k | 372.9k | 7.1k | $0.58 |
| Snake | security-reviewer | claude-opus-5-5 | 2 | 18 | 49.7k | 173.9k | 4.1k | $0.37 |
| Steve | implementer | claude-sonnet-5-5 | 1 | 14 | 42.2k | 229.0k | 5.7k | $0.18 |
| Steve | implementer | claude-haiku-5-5 | 2 | 26 | 56.6k | 295.0k | 7.5k | $0.01 |
<!-- /devagents:usage-totals -->

## Runs

| Time | Agent | Role | Run | Tier | Model | Input | Cache write | Cache read | Output | Cost USD | Source |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-12-16 18:54 | Zelda | pm | turn (1/7) |  | claude-opus-5-5 | 4 | 4063 | 236139 | 2556 | 0.1309 | claude |
| 2026-12-16 19:04 | Layton | planner | r1 | balanced | claude-opus-5-5 | 48 | 97458 | 1479786 | 45539 | 1.6942 | claude |
| 2026-12-16 19:05 | Zelda | pm | turn (1/3) |  | claude-opus-5-5 | 7 | 6769 | 541968 | 2349 | 0.2095 | claude |
| 2026-12-16 19:09 | Phoenix | plan-reviewer | r1 | balanced | claude-opus-5-5 | 28 | 64783 | 640969 | 26688 | 0.9860 | claude |
| 2026-12-16 19:19 | Zelda | pm | turn (1/2) |  | claude-opus-5-5 | 5 | 6506 | 457210 | 2272 | 0.1890 | claude |
| 2026-12-16 19:28 | Zelda | pm | turn (1/3) |  | claude-opus-5-5 | 5 | 3130 | 602797 | 1799 | 0.1816 | claude |
| 2026-12-16 19:29 | Steve | implementer | WP1 r1 | fast | claude-sonnet-5-5 | 14 | 42160 | 229011 | 5650 | 0.1848 | claude |
| 2026-12-16 19:29 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 4087 | 463605 | 1042 | 0.1463 | claude |
| 2026-12-16 19:52 | Lara | tester | r1 | fast | claude-sonnet-5-5 | 88 | 77623 | 2647345 | 33222 | 0.7912 | claude |
| 2026-12-16 19:52 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 3814 | 471400 | 1272 | 0.1502 | claude |
| 2026-12-16 19:52 | Steve | implementer | WP1 r2 | light | claude-haiku-5-5 | 12 | 29934 | 128534 | 2697 | 0.0064 | claude |
| 2026-12-16 19:52 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 3296 | 478783 | 768 | 0.1375 | claude |
| 2026-12-16 19:56 | Lara | tester | r2 | fast | claude-sonnet-5-5 | 24 | 17532 | 297865 | 5322 | 0.1269 | claude |
| 2026-12-16 19:56 | Zelda | pm | turn |  | claude-opus-5-5 | 6 | 5820 | 729305 | 2320 | 0.2388 | claude |
| 2026-12-16 19:56 | Snake | security-reviewer | r2 | balanced | claude-opus-5-5 | 12 | 31977 | 129328 | 2537 | 0.2365 | claude |
| 2026-12-16 19:57 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 2851 | 497485 | 367 | 0.1297 | claude |
| 2026-12-16 19:57 | Geralt | code-reviewer | r2 | balanced | claude-opus-5-5 | 18 | 50109 | 299511 | 5318 | 0.4169 | claude |
| 2026-12-16 19:57 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 3008 | 503353 | 361 | 0.1320 | claude |
| 2026-12-16 19:58 | GLaDOS | qa-reviewer | r2 | balanced | claude-opus-5-5 | 28 | 60055 | 579445 | 12880 | 0.6739 | claude |
| 2026-12-16 19:58 | Isabelle | ux-reviewer | r2 | balanced | claude-opus-5-5 | 54 | 64719 | 1242083 | 11302 | 0.7983 | claude |
| 2026-12-16 19:59 | Zelda | pm | turn |  | claude-opus-5-5 | 10 | 10203 | 1292319 | 2818 | 0.3965 | claude |
| 2026-12-16 20:00 | Steve | implementer | WP1 r3 | light | claude-haiku-5-5 | 14 | 26624 | 166417 | 4830 | 0.0074 | claude |
| 2026-12-16 20:00 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 3123 | 528925 | 913 | 0.1490 | claude |
| 2026-12-16 20:05 | Lara | tester | r3 | fast | claude-sonnet-5-5 | 26 | 20151 | 346953 | 4411 | 0.1292 | claude |
| 2026-12-16 20:05 | Zelda | pm | turn |  | claude-opus-5-5 | 6 | 5063 | 804081 | 1976 | 0.2409 | claude |
| 2026-12-16 20:06 | Geralt | code-reviewer | r3 | balanced | claude-opus-5-5 | 8 | 22583 | 73364 | 1791 | 0.1634 | claude |
| 2026-12-16 20:06 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 2525 | 545681 | 288 | 0.1351 | claude |
| 2026-12-16 20:06 | GLaDOS | qa-reviewer | r3 | balanced | claude-opus-5-5 | 14 | 28222 | 174806 | 3482 | 0.2458 | claude |
| 2026-12-16 20:06 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 2981 | 551154 | 387 | 0.1418 | claude |
| 2026-12-16 20:06 | Isabelle | ux-reviewer | r3 | balanced | claude-opus-5-5 | 24 | 32742 | 280966 | 3562 | 0.2912 | claude |
| 2026-12-16 20:06 | Zelda | pm | turn |  | claude-opus-5-5 | 4 | 3189 | 556485 | 740 | 0.1516 | claude |
| 2026-12-16 20:07 | Snake | security-reviewer | r3 | balanced | claude-opus-5-5 | 6 | 17761 | 44576 | 1582 | 0.1294 | claude |

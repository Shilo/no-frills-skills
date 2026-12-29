# Research in short

Done on 2026-12-29 with agents of three providers: reading (DeepSeek, Sol, Astra, Opus), aggregate usage analysis, the source of T3 Code, 24 blind review runs, 8 building runs, and 18 planning runs. All of it cost about $140 in list prices.

| Question | Answer | Report |
|---|---|---|
| Where do the tokens go? | Long threads: 61% of the Claude cost is calls above 200,000 tokens of context | [usage](usage.md) |
| Do councils help? | Rarely. Studies: at equal cost, one agent is as good or better, and debate makes members agree, not right. Our trial says the same | [evidence](raw/evidence.md), [trials](trials.md) |
| What do practitioners do? | Writer and reviewer are different sessions. Medium or high effort. Cheap models for search and lists, not for judgment | [practitioners](raw/practitioners.md) |
| Which council skills exist? | Many. The best fit is `t3dotgg/tstack`. Few have limits for rounds or check findings | [catalog](raw/council-catalog.md) |
| Which model for what? | See [workflow](../workflow.md) | [models](raw/models.md), [trials](trials.md) |
| What can T3 Code do? | Delegates of other providers, one wake for each finished child, no limit for spending | [T3 Code](raw/t3-code.md) |
| Did reviews pay off here? | The second reviewer of another family found 5 to 8 of 17 accepted faults on two snapshots. Third votes and full repeat rounds rarely did | Retrospective analysis |

Agents wrote the public research notes. Only claims used for decisions received additional checks.

## How the workflow was decided

By a small council: four blind plans (Opus, Astra medium, Sol high, DeepSeek low). All four wanted one thread for each job, one writer, short coordination threads, few reviews, and a council only in rare cases. They disagreed on who should plan: Astra, Sol, or Opus. Nobody had evidence, so the planning trial decided it. That is the best use of a council that we saw: it showed the one question worth testing.

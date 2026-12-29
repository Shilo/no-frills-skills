# How it works

**For you: say what you want, in any thread, with any model.** That is all. The rest of this page is only for the curious, and for agents that change the skill.

State: 2026-12-29. The numbers come from [our own trials](research/trials.md) and the [usage analysis](research/usage.md).

```mermaid
flowchart LR
  Y[You: a request] --> L[The model of the thread leads]
  L -->|small| D[Result]
  L -->|normal| P[Best planner] --> B[Best builder] --> C[Another provider tries to break it] --> D
  L -->|council: on wish, or days to undo| T[Several blind drafts, a fresh model or you choose] --> B
```

The leader is no extra layer of meetings. It reads one table and hands out the work. Models that discuss do not decide better, they only agree more ([evidence](research/raw/evidence.md)).

## Compared with other skills

Read on 2026-12-29.

| | Good | Does not fit here |
|---|---|---|
| [mattpocock/skills](https://github.com/mattpocock/skills) | Tiny, clear skills that call each other | The user must know and call each skill (one of them only explains the others). One model checks itself |
| [obra/superpowers](https://github.com/obra/superpowers) | Starts by itself | Heavy: about 23,500 words, single skills up to 3,200 |
| [t3dotgg/tstack](https://github.com/t3dotgg/tstack) | Another model reviews, in at most three rounds | Its council repeats rounds until the score is high enough. The user must call it |
| This one | Starts by itself, short, each step by its best model, checked by another provider | Its new form was not measured on a full job yet |

## Why these models

| Work | Model | Reason |
|---|---|---|
| Plan, logic | Astra medium | 73 of 100 points for $0.33 per plan, with consistent scores within a separate repeat evaluation. Opus medium: 56 for $1.44 |
| Build from a clear plan | Sol medium | 5 of 5 jobs for $0.87. Opus medium: $6.53 |
| Tricky code | Opus medium | No confirmed hidden fault, where each GPT builder left two |
| Screens, feel, texts | Opus medium | A guess from experience, not measured |
| Challenge | Opus high for GPT, Sol high for Claude, never the same model | Both found 3 of 4 hard faults. The other family has other blind spots |
| Reading, lists | DeepSeek low | Nearly free, but it missed the hard faults, so it never decides |

Not used: Fable (cost more and scored lower), Terra (gave up on building), Haiku, Luna, and efforts above high.

## What saves the most

1. The leader's thread stays short, because plans, code, and checks live in other sessions and files. 61% of Claude cost in the sample was calls with more than 200,000 tokens.
2. Exact building goes to Sol.
3. Small work gets no team at all.
4. One check and one look at the repairs. No rounds until nobody finds anything.

## Check the results

If you use T3 Code, `node tools/agent-cost.mjs --days 7 --top 15` compares similar weeks at API list prices. Check how often work needs repairs. If that rate rises, try Opus for implementation and compare again.

## How sure is this?

- **Sure:** long threads and many agents are the main cost. This was measured in one sample.
- **Quite sure:** Sol high and Opus high are the best reviewers, no routine council. Two runs for reviews, blind judges, and outside studies agree.
- **Likely:** Astra plans better than Opus where failure cases count. Three real requests, two runs, two keys, judges of both families. On the most ordinary of the three requests, all large models were equal.
- **Likely, not proven:** the reviewer should come from the other provider. The shared fault of the three GPT builders and two retrospective reviews speak for it. In our review trial, a second family found no further important fault.
- **A guess:** Opus for screens and texts. We did not measure taste.

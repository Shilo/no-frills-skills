# Evidence: do councils of several LLMs help software work?

Research date: 2026-12-29. Web research only, nothing was measured by us.

## Short answer

**Rarely as a council, often as one well-placed second opinion.** No source found measures a full council (blind answers, exchange, ranking, chairman) on real software work against one strong agent with the same budget. The nearest evidence says:

1. At equal token budget, one agent usually matches or beats talking agents. Most reported gains are gains from more compute.
2. What helps is not discussion. It is (a) an objective check, (b) a fresh context, (c) different candidates with a good selector, (d) a strong model for the few hard decisions.
3. A second provider finds *different* bugs, not reliably *more* bugs. With current models, small changes, and tests, it did not raise the share of bugs fixed.
4. Councils have their best evidence on questions with no tests: research synthesis and clinical diagnosis. Planning is a plausible fit, but unproven.

## How to read this

**Confidence** in the claim as worded: High = several independent sources or a strong controlled study; Medium = one good study, or several weak ones that agree; Low = vendor data, small sample, or conflict.

**Depth** says how much was read: **[F]** full text of a web page, or the relevant parts of a page; **[P]** paper: abstract plus selected passages or tables, not every page; **[A]** abstract only; **[S]** secondary source only. No paper was read from first to last page. "pp" = percentage points. Many 2026 papers are preprints without peer review.

---

## 1. Research

### 1.1 Mixture of agents, debate, and equal budgets

| Claim | Evidence and effect | Models | Conf. |
|---|---|---|---|
| Mixing models beat one model in the original study | [MoA, 2024](https://arxiv.org/abs/2406.04692) [A]: 65.1% vs. 57.5% for GPT-4o on AlpacaEval 2.0. Chat preference judged by an LLM; not equal cost, not code | Open models, 2024 | Low for our use |
| Sampling the best model several times beat mixing | [Self-MoA, 2025](https://arxiv.org/abs/2502.00674) [A+S]: +6.6% over MoA on AlpacaEval 2.0, +3.8% on average over MMLU, CRUX, MATH. Weak members lower average quality | 2024 | Medium |
| Whether diversity helps depends on the *selector* | [Selection Bottleneck, 2026](https://arxiv.org/abs/2603.20324) [P]: diverse team + judge that **selects**: win rate 0.81 vs. 0.51 for a same-model team; **synthesis** was preferred over the single-model baseline in 0 of 42 tasks. With independent judges the 0.81 falls to 0.61 | 2025-26 mix | Medium-low: 42 tasks, judges partly judged themselves |
| Debate rarely beats simple baselines | [Stop Overvaluing MAD, 2025](https://arxiv.org/abs/2502.08788) [P]: 5 methods, 9 benchmarks, 4 models; often loses to chain of thought and self-consistency despite more compute. Mixed models improved debate (one method by 6.4% over its own average), which is not the same as beating the best single model | GPT-4o-mini, Llama 3.1 70B | High |
| At equal thinking tokens one agent matches or beats multi-agent | [Tran and Kiela, 2026](https://arxiv.org/abs/2604.02460) [P]: multi-hop reasoning. Exception: the context of the single agent is degraded, or more compute is spent | Qwen3, R1 distill, Gemini 2.5 | High for reasoning, Medium for code |
| Much of the published gain is a weak baseline | [PACE, Nov 2026](https://arxiv.org/abs/2611.17610) [P]: audit of 9 studies; 53 of 123 wins over a greedy single pass vanish against a sampled baseline; mean difference against sampled or matched baselines -0.042 | Mixed | Medium-high (single author) |
| Discussion turns right answers into wrong ones | [Talk Isn't Always Cheap, 2025](https://arxiv.org/abs/2509.05396) [P]: accuracy can fall over rounds, **also in mixed teams where strong models are the majority** | GPT-4o-mini, Llama 8B, Mistral 7B | Medium-high; weak models |
| Same, with cost | [Cost of Consensus, 2026](https://arxiv.org/abs/2605.00914) [P]: 2.1-3.4x tokens for equal or lower accuracy; up to 85.5% adopt the majority; voting discards right answers that were in the pool (gap up to 32.3 pp) | 7-8B only | Medium |
| Teams average the expert away | [Multi-Agent Teams Hold Experts Back, ICML 2026](https://arxiv.org/abs/2602.01011) [P]: up to 41.1% worse than the best member, **even when told who the expert is**. Grows with team size. Upside: more robust against one bad member | Frontier models included | High |
| Architecture must fit the task | [Science of Scaling Agent Systems, Google/MIT, v3 2026](https://arxiv.org/abs/2512.08296) [P]: 260 configurations with standardized compute; from +80.8% (decomposable finance) to -70% (sequential planning). **SWE-bench Verified: every multi-agent form was worse, -2.1% to -14.9%** (only 20 tasks per configuration). Errors amplified 17.2x without coordination, 4.4x with a central one | GPT-5, Gemini 2.5, Sonnet 4.5 | High for direction |

**Best evidence for a council.** [Ophthalmology councils, 2026](https://arxiv.org/abs/2603.21447) [A]: exactly the Karpathy protocol (four models, blind answers, anonymous ranking, chairman) on 100 cases. Flagship council 95.0% vs. 90.8% (+4.25 pp, CI 0.45 to 8.05); fast models +9.5 pp; fewer harmful answers. But the comparison is with the *pooled average* of single models, not the best one, and not with equal budget. Confidence for transfer to software: Low.

### 1.2 Are different providers independent?

- **Only partly.** [Correlated Errors, ICML 2025](https://arxiv.org/abs/2506.07962) [A]: over 350 models; on one leaderboard two models that are both wrong agree 60% of the time. Better models have *more* correlated errors, even across providers. Confidence: High.
- **Code:** [Failure independence in LLM code, 2026](https://arxiv.org/abs/2607.02808) [A]: 224 problems, 12 models. Mixed ensembles with majority vote reach 0.43-0.44 of the reliability gain that independent failures would give; same-model ensembles stay below 0.3. The largest frontier models were not included [S]. Confidence: Medium-high.
- **Review panels:** [Second Opinions or Echoes?, Dec 2026](https://arxiv.org/abs/2612.05742) [P]: 1,404 papers, eight LLMs from eight families. Eight LLMs are worth 2.4-3.0 humans, still miss 33-47% of the weaknesses that humans raise, and have errors 2-4x more correlated than humans. **Rebuttal and discussion added conformity, not accuracy.** Six remedies failed, including more diverse models. Confidence: High for paper review, Medium for code.
- **Complementary candidates are real:** [Wisdom and Delusion of LLM Ensembles, 2025](https://arxiv.org/abs/2510.21513) [P]: the theoretical ceiling is up to 83% above the best single model. Consensus selection falls into a "popularity trap"; diversity-based selection reaches up to 95% of the ceiling, also with two models. Confidence: Medium.

So a mixed panel is better than clones, but **"all three agree" is weak evidence of truth**.

### 1.3 Cross-provider review of code (the closest evidence)

| Study | Setup | Result | Conf. |
|---|---|---|---|
| [Xiang et al., Jul 2026](https://arxiv.org/abs/2607.21656) [P] | 116 LiveCodeBench tasks, Opus 4.7 and GPT-5.5, reviewer cannot run tests | Opus reviews GPT drafts: 71.6 -> 89.7%. GPT reviews itself: 71.6 -> 84.5%. **GPT reviews Opus drafts: 91.4 -> 82.8% (worse)**; it broke 11.2% of tasks that were right. Opus reviews itself: no change. Opus alone ($0.226 per task) matched or beat every reviewed setup, and all of them cost more | Medium: small functions; direction and strength are mixed up |
| [Song, Oct 2026](https://arxiv.org/abs/2610.01471) [P] | 30 artifacts, 150 planted errors, 900 sessions, writer Opus 4.6, reviewer GPT-5.4 | Other model vs. fresh session of the same model: no significant difference. Finds partly different errors (overlap 41%). **One of each finds 56.7%, two of the same 42.7%** (p = .006), but not significantly more than two by the strong other model. A light other model adds nothing. Earlier work of the author: extra rounds gave +62% false alarms and no more hits | Medium: one author, planted errors |
| [TLE Labs, Oct 2026](https://cross-review.tlelabs.com/benchmark/) [F] | 168 PRs, 1,512 runs, pre-registered. GPT-6 Astra, Opus 5.5, Gemini 4 | Recall about 90% for Codex and Claude, **but 38-42% of their findings are not real**; Codex asked for changes on 48% of correct PRs, Claude on 21%. In 40 fix tasks **no reviewer fixed measurably more bugs than self-review**, and the loop took 20-180% longer | Medium-high: newest models, but small easy changes with a ceiling effect, and the judges are the contestants |
| [Greptile, Jul 2026](https://www.greptile.com/blog/model-inversion) [F] | 500 PRs by Claude Code, 500 by Codex, ~1,500 verified comments | Each model finds more severe bugs in the *other* model's code than the writer does. Numbers are only in figures that we could not read | Medium-low: seller of reviews |
| [Metavert, 2026](https://meditations.metavert.io/p/multi-agent-code-review) [F] | 11 three-way reviews, 140 confirmed issues | Only 6 found by all three, 105 by one. Severe ones: Claude on its own code 5 of 17; with Codex 82% | Low: one person, no test of a second Claude run |
| [Astralab, Oct 2026](https://astralab.co/insights/cross-model-code-review) [F] | 278 real PRs by Claude, reviewed by Codex | 763 findings, 93% accepted by the *author model*; 21.6% of the blocking findings were about the fixes themselves. No control group | Low for benefit, useful as rates |
| [Verification study, 37 models](https://arxiv.org/abs/2512.02304) [A] | 9 benchmarks, no code | Verification across families beats self and same family; the gain shrinks as models get more alike | Medium-high |

**Reading:** fresh context is the first gain and costs one session. A second provider adds coverage. It must be at least as strong as the writer, and its findings need proof. A weaker reviewer that may rewrite the code makes a strong writer worse.

### 1.4 LLM as judge

- **Unstable:** [The Coin Flip Judge?, 2026](https://arxiv.org/abs/2606.13685) [A]: the same comparison flips 13.6% of the time; prompts with the same meaning change 25% of the tested outcomes. GPT-4o-mini and GPT-4.1-mini only. Medium.
- **Position:** [Reliability without Validity, 2026](https://arxiv.org/abs/2606.19544) [A]: 21 judges. Severe position bias in two production judges despite very stable answers. **Verbosity bias was very small (<0.011)**, against older work; one rubric only. Medium-high.
- **Self-preference: real but often overstated.** [20 models](https://arxiv.org/abs/2604.22891) [A]: present, and not lower in stronger models. [Style, Not Self](https://arxiv.org/abs/2609.30048) [A]: models recognize their own code at about chance level (49-58%); much of it is length and style. [Revision test](https://arxiv.org/abs/2606.20093) [A]: no detectable effect, but effects below 13 pp cannot be excluded. Medium.
- **Own conversation is worse than own model:** judging a patch in the conversation that wrote it lowered separation (AUROC) from 0.99 to 0.89; a fresh turn restored it (Khullar et al., [via Astralab](https://astralab.co/insights/cross-model-code-review)) [S]. Medium-low.
- **Identity labels cause sycophancy:** [ACL 2026](https://arxiv.org/abs/2510.07517) [A]: deferring to a peer is far more common than clinging to the own answer; removing names reduces it. Medium-high.
- **Splitting the judgment can break it silently:** [Grounded code judge, 2026](https://arxiv.org/abs/2609.30328) [P]: a three-agent claim checker reached 20.7% where the same model asked directly reached 73.4%. Small Qwen3 models. Medium.
- **Reviewers over-reject:** [2026 study](https://arxiv.org/abs/2603.00539) [A] found much false rejection, more so when explanations and fixes were asked for. The [replication](https://arxiv.org/abs/2611.39209) [A] found far less: +5.4 pp, and about 3.7% to 5.9% after correcting labels. Medium that the effect exists, High that the first size was too large.

### 1.5 Best of N: tests, judges, or both

- [R2E-Gym, 2025](https://arxiv.org/abs/2504.07164) [A]: SWE-bench Verified, 32B model. One try 34.4%; selection by tests alone or judge alone stops at 42-43%; **both together 51%**. High for "combine both".
- [Agentic Rubrics, 2026](https://arxiv.org/abs/2601.04171) [A]: a checklist made from the repository beats the strongest baseline selector by at least 3.5 pp, without running tests. Medium.
- [TestGRAD, Oct 2026](https://arxiv.org/abs/2610.10242) [P]: 4 agents, tests evolved until they tell the patches apart: 84.2% vs. 79.2% for the best single agent. Selection alone costs 0.67-1.67M tokens per task. Medium.
- [LLM-as-a-Verifier, 2026](https://arxiv.org/abs/2607.05391) [P]: one patch each from three providers, a cheap model selects: 78.2% vs. 76.8% for the best member (possible: 84.4%). **+1.4 pp for three times the work.** Medium.
- [PatchFusion, 2026](https://arxiv.org/abs/2607.01597) [P]: merges repeated edits without any model or test, 426 of 500 vs. 396 for the best source. Good candidates from different sources are valuable; judges are not the only selector. Medium.

Best of N pays when the base success rate is middling and the check is objective. With strong models, the room left is small.

### 1.6 Strong plans, weak executes; advisors; routing

| Pattern | Evidence | Conf. |
|---|---|---|
| Strong plans, cheap builds | [Manager/worker, 2026](https://arxiv.org/abs/2603.26458) [A]: 200 SWE-bench Lite tasks. Strong manager + weak worker 62%, strong alone 60%, weak alone 44%, **weak manager + weak worker 42%**. Review only: +2 pp. Planning and exploration: +11 pp | Medium |
| Strong and weak together | [CMU, 2025](https://arxiv.org/abs/2505.20182) [A]: quality of the strong model at 40% less cost | Medium |
| Where to spend in a team | [Cohere, Oct 2026](https://arxiv.org/abs/2610.17471) [A+S]: ProgramBench. Teams win at 3-7x cost. **Delegating only planning (exploring) gives the same result at half the cost.** Strong lead + cheap planners get 47.5% of the gain for 13.9% of the extra cost; **cheap implementers lower quality**; verifiers stop helping beyond four | Medium-high |
| Subagents for building | [UIUC, Nov 2026](https://arxiv.org/abs/2611.33893) [P]: +1 to 5 pp at 2.6-3.8x cost; **at equal cost the single agent is equal or better**, except in very long runs. One sentence, "probe the reference program first", recovers most of the gain. The gain shrinks from GPT-5.6 to GPT-6.1 | High |
| Cheap first, then escalate | [Timeout cascades, Nov 2026](https://arxiv.org/abs/2611.24324) [A]: 16.4% (up to 33%) less GPU cost with no loss, nearly as good as an oracle router. Open models. [SWE-Router](https://arxiv.org/abs/2607.00053) [A]: decide after a few turns, not from the task text | Medium-high, if a check shows failure |
| Weak model asks a strong one | [Anthropic advisor, 2026](https://claude.com/blog/the-advisor-strategy) [F]: Sonnet 4.6 + Opus 4.6: +2.7 pp on SWE-bench Multilingual, 11.9% cheaper. Vendor data. Cognition (below) had trouble with a weak asker | Medium |

The conflict about cheap implementers (Cursor and manager/worker: fine; Cohere: worse) depends on how exact the plan is and how strong the cheap model is. **Test DeepSeek as implementer on your own tasks before you rely on it.**

### 1.7 Personas

[Personas do not improve accuracy on objective tasks](https://arxiv.org/abs/2311.10054) [S], and an ablation in [MARS, 2025](https://arxiv.org/abs/2509.20502) [S] found the same for reviewers. Real model difference beats invented characters. Different *tasks* (security, tests, spec) are not personas and can be useful. Confidence: Medium-high.

---

## 2. Reports by those who run such systems

- **Anthropic, [multi-agent research](https://www.anthropic.com/engineering/multi-agent-research-system), 2025** [F]: Opus 4 lead + Sonnet 4 workers beat one Opus 4 by 90.2% on an internal *research* test. Token use alone explains 80% of the variance on BrowseComp. It says most coding is a poor fit.
- **Anthropic, [when to use multi-agent](https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them)** [F]: 3-10x tokens for the same task. Splitting by role (planner, implementer, tester, reviewer) is "often counterproductive": each handoff loses context. A verifier that only runs checks works well.
- **Anthropic, [long-running harness](https://www.anthropic.com/engineering/harness-design-long-running-apps), 2026** [F]: planner + builder + evaluator that uses the real app. Solo $9 and 20 minutes, harness $200 and 6 hours; clearly better output, one example. Self-praise is a real problem; a separate skeptical evaluator can be tuned. With Opus 4.6 the sprints were removed and the evaluator ran once at the end: **"worth the cost when the task sits beyond what the current model does reliably solo"**.
- **Anthropic, late 2026** [S, [The Decoder](https://the-decoder.com/anthropic-says-one-ai-agent-beats-many-subagents-now-that-models-can-handle-complexity-alone/)]: advises to check whether subagents can be merged back into one agent; about twice as fast in one comparison.
- **Anthropic, [Claude Code best practices](https://code.claude.com/docs/en/best-practices)** [F, parts]: review in a fresh subagent. A reviewer asked for problems always finds some; fixing all of them gives extra layers and tests for impossible cases.
- **OpenAI, [Codex subagents](https://developers.openai.com/codex/concepts/subagents.md)** [F]: use parallel agents for reading (exploring, tests, triage), be careful with parallel writing; more tokens than one agent.
- **OpenAI, [code review at scale](https://alignment.openai.com/scaling-code-verification/), Dec 2025** [F, parts]: chose precision over recall on purpose; access to the whole repository and running code improves both.
- **Cognition, [Multi-Agents: What's Actually Working](https://cognition.com/blog/multi-agents-working), Apr 2026** [F]: works when **writes stay single-threaded** and others only add intelligence. A reviewer with clean context finds 2 bugs per PR on average, 58% severe, with the same model. Asking a "smart friend" works between two frontier models (Claude and GPT, in production), and failed when the asking model was too weak. Swarms are "mostly a distraction". No controlled numbers.
- **Cursor, [Jan 2026](https://cursor.com/blog/scaling-agents)** [F]: equal agents with locks failed; planners, workers, and a judge worked; an integrator role was removed as a bottleneck.
- **Cursor, [Jul 2026](https://cursor.com/blog/agent-swarm-model-economics)** [F]: SQLite in Rust. All four model mixes reached 100% of the hidden tests; cost from **$1,339 (Opus 4.8 plans, Composer builds) to $10,565 (all GPT-5.5)**. Different review views "stack". This task has a perfect specification and test suite, which most work lacks.
- **Karpathy, [llm-council](https://github.com/karpathy/llm-council), Nov 2025** [F]: by his own words 99% vibe-coded, a Saturday hack to read books with, not supported. His models liked GPT-5.1 best and Claude least; he did not agree and found GPT too wordy [S]. **It is an idea with no measurement, and its author's own check disagreed with its ranking.**
- **Perplexity, [Model Council](https://www.perplexity.ai/hub/blog/introducing-model-council), Feb 2026** [F]: three models and a synthesizer that shows agreement and conflict. No accuracy numbers published on the page.
- **OpenRouter, [Fusion](https://openrouter.ai/blog/announcements/fusion-beats-frontier/), Jun 2026** [F]: 100 research tasks. Opus 4.8 alone 58.8, **Opus with itself 65.5**, Opus + GPT-5.5 67.6, three providers 68.3. About three quarters of the gain comes from a second run plus synthesis; other providers add 2-3 points. One default panel costs [4-5x one call](https://openrouter.ai/blog/insights/fusion-explainer/) [F]. For code they advise to keep one model and ask the panel only on hard questions. Seller's data.
- **Sakana, [Fugu](https://arxiv.org/abs/2606.21228), Jun 2026** [P]: a *trained* router over several models: SWE-bench Pro 73.7 vs. 69.2 for its best available member, but below Fable 5 (80.0). Own numbers. It does not show that a prompted council does the same.
- **Aider, [architect mode](https://aider.chat/2024/09/26/architect.html), 2024** [F]: o1-preview + DeepSeek 85.0 vs. 79.7 alone; Sonnet with itself 80.5 vs. 77.4. Part of the gain is the split of thinking and edit format. Old models.

---

## 3. Cost

| Setup | Cost compared with one agent | What it bought | Source |
|---|---|---|---|
| Multi-agent in general | 3-10x tokens | varies | Anthropic [F] |
| Research system | ~15x a *chat*, ~4x a single agent | +90.2% on breadth-first research | Anthropic [F] |
| Coordinated architectures | 1.6-6.2x tokens | -70% to +81% | Google/MIT [P] |
| Coding team, Vibe Code Bench | 1.8-5.1x | 1 of 4 comparisons significant (+7.3 pp); **more effort for one GPT-6 Sol agent gave +11.4 pp** | [Vals AI](https://www.vals.ai/research/multi-agent-vibe-code-bench) [F, parts] |
| Coding team, ProgramBench | 3-7x | up to ~10 pp | Cohere [A+S] |
| Subagents, repository building | 2.6-3.8x | +1 to 5 pp | UIUC [P] |
| Debate, small models | 2.1-3.4x tokens | nothing or worse | Cost of Consensus [P] |
| Panel of 3 + judge | 4-5x per call | +6 to 10 points on research | OpenRouter [F] |
| One reviewer, small tasks | ~1.6-2.3x | -8.6 to +18 pp | Computed from Xiang et al. [P] |
| Advisor | 0.88x | +2.7 pp | Anthropic [F] |
| Strong plan, cheap build | 0.13x between extremes | same test result | Cursor [F] |

**It pays when** one of these holds and an error is expensive: wide independent reading, a task that overflows one context, a middling success rate with an objective check, or a decision that is hard to undo. **It does not pay when** a single agent already succeeds, or the steps depend on each other. Always try higher effort for one agent first; it is the cheaper competitor in many cases, though not always (Opus 5.5 gained nothing from maximum effort at Vals).

Our own estimate, not a source: blind plans from three providers cost about 3-4x one *plan*. Planning is usually a small part of a job, so the whole job may grow by perhaps 10-40%. A council on the *implementation* multiplies the largest part.

---

## 4. When councils make results worse

| Failure | Evidence | Conf. |
|---|---|---|
| **Bland middle:** expert and non-expert views are averaged | Teams Hold Experts Back: up to -41.1%; Selection Bottleneck: synthesis won 0 of 42 | High / Medium-low |
| **False consensus:** members give up right answers | Talk Isn't Always Cheap; Second Opinions or Echoes?; Cost of Consensus | High |
| **Shared blind spots look like proof** | Correlated Errors; 0.44 of the independent gain | High |
| **Noise:** many findings are wrong | 38-42% not real (TLE Labs). [CodeRabbit in the wild](https://arxiv.org/abs/2607.03316) [A]: 31,073 reviews, 56.3% rejected as false, redundant, or out of scope. [54,791 comments](https://arxiv.org/abs/2607.21997) [A]: wrong suggestions and intended design are the main reasons to ignore them | High |
| **Wrong findings are accepted** | [TPR-Bench, Dec 2026](https://arxiv.org/abs/2612.01056) [A]: told a false claim about the code, Codex and DeepSeek systems acted on it in 96-100% of cases; Claude Code corrected 46% (Sonnet) and 86% (Opus). **Told to check the claim first, all corrected 96-100%.** The claims came from users, so for reviewers this is an inference | Medium-high |
| **A right solution is broken by review** | Xiang et al.: 11.2% regressions, 91.4 -> 82.8% | Medium |
| **Scope growth** | [Over-compliant refactoring](https://arxiv.org/abs/2610.36346) [A]: asked again and again, no agent stopped; up to 31x the code rewritten. Anthropic warns of the same. No study measures scope growth by *AI reviewers* directly | Medium |
| **Lost context at handoffs** | Anthropic: more tokens on coordination than on work. [CooperBench](https://arxiv.org/abs/2601.13295) [A]: two agents 25% success, about half of one agent. [MAST](https://arxiv.org/abs/2503.13657) [A]: 14 failure kinds in 1,600+ traces, many from system design and misalignment | High |
| **Weak members cost quality** | Self-MoA; weak manager 42% vs. 44%; light reviewer adds nothing. Contrary hint: Selection Bottleneck found a weaker member useful | Medium-high |

---

## 5. Protocol details

| Question | Answer | Conf. |
|---|---|---|
| Blind first? | Yes. Independence is the only thing a council buys, and exchange destroys it | High |
| Anonymous? | Yes, and shuffle the order; swap it for close decisions. Style can still reveal the writer | Medium-high |
| How many members? | Two or three. A second different view gives most of the gain; eight LLMs are worth under three humans; experts are diluted in larger teams | Medium-high |
| How many rounds? | One blind round, then **no debate**. At most one targeted answer to a named conflict of fact | High |
| Synthesis or vote? | For code: neither, use tests to select. For plans: one judge **selects one plan**, then adds only named, justified parts. For research: a synthesizer that keeps conflicts visible works (Fusion). Never majority vote on open questions | Medium |
| Who judges? | Not a session that wrote a candidate. A strong model in a fresh context. The judge verifies against the repository | Medium-high |
| Personas or real models? | Real models, or different *information* or *tasks*. Not characters | Medium-high |
| Findings | Each needs file and line, a concrete failing case, and preferably a failing test. No proof, no change | Medium-high |
| Reviewer writes code? | No. One writer; the writer must check each finding first, and may reject it with a reason | Medium-high |
| When to stop? | After one review and one check of the fixes. Extra rounds bring false alarms, and new findings about the fixes | Medium |
| Kill criteria | Log per review: findings, confirmed, severe, wrong, tokens, minutes. Stop a council type when it changes no decision in about 10 uses (our number, not from a study) | Judgment |

---

## 6. Decision table

| Situation | Use | Strength of evidence |
|---|---|---|
| Small or clear change, tests exist | **Single agent** + tests | **Strong**: single agents equal or better at equal cost; no gain from a reviewer in TLE Labs |
| Normal feature, moderate risk | **Single agent**, then one review in a **fresh session** (same provider is enough) | **Medium-strong**: Cognition, Anthropic, Song |
| Security, data loss, money, concurrency, migrations, public API, or weak tests | **Single agent + one strong reviewer of another provider**, proof required. For the very worst risks both a fresh same-model and a cross-provider review, both blind | **Medium**: more and different bugs found; no proof of fewer bugs shipped |
| Writer is the weaker or cheaper model (e.g. DeepSeek) | **Single agent + one stronger reviewer**, or a strong plan first | **Medium-strong**: Xiang, manager/worker |
| Writer is the strongest model, reviewer is weaker | **Single agent**, no such review | **Medium**: -8.6 pp |
| Large job with a clear specification | Strong model plans, **one writer** (cheap one only after your own test), objective check; escalate on failure | **Medium-strong** |
| Architecture or plan: costly to undo, several real options, no test | **Blind parallel plans (2-3 providers) + one judge who selects** | **Weak**: plausible from research and clinical results; no controlled study on software plans found |
| Broad research with many independent sources | Parallel readers + one synthesizer; providers may be mixed | **Medium-strong**, mostly vendor data |
| Hard bug or algorithm, agent failed twice, check is executable | **Best of N with tests** (N = 2-4, providers mixed), judge only as tie-breaker | **Strong** that it raises success, **medium** that it is worth the cost |
| Stuck in a long session | Fresh session with a written state, or one question to a strong advisor | **Medium** |
| Rare decision with very high stakes, no test, no expert | **Full council**: blind, anonymous, one round, a chairman who shows dissent; a human decides | **Weak** for software; one clinical study with this exact protocol |
| Taste (look, feel, fun) | Several blind variants, **the owner selects**. No vote | **Weak** by studies, consistent with averaging |

## 7. The 10 rules I would bet on

1. **Default: one strong agent with one writer.** Everything else needs a reason that is written down. (High)
2. **Buy a check before you buy an opinion.** A failing test beats three reviewers. (High)
3. **First try more effort or a fresh context for one agent.** (Medium-high)
4. **Blind first, then no debate.** (High)
5. **Select, do not blend.** One plan wins; borrowed parts need a reason each. (Medium)
6. **The reviewer must be as strong as the writer,** or stay out. (Medium-high)
7. **A finding is a claim, not an order.** Reproduce it before a change; the reviewer never edits. (Medium-high)
8. **Agreement is not proof; disagreement is the product.** Look first where the members differ, and settle it with evidence. (High for the first half)
9. **Spend the expensive model on plan and judgment, the cheap one on reading and exact work.** (Medium)
10. **Cap and measure.** At most three members, one round, one check of the fixes. Drop what does not change decisions, and test again with each model generation, since the gain from extra agents shrinks. (Medium-high)

## 8. Suggested mapping to three providers (inference, must be tested)

- **Claude or GPT (the stronger one on your tasks):** plan, write, final judgment. **The other one:** reviewer for risky work, second blind plan.
- **DeepSeek:** broad reading, search, first triage, tests from an exact plan, an extra candidate for best of N. Not the only reviewer, and not judge, until your own log says so. No study found tests the current DeepSeek models in these roles; TPR-Bench is a warning about accepting false claims.
- **Cheap trial before adopting anything:** 10-20 real past tasks with known outcome. Compare (a) one agent, (b) one agent with more effort, (c) fresh same-provider review, (d) cross-provider review. Record confirmed severe findings, wrong findings, tokens, and minutes. Without arm (b) and (c), a win of (d) proves only that more compute helps.

## 9. Gaps and limits

- No controlled study found of councils for **software plans or architecture**, of councils on **real repository work at equal budget**, or of exactly Claude + GPT + DeepSeek.
- Most debate studies use small or old models. Newer models may resist pressure better; Second Opinions or Echoes? (Dec 2026) suggests that the problem stays.
- Many positive reports come from sellers (OpenRouter, Greptile, Sakana, Cognition, Cursor, Anthropic). Most negative ones are academic, and often use weak models or small tasks. Both sides are biased.
- Benchmarks reward passing tests. They hardly measure maintainability, taste, or a wrong goal, where a second view could help more than is shown here.

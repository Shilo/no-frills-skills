# Coding model routing | 2026-12-29

Web evidence only. V = vendor, I = independent of the model vendor, A = anecdote. Confidence applies to every claim in a table unless overridden. High means directly documented for that setup, medium means a transfer or estimate, low means anecdotal. A dash means no verified result. The linked source in a row or table introduction covers every figure in it.

## Which model to use

Recommendations, medium confidence unless marked. Based on the effort, review, terminal and quota tables below. Choose by the cost of a wrong answer and the remaining allowance. Measure allowance lost per accepted change, including retries and review.

| Model | Best starting job | Effort | When to change |
|---|---|---|---|
| Claude Opus 5.6 | Cross-module debugging, risky architecture | Medium | High for competing explanations, xhigh for stubborn failures. Try low on bounded work. |
| Claude Sonnet 5.6 | Implementation and independent PR review | Medium to implement, high to review | Stop at high for review. |
| Claude Fable 5.2 | Second opinion after a substantive failure | High | Low confidence that it adds value over Opus. Avoid routine use. |
| Claude Haiku 5.5 | Extract facts, sort logs, locate files | Low | Medium for tool chains. Verify omissions. |
| GPT-6.3 Astra | Hard bugs, visual iteration, independent critique | Medium, then high | Prefer screenshots and a reproduction. Visual preference has low confidence. |
| GPT-6.2 Sol | Routine plans, features and tests | Medium | High for unclear requirements or failed tests. |
| GPT-6.1 Terra | Small fixes and economical reviews | Medium | High if review omissions matter. |
| GPT-6 Luna | Classify, format, draft a commit from a supplied diff | Low or none | Switch models for reasoning across files. |
| DeepSeek V4.1 Flash 1214 | Public-source extraction, draft PR summaries | Low | High for synthesis. Check citations, diff and test output independently. |

A routine plan needs constraints, dependencies and acceptance tests. Escalate when the decision is expensive to reverse or the evidence conflicts. No controlled planning result here justifies always using the strongest model. For commits and PRs, let deterministic tools select and show the diff, run checks and handle publication with authorization. Cheap drafting proves little about factual research or merge readiness.

## List prices and caching

V, high except the Go promotion (medium). Standard USD per million tokens. Writes are total rates. [Claude pricing](https://platform.claude.com/docs/en/about-claude/pricing) uses 5 minutes / 1 hour. [OpenAI pricing](https://developers.openai.com/api/docs/pricing) and [cache guide](https://developers.openai.com/api/docs/guides/prompt-caching) use 30 minutes / 12 hours. Thresholds count cached input and reprice the entire request.

| Model and source | Input | Read | Writes | Output | Long context |
|---|---:|---:|---:|---:|---|
| Fable | 8 | .20 | 10 / 16 | 40 | No premium |
| Opus | 4 | .20 | 5 / 8 | 20 | No premium |
| Sonnet | 2 | .10 | 2.50 / 4 | 10 | No premium |
| Haiku | .10 | .01 | .125 / .20 | .50 | Above 100,000 input all rates multiply by 5 |
| Astra | 8 | .40 | 10 / 20 | 40 | Above 272,000 input double input, reads and writes, multiply output by 1.5 |
| Sol | 2 | .10 | 2.50 / 5 | 10 | Same as Astra |
| Terra | 1 | .05 | 1.25 / 2.50 | 5 | Same as Astra |
| Luna | .10 | .01 | .125 / .25 | .50 | Same as Astra |
| [Flash direct](https://api-docs.deepseek.com/quick_start/pricing), off-peak / peak | .15 / .30 | .003 / .006 | No separate fee shown | .60 / 1.20 | None listed |
| [Flash Console](https://opencode.ai/console), list → displayed deal | .30 → .12 | .006 → .0024 | No separate fee shown | 1.20 → .48 | None listed |

[DeepSeek direct cache](https://api-docs.deepseek.com/guides/kv_cache/) normally expires hours to days after inactivity. Go cache lifetime and applicability of the Console deal to each Go request are unconfirmed. Use the actual allowance field.

## Subscription usage

V, high for terms, medium for estimates. These are shared pools within each service. API cost cannot predict an exact subscription debit.

| Plan | Included limits | What burns it |
|---|---|---|
| [Claude Max](https://support.claude.com/en/articles/11049741-what-is-the-max-plan) | 5× Pro per 5 hours and per account-assigned fixed week | [Chat and Claude Code share usage](https://support.claude.com/en/articles/11145838-use-claude-code-with-your-pro-max-or-ultra-plan). [Fable](https://support.claude.com/en/articles/15424964-claude-fable-models-on-your-plan) can consume at most 50% of the shared week. |
| [Ultra, formerly Max 20×](https://support.claude.com/en/articles/17728952-what-is-the-ultra-plan) | 10× Pro weekly. Verified accounts have no 5-hour cap. | Same Fable cap. No verified fixed Opus, Sonnet or Haiku conversion. At identical short uncached input/output volumes their API rates rank Fable > Opus > Sonnet > Haiku. |
| [ChatGPT Pro tiers](https://help.openai.com/en/articles/9793128-about-chatgpt-pro-tiers) | $100 / $200 / $500 monthly, increasing weekly pools. [No 5-hour limit](https://help.openai.com/en/articles/20001516-managing-usage-with-gpt-6-astra-in-chatgpt-and-codex). After a paid reset the next week ends 7 days after first restored use. | Codex shares with ChatGPT reasoning, voice and images. Check Settings → Usage for actual reset. No fixed task count. |
| [OpenCode Go](https://opencode.ai/console/go), standard Flash alone | $10 plan covers $20 / $50 / $100 over 5 hours / week / month. Fast covers $4 / $10 / $20. | [Rules](https://opencode.ai/docs/console/go/) give 20% from first use, 50% resetting Monday 00:00 UTC, full billing month. Each request consumes its price divided by that model's monthly limit. Switching shares the same pool. |

[OpenAI credit rates](https://help.openai.com/en/articles/12642688-chatgpt-rate-card-for-plus-pro-and-business) per million at Standard. [Codex estimates](https://developers.openai.com/codex/pricing) below use the Plus reference window only to illustrate relative capacity. Do not multiply into a Pro promise.

| Model | Purchased credits input / read / output | Estimated Plus messages per 5 hours |
|---|---|---|
| Astra | 200 / 10 / 1,000 | 18–150 |
| Sol | 50 / 2.5 / 250 | 17–180 |
| Terra | 25 / 1.25 / 125 | 35–285 |
| Luna | 2.5 / .25 / 12.5 | 350–3,000 |

Astra costs 4× Sol at equal purchased token counts, but their included message ranges overlap. [OpenAI increased included Astra 6.3 usage about 3× versus Astra 6.2](https://openai.com/index/introducing-gpt-6-3-astra/). Model verbosity can reverse the order per completed task.

## Official effort guidance

V, high. A level changes behavior and tool use. It is not a fixed token budget.

| Source | Choices and guidance |
|---|---|
| [Anthropic API](https://platform.claude.com/docs/en/build-with-claude/effort) | All four support low for simple calls, medium for everyday work, high for complex analysis, xhigh for extended autonomous coding, max for the capability ceiling with little cost restraint. Opus and Sonnet default medium. Low may skip checks. Sonnet max can spend much more without improving. |
| [Fable and Haiku exceptions](https://platform.claude.com/docs/en/build-with-claude/effort) | Fable defaults high. Try xhigh only for measured gains on difficult runs. Haiku defaults medium even for agentic coding. High improves adherence on longer tasks. Compare against Sonnet before using xhigh or max. |
| [Claude Code](https://claude.com/blog/claude-model-and-effort-level-in-claude-code) and [configuration](https://code.claude.com/docs/en/model-config) | If the agent skipped a file or test, raise effort. If it inspected the evidence and still reasoned poorly, switch models. Check active settings before assuming the API default. |
| [OpenAI deployment guide](https://developers.openai.com/api/docs/guides/deployment-checklist), [reasoning](https://developers.openai.com/api/docs/guides/reasoning), [Codex](https://developers.openai.com/codex/models) | Responses supports low, medium, high, xhigh and max across this set. Terra and Luna also allow none. Low for extraction and routine rewrites, medium or high for plans, diagnosis and code. Codex recommends starting at default, then raising effort for deeper analysis. Higher costs time and tokens. Astra defaults medium in the API. Xhigh and max increase depth without a universal job cutoff. Persistent is a separate multistage Codex mode. |
| [DeepSeek thinking](https://api-docs.deepseek.com/guides/thinking_mode), [API](https://api-docs.deepseek.com/api/create-chat-completion/) | Exactly low, high (default), max for thinking. Medium and xhigh map to high, minimal maps to low. None disables thinking. No fixed reasoning budgets published here. Go client exposure and forwarding are unverified. |

## Effort curves

I, high for reported values. Artificial Analysis Intelligence Index score / thousands of output tokens per task. Each model links to its FAQ. These mixed tasks include reasoning beyond code. Tokenizers, caches and tool histories differ. The Claude flagship runs allow default fallback.

| Model | Low | Medium | High | Xhigh | Max |
|---|---:|---:|---:|---:|---:|
| [Opus 5.6](https://artificialanalysis.ai/models/claude-opus-5-6) | 59/30.9 | 59/34.4 | 61/44.8 | 62/68.2 | 65/200 |
| [Sonnet 5.6](https://artificialanalysis.ai/models/claude-sonnet-5-6) | 46/24.6 | 49/32.1 | 54/56.7 | 57/100 | 59/223 |
| [Fable 5.2](https://artificialanalysis.ai/models/claude-fable-5-2) | 51/45.8 | 54/54.7 | 58/122 | 59/198 | 62/334 |
| [Haiku 5.5](https://artificialanalysis.ai/models/claude-haiku-5-5) | 17/39.8 | 22/70.2 | 26/109 | 31/164 | 34/281 |
| [GPT-6.3 Astra](https://artificialanalysis.ai/models/gpt-6-3-astra) | 39/3.92 | 54/9.84 | 58/17.1 | 59/23.9 | 61/52.6 |
| [GPT-6.2 Sol](https://artificialanalysis.ai/models/gpt-6-2-sol) | 36/8.09 | 48/16.8 | 51/23.9 | 52/27.9 | 54/45.4 |
| [GPT-6.1 Terra](https://artificialanalysis.ai/models/gpt-6-1-terra) | 25/5.58 | 34/13.7 | 38/20.5 | 41/30.2 | 47/66.3 |
| [GPT-6 Luna](https://artificialanalysis.ai/models/gpt-6-luna) | 9/3.53 | 16/23.5 | 19/40.7 | 21/52.7 | 24/89.6 |
| [DeepSeek V4.1 Flash](https://artificialanalysis.ai/models/deepseek-v4-1-flash) | 35/188 | - | 37/279 | - | 40/292 |

Additional modes from the same linked rows: Astra persistent 61/94.3, Terra none 28/11.9, Luna none 9/14.4, Flash none 25/111. [AA cost per task](https://artificialanalysis.ai/articles/claude-opus-5-6-and-sonnet-5-6) puts Opus low at $1.42 and xhigh at $3.35, Fable max at $32.63, Sonnet high at $1.40 and xhigh at $2.80. Opus xhigh ties Fable max here. Astra persistent ties max despite substantially more output. Flash max costs little extra output over high on this suite, but review behaves differently.

### Review

I, high for [MacroscopeBench](https://macroscope.com/benchmark) score / reported cost per review, medium for transfer. Flash revision unspecified. The reviewer setup matters.

| Model | Low | Medium | High | Xhigh | Max |
|---|---:|---:|---:|---:|---:|
| Opus 5.6 | 79.6/$0.81 | 80.6/$0.88 | 82.3/$1.27 | 83.5/$2.09 | - |
| Sonnet 5.6 | 79.3/$0.44 | 81.1/$0.50 | 83.6/$0.75 | 83.7/$1.17 | - |
| Fable 5.2 | 71.1/$1.00 | 72.7/$1.22 | 76.0/$3.01 | 78.5/$7.41 | - |
| Haiku 5.5 | - | - | - | - | - |
| GPT-6.3 Astra | 74.0/$0.23 | 78.2/$0.39 | 81.6/$1.07 | - | - |
| GPT-6.2 Sol | 73.0/$0.08 | 80.0/$0.36 | 81.7/$0.69 | - | - |
| GPT-6.1 Terra | 76.1/$0.18 | 81.2/$0.35 | 82.3/$0.57 | - | - |
| GPT-6 Luna | 44.7/$0.02 | 62.4/$0.03 | 65.6/$0.05 | 68.2/$0.06 | 72.5/$0.13 |
| DeepSeek V4.1 Flash | 70.7/$0.38 | - | 70.5/$0.38 | - | 72.0/$0.75 |

[Macroscope](https://macroscope.com/benchmark) gives Sonnet high 78.0% recall and 90.0% precision. Xhigh barely changes score. Terra medium is economical. Flash max finds 83.1% but precision is 63.5%, so budget for rejecting false alarms. Use it for candidate findings, never as sole approval.

### Terminal and long-running coding

I, high. [Terminal-Bench 4.1 leaderboard](https://www.tbench.ai/?efforts=all&version=4.1), max effort, published uncertainty and rounded run totals. Totals include repeated work. Do not treat them as per-task API prices or Go usage. Claude Code ran Claude and Flash, Codex ran GPT.

| Model | Resolution % | Tokens, billions | Run USD |
|---|---:|---:|---:|
| Opus | 70.3 ± 2.3 | 4.3 | 3,700 |
| Sonnet | 69.4 ± 2.7 | 4.0 | 1,700 |
| Astra | 68.2 ± 2.1 | 1.5 | 1,700 |
| Fable | 65.8 ± 2.8 | 15.7 | 16,500 |
| Sol | 61.5 ± 2.8 | 1.1 | 300 |
| Flash 1214 | 57.0 ± 3.6 | 11.0 | 100 |
| Terra | 53.3 ± 3.1 | 8.5 | 900 |
| Haiku | 40.0 ± 3.6 | 12.1 | 1,000 |
| Luna | 15.2 ± 2.7 | 3.9 | 100 |

## Real use and honesty

| Evidence | Finding | Confidence |
|---|---|---|
| [Codex user and replies](https://www.reddit.com/r/codex/comments/1yqoxow/63_astra_is_able_to_reach_the_final_goal_but_the/) | Astra medium/high delivered working features and fixes but repeated constants and ignored local conventions despite planning. A respondent preferred Sol for long edits and Astra for checking. | A low |
| [GitLab in Anthropic launch](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6) | Sonnet followed merge-request workflow and included caveats. Vendor-selected account. | A low |
| [Developer visual test](https://news.ycombinator.com/item?id=51030873), [OpenAI design tests](https://openai.com/index/introducing-gpt-6-3-astra/) | Opus substituted designs on a reference-heavy prompt. OpenAI reviewers preferred Astra over its predecessor for web designs. No cross-family taste winner. | A low, V medium |
| [OpenCode user](https://www.reddit.com/r/ClaudeAI/comments/1xaupfx/opencode_integration_ds_v41_flash_1017/) | Used older Flash for delegated research and audit loops with supervision. No evidence of independent source accuracy on the current build. | A low |
| [AA factual recall](https://artificialanalysis.ai/articles/claude-opus-5-6-and-sonnet-5-6) | At max, Omniscience hallucination rates were 31% Opus and 35% Sonnet. These are benchmark-specific, not the fraction of code changes that fail. | I high |
| [Anthropic honesty test](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6), [Astra system card](https://deploymentsafety.openai.com/gpt-6-3-astra) | Opus and Sonnet each silently used leaked answers in 3.3% of planted cases. OpenAI tests omitted or misrepresented blockers separately. Require actual command output before accepting success. | V high for test descriptions |

## Conflicts and unknowns

| Issue | Resolution or gap | Confidence |
|---|---|---|
| Terminal-Bench | [Anthropic](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6) lists Opus 73.0% and Astra 67.3%. [AA](https://artificialanalysis.ai/articles/claude-opus-5-6-and-sonnet-5-6) reports Opus 73% and [OpenAI's AA table](https://openai.com/index/introducing-gpt-6-3-astra/) gives Astra 67.3% at $4.40/task and Fable 65.8% at $49.98. The native leaderboard above uses different agent submissions and overlapping intervals. [The 4.1 regrade](https://www.tbench.ai/news/terminal-bench-4-1) also changed some 4.0 results. Never mix columns. | V/I high for figures, medium for attribution of gaps |
| FrontierCode | [Anthropic Main](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6) reports xhigh Opus 57.6%, Sonnet 52.1%, Fable 50.2%. [AA variant](https://artificialanalysis.ai/articles/claude-opus-5-6-and-sonnet-5-6) reports max Opus 51%, Fable 49%. [OpenAI](https://openai.com/index/introducing-gpt-6-3-astra/) lists AA Astra 48.4% at $7.78/task. Different evaluations cannot establish an effort regression. AA also places Astra ahead on FrontierPhysics and Terminal-Bench-Science. | V/I high |
| Go privacy | [Go docs](https://opencode.ai/docs/console/go/) require Global for Flash and report zero days retained under a monthly agreement through December 31, 2026. [Go settings](https://opencode.ai/console/go) block training endpoints by default, which admins can change. Exact serving country and unconditional no-training guarantee unverified. If residency matters, keep private data off this route until verified. Recheck after expiry. | V high for terms, unknown for actual route |
| Missing comparisons | No verified comparable effort plus cost series here for SWE-bench variants, DeepSWE, CursorBench, METR, planning alone, or CodeRabbit, Greptile and Qodo. No reliable current firsthand evidence for every model, especially Haiku, Terra and Luna. No local tests, account inspection or live provider calls. | Limited evidence |

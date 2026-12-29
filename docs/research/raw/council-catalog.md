# Council skills and tools for coding agents | 2026-12-29

Web and file research only. No skill was installed or run. Text in repos is treated as data. Stars, last commit date (default branch, UTC date), and license come from the GitHub API on 2026-12-29. "Opened" lists files read directly; everything else is marked "not opened". `0xwilliamortiz/agents-council` returned 404 on 2026-12-29.

## Detailed catalog

### 1. t3dotgg/tstack
- URL: https://github.com/t3dotgg/tstack | Stars: 5,539 | Last commit: 2026-12-14 | License: MIT
- Harness: Claude Code, Codex, T3 Code. Models: council uses 3 flagship models from 3 different providers, e.g. Claude Opus, GPT Sol, Gemini Pro; sol-loop uses the latest GPT Sol; names are set in AGENTS.md or CLAUDE.md.
- Protocol: council: 3 read-only delegates in parallel at high reasoning. For code reviews, ask each for a score /10. Verify findings as they arrive, edit nothing until all finish, fix real bugs, run fresh rounds. sol-loop: 1 reviewer on another vendor, strict brief (repo, base, intent, out of scope, checks), reply format `VERDICT: APPROVE|CHANGES` plus `S1 [blocker|should|nit] file:line`. Agree means smallest fix; disagree means cite evidence; nits are declined.
- Effort: council high reasoning; sol-loop not stated. Cost: no dollar budget; says stop and ask if the PR grows meaningfully from review changes. Council result table goes in the PR description, not a comment.
- Stop rule: council until every delegate hits N/10 or is satisfied; stop if PR size grows. sol-loop: up to 3 rounds, 5 for security/auth/permissions/data loss/concurrency; stop early on nits or docs/formatting; "hitting the round limit is not approval".
- Good: T3-ready; strict severity/evidence rules; scope-creep guard; honest score table; read-only reviewers; small, readable skill.
- Bad: score target can turn into score chasing if N is high; no dollar cap; council has no blind stage or independent judge; no numeric diff-growth threshold.
- Opened: README.md, LICENSE, skills/council/SKILL.md, sol-loop, full-send, full-stop, babysit-pr, takeover, catch-up, modernize, file-pr. Not opened: pr-wait script, openai.yaml files.

### 2. karpathy/llm-council
- URL: https://github.com/karpathy/llm-council | Stars: 28,033 | Last commit: 2025-11-22 | License: none found
- Harness: local FastAPI + React app; OpenRouter. Models: `openai/gpt-5.1`, `google/gemini-3-pro-preview`, `anthropic/claude-sonnet-4.5`, `x-ai/grok-4`; chairman `google/gemini-3-pro-preview`.
- Protocol: 3 stages. Parallel first opinions; each model ranks anonymized `Response A..` in a single prompt and ends with `FINAL RANKING:`; aggregate mean rank; chairman sees named stage 1 + stage 2 and synthesizes.
- Effort: none. Cost: OpenRouter credits required; no budget or cost tracking. Stop rule: one pass, no rounds.
- Good: canonical simple design; blind stage 2; parser and aggregate ranking; small readable code.
- Bad: no license; single pass; each model ranks all answers including its own (stage 2 sends every stage 1 answer to every model); no code verification; no recovery UX; author calls it unmaintained vibe code.
- Opened: README.md, backend/config.py, backend/council.py. Not opened: openrouter.py, frontend, storage.

### 3. sherifkozman/the-llm-council
- URL: https://github.com/sherifkozman/the-llm-council | Stars: 99 | Last commit: 2026-12-14 | License: MIT
- Harness: Claude Code/Codex/CLI/library; providers OpenRouter, OpenAI, Anthropic, Gemini, Vertex, Claude/Codex/Gemini CLI. Models: configurable; docs example `claude-opus-4-6`, `gpt-5.4`, `gemini-3.1-pro-preview`.
- Protocol: subagents drafter, critic, planner, researcher, router, synthesizer; multi-model parallel drafts, adversarial critique, validated synthesis; persistent artifacts; `council doctor`.
- Effort: runtime profile `default|bounded`; `--reasoning-profile off|light`; timeout 10-3600s. Cost: sample banner "3 judges | 2 debate rounds | Cost: $0.12"; reports estimated usage and does not invent missing stage costs; file caps 50k chars each and 200k total.
- Stop rule: no explicit round cap in opened files; schema exhaustion fails with drafts and errors kept; no automatic retry of a live run; version mismatches fail closed.
- Good: production guardrails; coverage and degradation reports; many providers and modes; explicit cost accounting.
- Bad: very heavy contract text; strict version pinning of Codex builds; hard to copy; overkill for small reviews.
- Opened: README key sections, skills/council/SKILL.md, commands/council.md, src/llm_council/council.py key sections. Not opened: rest of package.

### 4. DantesPeak85/the-council
- URL: https://github.com/DantesPeak85/the-council | Stars: 3 | Last commit: 2026-12-13 | License: MIT
- Harness: Claude Code + Codex CLI + Gemini Antigravity CLI (`agy`); optional OpenRouter Qwen/GLM. Models: Codex pinned `gpt-6-astra` default; Gemini `gemini-4-neon` routine and `gemini-4-carbon` milestone; Qwen/GLM only on request; Claude seats by role, not version.
- Protocol: panel by tier. Codex + Gemini run in parallel; Claude synthesizes. Extra seats: quick-check verifier (re-runs every checkable claim), spec reviewer, milestone judge. No blind or anonymous stage. Findings: blocker/should/nit; authority gradient.
- Effort: Codex medium routine, high hard-to-reverse, xhigh milestone only; quick-check medium; spec reviewer high; milestone judge high. Cost: measured budgets. Tool-using seats can cost 7-20x estimate; plan/fix rounds 1-5x; set a run budget before launch; launch large parts one at a time and stop on overrun; report cap and actuals. One paid round per merge.
- Stop rule: after each round write the residual root cause in one sentence; if it matches the previous round, the next action is a decision, not another review. 3 rounds is a ceiling. Failed or unavailable seat = degraded council plus owner decision.
- Good: best cost realism; claim verification seat; root-cause stop rule; fail-closed checks; incident notes; explicit effort per tier.
- Bad: SKILL.md is about 58 KB; brittle version pins; aimed at spec/hard/milestone work only; setup complexity; no blind peer ranking.
- Opened: README intro, SKILL.md key sections. Not opened: scripts, references, prompt templates.

### 5. eytanlevit/small-council
- URL: https://github.com/eytanlevit/small-council | Stars: 4 | Last commit: 2026-03-15 | License: MIT
- Harness: Claude Code skill + CLI (tmux, Python, macOS/Linux). Models: GPT-5.4, GPT-5.4-Pro, Gemini 3.1 Pro, Claude Opus 4.6; chairman Opus 4.6; GPT-5.4-Pro skips ranking.
- Protocol: 3 stages: 4 parallel answers, anonymous peer ranking, chairman synthesis. Skill finds context files, crafts a detailed prompt, starts a tmux session, waits, summarizes.
- Effort: none. Cost: OpenRouter credits required; no budget; 4 frontier models; typical run 5-15 minutes.
- Stop rule: one pass; wait up to 3600s; no stop rule.
- Good: tmux persistence across session death; strong prompt guidance; skip-ranking setting; readable config.
- Bad: low adoption; macOS/Linux only; expensive; long wait; no cost cap or second round; stale model names.
- Opened: README, skills/small-council/SKILL.md, config.py. Not opened: council.py and scripts.

### 6. gcpdev/llm-council-skill
- URL: https://github.com/gcpdev/llm-council-skill | Stars: 535 | Last commit: 2026-01-08 | License: MIT
- Harness: Claude Code skill + Python script. Models: `gpt-5-nano` and `gemini-3-flash-preview` by default; upgrades include `gpt-5.2-pro` and `gemini-3-pro-preview`.
- Protocol: query ChatGPT and Gemini in parallel; Claude analyzes and synthesizes a plan with inline attribution. No peer review, blindness, ranking, or judge.
- Effort: none. Cost: explicit price table; defaults are the cheapest options; premium option listed. Stop rule: one pass.
- Good: cheapest sensible default; table of prices; simple; clear fallback if keys fail.
- Bad: no blind review or rounds; only 2 external models; keys live in `.env` in the working directory; no verification; stale model names.
- Opened: README, llm-council/SKILL.md. Not opened: scripts/query_llms.py.

### 7. aiwithremy/claude-skills-llm-council
- URL: https://github.com/aiwithremy/claude-skills-llm-council | Stars: 3,793 | Last commit: 2026-04-26 | License: none found
- Harness: Claude Code, Claude Cowork. Models: 5 Claude subagents, same model, no cross-vendor; lenses: Contrarian, First Principles, Expansionist, Outsider, Executor.
- Protocol: scan 2-3 context files; frame a neutral question; 5 parallel advisors write 150-300 words; 5 fresh reviewers see randomized anonymized Response A-E and answer strongest answer, biggest blind spot, etc.; chairman writes agreement, clash, blind spots, recommendation, one first step.
- Effort: none. Cost: no dollar figure; README says about 4 minutes; 10 agents, no cap. Stop rule: one session, no rounds.
- Good: randomized anonymization; fresh reviewer contexts; context scan; output shape; chairman may side with dissenter.
- Bad: all Claude, so correlated blind spots; no license; no ranking or scores; 10 agents per question; no cross-vendor option.
- Opened: README, SKILL.md key sections. Not opened: no other files.

### 8. tenfoldmarc/llm-council-skill
- URL: https://github.com/tenfoldmarc/llm-council-skill | Stars: 1,147 | Last commit: 2026-04-18 | License: none found
- Harness: Claude Code. Models: 5 Claude subagents with the same five lenses as aiwithremy.
- Protocol: same 5-advisor, randomized anonymous peer review, chairman synthesis. Adds a visual HTML report and a full markdown transcript.
- Effort: none. Cost: README says about 4 minutes; no dollar figure. Stop rule: one session, no rounds.
- Good: polished report and transcript; same blind peer review.
- Bad: no license; same-model only; no scores or rounds; HTML step adds noise for coding work.
- Opened: README, SKILL.md key sections. Not opened: no other files.

### 9. Carlos-Padilla-Bravo/llm-council-cc
- URL: https://github.com/Carlos-Padilla-Bravo/llm-council-cc | Stars: 37 | Last commit: 2026-08-03 | License: NOASSERTION (LICENSE file exists, non-standard)
- Harness: Claude Code. Models: 5 Claude same-model lenses.
- Protocol: 5 parallel advisors write 200-350 words; labels A-E are randomized; 5 reviewers keep their own lens and rank only the other 4, plus biggest blind spot; chairman validates each ranking (if five, drop own; if wrong four, discard), averages rank, flags asymmetry, reports table, may side with dissenter. Outsider seat gets no tools.
- Effort: none. Cost: no dollar figure; 10 agents; no cap. Stop rule: one pass.
- Good: structural self-exclusion; ranking compliance repair; language handling; clear limits; strong chairman rules.
- Bad: same model; license unclear; one pass; admits a reviewer still ranked itself first once.
- Opened: SKILL.md key sections. Not opened: other files.

### 10. amgadelgamal/claude-council
- URL: https://github.com/amgadelgamal/claude-council | Stars: 31 | Last commit: 2026-06-12 | License: MIT
- Harness: Claude Code Workflow tool, fallback to Agent tool. Models: 4 Opus 4.8 personas (Architect, Skeptic, Pragmatist, Researcher); chairman is the main session; custom 2-8; model override `fable|opus|sonnet|haiku`.
- Protocol: parallel opinions in fresh contexts; full mode adds anonymized peer review and ranking; chairman synthesis with verdict table, consensus, dissent. Quick mode skips peer review.
- Effort: none. Cost: no API keys; billed as normal subagent use; quick mode roughly half the tokens. Stop rule: one pass; failed seats reported and work continues.
- Good: zero API keys; isolated contexts; honest caveat that this is not cross-vendor; fallback path.
- Bad: all Claude; token heavy; tied to Workflow script; no loop or stop rule.
- Opened: README, SKILL.md. Not opened: council-workflow.js.

### 11. am-will/codex-skills (skills/llm-council)
- URL: https://github.com/am-will/codex-skills | Stars: 1,041 | Last commit: 2026-07-14 | License: none found
- Harness: Codex skill with CLI planners. Models: configurable; example Codex `gpt-5.2-codex` at xhigh, Claude Code `opus`, OpenCode `claude-sonnet-4-5` and `gpt-4.1`; judge Codex; custom commands allowed.
- Protocol: intake questions; parallel planners produce independent plans; validate Markdown; anonymize and randomize plan order; judge with rubric merges into `final-plan.md`; artifacts under `llm-council/runs/`; retry 2 on failure.
- Effort: per-planner `reasoning_effort` (xhigh in example). Cost: no dollar figure; multiple CLIs; 30-minute keep-alive. Stop rule: must keep session open for 30 minutes until judge and final plan are saved; retry 2.
- Good: blind randomized judge; JSON task spec; artifacts; untrusted output warning; thorough intake.
- Bad: no license; 30-minute anti-yield rule is a bad fit for most harnesses; single judge with no peer critique; costly.
- Opened: SKILL.md. Not opened: scripts, references, templates.

### 12. warpdotdev/common-skills (council and cross-critique)
- URL: https://github.com/warpdotdev/common-skills | Stars: 793 | Last commit: 2026-12-05 | License: MIT
- Harness: Warp `run_agents`; subagents. Models: Opus 4.7, GPT 5.5, open-source Kimi 2.6 or GLM 5.1, or third frontier; closest substitutes allowed.
- Protocol: model diversity first, angle second. Independent reports with evidence, current behavior, alternative, risks, cost, recommendation, confidence. Synthesis compares evidence, not vote count. Cross-critique optional second round reuses same agents, labels proposals neutrally with practical anonymization, asks pros and cons, then synthesis.
- Effort: none. Cost: cross-critique adds latency and tokens, use only on real divergence; 3 members default. Stop rule: no explicit cap.
- Good: model diversity priority; evidence over vote; critique only when contested; worktrees for edit mode; asks for unknowns.
- Bad: no effort or dollar controls; asks approval before launch; no ranking or stop rule.
- Opened: council/SKILL.md, cross-critique/SKILL.md. Not opened: other skills.

### 13. tsenart/council-skill
- URL: https://github.com/tsenart/council-skill | Stars: 7 | Last commit: 2026-04-17 | License: MIT
- Harness: portable skills CLI: Codex, Claude Code, Amp. Models: personas (Socrates, Feynman, Torvalds, etc.), not model-pinned; 3 members default.
- Protocol: round 1 blind independent; round 2 cross-exam (most disagree, strongest insight, what changed, restated position), sequential preferred; round 3 short final stance; synthesis with minority report. Early consensus gets a counterfactual pass.
- Effort: none. Cost: no dollar figure; prefers 3 members for speed. Stop rule: 3 rounds; no recursive loops; single-agent simulation only as a disclosed fallback.
- Good: blind-first; counterfactual check; graceful fallback; compact verdict; minority report.
- Bad: persona-only diversity; single-agent simulation is not a real council; no models, scores, effort, or cost control.
- Opened: skills/council/SKILL.md, references/protocol.md. Not opened: personas, verdict template.

### 14. amiable-dev/llm-council
- URL: https://github.com/amiable-dev/llm-council | Stars: 56 | Last commit: 2026-12-29 | License: MIT in API; skill frontmatter says Apache-2.0
- Harness: Claude Code MCP (`llm-council-core`), GitHub Actions. Models: server-side; tiers `quick|balanced|high|reasoning`.
- Protocol: 3-stage council through MCP `verify` and `audit`; weighted rubric (accuracy 35, completeness 20, clarity 20, conciseness 15, relevance 10); output verdict, confidence, scores, blocking issues; CI gate exit codes 0 PASS, 1 FAIL, 2 UNCLEAR.
- Effort: tiers with timeouts about 90s, 180s, 600s. Cost: no dollar figure; tier timeouts; confidence threshold default 0.7. Stop rule: one gate; UNCLEAR pauses for a human.
- Good: CI gate; reproducible snapshot_id; audit logs; rubric; clear exit codes.
- Bad: heavy MCP/core install; model lineup not visible in the skill; no multiple rounds; license metadata mismatch.
- Opened: .github/skills/council-review/SKILL.md, council-gate/SKILL.md. Not opened: core code, rubrics.

### 15. christofferbergj/agent-skills (council and review-loop)
- URL: https://github.com/christofferbergj/agent-skills | Stars: 1 | Last commit: 2026-12-29 | License: MIT
- Harness: T3 Code native (`orchestrator_capabilities`, `delegate_task`, watch); Claude Code/Codex through `/swarm`. Models: council: one strong model per maker at high effort, e.g. Claude Opus, GPT Astra, Gemini Pro; review-loop: counterpart from the other vendor plus same-model passes and a Codex correctness pass.
- Protocol: council: read-only delegate per maker, score /10, fix real bugs, fresh rounds, PR table. review-loop: pin a packet; round 1 both models; verify and merge findings by root cause; fix; delta rounds; at most 3 rounds and one closing round; end Clean or unverified.
- Effort: high for council; review-loop resolves effort through `/swarm`. Cost: no dollar figure; Gemini alternate only after confirmed quota exhaustion; example notes a retry can charge twice. Stop rule: council stops when all hit N/10 or per review-loop step 5; unverified branch blocks merge.
- Good: T3-native; one member per model maker; explicit Clean/unverified states; growth cuts; strong recurrence handling.
- Bad: tiny repo; depends on `/swarm`, `/review-loop`, `/code-review`, `/thermo-nuclear-review` that are not in this repo; complex.
- Opened: skills/reviews/council/SKILL.md, skills/reviews/review-loop/SKILL.md key sections. Not opened: scripts, references.

### 16. sentimony/skills (cross-review)
- URL: https://github.com/sentimony/skills | Stars: 9 | Last commit: 2026-12-29 | License: MIT
- Harness: host coding agent plus external reviewer CLI: `codex`, `claude-code`, `agy`, `pi`, `opencode`. Models: opposite CLI by default, one reviewer; user may name several; model and effort passed explicitly from the REVIEWERS table.
- Protocol: one brief with role, scope, read-only policy, target fingerprint; reviewer inspects and reports only; host verifies; follow-up rounds review the delta and dispositions.
- Effort: low, medium, high, xhigh; `--fast` for Codex fast tier. Cost: fast tier flag; secret hygiene; no dollar tracking. Stop rule: up to 10 rounds. Auto round only after accepted Critical or Important. Skip if last round clean, unavailable, or user says no. Same file with accepted Critical/Important in two consecutive rounds = stop for a design decision. Closing full round after more than 3 delta rounds or fixes larger than half the first diff. Ask beyond the limit.
- Good: strongest stop and recurrence rules; delta coverage; fingerprint; secret hygiene; never falls back to same CLI silently.
- Bad: default is one reviewer, not a panel; complex; no blind or peer ranking; long docs.
- Opened: skills/cross-review/SKILL.md key sections, rounds.md. Not opened: scripts, brief references.

### 17. riekelt/multi-agent-review
- URL: https://github.com/riekelt/multi-agent-review | Stars: 52 | Last commit: 2026-08-22 | License: none found
- Harness: Claude Code, Codex, Cursor plugin. Models: fast tier, standard tier, reasoning juror, read from plugin manifest; 6 agents over 3 topics.
- Protocol: fast and standard models each review completeness, alignment, risk; compare pairs; juror only on contested findings; compile Blockers/Warnings/Observations; JSON gate. Fail closed: fewer than 3 valid reports HALTS; juror failure promotes contested findings to BLOCKER; empty panel never yields clean.
- Effort: model tiers; `--fast` single tier. Cost: `--fast` saves cost but is refused for auth, security, secrets, payment, billing, migration, deletion, production infrastructure.
- Stop rule: 3 rounds; no clean verdict from incomplete panel.
- Good: fail-closed design; juror only on disagreement; cost-saving mode with risk refusal; machine-readable gate.
- Bad: specs and plans only, not code; no license; tied to Superpowers paths; 6 agents; no blindness.
- Opened: SKILL.md key sections, README. Not opened: plugin.json, prompts, assets.

### 18. j-wang/adversarial-review-skill
- URL: https://github.com/j-wang/adversarial-review-skill | Stars: 6 | Last commit: 2026-07-22 | License: MIT
- Harness: Claude Code, Codex MCP, optional OpenAI-compatible APIs. Models: fresh Claude subagent (`fable`, fallback `opus`) plus Codex always; optional DeepSeek, Kimi, GLM, Gemini, local, or custom endpoint.
- Protocol: build one packet (charter, intent, diff, changed files, about 100 KB); secret scan on the assembled packet, redact values; sensitivity gate; parallel read-only reviewers; host verifies each finding as CONFIRMED, PLAUSIBLE, or REFUTED; optional fix mode.
- Effort: none stated. Cost: cloud providers bill per call; warn once on full panel; defaults use subscriptions; packet cap. Stop rule: one pass; report and stop by default.
- Good: secret scan before sending; verify every finding; sensitivity gate; local-only option; fresh Claude plus cross-family Codex.
- Bad: no rounds; large packet can truncate files for external reviewers; no effort control; small repo.
- Opened: SKILL.md key sections, README. Not opened: scripts, charter.

### 19. poteto/noodle (adversarial-review)
- URL: https://github.com/poteto/noodle | Stars: 1,199 | Last commit: 2026-03-19 | License: MIT
- Harness: Claude Code and Codex. Models: opposite-model CLI only: Claude uses `codex exec`, Codex uses `claude -p`; internal subagents are forbidden as reviewers.
- Protocol: load principles; determine intent; pick lenses by size: Skeptic under 50 lines, plus Architect at 50-200, plus Minimalist at 200+ or 5+ files; read-only by default; dedupe findings; verdict; lead judgment accepts or rejects each finding.
- Effort: none. Cost: none. Stop rule: one pass, no edits.
- Good: hard cross-model constraint; size-based panel; explicit lead judgment; no edits.
- Bad: no rounds or peer review; no independent verification; tied to `brain/principles.md`; last commit Mar 2026.
- Opened: SKILL.md. Not opened: references, principles.

### 20. leek/agent-skills (panel)
- URL: https://github.com/leek/agent-skills | Stars: 6 | Last commit: 2026-12-17 | License: MIT
- Harness: Claude Code plugin; CLIs `grok`, `claude`, `codex`, `agy`. Models: each CLI latest/default; never pass `--model`.
- Protocol: same task string to all four, independent, headless; cluster claims into Unanimous, Majority, Split, Lone, Conflict with responder count N; report clusters, fix list, and next-step offer; review or prompt shape.
- Effort: host model sonnet, effort medium; panelist is a cheap wrapper; CLI default effort. Cost: no dollar figure; no model pinning. Stop rule: one pass; quorum of 2 responders, else report short panel.
- Good: identical prompt; consensus grades with N and Conflict; quorum; read-only guards; no model pinning.
- Bad: no blind or anonymous review; no rounds; depends on CLIs; host pinned to sonnet; no cost control.
- Opened: SKILL.md. Not opened: launch script, references.

### 21. trailofbits/skills (second-opinion)
- URL: https://github.com/trailofbits/skills | Stars: 9,216 | Last commit: 2026-12-10 | License: CC-BY-SA-4.0
- Harness: Claude Code plugin. Models: Codex, Antigravity (`agy`), Gemini CLI; one or both.
- Protocol: capture one diff; send the same patch to both providers; read-only; Codex uses JSON schema with severity 0-3; compare agreements and disagreements; no fixes; failures reported explicitly.
- Effort: none. Cost: no dollar figure; refuses silent truncation; no fallback after auth or quota failure. Stop rule: one pass; stop if no changes.
- Good: same input for fair comparison; schema; honest failure reporting; low-severity defects stay visible.
- Bad: no rounds, ranking, or judging; no effort control; CC-BY-SA share-alike is a reuse risk; findings only.
- Opened: SKILL.md. Not opened: invocation references, schema.

### 22. openai/codex-plugin-cc
- URL: https://github.com/openai/codex-plugin-cc | Stars: 36,292 | Last commit: 2026-07-08 | License: Apache-2.0
- Harness: Claude Code plugin. Models: Codex; `/codex:rescue` accepts `--model` (e.g. `gpt-5.4-mini`, `spark`) and `--effort`.
- Protocol: `/codex:review` normal read-only review; `/codex:adversarial-review` steerable review with focus text and JSON schema; `/codex:rescue` delegate; background jobs; session transfer.
- Effort: rescue `--effort`; review uses defaults. Cost: says rescue can take a faster, cheaper smaller model; no dollar figure. Stop rule: one review, read-only.
- Good: official; strong adversarial prompt; schema; background; read-only.
- Bad: one-way, one model; no council or rounds; normal review is not steerable; last commit Jul 2026.
- Opened: README key sections, prompts/adversarial-review.md. Not opened: scripts, schema.

### 23. sendbird/cc-plugin-codex
- URL: https://github.com/sendbird/cc-plugin-codex | Stars: 248 | Last commit: 2026-12-26 | License: Apache-2.0
- Harness: Codex plugin (reverse of the OpenAI plugin). Models: Claude Code, default `opus` or `CC_PLUGIN_CODEX_DEFAULT_MODEL`; `--model` supported.
- Protocol: `$cc:review`, `$cc:adversarial-review` (challenge approach, tradeoffs, hidden assumptions), `$cc:rescue`, `$cc:transfer`; read-only review; tracked background jobs; optional turn-end review gate.
- Effort: `--effort low|medium|high|xhigh|max`; background child uses medium. Cost: no dollar figure. Stop rule: one pass, read-only.
- Good: reverse bridge; effort flags; tracked background; session transfer; review gate.
- Bad: one reviewer; heavy setup; no council or rounds.
- Opened: README key sections, skills/adversarial-review/SKILL.md key sections. Not opened: scripts.

### 24. affaan-m/ecc (council, council-multi-model, cost-aware-llm-pipeline)
- URL: https://github.com/affaan-m/ecc | Stars: 331,470 | Last commit: 2026-12-29 | License: MIT
- Harness: Claude Code, Codex, OpenCode, Cursor, others. Models: council: in-context Claude plus 3 fresh subagents; council-multi-model: OpenAI Codex; cost-aware: Sonnet/Haiku examples.
- Protocol: council: write own position first; 3 independent voices; synthesize with bias guardrails. council-multi-model: optional one Codex critique after the draft, explicit user consent, untrusted blocks, honest label for same-provider vs cross-provider, fail closed, no shell/browser/MCP tools. cost-aware: route by length (10k chars / 30 items), immutable cost tracker, narrow retries, prompt cache.
- Effort: none. Cost: cost-aware patterns; Haiku described as 3-4x cheaper; $1 budget example; no measured savings. Stop rule: one pass; "external review absent" if adapter fails.
- Good: consent and provider labels; sandboxed adapter; cost patterns; bias guardrails.
- Bad: council is all one model; external review is only after the draft; cost-aware is application code; giant repo.
- Opened: the 3 SKILL.md files. Not opened: scripts, tests.

### 25. EveryInc/compound-engineering-plugin (ce-bakeoff, ce-pov)
- URL: https://github.com/EveryInc/compound-engineering-plugin | Stars: 26,583 | Last commit: 2026-12-29 | License: MIT
- Harness: Claude Code, Codex, Cursor plugin. Models: ce-bakeoff 3 candidates plus judge; ce-pov panel up to two attestably different-family peers via Claude Code, Codex, Grok, Cursor, Composer, Antigravity, or Pi.
- Protocol: bakeoff: shared brief, 3 independent candidates, one recovery candidate, independent judge, reconcile with own comparison, verify; produces non-executable artifacts. ce-pov: own POV frozen before peers; peers read-only; reconcile material disagreement; no voting.
- Effort: model tiers in grounding. Cost: honors explicit budget; no automatic cutoff; reports usage. Stop rule: at least 2 usable candidates; one recovery launch; explicit time limit if given.
- Good: competing candidate solutions; frozen own POV; serving-model receipts; verification.
- Bad: big plugin; bakeoff is not code review; no blind or anonymous review; overhead.
- Opened: ce-bakeoff/SKILL.md, ce-pov/SKILL.md, references/cross-model-panel.md key sections. Not opened: other references.

### 26. BeehiveInnovations/pal-mcp-server (PAL, formerly Zen MCP)
- URL: https://github.com/BeehiveInnovations/pal-mcp-server | Stars: 11,938 | Last commit: 2026-12-15 | License: NOASSERTION (LICENSE file exists, SPDX unrecognized)
- Harness: MCP server for Claude Code, Codex, IDE clients. Models: many: Gemini, OpenAI, Anthropic, Grok, Azure, Ollama, OpenRouter, DIAL, on-device; consensus takes a model list.
- Protocol: `consensus` assigns stances `for|against|neutral`, processes sequentially, each model returns Verdict, Analysis, Confidence, Key Takeaways; Claude synthesizes; continuation supported. No blind or anonymous peer rank.
- Effort: `thinking_mode minimal|low|medium|high|max`, default medium 8,192 tokens; temperature 0.2. Cost: local Ollama has zero API cost; no dollar budget. Stop rule: one pass; optional continuation.
- Good: stance steering; continuation; many providers; local privacy; structured output.
- Bad: no blind review, ranking, or rounds; sequential latency; heavy MCP; unclear license.
- Opened: docs/tools/consensus.md, systemprompts/consensus_prompt.py, README key sections. Not opened: tools/consensus.py (downloaded only).

### 27. MrLesk/agents-council
- URL: https://github.com/MrLesk/agents-council | Stars: 80 | Last commit: 2026-12-17 | License: MIT
- Harness: MCP/CLI plus browser UI; Claude Code, Codex, Antigravity, Pi. Models: any installed CLI; per-agent model and effort presets.
- Protocol: ask all or a subset; "Answer independently" or "Discuss together" (agents see replies, one bounded critique round); live terminals; `--json`; easy custom agents.
- Effort: per-agent model and reasoning sliders. Cost: no dollar figure. Stop rule: one bounded critique round.
- Good: real multi-CLI chat; per-agent model and effort; live terminals; scriptable JSON.
- Bad: not a review protocol; no blind review, ranking, or verification; no stop rules.
- Opened: README key sections. Not opened: source, UI.

### 28. looptroop-ai/LoopTroop
- URL: https://github.com/looptroop-ai/LoopTroop | Stars: 189 | Last commit: 2026-12-28 | License: MIT
- Harness: local desktop app plus OpenCode. Models: configurable council members and main implementer; effort levels.
- Protocol: council planning: independent drafts, weighted rubric scores, vote, winner refines with losing ideas, verify coverage; then interview, PRD, beads; human approval gates.
- Effort: selectable per member. Cost: no dollar figure; planning can take over an hour by design. Stop rule: verify coverage; approval gates.
- Good: draft-vote-refine-verify; durable artifacts; interview; human gates.
- Bad: heavy planning app; OpenCode dependency; not a review skill; slow by design.
- Opened: README key sections. Not opened: code, docs.

### 29. yashkirr/grunt
- URL: https://github.com/yashkirr/grunt | Stars: 3 | Last commit: 2026-11-03 | License: MIT
- Harness: Claude Code plugin plus policy hook. Models: main model stays; subagent Haiku by default; `GRUNT_MODEL` override.
- Protocol: policy says delegate only well-specified, mechanical, context-independent work heavy enough to matter; main calls Agent with explicit model; frontmatter Haiku is fallback; permission boundaries; no push/merge/delete without explicit request.
- Effort: none. Cost: measured 43% less expensive-model input per chore, expensive-model cost -28% ($0.548 to $0.397), total -19%. Blind judge preferred baseline 8/12, 4 ties, 0 grunt wins; 12/12 chores delegated, 0/9 false positives. Stop rule: per chore, no loop.
- Good: real measurements; clear criteria; cheap fallback if model is omitted; safety rules.
- Bad: tiny repo; routing is model behavior, not deterministic; prose quality drops; subagent lacks conversation context.
- Opened: README. Not opened: skill, hook, evals.

### 30. misterkante/cc-model-router
- URL: https://github.com/misterkante/cc-model-router | Stars: 6 | Last commit: 2026-10-27 | License: MIT
- Harness: Claude Code CLI and plugin. Models: mechanical `haiku`, implementation `sonnet`, debugging `opus`; effort and fallback per tier.
- Protocol: classifier scores prompt; merge global and project config; map tier to `--model`, `--effort`, `--fallback-model`; plugin rewrites each turn; `--verify` plus `--escalate` retries next tier with failure output.
- Effort: tier-specific and escalation. Cost: 48-run benchmark shows -34.1% cost per accepted task, total -27.8%; baseline was mixed and sample had no confidence intervals; debugging tier cost +29.7% per accepted but passed 8/8 vs 5/8; subagents are not routed. Stop rule: verification command decides; escalate on failure.
- Good: honest caveats; verify plus escalate; project config; benchmark published.
- Bad: weak benchmark; small repo; subagents not routed; over-routes Opus on simple bugs.
- Opened: README key sections. Not opened: code, benchmark docs.

### 31. ojesusmp/claude-model-effort-router
- URL: https://github.com/ojesusmp/claude-model-effort-router | Stars: 2 | Last commit: 2026-09-30 | License: MIT
- Harness: Claude Code skill. Models: T1 haiku, T2 sonnet, T3 opus, T4 fable.
- Protocol: stable tier table; pick lowest tier likely to succeed in one pass; shrink task before routing; escalate on evidence: sharpen retry, raise effort, then one tier up with hand-off brief; scouts gather context for workers; fresh-eyes verification; irreversible actions get explicit confirmation.
- Effort: effort dial; raise effort before tier. Cost: no benchmark; no dollar figure. Stop rule: hard attempt budget and defined terminal state, no retry loop.
- Good: tier bands survive model renames; experience-based escalation; termination guarantee; fresh verification.
- Bad: unbenchmarked; tiny repo; depends on harness support for per-agent model; no measured savings.
- Opened: README key sections. Not opened: SKILL.md.

### 32. musistudio/claude-code-router
- URL: https://github.com/musistudio/claude-code-router | Stars: 38,753 | Last commit: 2026-11-21 | License: MIT
- Harness: local gateway and control plane for Claude Code, Codex, Grok, Kimi, OpenCode, others. Models: any configured provider; rules on headers and bodies, prefixes, rewrites, fallbacks, virtual models.
- Protocol: request routing only; not a council or review protocol. Effort: none. Cost: request logs, resolved route, latency, tokens, cost estimates; retries and fallbacks. Stop rule: fallbacks, no review loop.
- Good: central routing, failover, observability.
- Bad: proxy setup and privacy risk; no quality loop or council protocol.
- Opened: README key sections. Not opened: docs, code.

## Also noted

| Project | Stars | Last commit | License | Opened / status |
|---|---:|---|---|---|
| [oliwoodman/llm-council-skill](https://github.com/oliwoodman/llm-council-skill) | 48 | 2026-06-02 | none found | SKILL headings opened; same 5-lens Claude clone, no HTML report; not opened beyond headings |
| [shuntacurosu/llm_council_skill](https://github.com/shuntacurosu/llm_council_skill) | 41 | 2025-12-05 | none found | SKILL.md opened; 3-stage council plus worktrees and optional auto-merge of top-ranked proposal; risky auto-merge, stale |
| [thevgavini/ghcp-llm-council](https://github.com/thevgavini/ghcp-llm-council) | 16 | 2026-05-30 | NOASSERTION | SKILL headings opened; GitHub Copilot CLI 3-stage council with local web UI; model access through Copilot |
| [DmitryBMsk/llm-council-plus](https://github.com/DmitryBMsk/llm-council-plus) | 142 | 2026-11-27 | MIT | README key sections; web app with chat_only, chat_ranking, full modes; usage tracking; not a skill |
| [usetig/sage](https://github.com/usetig/sage) | 106 | 2026-04-28 | none found | README key sections; Stop-hook review, model council only on roadmap; Anthropic in progress, Gemini not started |
| [N4M3Z/forge-council](https://github.com/N4M3Z/forge-council) | 9 | 2026-07-13 | EUPL-1.2 | README key sections; 3-round persona debate with user checkpoint; copyleft license |
| [lwlee2608/agent-skills](https://github.com/lwlee2608/agent-skills) | 2 | 2026-12-29 | MIT | skills/second-opinion/SKILL.md opened; one fresh pi or Claude reviewer, relay verbatim, no edits, no resume |
| [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | 127,352 | 2026-12-22 | MIT | doubt-driven-development/SKILL.md key sections; fresh adversarial reviewer gets artifact + contract, not claim; 3 cycles; offers cross-model review; read-only CLI sandbox |
| [openclaw/agent-skills](https://github.com/openclaw/agent-skills) | 1,143 | 2026-12-29 | MIT | autoreview/SKILL.md key sections; single Codex reviewer default, Copilot fallback, verify findings, fail fast on auth, isolates reviewer in temp dir |
| [PaulRBerg/agent-skills](https://github.com/PaulRBerg/agent-skills) | 107 | 2026-12-29 | MIT | not opened; skills.sh lists oracle-codex, repo tree did not show that path |
| [gargpratyush/jev-router](https://github.com/gargpratyush/jev-router) | 688 | 2026-09-19 | MIT | not opened; README not read; GitHub description says route each task to the cheapest model in Claude Code |
| [danielrosehill/Awesome-LLM-Council-Projects](https://github.com/danielrosehill/Awesome-LLM-Council-Projects) | 17 | 2026-11-03 | none found | not opened; README is on master, raw main 404 |
| [hashgraph-online/awesome-ai-plugins](https://github.com/hashgraph-online/awesome-ai-plugins) | 1,372 | 2026-12-29 | not read | README opened and searched for council terms; no individual listed plugin opened |

Not opened beyond search-result snippets (via Tessl, Smithery, or awesome list): [adamsardo/tstack-marketplace council](https://tessl.io/registry/skills/github/adamsardo/tstack-marketplace/council) (Tessl search result shows explicit `orchestrator_capabilities` plus `delegate_task` instructions), [nyldn/claude-octopus skill-council](https://tessl.io/registry/skills/github/nyldn/claude-octopus/skill-council) (budget cap in USD, quorum, veto gates), [rohitg00/pro-workflow llm-council](https://tessl.io/registry/skills/github/rohitg00/pro-workflow/llm-council) (notes cost grows with `len(models)^2`), [nearai/ironclaw llm-council](https://tessl.io/registry/skills/github/nearai/ironclaw/llm-council--llm-council), [alinaqi/maggy council-review](https://tessl.io/registry/skills/github/alinaqi/maggy/council-review) (threshold vote 2 of 3), [seanheiney/consensus](https://github.com/seanheiney/consensus) (clean-room panel on subscriptions), [liatrio-labs/claude-code-gauntlet](https://github.com/liatrio-labs/claude-code-gauntlet) (verification plus blind challenge), [yuchenssr/multi-ai-advisor-mcp](https://smithery.ai/servers/yuchenssr/multi-ai-advisor-mcp). Smithery search otherwise returned generic evaluation and routing skills, not a distinct council protocol.

## Patterns that recur

- Karpathy 3-stage pipeline: parallel opinions, anonymous peer ranking, chairman synthesis. Seen in 11+ repos (karpathy, small-council, aiwithremy, tenfoldmarc, oliwoodman, Carlos, amgad, amiable, vgavini, shunta, Dmitry). Only some randomize labels and exclude self-ranking.
- Two diversity sources: model diversity (tstack, warp, leek, poteto, sentimony, riekelt, Dantes, am-will, j-wang, trailofbits, openai, sendbird) and same-model personas/lenses (aiwithremy, tenfoldmarc, Carlos, amgad, ECC, Forge). Same-model clones usually admit the limit or hide it.
- Cheapest useful unit is an opposite-vendor single reviewer (sol-loop, sentimony, poteto, christoffer, lwlee, openai plugin, sendbird). A full panel is reserved for high-stakes or divergent work.
- Findings are claims, not facts: newer skills verify against code or a command (tstack sol-loop, Dantes quick-check, sentimony, j-wang, christoffer, EveryInc). Older clones synthesize raw opinions.
- Bounded rounds appear only in newer skills (sol-loop 3/5, Dantes root-cause stop, sentimony 10, christoffer 3 + closing, riekelt 3, tsenart 3, Forge 3). Most Karpathy clones are one pass.
- Cost and effort controls are still rare: Dantes tiers, riekelt `--fast`, sentimony fast tier, amiable tiers, sendbird flags, grunt/cc-model-router/effort-router. Most clones name 4-5 frontier models with no budget.
- Fail-closed and degraded labels are a 2026 pattern (Dantes, riekelt, sentimony, sherif, amgad, ECC). Weak tools proceed silently with missing seats.
- Reporting is becoming a fixed artifact: /10 table (tstack, christoffer), verdict template (tsenart), multi-section chairman report (aiwithremy, Carlos), PR description edit instead of comment (tstack).
- Direction of travel is from single-pass "ask many models" toward review loops with verification, delta scopes, recurrence stops, and effort tiers.

## 8 best ideas to copy

1. **Three-provider score loop with PR table** (t3dotgg/tstack council). Exact mechanism: 3 read-only delegates, one flagship per provider at high reasoning; ask for /10 on reviews; verify findings as they arrive; edit only after all finish; fix real bugs; fresh rounds until every delegate reaches N/10; stop and ask if the PR grows; edit the PR description to add the round table.
2. **Bounded single-counterpart loop with severity brief** (t3dotgg/tstack sol-loop). Exact mechanism: one reviewer on another vendor; brief carries repo, base SHA, intent, out of scope, checks, and reply format `VERDICT` plus S1 blocker/should/nit; follow-up only for open blockers/should or changed behavior; max 3 rounds (5 for security/auth/permissions/data loss/concurrency); stop early on nits/docs; "round limit is not approval".
3. **Blind randomized forced ranking with self-exclusion and compliance repair** (Carlos-Padilla-Bravo/llm-council-cc). Exact mechanism: randomize Response A-E; reviewer ranks only the other four; parse `FINAL RANKING:`; if five are ranked, drop own entry; if the wrong four are ranked, discard that ranking; average positions, report count, note asymmetry; chairman may side with the dissenter.
4. **Verification seat and claim table** (DantesPeak85/the-council and j-wang/adversarial-review-skill). Exact mechanism: quick-check seat re-runs every checkable claim and returns `claim | command | raw output | VERIFIED/REFUTED/UNCHECKABLE`; external findings are labeled CONFIRMED/PLAUSIBLE/REFUTED before being shown; failed seat is reported as a degraded council, never a full one.
5. **Cost and effort ladder with budget actuals** (DantesPeak85/the-council, yashkirr/grunt, ojesusmp/claude-model-effort-router). Exact mechanism: medium for routine, high for hard-to-reverse, xhigh only for milestones; low-effort cheap gatherer for pre-enumerated commands; set a run budget before launch, launch large parts one at a time and stop on overrun; report cap and actuals; delegate mechanical chores to Haiku only when well-specified, mechanical, context-independent, and heavy; escalate on evidence, not prestige.
6. **Fail-closed juror only on disagreement** (riekelt/multi-agent-review). Exact mechanism: fast and standard tiers review 3 topics; if both agree on a finding, accept it; if contested, one reasoning-tier juror rules; dead juror promotes contested findings to BLOCKER; fewer than 3 valid reports HALTS; empty panel never yields clean; `--fast` refuses auth, security, migration, payment, production.
7. **Delta rounds, recurrence stop, growth stop** (sentimony/skills and christofferbergj review-loop). Exact mechanism: after fixes, review only the delta from the last reviewed head; same file with accepted Critical/Important two rounds in a row stops for a design decision; closing full round after more than 3 delta rounds or fixes larger than half the first diff; cut growth before re-review; never call a fixed tree reviewed without a round.
8. **Secret scan and one shared packet before any external review** (j-wang, trailofbits, DantesPeak85). Exact mechanism: assemble charter, intent, diff, and changed files into one packet; run a key/token/PAT grep on the assembled packet, redact values, record redactions; use a sensitivity gate and local-only panel for secrets; send the same captured diff to every provider so agreement means something.

## 8 mistakes to avoid

1. **Copying without a license check.** No license found for karpathy/llm-council, aiwithremy, tenfoldmarc, am-will, riekelt, oliwoodman, shunta, Sage. Forge is EUPL-1.2 (copyleft); Trail of Bits is CC-BY-SA-4.0. Check the LICENSE file before copying or adapting.
2. **Calling same-model personas a cross-vendor council.** aiwithremy, tenfoldmarc, Carlos, ECC, and Forge use one model. amgad admits this. Independent contexts help, but shared training and blind spots remain.
3. **Letting a reviewer rank its own answer.** Karpathy sends every stage 1 answer to every model; Carlos observed a reviewer put its own answer first despite a rule against it. Randomize labels, exclude self structurally, and validate rankings.
4. **Unbounded review loops and score chasing.** Dantes found three rounds repeating the same root cause; sentimony adds a recurrence stop; tstack warns about PR growth and nits. Using a high N/10 or infinite "until satisfied" without a cap or growth check turns review into a scope-inflation engine.
5. **Treating reviewer output as truth.** Dantes documents fabricated multi-file blockers; trailofbits says agreement is not proof; j-wang labels every finding. Verify code-specific claims by command before acting.
6. **Sending whole history or secrets to external APIs.** ParadoxZW forwards the entire conversation automatically; many clones have no secret scan. Assemble the smallest packet, scan it, redact, and keep sensitive work local.
7. **Forced cheap executor or cost-blind panels.** A measured planner/executor test (Akita on Rails, Apr 2026) found solo Opus beat forced cheap executors on quality and often cost; grunt's blind judge preferred baseline artifacts 8/12. Four frontier models for several rounds with no budget is the opposite failure.
8. **Fail-open panels and brittle contracts.** Empty seats, dead jurors, timeouts, or unread output treated as a clean result. Riekelt, Dantes, sentimony, and sherif show the fix: fail closed, name the degraded seat, and cap allowed claims. Also avoid huge contracts with exact CLI version pins (sherif, Dantes, christoffer) unless the team can maintain them.

## Best fit for T3 Code with delegate_task

Use **t3dotgg/tstack** nearly unchanged.

- `skills/sol-loop/SKILL.md` already says to use `delegate_task` with `role: "review"` in T3 Code. Copy it as-is.
- `skills/council/SKILL.md` is harness-neutral; its README says T3 Code runs the other-provider subagents with `delegate_task`. Only put the model names for the three providers in `AGENTS.md` or `CLAUDE.md`, as the README recommends.
- `full-send`, `full-stop`, and `babysit-pr` already call T3 features (`watch_pull_request`, `unwatch_pull_request`) and fall back to native tools. They are optional add-ons, not part of the council protocol.

`christofferbergj/agent-skills` is also T3-native, but it depends on several absent `/swarm` and `/review-loop` skills. It is not a near-unchanged copy.

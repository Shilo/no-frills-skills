# T3 Code council research, 2026-12-29

Source review of T3 Code. Model availability and options vary by installation.

Source key for T3 Code. N = v0.1.18-nightly.20261222.6640. H = c2162fa9f, Dec 29. Unless marked N, references use H. M = apps/server/src/mcp/OrchestratorMcpService.ts, O = apps/server/src/orchestration-v2/Orchestrator.ts, C = packages/contracts/src/orchestratorMcp.ts, T = apps/server/src/mcp/toolkits/orchestrator/tools.ts, W = skills/t3-workflows/SKILL.md. Inspect older lines with git show TAG:path.

**Recommendation.** Start with a short routing skill. Use one writer, optional independent review, and escalate unresolved issues. Pin provider, model, effort and Codex standard speed. Keep results short. For a repeated parallel council, use a Workflow join and one synthesis step. Upgrade past the Dec 28 fixes before relying on unattended runs.

## 1. Input and overhead | High on T3, medium on harnesses, low on token estimates

- N T:96, M:3487-3498, apps/server/src/mcp/delegatedTaskModes.ts:153-160, C:59. Only the task (up to 120,000 characters) goes as the initial brief. No parent conversation, attachments, loaded skill bodies or prior tool results automatically follow. Non-general roles add a sentence unless the task starts with a slash command. A role is no permission boundary. Shared files remain readable.
- Normal provider session in the selected workspace. Native system text, project rules, enabled tools, skill metadata, T3 runtime and orchestration guidance can all add input. N packages/provider-core/src/server/orchestrationInstructions.ts:31-40,95 directs native vs T3 delegation, new reviews, no polling or nested delegation unless tasked. Deferred mode declares core tools plus discovery/call tools. Do not price every available MCP schema as always present. docs/internals/03_providers.md:3-4, docs/user/README.md:19. evals/mcp-tool-use/cases/threads-vs-tasks.ndjson:1-3 tests routing distinctions, not billing.
- Codex uses developer instruction blocks and cwd-scoped skill discovery (apps/server/src/provider/CodexDeveloperInstructions.ts:26-65, apps/server/src/orchestration-v2/Adapters/CodexAdapter.ts:2955). [Codex project instructions](https://developers.openai.com/codex/guides/agents-md/) normally include global and project AGENTS.md through cwd, subject to overrides and limits.
- Claude uses the claude_code preset plus appended runtime text and MCP servers. Normal setting sources include user, project and local. Custom homes differ (same Adapters folder, ClaudeAdapter.ts:3300-3318,7387). [Claude memory](https://code.claude.com/docs/en/memory) uses CLAUDE.md. Import @AGENTS.md there for shared rules. Do not assume automatic AGENTS.md parity.
- OpenCode uses its own system and skill discovery plus T3 prompt (packages/provider-opencode/src/server/adapter.ts:1346, v2/adapter.ts:6139, OpenCodeRuntime.ts:907). [OpenCode rules](https://opencode.ai/docs/rules/) use AGENTS.md with CLAUDE.md compatibility fallback. Configuration can change discovery.
- No universal fixed cost. Role prefix roughly 10-15 tokens. N orchestrationInstructions.ts:31-41 alone measures 2,557 source characters including mutually exclusive branches and syntax, roughly 600 tokens at four characters/token before branch selection. This is only scale for one fragment. Budget each fresh child for native instructions + T3 + rules + tool/skill catalog + brief + tool traffic + output. Then add parent calls, returned text and synthesis. Measure first-turn input, cached input, cache writes and output separately with identical tiny tasks per provider. A warm cache changes price even when logical input stays long.

## 2. Delivery | High

- N M:2429-2474,3495-3498, apps/server/src/mcp/threadAccess.ts:390-391. Default async returns a handle. Each terminal result is eligible to wake the parent. End the turn as directed by next. Wait blocks for 30 s by default, 45 s maximum. An in-time answer returns through the tool with zero extra parent runs, but the model still processes a tool response. Timeout or interrupted wait upgrades to async delivery. Questions/approvals can add exchanges.
- N O:17606-17718. A queued wake can absorb siblings. Once running, later completions can require successor runs. No all-children barrier. Budget up to N extra result runs for N staggered async completions in a normal fan-out, possibly just one when batched. These are separate from inference requests within a run.
- N O:1154-1180 gives a shared 16,000 UTF-8 byte inline result budget per wake. A result that does not fit gets a task_status pointer. N M:2349-2355,2379-2399,4236 and T:110-121 cover summary and acknowledgment. Avoid polling. N M:198,1535-1545 gives a separate 30,000-byte thread page target, not a child answer cap. Ask for findings and evidence under 1-2 KB each. Save long artifacts to an agreed path.

## 3. Routing and effort | High for visible choices, medium for hidden execution

Use orchestrator_capabilities to discover available models and supported effort values. Pass target.providerInstanceId, target.model and target.options explicitly.

Codex serviceTier = default or priority, Sol also ultrafast. Set serviceTier to "default" explicitly. Avoid the separate Flash -fast ID. Example target = {"providerInstanceId":"codex","model":"gpt-6.2-sol","options":{"reasoningEffort":"low","serviceTier":"default"}}.

- N M:359-420,3278-3285. Claude/Codex show current visible models. Other catalogs normally show eight plus pinned entries. Search filters visible entries only. Search cannot reveal hidden standard entries. Exact target validation checks provider.models independently (N M:458-462,530-539,2056-2080). A hidden ID may therefore work if still advertised and allowed. Visibility does not prove entitlement. Unhide and refresh to verify choices before routing automatically. Never silently substitute.
- N M:2056-2068,2106-2134. Omitted target inherits parent. Same instance and resolved model inherit known options, explicit keys overlay and {} clears. Different model drops inherited options. Different provider without a model uses instance default. H M:508-538,711-727 adds speed safeguards and saved default/fallback options. Do not infer actual effort from catalog default alone.

## 4. Continuation and cache | High on context, medium on caching

- N T:293, C:660-676,724. t3_thread_send reuses the thread. A finished child gets a new task ID. auto starts, steers or queues. queue, steer and restart control timing. freshContext clears prior provider context. outputSchema can request JSON data via t3_thread_wait. Send has no model selector. Use continuation for related corrections and fresh children for independent judgments.
- docs/user/README.md:19, portable-handoffs.md:3-20. Picker changes models/providers mid-thread. A same-provider model change can retain conversation but has no cache guarantee. A provider switch starts a fresh session. Short history can fit intact. Longer transfers prioritize original request, recent turns and key outcomes. Default 16,000 history tokens, configurable 1,024-64,000, separate 64,000-byte ceiling. No reasoning traces, raw tool state or attachment binaries. Saved omitted messages remain retrievable. T:349-354 t3_thread_handoff moves work between machines, not a model router.
- No cross-provider cache transfer. Compatible unchanged prefixes may be cheaper on continuation. Neither session reuse nor fresh children imply a particular hit rate. Claude subscription cache approximately one hour, API/Bedrock/Vertex five minutes per docs/user/providers-claude.md:35-38,75-78. Compact changes context and can itself cost a turn.

## 5. Isolation | High

N C:206, M:3487-3498. Default shared checkout includes live edits and conflict risk. Give parallel readers shared access with explicit read-only briefs. Use isolation "worktree" for concurrent writers, based on parent commit without uncommitted edits. Commit or provide a complete patch for isolated review. Worktrees isolate files, not credentials or external side effects. Live maxBatchThreads = 20 applies to create_threads (H C:372). No equivalent global delegate concurrency guarantee found. Limit fan-out explicitly. N M:188,2163-2167 limits displayed tasks only.

## 6. Workflows | High

- N W:8-20,27-52,152-173,221-229. Labs off by default. Enable in Settings > Labs. Type-stripped TypeScript in ~/.t3/workflows with injected T3, Effect and Schema. Durable steps, restart replay, manual ask with timeout, approval-required runtime, plan mode, worktrees and thread continuation. New agent model uses {instanceId, model, options:[{id,value}]}, unlike delegate options. Continuations keep original settings.
- Use Effect.all with concurrency 2 for advisors, schema-checked returns, then one agent for synthesis, ask for approval, one builder, independent review. within(pool,{limit:1},body) serializes writers across runs. Workflow concurrency limits whole runs. No native per-run token or dollar cap located. Bound attempts, agents, time and result lengths. Structured submissions allow up to two correction prompts. A time limit cannot enforce a spend cap.
- docs/user/workflows.md:43-56,73-82,93-96. Without returns a step may end on the first reply before nested work finishes. With returns, use quiet and timeout for nested work. Prefer direct workflow agents. Failed agent steps normally pause. CLI t3 workflow start <name> --input '<json>' --key <key>, list, show <run>. Use a skill for discretionary routing and a workflow for deterministic joins, approvals and recovery. A workflow can eliminate parent wake inference, but each agent still pays its own context cost.

## 7. Usage and attribution | High for CLI, medium for internal reporting

- N docs/user/usage.md:8-14,21-36,49-57. Usage shows input/output, cache and API-equivalent cost, not subscription charges. Limits pools accounts and reset windows. Codex and Claude expose subscription limits and eligible reset credits. OpenCode Go availability depends on server/workspace reporting. Per-provider permission matters. Model prices support USD per million input/output/cache tokens and alias mapping. Retention defaults to 92 days. Check unknown prices and missing access.
- JSON on the local server machine: t3 usage limits (cached, no refresh), t3 usage tokens --since YYYY-MM-DD --until YYYY-MM-DD and t3 usage cost with the same inclusive UTC range. Daily model totals, reasoning counted once. No documented per-thread or per-delegate cost flag or CSV export found. Totals before/after are contaminated by concurrent work. Check notices, accessRequests, unpricedRecords and cacheSavingsStatus where available.
- H apps/server/src/wrapped/WrappedService.ts:119-142 reads orchestration_v2_projection_provider_turns by thread_id with turnTokenUsage fields inputTokens, cachedInputTokens, cacheCreationTokens and outputTokens. A version-specific read-only report could correlate childThreadId, taskId and run boundaries with turn data. Handle missing reports and model changes. Never charge the entire reused thread to its newest task. No database queried or stable export verified.

## 8. One skill | High on T3 UI, medium across harness versions

Use one canonical crew/SKILL.md and copy or link its folder into ~/.agents/skills/crew and ~/.claude/skills/crew. OpenCode recognizes both compatibility roots plus ~/.config/opencode/skills. If duplicate discovery causes warnings, scope the install per provider. Project equivalents .agents/skills, .claude/skills and .opencode/skills. Use YAML name: crew and a short description, then Markdown. Keep the lowercase hyphenated name identical to its folder, 1-64 characters, description 1-1024. Avoid provider-specific keys and put optional references in separate files. [OpenCode discovery and syntax](https://opencode.ai/docs/skills/), [Codex skills](https://developers.openai.com/codex/skills/), docs/user/providers-claude.md:49, workflows.md:15. Claude config directory wins collisions. Codex and OpenCode discovery is harness-owned, see section 1.

docs/user/composer.md:170-181. Use $crew, or / menu if enabled. Provider commands must start the message. :crew expands the full body into the draft without YAML. Restart agent session after changes. Avoid pasting council instructions into every project's startup file. Keep automatic descriptions, enabled tool catalogs and briefs small.

## 9. Nightly risks | High for Git history, version-dependent at runtime

Local git log N..H, commits identify the fixes. These are risks on N, not reproduced failures.

- Dec 24 09a843f17 saved effort handling. Dec 28 0d192b739 unintended Codex Fast. Pin explicit settings.
- Dec 26 594b8235e unread result lost on restart. db915211e preserves results blocked by background work. Keep task IDs and durable output.
- Dec 27 d43d9ad18 peer follow-ups spuriously woke parents. Dec 28 8d98b343f Claude child could close before answering a completed command.
- 9b4a7f240 rejects unknown target keys. 322e1412b fixes usage limits CLI failure on account notices. 7a0d1478e removes Claude child Artifact tools after the last Dec 22 tag. See also H M:508-538,711-727. Do not assume H behavior on N.

## Unverified

Confirm actual model availability, effective options, cache hits, billing and per-task attribution in your environment.

# agent-skills

One skill, [crew](skills/crew/SKILL.md). You say what you want. It chooses who plans, builds, and checks (Claude, GPT, DeepSeek), and a model of another provider always tries to break the result. It starts by itself in Claude Code, Codex, OpenCode, and T3 Code. Only T3 Code can mix the providers; elsewhere it uses the agents that are there.

## Install

Run `node tools/install.mjs` with Node.js. It links the skill, so keep this folder where it is, and run `node tools/install.mjs --remove` before you move it.

Say "use a council" or "give me several variants" when one draft is not enough.

How and why: [docs/workflow.md](docs/workflow.md).

| Tool | What it does |
|---|---|
| `node tools/agent-cost.mjs --days 7` | Shows what each T3 Code thread and its agents cost, in API list prices |
| `node tools/install.mjs` | Links the skill into Claude Code, Codex, and OpenCode, and adds one line to their global rules so that it starts by itself. `--remove` takes both out again |

## Research

- [Our own blind trials](docs/research/trials.md): who plans, builds, and reviews best in the test cases
- [All findings in short](docs/research/README.md), with public research notes in `docs/research/raw/`
- [Decisions](docs/decisions.md)

License: MIT. The ideas of the bounded reviewer loop come from [t3dotgg/tstack](https://github.com/t3dotgg/tstack) (MIT); no text was copied.

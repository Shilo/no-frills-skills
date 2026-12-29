# Shilo Agent Skills

The skills that I want in every session of every AI agent. Small, simple, and always on: you say what you want in your own words, and the agent does the rest. No commands to learn, no settings.

| Skill | What you get |
|---|---|
| [crew](#crew) | Better work: several AI models share the job and check each other |
| [simplysay](#simplysay) | Shorter answers: plain words, with every fact that you need |

## Install

**Paste this into your coding agent**, then start a new session. It works with any agent.

```text
Set up the Shilo Agent Skills on this computer, so that they load in every new session.

1. Run: npx -y --allow-git=root github:Shilo/agent-skills setup
2. Finish every line marked "needs an action" that you can. Ask me before you change anything I wrote or install other software.
3. If you are not Claude Code, Codex, OpenCode, or Gemini CLI: make sure that you can find the skill `crew` in ~/.agents/skills. If not, copy its folder into your own skills folder. Then add this line to your own global instructions: Before you start a request of the user that is more than a quick question or a tiny edit, use the skill `crew`. Not if you are a delegate or subagent with a brief.
4. Tell me which agents are ready, what I still need to do, and what to restart.
```

<details>
<summary>Run the command yourself</summary>

You need [Node.js](https://nodejs.org) and Git.

```sh
npx -y --allow-git=root github:Shilo/agent-skills setup
```

Run it again to update. `status` shows what is installed, and `remove` takes everything out again. Your own instructions stay. For one skill only, add its name, for example `setup crew`.

</details>

## Skills

### crew

**Use it for** any real piece of work: a feature, a fix, a design, research, or a plan.

One AI makes mistakes that it does not see itself. With crew, each step goes to the model that is best at it, and a model of another company tries to break the result before you get it. Small jobs stay fast and cheap, because they get no team.

> Add a dark mode to the settings page.

**Want more than one idea?** Say so. Several models then draft alone, each in its own direction, and only the best draft is finished. This helps when a website must not look like every other AI website, or when a wrong choice would be expensive.

> Make a landing page for my bakery. Use a council.

> Show me three variants of this menu.

It starts by itself. You can also call it with `/crew`, or `$crew` in Codex. Mixing Claude, GPT, and DeepSeek works in [T3 Code](https://github.com/pingdotgg/t3code). Elsewhere it uses the agents that are there. [How it works and why](docs/workflow.md)

### simplysay

**Use it for** everything you read from an agent. Replies become short and plain, and keep what you must do, decide, or watch out for.

> `/shorter` says the last reply again, much shorter.

> `/expand` gives you the details of the last reply.

It is always on. It has its own repository, and the setup above installs it from there: [Shilo/SimplySay](https://github.com/Shilo/SimplySay).

## More

- [The research and our own trials](docs/research/README.md)
- See what your agents cost in T3 Code: in a clone, run `node tools/agent-cost.mjs --days 7`

MIT License. Inspired by [mattpocock/skills](https://github.com/mattpocock/skills) and [t3dotgg/tstack](https://github.com/t3dotgg/tstack).

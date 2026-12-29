# Shilo Agent Skills

Small, simple skills for AI agents. You say what you want in your own words, and the agent does the rest. No commands to learn, no settings, no long instructions.

## Install

You need [Node.js](https://nodejs.org).

```
git clone https://github.com/Shilo/agent-skills
cd agent-skills
node tools/install.mjs
```

This links the skills into Claude Code, Codex, and OpenCode, also inside T3 Code, and adds one line to their global rules so that they start by themselves. Keep the folder where it is. To take everything out again: `node tools/install.mjs --remove`.

## Skills

### crew

**Use it for** any real piece of work: a feature, a fix, a design, research, or a plan.

One AI makes mistakes that it does not see itself. With crew, each step goes to the model that is best at it, and a model of another company tries to break the result before you get it. Small jobs stay fast and cheap, because they get no team.

> Add a dark mode to the settings page.

**Want more than one idea?** Say so. Several models then draft alone, each in its own direction, and only the best draft is finished. This helps when a website must not look like every other AI website, or when a wrong choice would be expensive.

> Make a landing page for my bakery. Use a council.

> Show me three variants of this menu.

It starts by itself. You can also call it with `/crew`, or `$crew` in Codex. Mixing Claude, GPT, and DeepSeek works in [T3 Code](https://github.com/pingdotgg/t3code). Elsewhere it uses the agents that are there.

## More

- [How crew works and why](docs/workflow.md)
- [The research and our own trials](docs/research/README.md)
- See what your agents cost in T3 Code: `node tools/agent-cost.mjs --days 7`

MIT License. Inspired by [mattpocock/skills](https://github.com/mattpocock/skills) and [t3dotgg/tstack](https://github.com/t3dotgg/tstack).

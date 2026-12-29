<h1 align="center" id="no-frills-skills">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/artwork/logo-dark.svg">
    <img src="docs/brand/artwork/logo.svg" width="360" alt="No Frills Skills">
  </picture>
</h1>

**Less to manage, more work done.** Simple skills that make AI agents easier to work with.

Say what you want in your own words, and the skills do the rest in every session. They work in any AI agent and app that supports [Agent Skills](https://agentskills.io).

| Skill | What you get |
|---|---|
| [Crew](#crew) | Better work: several AI models share the job and check each other |
| [SimplySay](#simplysay) | Shorter answers: plain words, with every fact that you need |

## Install

**Paste this into your AI agent**, then start a new session.

```text
Install No Frills Skills on this computer, so that every skill loads in every new session.

1. Run: npx -y --allow-git=root github:Shilo/no-frills-skills setup
2. Finish every line marked "needs an action" that you can. Ask me before you change anything I wrote or install other software.
3. Make sure that you find the new skills yourself. If you do not, copy them from ~/.agents/skills into your own skills folder, and add the start lines that the command printed to your own global instructions.
4. Tell me which skills and agents are ready, what I still need to do, and what to restart.
```

<details>
<summary>Run the command yourself</summary>

You need [Node.js](https://nodejs.org) and Git.

```sh
npx -y --allow-git=root github:Shilo/no-frills-skills setup
```

Run it again to update. `status` shows what is installed, and `remove` takes everything out again. Your own instructions stay. For one skill only, add its name, for example `setup crew`.

</details>

## Skills

### Crew

**Use it for** any real piece of work: a feature, a fix, a design, research, or a plan.

One AI makes mistakes that it does not see itself. With Crew, each step goes to the model that is best at it, and a model of another company tries to break the result before you get it. Small jobs stay fast and cheap, because they get no team.

> Add a dark mode to the settings page.

**Want more than one idea?** Say so. Several models then draft alone, each in its own direction, and only the best draft is finished. This helps when a website must not look like every other AI website, or when a wrong choice would be expensive.

> Make a landing page for my bakery. Use a council.

> Show me three variants of this menu.

It starts by itself, or when you call `/crew` (`$crew` in Codex). It works with one AI provider, and best with several. [How it works and why](docs/workflow.md)

### SimplySay

**Use it for** everything you read from an agent. Replies become short and plain, and keep what you must do, decide, or watch out for.

> `/shorter` says the last reply again, much shorter.

> `/expand` gives you the details of the last reply.

It is always on. The setup installs it from its own repository, [Shilo/SimplySay](https://github.com/Shilo/SimplySay).

## More

[Research and our own trials](docs/research/README.md) · [Decisions](docs/decisions.md) · [Write a skill](AGENTS.md) · [Logos and icons](docs/brand.md)

MIT License. Inspired by [mattpocock/skills](https://github.com/mattpocock/skills) and [t3dotgg/tstack](https://github.com/t3dotgg/tstack).

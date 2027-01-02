<h1 align="center" id="no-frills-skills">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/artwork/logo-dark.svg">
    <img src="docs/brand/artwork/logo.svg" width="340" alt="No Frills Skills">
  </picture>
</h1>

**Less to manage, more work done.** No Frills Skills are simple skills that make AI agents easier to work with. Say what you want in your own words, and the skills do the rest in every session.

**[Install](#install)** · [Use it](#use-it) · [Crew](#crew) · [Catch Up](#catch-up) · [Optimize Workflow](#optimize-workflow) · [Finish](#finish) · [SimplySay](#simplysay) · [Is it for you?](#is-it-for-you) · [Website](https://shilo.github.io/no-frills-skills/) · [Brand assets](docs/brand.md)

## Skills

| Skill | What you get |
| --- | --- |
| [**Crew**](#crew) | Better work: several AI models share the job and check each other |
| [**Catch Up**](#catch-up) | Up to date fast: before and after pictures of what your agents changed, and what needs you |
| [**Optimize Workflow**](#optimize-workflow) | Less waiting: finds where the time goes, and stops needless tests and reviews |
| [**Finish**](#finish) | Nothing left to chase: merges the work or opens a pull request, and cleans up |
| [**SimplySay**](#simplysay) | Shorter answers: plain words, with every fact that you need |

## Install

**Paste this into your AI agent**, then start a new session.

```text
Install No Frills Skills on this computer, so that every skill loads in every new session.

1. Run: npx -y --allow-git=root github:Shilo/no-frills-skills setup
2. Finish every line marked "needs an action" that you can. Ask me before you change anything I wrote or install other software.
3. Make sure that you find the new skills yourself. If you do not, copy them from ~/.agents/skills into your own skills folder, and add the start lines that the command printed to your own global instructions.
4. Tell me which skills and agents are ready, what I still need to do, and what to restart.
```

- **Works with** any AI agent and app that supports [Agent Skills](https://agentskills.io). The setup connects Claude Code, Codex, and Gemini CLI. Step 3 connects any other agent.
- **Keeps** your own instructions.
- **To update**, ask your agent to run the setup again.
- **To undo it**, ask your agent to run `npx -y --allow-git=root github:Shilo/no-frills-skills remove`.

<details>
<summary>Run the command yourself</summary>

With [Node.js](https://nodejs.org) and Git installed, run this once, then start a new session:

```sh
npx -y --allow-git=root github:Shilo/no-frills-skills setup
```

To check it, use `status`. To undo it, use `remove`. For one skill only, add its name, for example `setup crew`.

</details>

## Use it

The skills start by themselves. Only Finish waits for your command.

### Crew

**Use it for** any real piece of work: a feature, a fix, a design, research, or a plan.

One AI makes mistakes that it does not see itself. With Crew, each step goes to the model that is best at it, and a model of another company tries to break the result before you get it. Small jobs stay fast and cheap, because they get no team.

| You type | What happens |
| --- | --- |
| `Add a dark mode to the settings page.` | The best model for each step does the work, and another one checks it. |
| `Show me three variants of this menu.` | Several models draft alone, each in its own direction, and you choose. |
| `Make a landing page for my bakery. Use a council.` | Several models draft alone, and only the best draft is finished. |
| `/crew` | Crew starts, also when it did not start by itself. |

- Variants and councils help when a website must not look like every other AI website, or when a wrong choice would be expensive.
- It works with one AI provider, and best with several.
- In Codex, type `$` in place of `/`.

[How it works and why](docs/workflow.md)

### Catch Up

**Use it for** coming back to agents that worked without you, after an hour or a night.

You get one short reply. Pictures show the old and the new version side by side, and one line says what it means for you. Then you see what is still open, and the questions that only you can answer, each with a suggestion. It checks what is really there, because agents sometimes say "done" too early. It only looks and changes nothing in your work.

| You type | What happens |
| --- | --- |
| `Catch me up.` | You see what changed, what is still open, and what needs you. |
| `1 yes, 2 no` | You answer the numbered questions in one line. |
| `Show me before and after.` | You get only the pictures. |
| `Who is waiting on whom?` | You see who works, who waits, and who stopped without telling you. |

### Optimize Workflow

**Use it for** work that takes too long, agents that overdo it, and to see where the time went.

AI writes a change in minutes, and then it can wait for hours. Optimize Workflow finds what costs the most time and removes it. It gives your agents practical rules: test what a change can break, review once, and stop when it is good enough. Data, money, and security keep their full checks.

| You type | What happens |
| --- | --- |
| `Our releases take all day.` | The agent finds what the releases wait for, and removes the cause. |
| `My agents test and review everything again and again.` | Your project gets short rules for how much proof is enough. |
| `The tests take 40 minutes, and every agent runs them.` | Small changes run only the tests that they need, and agents share finished runs when that is safe. |
| `Where did the time go this week, in each project?` | You get one page with the hours of each project, what they went into, and the longest runs. |

### Finish

**Use it for** work that is done and only needs to get out of your way.

One command replaces "commit, merge, delete your branch, is anything left?". Finish follows the rules of your project: it merges where you merge, and opens a pull request where others work or a review is required. Claude Code and Codex never start it by themselves.

| You type | What happens |
| --- | --- |
| `/finish` | The work is committed, checked, and merged or in a pull request. After a merge, its branch and worktree are removed, unless something in them would be lost. You read only what is left for you. |
| `/finish push` | The same, and a merge is also pushed. |
| `/finish pr` | You get a pull request to look at first. |

- It pushes your main branch, deploys, or releases only if you or the rules of your project say so.
- After the review of a pull request, `/finish merge` merges it and cleans up.
- In Codex, type `$` in place of `/`.

### SimplySay

**Use it for** everything you read from an agent. Replies become short and plain, and keep what you must do, decide, or watch out for.

| You type | What happens |
| --- | --- |
| nothing | Every reply is short and plain. |
| `/shorter` | The agent says its last reply again, much shorter. |
| `/expand` | The agent gives you the details of its last reply. |

The setup installs it from its own repository. [Shilo/SimplySay](https://github.com/Shilo/SimplySay)

## Is it for you?

| Use it if you | Skip it if you |
| --- | --- |
| want to say what you want, and not how to do it | want to choose the model and the steps yourself |
| give agents real work, not only quick questions | only ask quick questions |
| want skills that are always on | want a large collection to pick from |

## More

[Research and our own trials](docs/research/README.md) · [Decisions](docs/decisions.md) · [Write a skill](AGENTS.md) · [Brand assets](docs/brand.md)

No Frills Skills is [MIT-licensed](LICENSE). Inspired by [mattpocock/skills](https://github.com/mattpocock/skills) and [t3dotgg/tstack](https://github.com/t3dotgg/tstack).

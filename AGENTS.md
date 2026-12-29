# agent-skills

Small skills that a person uses without learning anything. They say what they want, and the skill gives the best result at the lowest cost that reaches it.

## Write a skill

- **Say as little as possible.** Each sentence costs tokens in every run and takes room from the agent's own ideas. Try the skill without the sentence. Keep it only if the result gets worse.
- **Leave out what a strong model does anyway,** such as asking when something is unclear or showing a plan.
- **Give the goal, not the procedure.** Use steps only where the order matters, and make each one checkable.
- **Use words that models know well.** "KISS and YAGNI" says more than a paragraph. Say what to do, not what to avoid.
- **Load only what is needed.** `SKILL.md` stays below 300 words. What only some requests need is a file beside it, and one sentence says when to open it.
- **The user chooses nothing.** No model, option, or step to know. The skill starts by itself, understands plain words, and calls other skills if it needs them.
- **Extend before you add.** A small change to a skill beats a new skill or a new option.
- **Name it for what it does,** in one common word. The description says when to use it, because it is loaded in every session.
- **No version numbers of models.** They age. Name the model and take the newest.

## Before you commit

- Let a model of another provider challenge the change, and challenge its findings back. Prefer deleting to adding.
- Write the reason into [docs/decisions.md](docs/decisions.md), with the trial or source. Say when something was not tested.
- README.md is for people who use the skills: for each skill one section with the practical use and a tiny example, no inner workings.
- `node tools/install.mjs --check` must pass.
- No private information: projects, paths, people, e-mail addresses, chats, or spending.
- American English, short sentences, no em dashes. Conventional Commits.

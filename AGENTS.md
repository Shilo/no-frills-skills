# No Frills Skills

The skills that belong in every session of every agent. Small, and a person uses them without learning anything. They say what they want, and the skill gives the best result at the lowest cost that reaches it.

## Write a skill

- **Say as little as possible.** Each sentence costs tokens in every run and takes room from the agent's own ideas. Try the skill without the sentence. Keep it only if the result gets worse.
- **Leave out what a strong model does anyway,** such as asking when something is unclear or showing a plan.
- **Give the goal, not the procedure.** Use steps only where the order matters, and make each one checkable.
- **Use words that models know well.** "KISS and YAGNI" says more than a paragraph. Say what to do, not what to avoid.
- **Load only what is needed.** `SKILL.md` stays below 300 words. What only some requests need is a file beside it, and one sentence says when to open it.
- **The user chooses nothing.** No model, option, or step to know. The skill starts by itself, unless it finishes or publishes work, understands plain words, and calls other skills if it needs them.
- **Only what helps in every session belongs here.** A skill for one kind of project gets its own repository.
- **Extend before you add.** A small change to a skill beats a new skill or a new option.
- **Name it for what it does,** in one common word. The description says when to use it, because it is loaded in every session.
- **Any agent, any app.** No skill needs a certain app. Say what to do first, and name the tools of an app only as an example.
- **No version numbers of models.** They age. Name the model and take the newest.

## Before you commit

- Let a model of another provider challenge the change, and challenge its findings back. Prefer deleting to adding.
- Write the reason into [docs/decisions.md](docs/decisions.md), with the trial or source. Say when something was not tested.
- README.md is for people who use the skills: for each skill one section with the practical use and a tiny example, no inner workings. The install text names no skill, so that it stays true for the next one.
- The [website](site/build.mjs) builds itself from README.md, so never add content to it. After you change README.md, translate the new texts: [TRANSLATING.md](site/src/locales/TRANSLATING.md).
- `node no-frills-skills.mjs status crew` must pass. In a clone, `setup` links the skills, so a change counts at once. With npx it copies them.
- A skill with its own repository, such as SimplySay, is never copied here. It gets a section in README.md and a line in `no-frills-skills.mjs`, which runs its own setup.
- No private information: projects, paths, people, e-mail addresses, chats, or spending.
- American English, short sentences, no em dashes. Conventional Commits.

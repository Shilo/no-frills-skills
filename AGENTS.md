# agent-skills

Skills for AI agents and the research behind them. Read docs/workflow.md first.

- One folder for each skill: `skills/<name>/SKILL.md`, name and folder are the same. `SKILL.md` holds the steps and stays below 300 words. Give a goal, not a procedure, and leave room to think. What only one step needs is a file beside it, which that step names.
- Model names, efforts, and prices age fast. Change them only with a source or a trial, and write the date.
- A rule in a skill needs a reason in docs/. Remove a rule that changes nothing.
- The user must never have to choose a model, a skill, or a step. One entry for all: a new skill is called by `crew`, not by the user.
- Prefer deleting to adding. At most one new skill for a real need that came up three times.
- Never put secrets, e-mail addresses, private chat texts, or names of people into this repository.
- Keep research anonymous. Publish only general case descriptions and aggregate measurements.
- American English, short sentences, no em dashes. Conventional Commits.
- Check an existing installation after a change: `node tools/install.mjs --check` (each skill has a name and a description, is linked, and the global rule is there).

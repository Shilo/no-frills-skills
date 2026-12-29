# Translating the website

`en.json` is made from [README.md](../../../README.md) and [ui.json](../ui.json) by the build, so never edit it. After a change of the README, run this in `site/`:

1. `npm ci`, then `npm run build`
2. `npx whisper-i18n todo --json` lists the new texts. Translate them into a temporary file, as `node_modules/whisper-i18n/skills/whisper-translate/SKILL.md` says.
3. `npx whisper-i18n apply <file>`
4. `npm run check:locales` must pass.

A reworded text gets a new key. Read the old translation in the locale file before `apply` removes it.

## Audience and tone

People who use AI agents and want less to manage. Short, plain sentences, friendly and direct.

## What stays unchanged

No Frills Skills, the names of skills and apps, text in backticks, link targets, and `**` around the same words. The install text is for the agent, so it is not in the list of texts. The tagline keeps its period, because the page draws it as the blue dot.

## Terms

| Concept | es | zh-Hans | pt-BR | ja | de | fr | ko | tr | id |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| skill | skill (f.) | 技能 | skill (f.) | スキル | Skill (m.) | skill (f.) | 스킬 | beceri | skill |
| AI agent | agente de IA | AI 智能体 | agente de IA | AI エージェント | KI-Agent | agent IA | AI 에이전트 | yapay zekâ ajanı | agen AI |
| council | panel de modelos | 评议会 | conselho | 評議会 | Rat | panel de modèles | 협의회 | kurul | dewan |

A table whose header begins a sentence ("Use it if you") is a heading with a list. Word each item so that it reads well under your heading.

## Languages

`en` (source), `es`, `zh-Hans`, `pt-BR`, `ja`, `de`, `fr`, `ko`, `tr`, `id`. To add one, translate all of `npx whisper-i18n todo <id> --json`. The site finds the new file itself.

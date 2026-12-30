#!/usr/bin/env node
// Installs the skills of this repository for all agents, adds the line that starts crew by itself, and runs the setup of skills with an own repository.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(fileURLToPath(import.meta.url))
const own = fs.readdirSync(path.join(root, 'skills'))
// Skills with an own repository and an own setup, which knows setup, status, and remove.
const others = { simplysay: { title: 'SimplySay', source: 'github:Shilo/SimplySay' } }
// The others go first, because their setup can create the folder of an agent that our start line also needs.
const all = [...Object.keys(others), ...own]

const [action, ...wanted] = process.argv.slice(2)
if (!['setup', 'status', 'remove'].includes(action) || wanted.some((name) => !all.includes(name))) {
  console.error(`Usage: no-frills-skills setup|status|remove [skill...]\nSkills: ${all.join(', ')}. Without a name: all.`)
  process.exit(1)
}
const names = all.filter((name) => !wanted.length || wanted.includes(name))
// Undo in the opposite order, so that nothing is left behind.
if (action === 'remove') names.reverse()

const claude = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude')
const codex = process.env.CODEX_HOME || path.join(os.homedir(), '.codex')
// Claude Code reads the first folder. Codex, OpenCode, and many others read the second one.
const folders = [path.join(claude, 'skills'), path.join(os.homedir(), '.agents', 'skills')]
// Other agents add the line themselves, see the end of setup.
const gemini = path.join(os.homedir(), '.gemini')
const ruleFiles = () => [path.join(claude, 'CLAUDE.md'), path.join(codex, 'AGENTS.md'), ...(fs.existsSync(gemini) ? [path.join(gemini, 'GEMINI.md')] : [])]
// The line that makes a skill start by itself. A skill without a line starts by its description or when the user calls it.
const rules = {
  crew: 'If a mistake in your work, or in what you build, could lose data, money, or access, always use the skill `crew` first, even if the job looks easy. Use it also before work that needs a plan, different skills, a second opinion, or several variants. Not for questions or small, clear, safe jobs, and not if you are a delegate or subagent with a brief.',
}
// Lines of earlier versions, which setup and remove take out.
const oldRules = {
  crew: ['Before you start a request of the user that is more than a quick question or a tiny edit, use the skill `crew`. Not if you are a delegate or subagent with a brief.'],
}
// In a clone the skills are linked, so that a change counts at once. A package from npx lies in a cache that disappears, so it copies.
const isClone = fs.existsSync(path.join(root, '.git'))
const MARK = '.from-no-frills-skills'
let failed = false

for (const name of names) {
  if (others[name]) {
    console.log(`\n${others[name].title}, from its own repository:`)
    const run = spawnSync(`npx -y --allow-git=root ${others[name].source} ${action}`, { shell: true, stdio: 'inherit' })
    if (run.status) failed = true
    continue
  }
  console.log(`\n${name[0].toUpperCase()}${name.slice(1)}:`)
  for (const folder of folders) placeSkill(name, folder)
  if (rules[name]) for (const file of ruleFiles()) placeRule(rules[name], oldRules[name] ?? [], file)
}
if (action === 'setup') {
  const lines = names.map((name) => rules[name]).filter(Boolean)
  if (lines.length) console.log(`\nStart lines, for the global instructions of an agent that is not listed above:\n${lines.join('\n')}`)
  if (!failed) console.log('\nDone. Start a new session of your agent.')
}
process.exitCode = failed ? 1 : 0

function placeSkill(name, folder) {
  const source = path.join(root, 'skills', name)
  const target = path.join(folder, name)
  const stat = fs.lstatSync(target, { throwIfNoEntry: false })
  const isLink = !!stat?.isSymbolicLink()
  const isOurs = isLink ? path.resolve(folder, fs.readlinkSync(target)) === path.resolve(source) : fs.existsSync(path.join(target, MARK))
  if (stat && !isOurs) {
    failed = true
    return console.error(`${target}: needs an action, something else has this name. It was left alone`)
  }
  if (action !== 'status' && stat) {
    if (isLink) fs.unlinkSync(target)
    else fs.rmSync(target, { recursive: true })
  }
  if (action === 'setup') {
    fs.mkdirSync(folder, { recursive: true })
    if (isClone) fs.symlinkSync(source, target, 'junction')
    else {
      fs.cpSync(source, target, { recursive: true })
      fs.writeFileSync(path.join(target, MARK), 'Made by no-frills-skills setup, which replaces this folder.\n')
    }
  }
  report(target, fs.existsSync(path.join(target, 'SKILL.md')))
}

function placeRule(rule, old, file) {
  if (action !== 'status') for (const line of old) dropLine(line, file)
  const text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : ''
  const has = text.split(/\r?\n/).includes(rule)
  if (action === 'setup' && !has) {
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, `${rule}\n${text}`)
  }
  if (action === 'remove') dropLine(rule, file)
  report(`${file} (rule)`, fs.existsSync(file) && fs.readFileSync(file, 'utf8').includes(rule))
}

// Only our own line goes. Everything else in the file stays byte for byte.
function dropLine(line, file) {
  const text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : ''
  if (!text.split(/\r?\n/).includes(line)) return
  const start = text.indexOf(line)
  fs.writeFileSync(file, text.slice(0, start) + text.slice(start + line.length).replace(/^\r?\n/, ''))
}

function report(place, isThere) {
  console.log(`${place}: ${isThere ? 'installed' : 'not installed'}`)
  if (isThere === (action === 'remove')) failed = true
}

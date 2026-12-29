// Links each skill of this repository into the skill folders of the agents, and adds one line to their global rules so that the crew starts by itself.
// Usage: node tools/install.mjs [--check | --remove]
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const mode = process.argv[2] ?? '--install'
if (!['--install', '--check', '--remove'].includes(mode)) throw new Error(`Unknown option ${mode}. Use --check or --remove.`)
const source = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'skills')
const inHome = (file) => path.join(os.homedir(), file)
// Claude Code reads the first folder, Codex and OpenCode the second one.
const folders = ['.claude/skills', '.agents/skills'].map(inHome)
// OpenCode reads the rules of Claude Code, too.
const ruleFiles = ['.claude/CLAUDE.md', '.codex/AGENTS.md'].map(inHome)
const RULE =
  'Before you start a request of the user that is more than a quick question or a tiny edit, use the skill `crew`. Not if you are a delegate or subagent with a brief.'
const names = fs.readdirSync(source)
let faults = 0
const fault = (text) => {
  console.error(text)
  faults++
}

for (const name of names) {
  const text = fs.readFileSync(path.join(source, name, 'SKILL.md'), 'utf8')
  if (!new RegExp(`^---\\r?\\nname: ${name}\\r?\\ndescription: .{40,1024}\\r?\\n---`).test(text)) fault(`${name}: SKILL.md must start with its name and a description`)
}
if (faults) process.exit(1)

for (const name of names) {
  const skill = path.join(source, name)
  for (const folder of folders) {
    const link = path.join(folder, name)
    const stat = fs.lstatSync(link, { throwIfNoEntry: false })
    // Only links to this repository are ours. A real folder or a link to another place is never touched.
    const isOurs = !!stat?.isSymbolicLink() && path.resolve(folder, fs.readlinkSync(link)) === path.resolve(skill)
    if (stat && !isOurs) {
      fault(`${link}: something else has this name, left alone`)
      continue
    }
    if (mode === '--remove' && stat) fs.unlinkSync(link)
    if (mode === '--install' && !stat) {
      fs.mkdirSync(folder, { recursive: true })
      fs.symlinkSync(skill, link, 'junction')
    }
    report(link, fs.existsSync(link))
  }
}

for (const file of ruleFiles) {
  const text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : ''
  const has = text.split(/\r?\n/).includes(RULE)
  if (mode === '--install' && !has) {
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, text ? `${RULE}\n${text}` : `${RULE}\n`)
  }
  // Only our own line goes. Everything else in the file stays byte for byte.
  if (mode === '--remove' && has) fs.writeFileSync(file, text.replace(new RegExp(`${RULE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\r?\\n?`), ''))
  report(`${file} (rule)`, fs.existsSync(file) && fs.readFileSync(file, 'utf8').includes(RULE))
}
process.exitCode = faults ? 1 : 0

function report(place, isThere) {
  if (isThere === (mode === '--remove')) faults++
  console.log(`${place}: ${isThere ? 'installed' : 'not installed'}`)
}

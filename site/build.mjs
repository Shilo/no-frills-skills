#!/usr/bin/env node
// Builds the website from README.md. The README is the only source of its content, so a skill that is added there is on the site at once.
// It reads the shape of a section, not its name: the `###` parts that the table of skills links to are skills, the section with the install text comes last, and the last section that begins with links is the footer.
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { marked } from 'marked'
import { escape, headline, rich } from './src/rich.js'

const site = path.dirname(fileURLToPath(import.meta.url))
const root = path.dirname(site)
const dist = path.join(site, 'dist')
const read = (...parts) => fs.readFileSync(path.join(...parts), 'utf8')

const [owner, name] = JSON.parse(read(root, 'package.json')).repository.replace('github:', '').split('/')
const repo = `https://github.com/${owner}/${name}`
const home = `https://${owner.toLowerCase()}.github.io/${name}/`
const ui = JSON.parse(read(site, 'src/ui.json'))

// Every text gets a key that is made from the text itself. A changed text is a new key, so no language ever shows an old translation for it.
const texts = {}
function key(text) {
  const slug = text.toLowerCase().replace(/\]\([^)]*\)/g, '').match(/[a-z0-9]+/g)?.slice(0, 5).join('-') ?? 'text'
  const id = `${slug}-${createHash('sha256').update(text).digest('hex').slice(0, 6)}`
  texts[id] = text
  return `text.${id}`
}
const clean = (text) => text.replace(/\s*\n\s*/g, ' ').trim()
const html = (tag, text, attributes = '') => `<${tag}${attributes} data-t="${key(clean(text))}">${rich(clean(text), repo)}</${tag}>`
const slug = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-')

const { intro, sections } = parse(marked.lexer(read(root, 'README.md')))
// The table that links to the skills holds what each one gives you.
const parts = sections.flatMap((section) => section.skills).map((part) => slug(part.title))
const target = (row) => parts.find((id) => row[0].text.includes(`](#${id})`))
const gains = {}
for (const table of sections.flatMap((section) => section.body).filter((token) => token.type === 'table')) {
  for (const row of table.rows) {
    if (target(row)) gains[target(row)] = row[1]?.text
  }
}
// A section with other ### parts, such as questions and answers, holds no skills.
for (const section of sections) {
  if (section.skills.some((skill) => slug(skill.title) in gains)) continue
  section.body.push(...section.skills.flatMap((part) => [{ type: 'heading', text: part.title }, ...part.body]))
  section.skills = []
}
const skills = sections.flatMap((section) => section.skills)
if (!intro || !skills.length) throw new Error('README.md has no bold tagline, or no table that links to the ### parts of the skills. The site was not built.')

const isIndex = (section) => section.body.some((token) => token.type === 'table' && token.rows.every(target))
// The footer is the last section that begins with links.
const footer = sections.findLast((section) => section.body[0]?.type === 'paragraph' && section.body[0].text.startsWith('['))
const isLinks = (section) => section === footer

const [, tagline, about] = intro.match(/^\*\*(.+?)\*\*\s*(.*)$/s)
const withSkills = sections.filter((section) => section.skills.length)
const withCode = sections.filter((section) => section.body.some((token) => token.type === 'code'))
const installs = withCode.filter((section) => slug(section.title) === 'install')
if (!installs.length) installs.push(...withCode.slice(0, 1))
const others = sections.filter((section) => !section.skills.length && !installs.includes(section) && !isIndex(section) && !isLinks(section))
const installText = installs[0]?.body.find((token) => token.type === 'code').text

const page = read(site, 'src/index.html')
const values = {
  title: escape(`No Frills Skills: ${tagline}`),
  description: escape(clean(about)),
  home,
  repo,
  headline: `<h1 class="headline" id="headline" data-headline="${key(clean(tagline))}">${headline(clean(tagline))}</h1>`,
  about: html('p', about, ' class="about"'),
  install: installText ? `<a class="button" href="#${slug(installs[0].title)}" data-copy="${escape(installText)}"><span data-t="ui.copyInstall">${ui.copyInstall}</span></a>` : '',
  links: [
    ...skills.map((skill) => jump(skill, `<span translate="no">${escape(skill.title)}</span>`)),
    ...[...others, ...installs].map((section) => jump(section, html('span', section.title))),
  ].join('\n'),
  use: withSkills.map((section) => `<div id="${slug(section.title)}">${html('h2', section.title)}${section.body.map(block).join('')}</div>`).join('\n'),
  skills: skills.map(panel).join('\n'),
  sections: [
    ...others.map((section) => part(section, 'plain')),
    ...installs.map((section) => part(section, 'install')),
  ].join('\n'),
  footer: sections.filter(isLinks).flatMap((section) => section.body).map(block).join('\n'),
  icon: read(site, 'src/github.svg'),
}
for (const [id, text] of Object.entries(ui)) values[`ui.${id}`] = escape(text)

const result = page.replace(/\{\{([\w.]+)\}\}/g, (_, id) => {
  if (!(id in values)) throw new Error(`index.html asks for {{${id}}}, which does not exist.`)
  return values[id]
})

// en.json is made here. The other languages follow it, see src/locales/TRANSLATING.md.
const locales = path.join(site, 'src/locales')
fs.writeFileSync(path.join(locales, 'en.json'), `${JSON.stringify({ ui, text: texts }, null, 2)}\n`)

fs.rmSync(dist, { recursive: true, force: true })
const put = (from, to) => fs.cpSync(from, path.join(dist, to), { recursive: true })
const ids = fs.readdirSync(locales).filter((file) => file.endsWith('.json')).map((file) => file.slice(0, -5))
for (const id of ids) put(path.join(locales, `${id}.json`), `locales/${id}.json`)
for (const file of ['main.js', 'frills.js', 'rich.js', 'style.css']) put(path.join(site, 'src', file), file)
put(path.join(site, 'node_modules/whisper-i18n/index.js'), 'whisper/index.js')
put(path.join(site, 'node_modules/whisper-i18n/browser/index.js'), 'whisper/browser/index.js')
for (const range of ['latin', 'latin-ext']) put(path.join(site, `node_modules/@fontsource-variable/gabarito/files/gabarito-${range}-wght-normal.woff2`), `fonts/${range}.woff2`)
put(path.join(site, 'node_modules/@fontsource-variable/gabarito/LICENSE'), 'fonts/LICENSE')
for (const file of ['favicon.svg', 'preview.png', 'artwork/logo-dark.svg']) put(path.join(root, 'docs/brand', file), path.basename(file))
fs.writeFileSync(path.join(dist, 'index.html'), result.replace('"{locales}"', JSON.stringify(ids)))
console.log(`Built ${skills.length} skills (${skills.map((skill) => skill.title).join(', ')}) in ${ids.length} languages.`)

function parse(tokens) {
  const sections = []
  let intro = ''
  let section
  let skill
  let details
  for (const token of tokens) {
    if (token.type === 'space') continue
    if (token.type === 'heading' && token.depth === 2) {
      sections.push((section = { title: token.text, body: [], skills: [] }))
      skill = undefined
    }
    else if (token.type === 'heading' && token.depth === 3 && section) section.skills.push((skill = { title: token.text, body: [] }))
    else if (!section) intro ||= token.type === 'paragraph' && /^\*\*[^[\]]+\*\*/.test(token.text) ? token.text : ''
    else if (token.type === 'html') {
      const summary = token.text.match(/<summary>(.*?)<\/summary>/s)?.[1]
      const into = (skill ?? section).body
      if (summary) into.push((details = { type: 'details', summary: summary.replace(/<[^>]+>/g, ''), body: [] }))
      if (token.text.includes('</details>')) details = undefined
    } else (details ?? skill ?? section).body.push(token)
  }
  return { intro, sections }
}

// A button of the bar that leads to each section.
function jump({ title }, label) {
  return `<li><a href="#${slug(title)}">${label}<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="12"/><path d="M12 7v10m-4-4 4 4 4-4"/></svg></a></li>`
}

function part(section, kind) {
  return `<section class="${kind}" id="${slug(section.title)}"><div class="wrap">${html('h2', section.title)}<div class="body">${section.body.map(block).join('\n')}</div></div></section>`
}

function panel(skill) {
  const id = slug(skill.title)
  // The longest word decides how large the name can be.
  const longest = Math.max(...skill.title.split(/\s+/).map((word) => word.length))
  const isDemo = (token) => token.type === 'table' && token.header.length === 2 && token.rows.some(([cell]) => cell.text.startsWith('`'))
  const tables = skill.body.filter(isDemo)
  const rest = skill.body.filter((token) => !isDemo(token))
  const [first, ...notes] = rest
  return `<article class="skill" id="${id}"><div class="wrap">
<header><h3 translate="no" style="--letters:${longest}">${escape(skill.title)}<i class="period"></i></h3>${gains[id] ? html('p', gains[id], ' class="gain"') : ''}</header>
<div class="why">${first ? block(first) : ''}${notes.map(block).join('\n')}</div>
${tables.map(demo).join('\n')}
</div></article>`
}

// What the user types, drawn as the field that they type into. A cell without code is a field that stays empty.
function demo(table) {
  const [typed, happens] = table.header
  return `<div class="demo"><div class="labels">${html('span', typed.text)}${html('span', happens.text)}</div><ul>
${table.rows.map(([cell, ...result]) => {
    const code = cell.text.match(/^`([^`]+)`$/)?.[1]
    const field = code
      ? `<button class="field" type="button" data-copy="${escape(code)}"><span class="typed" lang="en" translate="no">${escape(code)}</span><span class="send" aria-hidden="true"></span><span class="hidden" data-t="ui.copy">${ui.copy}</span></button>`
      : `<div class="field empty">${html('span', cell.text, ' class="typed"')}<span class="send" aria-hidden="true"></span></div>`
    return `<li>${field}${result.map((item) => html('p', item.text)).join('')}</li>`
  }).join('\n')}
</ul></div>`
}

function block(token) {
  if (token.type === 'paragraph' || token.type === 'text') return html('p', token.text)
  if (token.type === 'heading') return html('h4', token.text)
  if (token.type === 'list') {
    const tag = token.ordered ? 'ol' : 'ul'
    return `<${tag}>${token.items.map(entry).join('')}</${tag}>`
  }
  if (token.type === 'code') return `<div class="code"><pre tabindex="0" lang="en" translate="no"><code>${escape(token.text)}</code></pre><button class="button" type="button" data-copy="${escape(token.text)}"><span data-t="ui.copy">${ui.copy}</span></button></div>`
  if (token.type === 'blockquote') return `<blockquote>${token.tokens.map(block).join('')}</blockquote>`
  if (token.type === 'table' && token.header.length > 2) {
    const row = (cells, tag) => `<tr>${cells.map((cell) => html(tag, cell.text)).join('')}</tr>`
    return `<div class="scroll"><table><thead>${row(token.header, 'th')}</thead><tbody>${token.rows.map((cells) => row(cells, 'td')).join('')}</tbody></table></div>`
  }
  if (token.type === 'table') return `<div class="lists">${token.header.map((head, column) => `<div>${html('h3', head.text)}<ul>${token.rows.map((row) => html('li', row[column].text)).join('')}</ul></div>`).join('')}</div>`
  if (token.type === 'details') return `<details>${html('summary', token.summary)}${token.body.map(block).join('')}</details>`
  return ''
}

// An entry of a list, which can hold a list of its own.
function entry(item) {
  const [first, ...more] = item.tokens.filter((token) => token.type !== 'space')
  return more.length ? `<li>${block(first)}${more.map(block).join('')}</li>` : html('li', item.text)
}

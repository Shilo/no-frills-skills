// The inline Markdown that the README uses, as HTML. The build and the browser share it, so a translation looks like the English text.
const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
export const escape = (text) => text.replace(/[&<>"]/g, (char) => escapes[char])

export function rich(text, repo) {
  const mark = /`([^`]+)`|\[((?:`[^`]*`|[^\]`])+)\]\(([^)\s]+)\)|\*\*(.+?)\*\*|\*([^*\s][^*]*)\*/g
  let html = ''
  let end = 0
  for (const { 0: all, 1: code, 2: label, 3: url, 4: bold, 5: italic, index } of text.matchAll(mark)) {
    html += escape(text.slice(end, index))
    if (code) html += `<code translate="no">${escape(code)}</code>`
    else if (url) html += `<a href="${escape(link(url, repo))}">${rich(label, repo)}</a>`
    else if (bold) html += `<strong>${rich(bold, repo)}</strong>`
    else html += `<em>${rich(italic, repo)}</em>`
    end = index + all.length
  }
  return html + escape(text.slice(end))
}

// A path of the repository leads to GitHub. An anchor stays on the page.
const link = (url, repo) => (/^(https?:|#)/.test(url) ? url : `${repo}/blob/main/${url}`)

// The headline ends with the blue period of the logo, in every language.
export const headline = (text) => {
  const words = escape(text.replace(/[.。]$/, ''))
  // The last word and the period stay on one line. Chinese and Japanese have no spaces, so there it is the last two characters.
  const last = /[\u3040-\u30ff\u3400-\u9fff]$/.test(words) ? /(..)$/ : /(\S+)$/
  return words.replace(last, '<span class="last">$1<i class="period"></i></span>')
}

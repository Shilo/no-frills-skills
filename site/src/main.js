import { createWhisper, localeName } from './whisper/index.js'
import { browser } from './whisper/browser/index.js'
import { frills } from './frills.js'
import { headline, rich } from './rich.js'

const { repo, locales } = window.site
const root = document.documentElement
const whisper = createWhisper()
const { t } = whisper
for (const id of locales) {
  whisper.registerLoader(id, () => fetch(`locales/${id}.json`).then((response) => (response.ok ? response.json() : Promise.reject(response.status))))
}
const language = browser(whisper, { persistKey: 'no-frills-language' })

const picker = document.querySelector('.language')
const menu = document.querySelector('#languages')
whisper.subscribe(render)
// A text without a translation is normal: it stays English until somebody translates it.
language.init({ fallback: 'en', onMissing() {} }).finally(() => {
  window.site.ready = true
  root.classList.remove('switching')
  picker.hidden = false
  document.fonts.ready.then(frills)
})

function render() {
  // t gives the key back while the English file is on its way. The page already has the English text then.
  const put = (element, id, write) => {
    const text = t(id)
    if (text !== id) write(element, text)
    // English inside another language keeps its own voice in a screen reader.
    if (whisper.missing[whisper.getLocale()]?.has(id)) element.lang = 'en'
    else element.removeAttribute('lang')
  }
  for (const element of document.querySelectorAll('[data-t]')) put(element, element.dataset.t, (e, text) => (e.innerHTML = rich(text, repo)))
  for (const element of document.querySelectorAll('[data-headline]')) {
    put(element, element.dataset.headline, (e, text) => {
      e.innerHTML = headline(text)
      document.title = `No Frills Skills: ${text}`
    })
  }
  for (const element of document.querySelectorAll('[data-t-label]')) {
    put(element, element.dataset.tLabel, (e, text) => {
      e.setAttribute('aria-label', text)
      e.title = text
    })
  }
  // The button names the language of the page. The menu says which one "Automatic" stands for.
  const locale = whisper.getLocale()
  picker.querySelector('.name').textContent = localeName(locale)
  picker.querySelector('.short').textContent = locale.slice(0, 2)
  const choice = language.getChoice() ?? ''
  const names = locales.map((id) => [id, localeName(id)]).sort(([, a], [, b]) => a.localeCompare(b))
  const automatic = `${t('ui.automatic')} (${localeName(language.detectLocale() || 'en')})`
  menu.replaceChildren(...[['', automatic], ...names].map(([id, label]) => {
    const option = document.createElement('button')
    option.type = 'button'
    option.value = id
    option.textContent = label
    if (id) option.lang = id
    if (id === choice) option.setAttribute('aria-current', 'true')
    return option
  }))
}

menu.addEventListener('click', ({ target }) => {
  const option = target.closest('button')
  if (!option) return
  menu.hidePopover()
  if (option.value) language.setLocale(option.value)
  else language.resetLocale()
})

// The bar marks the section on the screen and keeps its button in view.
const bar = document.querySelector('.bar ul')
const next = document.querySelector('.next')
const jumps = new Map([...bar.querySelectorAll('a')].map((link) => [document.getElementById(decodeURIComponent(link.hash.slice(1))), link]))
const watch = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    const link = jumps.get(target)
    if (!isIntersecting) link.removeAttribute('aria-current')
    else {
      link.setAttribute('aria-current', 'true')
      bar.scrollTo({ left: link.offsetLeft - (bar.clientWidth - link.offsetWidth) / 2 })
    }
  }
}, { rootMargin: '-35% 0px -65%' })
for (const section of jumps.keys()) watch.observe(section)

// With more sections than fit, a button moves the row on, and from its end back to the start.
const fits = () => {
  next.hidden = true
  next.hidden = bar.scrollWidth <= bar.clientWidth + 1
}
addEventListener('resize', fits)
whisper.subscribe(fits)
document.fonts.ready.then(fits)
next.addEventListener('click', () => {
  const isEnd = bar.scrollLeft + bar.clientWidth >= bar.scrollWidth - 2
  bar.scrollTo({ left: isEnd ? 0 : bar.scrollLeft + bar.clientWidth * 0.8 })
})

document.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-copy]')
  if (!button) return
  event.preventDefault()
  try {
    await navigator.clipboard.writeText(button.dataset.copy)
  } catch {
    // Without the clipboard, the link leads to the text.
    if (button.hash) location.hash = button.hash
    return
  }
  const done = t('ui.copied')
  document.querySelector('#status').textContent = done
  button.dataset.copied = done
  clearTimeout(button.timer)
  button.timer = setTimeout(() => {
    delete button.dataset.copied
    document.querySelector('#status').textContent = ''
  }, 1600)
})

// The page begins with a frilled hem. It is smoothed flat, and its one blue piece drops down as the period of the headline.
export async function frills() {
  const root = document.documentElement
  if (!root.classList.contains('frilled')) return
  const stage = document.querySelector('#stage')
  const period = document.querySelector('#headline .period').getBoundingClientRect()
  const area = stage.getBoundingClientRect()
  const size = Math.max(period.width, 26)
  const center = period.left + period.width / 2 - area.left
  const fall = period.top + period.height / 2 - area.top - size * 0.15

  const hem = document.createElement('div')
  hem.className = 'hem'
  const drop = document.createElement('div')
  drop.className = 'drop'
  for (const element of [hem, drop]) {
    element.style.setProperty('--size', `${size}px`)
    element.style.setProperty('--left', `${center - size / 2}px`)
    stage.append(element)
  }

  const small = period.width / size
  hem.animate({ transform: ['none', 'scaleY(0)'] }, { delay: 800, duration: 650, easing: 'cubic-bezier(.6, 0, .2, 1)', fill: 'both' })
  const landing = drop.animate([
    { transform: 'none', easing: 'cubic-bezier(.55, 0, .9, .6)' },
    { transform: `translateY(${fall}px) scale(${small})`, offset: 0.6, easing: 'ease-out' },
    { transform: `translateY(${fall - size * 0.7}px) scale(${small})`, offset: 0.78, easing: 'ease-in' },
    { transform: `translateY(${fall}px) scale(${small})` },
  ], { delay: 1000, duration: 850, fill: 'both' })
  addEventListener('resize', () => landing.finish(), { once: true })
  await landing.finished
  root.classList.remove('frilled')
  hem.remove()
  drop.remove()
}

// Keep the exercise mounted while its reference page is visible.
export function createReader(pages, lesson, root) {
  const [button, panel] = [
    root.querySelector('#reference'),
    root.querySelector('#reader'),
  ]
  const layout = root.closest('.layout')
  const viewport = panel.querySelector('.page-window')
  const image = viewport.querySelector('img')
  const close = panel.querySelector('[data-close]')
  const zoom = panel.querySelector('[data-zoom]')
  const tabs = panel.querySelector('.page-tabs')
  let stepPage,
    selected,
    enlarged = false

  function enlarge(on) {
    enlarged = on
    viewport.classList.toggle('enlarged', on)
    zoom.textContent = on ? 'Fit page' : 'Zoom in'
    zoom.setAttribute('aria-pressed', on)
    viewport.scrollTo(0, 0)
  }
  function showPage(number) {
    const entry = lesson.pages.find(([pdf]) => pdf === number)
    if (!entry || selected === number) return
    const [pdf, printed, section] = entry
    selected = number
    const title = 'PDF ' + pdf + ' · Print ' + printed
    const src = 'data:image/jpeg;base64,' + pages[number]
    button.querySelector('img').src = src
    button.querySelector('small').textContent = title
    image.src = src
    image.alt = 'Workbook page ' + printed + ' — ' + section
    panel.querySelector('.page-heading').textContent = section
    panel.querySelector('.page-title').textContent = title
    tabs
      .querySelectorAll('button')
      .forEach((el) =>
        el.setAttribute('aria-pressed', +el.dataset.number === pdf),
      )
    viewport.scrollTo(0, 0)
  }
  function toggle(on) {
    layout.classList.toggle('compare', on)
    panel.hidden = !on
    button.setAttribute('aria-expanded', on)
    if (on) {
      close.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    } else button.focus({ preventScroll: true })
  }
  for (const [pdf, printed, title] of lesson.pages) {
    const tab = document.createElement('button')
    tab.dataset.number = pdf
    tab.textContent = 'PDF ' + pdf
    tab.title = title + ' · Print ' + printed
    tab.onclick = () => showPage(pdf)
    tabs.append(tab)
  }
  button.onclick = () => toggle(true)
  close.onclick = () => toggle(false)
  zoom.onclick = image.onclick = () => enlarge(!enlarged)
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') toggle(false)
  })
  // A manual page choice lasts until the lesson moves to a different source.
  function setPage(number) {
    if (number === null) {
      stepPage = undefined
      showPage(lesson.pages[0][0])
      return
    }
    if (stepPage === number) return
    stepPage = number
    showPage(number)
  }
  setPage(lesson.pages[0][0])
  return setPage
}

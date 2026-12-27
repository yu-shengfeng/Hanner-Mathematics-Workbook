import { createReader } from './reader.js'
const $ = (s) => document.querySelector(s)
const icons = {
  book: 'M3 4Q8 3 12 6Q16 3 21 4V19Q16 18 12 21Q8 18 3 19ZM12 6V21',
  reset: 'M3 10A9 9 0 1 1 5 18M3 4V10H9',
  right: 'M9 5L16 12L9 19',
  left: 'M15 5L8 12L15 19',
  check: 'M4 12L9 17L20 6',
  pen: 'M4 20L5 15L17 3L21 7L9 19ZM14 6L18 10',
}
function icon(name) {
  return (
    '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    icons[name] +
    '"/></svg>'
  )
}
function read(k) {
  try {
    return localStorage.getItem('hanner.v1.' + k)
  } catch {
    return null
  }
}
function save(k, v) {
  try {
    localStorage.setItem('hanner.v1.' + k, v)
  } catch {}
}
export default function start(mounts, pages, lessons, single) {
  const hosted = location.pathname.startsWith('/books/g8/')
  const home = single && hosted ? '/?book=g8' : '#' + lessons[0].id
  const done = new Set(
    lessons.filter((l) => read(l.id) === 'yes').map((l) => l.id),
  )
  let cleanup, i, active, setPage
  $('#app').innerHTML = `
    <header class="mast"><div class="rail">
      <a href="${home}" class="brand"><svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true"><path fill="#007965" d="M2 32L13 4H21L10 32ZM16 32L27 4H35L24 32Z"/><path fill="#f5b846" d="M2 14H27L24 22H2Z"/></svg>Hannah</a>
      <span class="bookname">Mathematics Lab</span>
      <div class="chapterIndex"></div>
      ${hosted?'<a class="shelf-link" href="/?book=g8">← All books</a>':''}
    </div></header>
    <div class="layout${single ? ' single' : ''}">
      ${single ? '' : '<aside><div class="contents"><b>Contents</b><span id="tally"></span></div><div id="meter"></div><nav aria-label="Lessons"></nav></aside>'}
      <main></main>
    </div>`
  function progress() {
    if (single) return
    $('#tally').textContent = done.size + ' / ' + lessons.length
    $('#meter').innerHTML = lessons
      .map((l) => '<i class="' + (done.has(l.id) ? 'filled' : '') + '"></i>')
      .join('')
    $('nav').innerHTML = lessons
      .map((l, j) => {
        const num = l.folder.slice(0, 2)
        return (
          (j === 0 || lessons[j - 1].chapter !== l.chapter
            ? `<div class="chapter"><span>${num}</span>${l.chapter}</div>`
            : '') +
          `<a href="#${l.id}" ${j === i ? 'aria-current="page"' : ''}><span>${l.label}</span>${done.has(l.id) ? icon('check') : icon('right')}</a>`
        )
      })
      .join('')
  }
  function mount() {
    if (typeof cleanup === 'function') cleanup()
    $('#activity').innerHTML = '<div id="stage"></div><div id="controls"></div>'
    cleanup = mounts[i]({
      stage: $('#stage'),
      controls: $('#controls'),
      setPage,
    })
  }
  function render() {
    i = Math.max(
      0,
      lessons.findIndex((l) => l.id === location.hash.slice(1)),
    )
    $('.layout').classList.remove('compare')
    active = lessons[i]
    document.title = active.label + ' · Hannah'
    $('.chapterIndex').textContent =
      single ? active.chapter : 'Activity ' + (i + 1) + ' of ' + lessons.length
    progress()
    $('main').innerHTML = `
      <div class="byline"><span>${active.ref.startsWith('Ch.') ? '' : '§ '}${active.ref}</span> ${active.activity}</div>
      <div class="heading"><h1>${active.title}</h1><button id="reset">${icon('reset')} Reset</button></div>
      <div class="paper"><section id="activity" aria-label="Interactive figure"></section>
        <div class="notes">
          <button id="reference" aria-controls="reader" aria-expanded="false"><img alt=""><span><span class="eyebrow">WORKBOOK</span><b>View original page ↗</b><small></small></span></button>
          <p>${active.goal}</p>
          <section id="quiz"><h2>${icon('pen')} Quick check</h2>
          <p>${active.quiz}</p>
          ${active.options.map((v, n) => `<button class="option"><b>${'ABC'[n]}</b>${v}</button>`).join('')}
          <div id="feedback" role="status"></div></section>
        </div>
        <section id="reader" hidden aria-label="Original workbook pages">
          <div class="reader-actions">${icon('book')}<span class="page-heading"></span><button data-zoom>Zoom in</button><button data-close>Close ✕</button></div>
          <div class="page-window" tabindex="0"><img alt=""></div>
          <div class="reader-foot"><div class="page-tabs"></div><span class="page-title"></span></div>
        </section>
      </div>`
    if (!single) $('main').insertAdjacentHTML('beforeend', `
      <footer>${i ? '<a href="#' + lessons[i - 1].id + '">' + icon('left') + 'Previous</a>' : '<span></span>'}
      <a href="#${lessons[(i + 1) % lessons.length].id}">${i === lessons.length - 1 ? 'Back to first lesson' : 'Next lesson'}${icon('right')}</a></footer>`)
    setPage = createReader(pages, active, $('main'))
    mount()
    const buttons = $('#quiz').querySelectorAll('.option')
    function clear() {
      buttons.forEach((b) => {
        b.classList.remove('right', 'wrong')
        b.setAttribute('aria-pressed', 'false')
      })
      $('#feedback').innerHTML = ''
    }
    buttons.forEach(
      (b, j) =>
        (b.onclick = () => {
          clear()
          const ok = active.answer === j
          b.classList.add(ok ? 'right' : 'wrong')
          b.setAttribute('aria-pressed', 'true')
          $('#feedback').innerHTML =
            '<b>' +
            (ok ? 'Correct. ' : 'Try again. ') +
            '</b>' +
            (ok ? active.why : active.hint)
          if (ok) {
            done.add(active.id)
            save(active.id, 'yes')
            progress()
          }
        }),
    )
    $('#reset').onclick = () => {
      setPage(null)
      mount()
      clear()
    }
    window.scrollTo(0, 0)
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#reader').hidden)
      $('#reader [data-close]').click()
  })
  if (!single) window.addEventListener('hashchange', render)
  render()
}

// Workbook §1.1.2, WXYZ activity (PDF 96) and Example 6(a) (PDF 97).
export default function mount({ stage, controls, setPage }) {
  const inks = ['#007965', '#3567c5', '#b3451b', '#885800']
  const tints = ['#c1eddf', '#d6e4ff', '#ffdfd0', '#ffedb5']
  const labels = ['ac', 'ad', 'bc', 'bd']
  const origin = [94, 62],
    width = 448,
    height = 206
  let [cutX, cutY] = [268, 120]
  let step = 0,
    revealed = new Set([0]),
    dragging = false
  const svgNS = 'http://www.w3.org/2000/svg'
  const scene = document.createElementNS(svgNS, 'svg')
  scene.setAttribute('viewBox', '0 0 660 400')
  scene.setAttribute('aria-label', 'WXYZ area model')
  scene.style.cssText =
    'display:block;width:100%;height:100%;font-family:Georgia,serif;user-select:none'
  stage.replaceChildren(scene)

  const steps = [
    'Drag the centre and click the three missing areas.',
    'Add the four areas. Which two share the width a?',
    'WX = a + b and XY = c + d. Set k = c + d.',
    'Replace k by c + d and expand each product.',
    'Example 6(a) · Match the four products to the rectangles.',
    'Combine the two terms in p. The p² term stays separate.',
  ]
  controls.innerHTML = `<div class="row">
    <button type="button" data-prev>← Back</button>
    <span data-count style="font-variant-numeric:tabular-nums"></span>
    <button type="button" class="primary" data-next></button>
    <button type="button" data-example>Example 6(a)</button>
  </div>
  <div class="row" data-variable hidden style="margin-top:8px">
    <label>p = <b>4</b> <input type="range" min="1" max="7" value="4" style="vertical-align:middle" aria-label="Length p"></label>
    <output aria-live="polite"></output>
  </div><p aria-live="polite"></p>`
  const prev = controls.querySelector('[data-prev]')
  const next = controls.querySelector('[data-next]')
  const example = controls.querySelector('[data-example]')
  const variable = controls.querySelector('[data-variable]')
  const pSlider = variable.querySelector('input')
  pSlider.oninput = () => render()
  function render() {
    const isExample = step >= 4
    // Both p segments must use the same scale. The identity holds even beyond the positive lengths shown.
    variable.hidden = !isExample
    const p = pSlider.valueAsNumber
    const scale = 270 / (p + 5)
    const w = isExample ? scale * (p + 2) : width,
      h = isExample ? 270 : height
    const u = isExample ? scale * p : cutX,
      v = isExample ? scale * p : cutY
    const [x, y] = isExample ? [310 - w / 2, 49] : origin
    if (isExample) {
      variable.querySelector('b').textContent = p
      variable.querySelector('output').textContent =
        p +
        2 +
        ' × ' +
        (p + 5) +
        ' = ' +
        p * p +
        ' + ' +
        5 * p +
        ' + ' +
        2 * p +
        ' + 10 = ' +
        (p + 2) * (p + 5)
    }
    const [a, b, c, d] = isExample ? ['p', '2', 'p', '5'] : ['a', 'b', 'c', 'd']
    const terms = isExample ? ['p²', '5p', '2p', '10'] : labels
    const text = (cx, cy, str, size = 25, col = '#172b38', italic = true) =>
      `<text x="${cx}" y="${cy}" text-anchor="middle" fill="${col}" font-size="${size}" font-style="${italic ? 'italic' : 'normal'}">${str}</text>`
    const line = (x1, y1, x2, y2) =>
      `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#526877" stroke-width="1.5" />`
    const rectangles = [
      [0, 0, u, v],
      [0, v, u, h - v],
      [u, 0, w - u, v],
      [u, v, w - u, h - v],
    ]
    let result = rectangles
      .map(([left, top, rw, rh], i) => {
        const known = step > 0 || revealed.has(i)
        const muted = step === 5 && (i === 0 || i === 3)
        const active = !known
          ? `role="button" tabindex="0" data-id="${i}" aria-label="Reveal ${[a, a, b, b][i]} times ${[c, d, c, d][i]}" style="cursor:pointer"`
          : ''
        const fontSize = isExample ? Math.min(29, rw * 0.53) : 33
        return `<g ${active}>
        <rect x="${x + left}" y="${y + top}" width="${rw}" height="${rh}"
          fill="${muted ? '#f0f3f5' : tints[i]}" stroke="#fff" stroke-width="3"/>
        ${text(x + left + rw / 2, y + top + rh / 2 + fontSize * 0.33, known ? terms[i] : '?', fontSize, muted ? '#687d87' : inks[i], !isExample || i !== 3)}
      </g>`
      })
      .join('')
    result += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#294553" stroke-width="2"/>`
    result +=
      line(x, y - 8, x + w, y - 8) + line(x + w + 8, y, x + w + 8, y + h)
    for (const i of [x, x + u, x + w]) result += line(i, y - 14, i, y - 3)
    for (const j of [y, y + v, y + h])
      result += line(x + w + 3, j, x + w + 14, j)
    result +=
      text(x + u / 2, y - 17, a) +
      text(x + u + (w - u) / 2, y - 17, b) +
      text(x + w + 29, y + v / 2 + 7, c) +
      text(x + w + 29, y + v + (h - v) / 2 + 7, d)
    if (!isExample) {
      result +=
        text(x - 19, y + 6, 'W', 21) +
        text(x + w + 26, y + 6, 'X', 21) +
        text(x + w + 26, y + h + 9, 'Y', 21) +
        text(x - 19, y + h + 9, 'Z', 21)
      result += `<g tabindex="0" role="button" aria-label="Move the split with the arrow keys" data-handle
        transform="translate(${x + u} ${y + v})" style="cursor:move;">
        <circle r="28" fill="transparent"/><circle r="17" fill="#172b38" stroke="#fff" stroke-width="3"/>
        <path d="M-10 0H10 M0-10V10 M-7-3L-10 0L-7 3 M7-3L10 0L7 3 M-3-7L0-10L3-7 M-3 7L0 10L3 7" stroke="#fff" fill="none" stroke-width="1.5" stroke-linecap="round"/></g>`
    }
    const add = terms
      .map(
        (term, i) =>
          `${i ? ' + ' : ''}<tspan fill="${inks[i]}">${term}</tspan>`,
      )
      .join('')
    const maths = [
      ['Area of WXYZ = ?', ''],
      [add, ''],
      ['(a + b)(c + d) = (a + b)k', '= ak + bk'],
      ['a(c + d) + b(c + d)', '= ' + add],
      ['(p + 2)(p + 5) = ' + add, ''],
      [
        'p² + <tspan fill="#3567c5">5p</tspan> + <tspan fill="#b3451b">2p</tspan> + 10 = p² + 7p + 10',
        '',
      ],
    ][step]
    result += text(
      330,
      isExample ? 371 : maths[1] ? 321 : 344,
      maths[0],
      isExample ? 28 : 31,
    )
    if (maths[1]) result += text(330, 365, maths[1], 31)
    scene.innerHTML = result
  }
  function update() {
    setPage(step >= 4 ? 97 : 96)
    render()
    prev.disabled = step === 0
    controls.querySelector('[data-count]').textContent =
      step + 1 + ' / ' + steps.length
    next.textContent =
      [
        'Show areas',
        'Whole area',
        'Expand',
        'Example 6(a)',
        'Simplify',
        'Replay',
      ][step] + ' →'
    example.style.display = step >= 3 ? 'none' : ''
    controls.querySelector('p').textContent = steps[step]
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if ([1, 3, 4].includes(step)) {
      // Let a copy of each product travel into the matching position in the sum.
      const sources = scene.querySelectorAll('g > text')
      if (step === 3)
        scene
          .querySelector(':scope > text:nth-last-of-type(2)')
          .animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 220,
            delay: 1070,
            fill: 'backwards',
          })
      scene.querySelectorAll('tspan').forEach((term, i) => {
        const from = sources[i].getBBox(),
          to = term.getBBox()
        const dx = from.x + from.width / 2 - to.x - to.width / 2
        const dy = from.y + from.height / 2 - to.y - to.height / 2
        const ghost = document.createElementNS(svgNS, 'text')
        ghost.setAttribute(
          'font-size',
          term.parentElement.getAttribute('font-size'),
        )
        ghost.setAttribute('font-style', 'italic')
        ghost.setAttribute('x', term.getStartPositionOfChar(0).x)
        ghost.setAttribute('y', term.getStartPositionOfChar(0).y)
        ghost.setAttribute('fill', term.getAttribute('fill'))
        ghost.setAttribute('aria-hidden', 'true')
        ghost.style.pointerEvents = 'none'
        ghost.textContent = term.textContent
        scene.appendChild(ghost)
        const duration = 500,
          delay = i * 190
        term.animate([{ opacity: 0 }, { opacity: 0 }], {
          duration: duration + delay,
        })
        ghost.animate(
          [
            { transform: 'translate(' + dx + 'px,' + dy + 'px)', opacity: 0 },
            { opacity: 1, offset: 0.2 },
            { transform: 'translate(0,0)', opacity: 1 },
          ],
          { duration, delay, easing: 'ease-in-out', fill: 'backwards' },
        ).onfinish = () => ghost.remove()
      })
    } else if (step) {
      scene.querySelector(':scope > text:last-of-type').animate(
        [
          { opacity: 0, transform: 'translateY(10px)' },
          { opacity: 1, transform: 'translateY(0px)' },
        ],
        { duration: 320 },
      )
    }
  }
  prev.onclick = () => {
    if (step > 0) {
      step--
      if (!step) revealed = new Set([0])
      update()
    }
  }
  next.onclick = () => {
    step = (step + 1) % steps.length
    if (!step) revealed = new Set([0])
    update()
  }
  example.onclick = () => {
    step = 4
    update()
  }
  function reveal(el) {
    revealed.add(+el.dataset.id)
    if (revealed.size === 4) step = 1
    update()
  }
  scene.onclick = (e) => {
    const tile = e.target.closest('[data-id]')
    if (tile) reveal(tile)
  }
  function move(x, y) {
    cutX = Math.max(99, Math.min(width - 99, x))
    cutY = Math.max(66, Math.min(height - 66, y))
    render()
  }
  scene.onpointerdown = (e) => {
    if (!e.target.closest('[data-handle]')) return
    e.preventDefault()
    dragging = true
    scene.setPointerCapture(e.pointerId)
  }
  scene.onpointermove = (e) => {
    if (!dragging) return
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      scene.getScreenCTM().inverse(),
    )
    move(p.x - origin[0], p.y - origin[1])
  }
  scene.onlostpointercapture =
    scene.onpointerup =
    scene.onpointercancel =
      () => {
        dragging = false
      }
  scene.onkeydown = (e) => {
    if (e.target.hasAttribute('data-id') && ['Enter', ' '].includes(e.key)) {
      e.preventDefault()
      reveal(e.target)
      ;(scene.querySelector('[data-id]') || next).focus()
    }
    if (!e.target.hasAttribute('data-handle')) return
    const dir = {
      ArrowUp: [0, -8],
      ArrowDown: [0, 8],
      ArrowLeft: [-8, 0],
      ArrowRight: [8, 0],
    }[e.key]
    if (dir) {
      e.preventDefault()
      move(cutX + dir[0], cutY + dir[1])
      scene.querySelector('[data-handle]').focus()
    }
  }
  update()
  return () => {
    scene.remove()
    controls.replaceChildren()
  }
}

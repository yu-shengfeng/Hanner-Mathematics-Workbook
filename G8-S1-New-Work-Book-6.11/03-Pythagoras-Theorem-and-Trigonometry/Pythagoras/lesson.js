// Workbook PDF 222–223, printed pp. 94–95. Coordinates use cm, with y down.
// The right angle is (0,0). Keeping b > a makes AB and EF hit the same
// edges as in the book. C becomes a different vertex of the new square
// for each of pieces ii–v, so the only motions needed are rigid motions.
const colours = ['#a6e2cd', '#ffd090', '#b6d4ff', '#f6ac9c', '#cfc5f5']
const ids = ['i', 'ii', 'iii', 'iv', 'v']
const ink = '#172b38',
  teal = '#007965',
  orange = '#d45225'
const str = (points) => points.map((p) => p.join(',')).join(' ')
const clamp = (x) => Math.min(1, Math.max(0, x))
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const label = (x, y, s, size = 19, fill = ink) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle" dominant-baseline="central">${s}</text>`

export default function mount({ stage, controls, setPage }) {
  let frame,
    running = false,
    progress = 0,
    a = 3,
    b = 4
  let puzzle = false,
    drag = null,
    targets = [],
    placed = new Set()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  stage.innerHTML =
    '<svg viewBox="0 0 660 400" style="width:100%;height:100%;display:block" role="group" aria-label="Squares on the sides of a right triangle. Five pieces rearrange onto the hypotenuse."></svg>'
  const svg = stage.firstChild
  controls.innerHTML = `
    <div class="row" data-playback>
      <button data-back aria-label="Previous step" style="min-width:40px;font-size:19px;padding:5px">‹</button>
      <button data-play class="primary">Play proof</button>
      <button data-next aria-label="Next step" style="min-width:40px;font-size:19px;padding:5px">›</button>
      <input aria-label="Proof progress" data-progress style="flex:1;min-width:80px" type="range" min="0" max="4" step="0.01" value="0">
      <strong data-count></strong>
      <button data-puzzle>Try puzzle</button>
    </div>
    <p data-caption aria-live="polite" style="margin-bottom:12px"></p>
    <div class="row">
      <label style="display:flex;align-items:center;gap:8px;flex:1;min-width:135px;white-space:nowrap"><b data-a></b>
        <input aria-label="Leg a in cm" data-short type="range" min="2" max="3" step=".5" value="3" style="min-width:52px;width:100%"></label>
      <label style="display:flex;align-items:center;gap:8px;flex:1;min-width:135px;white-space:nowrap"><b data-b></b>
        <input aria-label="Leg b in cm" data-long type="range" min="4" max="5" step=".5" value="4" style="min-width:52px;width:100%"></label>
      <button data-book>3 × 4 cm</button>
    </div>`
  const get = (k) => controls.querySelector('[data-' + k + ']')
  const captions = [
    'Draw one square on each leg. Compare their areas.',
    'Mark C where the diagonals of the larger square meet.',
    'Through C, draw AB parallel to the hypotenuse and EF perpendicular to it.',
    'Cut along AB and EF. Slide the five pieces into the new square. Watch pieces (ii) and (v) turn a quarter turn.',
    'Sliding or rotating a piece preserves its area. The five pieces fill the new square with no gaps or overlaps, so a² + b² = c².',
  ]
  let previous = -1
  function draw() {
    const n = progress >= 4 ? 4 : Math.min(3, Math.floor(progress + 0.001))
    setPage(n >= 2 ? 223 : 222)
    const split = ease((progress - 2.55) / 0.45),
      t = clamp(progress - 3)
    const h = (b - a) / 2,
      u = b / 2
    const O = [0, 0],
      P = [0, -a],
      Q = [b, 0],
      R = [a, -a - b],
      S = [a + b, -b]
    const A = [0, h],
      B = [b, b - h],
      C = [u, u],
      E = [b - h, 0],
      F = [h, b]
    const target = [P, R, S, Q]
    const pieces = [
      [[[-a, -a], P, O, [-a, 0]], [-a / 2, -a / 2], [u + a / 2, -u - a / 2], 0],
      [[O, E, C, A], C, P, 90],
      [[A, C, F, [0, b]], C, S, 0],
      [[F, C, B, [b, b]], C, R, 0],
      [[E, Q, B, C], C, Q, -90],
    ]
    // Zoom out to show the destination, then in again when it is filled.
    const zoomIn = ease((t - 0.88) / 0.12)
    const scale =
      ((1 - split + zoomIn) * 318) / (a + b) +
      ((split - zoomIn) * 323) / (a + 2 * b)
    const centreX = h + (u - h) * split + (a / 2) * zoomIn
    const centreY = h + (-a / 2 - h) * split - u * zoomIn
    const k = 1 / scale
    const path = (points, fill, stroke = ink, width = 1.6, extra = '') =>
      `<polygon points="${str(points)}" fill="${fill}" stroke="${stroke}" stroke-width="${width * k}" stroke-linejoin="round" ${extra}/>`
    const line = (p, q, stroke = ink, dashes = '') =>
      `<polyline points="${str([p, q])}" fill="none" stroke="${stroke}" stroke-width="${1.8 * k}" stroke-dasharray="${dashes}"/>`
    const txt = (x, y, s, size = 18, fill) => label(x, y, s, size * k, fill)
    const dashed = `${6 * k} ${5 * k}`
    let art = path([P, O, Q], '#ffffff', ink, 2)
    art += path(
      [O, [12 * k, 0], [12 * k, -12 * k], [0, -12 * k]],
      'none',
      ink,
      1.4,
    )
    art += txt(0.22 * a, -a * 0.56, a, 16) + txt(b * 0.46, -0.2 * a, b, 16)
    if (!split) art += txt(u + 9 * k, -a / 2 - 15 * k, 'c', 21, teal)
    if (split < 1) {
      art +=
        path(pieces[0][0], colours[0]) + path([O, Q, [b, b], [0, b]], '#ffdfb1')
      if (!split) art += txt(-a / 2, -a / 2, a * a + ' cm²', 21, teal)
      if (progress < 1) art += txt(u, u, b * b + ' cm²', 22, ink)
      if (progress >= 1 && progress < 2)
        art +=
          line(O, [b, b], '#88592b', dashed) +
          line(Q, [0, b], '#88592b', dashed)
      if (progress >= 2 && !split) {
        art += line(A, B, orange, dashed) + line(E, F, orange, dashed)
        for (const [p, dx, dy, s] of [
          [A, -15, 0, 'A'],
          [B, 15, 0, 'B'],
          [E, 0, -14, 'E'],
          [F, 0, 15, 'F'],
        ])
          art += txt(p[0] + dx * k, p[1] + dy * k, s, 18, orange)
        const theta = (Math.atan2(a, b) * 180) / Math.PI
        art += `<path transform="translate(${C}) rotate(${theta}) scale(${k})" d="M13 0 V-13 H0" stroke="${ink}" stroke-width="1.5" fill="none"/>`
      }
      if (progress >= 1 && !split)
        art +=
          `<circle cx="${u}" cy="${u}" r="${4 * k}" fill="${ink}"/>` +
          txt(u, u + 19 * k, 'C')
    }
    if (split > 0) {
      art += `<g opacity="${split}">`
      art += path(target, '#edf6f2', teal, 2, `stroke-dasharray="${dashed}"`)
      const tiles = pieces.map(([points, pivot, end, turn], i) => {
        const f = puzzle ? Number(placed.has(i)) : ease((t - i * 0.15) / 0.28)
        const pos = pivot.map((x, j) => x + (end[j] - x) * f)
        const cx = points.reduce((v, p) => v + p[0], 0) / 4,
          cy = points.reduce((v, p) => v + p[1], 0) / 4
        const targetX =
          end[0] + (turn ? (-(cy - pivot[1]) * turn) / 90 : cx - pivot[0])
        const targetY =
          end[1] + (turn ? ((cx - pivot[0]) * turn) / 90 : cy - pivot[1])
        targets[i] = [
          205 + (targetX - centreX) * scale,
          200 + (targetY - centreY) * scale,
        ]
        if (puzzle && !f) {
          art += `<g transform="translate(${end}) rotate(${turn}) translate(${-pivot[0]} ${-pivot[1]})">${path(points, 'none', teal, 1.2, `stroke-dasharray="${dashed}"`)}</g>`
          art += txt(targetX, targetY, '(' + ids[i] + ')', 17, teal)
        }
        const handle =
          puzzle && !f
            ? `data-piece="${i}" tabindex="0" role="button" aria-label="Place piece ${ids[i]}" style="cursor:grab;"`
            : ''
        return [
          f > 0 && f < 1 ? 1 : 0,
          `<g ${handle} transform="translate(${pos}) rotate(${turn * f}) translate(${-pivot[0]} ${-pivot[1]})">
          ${path(points, colours[i], ink, 1.5)}
          <g transform="translate(${cx} ${cy}) rotate(${-turn * f})">${txt(0, 0, '(' + ids[i] + ')', 17)}</g></g>`,
        ]
      })
      art +=
        tiles
          .sort((x, y) => x[0] - y[0])
          .map((p) => p[1])
          .join('') + '</g>'
    }
    const lines = [
      ['a² + b²', a + '² + ' + b + '²', '(' + a * a + ' + ' + b * b + ') cm²'],
      ['C', 'Centre of the', 'larger square'],
      ['AB ∥ c', 'EF ⟂ c', 'AB ⟂ EF'],
      puzzle
        ? [placed.size + ' / 5', 'Match the', 'labels']
        : ['5 pieces', '1 small square', '4 equal parts'],
      [
        'a² + b² = c²',
        a * a + ' + ' + b * b + ' = ' + (a * a + b * b),
        'c ' +
          (Number.isInteger(Math.hypot(a, b)) ? '= ' : '≈ ') +
          Number(Math.hypot(a, b).toFixed(2)) +
          ' cm',
      ],
    ][n]
    svg.innerHTML = `<g font-family="Georgia,serif" fill="${ink}">
      <g transform="translate(205 200) scale(${scale}) translate(${-centreX} ${-centreY})">${art}</g>
      ${'<path d="M407 118V282" stroke="#cbded9" stroke-width="1.5"/>' + label(530, 148, lines[0], 34, teal) + label(530, 204, lines[1], 25) + label(530, 244, lines[2], 24)}
      </g>`
    get('progress').value = progress
    get('count').textContent = Math.min(4, n + 1) + ' / 4'
    get('back').disabled = progress === 0
    get('next').disabled = progress === 4
    get('puzzle').textContent = puzzle ? 'Exit puzzle' : 'Try puzzle'
    get('play').textContent = running
      ? 'Pause'
      : progress === 4
        ? 'Replay'
        : progress > 0
          ? 'Play'
          : 'Play proof'
    get('a').textContent = 'a = ' + a
    get('b').textContent = 'b = ' + b
    if (previous !== n || puzzle) {
      get('caption').textContent = puzzle
        ? 'Drag a piece to its label or click it to snap it into place. Pieces (ii) and (v) turn automatically. Does turning change their area?'
        : captions[n]
      previous = n
    }
  }
  function stop() {
    running = false
    cancelAnimationFrame(frame)
  }
  function seek(v) {
    stop()
    previous = -1
    puzzle = false
    drag = null
    progress = Math.max(0, Math.min(4, v))
    draw()
  }
  get('puzzle').onclick = () => {
    if (puzzle) return seek(3)
    stop()
    placed.clear()
    progress = 3
    puzzle = true
    draw()
  }
  const point = (e) =>
    new DOMPoint(e.clientX, e.clientY).matrixTransform(
      svg.getScreenCTM().inverse(),
    )
  function place(i) {
    placed.add(i)
    if (placed.size === 5) seek(4)
    else draw()
  }
  svg.onkeydown = (e) => {
    const g = e.target.closest('[data-piece]')
    if (g && ['Enter', ' '].includes(e.key)) {
      e.preventDefault()
      place(+g.dataset.piece)
      ;(svg.querySelector('[data-piece]') || get('puzzle')).focus()
    }
  }
  svg.onpointerdown = (e) => {
    const g = e.target.closest('[data-piece]')
    if (!g || drag) return
    e.preventDefault()
    svg.setPointerCapture(e.pointerId)
    drag = {
      start: point(e),
      g,
      id: e.pointerId,
      transform: g.getAttribute('transform'),
    }
    g.parentNode.appendChild(g)
  }
  svg.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return
    const p = point(e),
      scale = 323 / (a + 2 * b)
    const dx = (p.x - drag.start.x) / scale,
      dy = (p.y - drag.start.y) / scale
    drag.g.setAttribute(
      'transform',
      'translate(' + dx + ' ' + dy + ') ' + drag.transform,
    )
  }
  svg.onpointerup = (e) => {
    if (drag?.id !== e.pointerId) return
    const p = point(e),
      i = +drag.g.dataset.piece,
      [x, y] = targets[i]
    const tap = Math.hypot(p.x - drag.start.x, p.y - drag.start.y) < 7
    drag = null
    if (tap || Math.hypot(p.x - x, p.y - y) < 32) place(i)
    else {
      draw()
      get('caption').textContent =
        'Try dropping piece (' +
        ids[i] +
        ') directly on its matching label, or click it once.'
    }
  }
  svg.onpointercancel = () => {
    drag = null
    draw()
  }
  get('back').onclick = () => seek(Math.ceil(progress) - 1)
  get('next').onclick = () => seek(Math.floor(progress) + 1)
  get('progress').oninput = (e) => seek(+e.target.value)
  get('short').oninput = (e) => {
    a = +e.target.value
    draw()
  }
  get('long').oninput = (e) => {
    b = +e.target.value
    draw()
  }
  get('book').onclick = () => {
    get('short').value = a = 3
    get('long').value = b = 4
    draw()
  }
  get('play').onclick = () => {
    if (puzzle) seek(3)
    if (running) {
      seek(progress)
      return
    }
    if (progress === 4) progress = 0
    running = true
    let last = performance.now()
    function tick(now) {
      const delta = Math.max(0, now - last)
      last = now
      progress = Math.min(4, progress + delta / (progress < 3 ? 2050 : 5800))
      if (progress === 4) stop()
      if (!reduced || Math.floor(progress) !== previous || progress === 4)
        draw()
      if (running) frame = requestAnimationFrame(tick)
    }
    draw()
    frame = requestAnimationFrame(tick)
  }
  draw()
  return stop
}

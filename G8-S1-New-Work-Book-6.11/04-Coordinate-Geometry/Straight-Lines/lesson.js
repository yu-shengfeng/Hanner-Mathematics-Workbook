// PDF 17–18 and 21. Exploratory controls start at the exact printed examples.
export function equation(m, c) {
  const term =
    m === 0
      ? ''
      : m === 1
        ? 'x'
        : m === -1
          ? '−x'
          : String(m).replace('-', '−') + 'x'
  return (
    'y = ' +
    (term
      ? term + (c === 0 ? '' : (c > 0 ? ' + ' : ' − ') + Math.abs(c))
      : String(c).replace('-', '−'))
  )
}
export const values = (x) => [x + 5, 0.5 * x + 15]
export default function mount({ stage, controls, setPage }) {
  let m = 2,
    c = 1,
    x = 10,
    mode = 0
  const green = '#007965',
    blue = '#3567c5',
    orange = '#c14921',
    ink = '#172b38'
  stage.innerHTML =
    '<svg viewBox="0 0 660 400" aria-label="Graph on coordinate axes" role="img"></svg>'
  const svg = stage.firstChild
  controls.innerHTML = `
    <div class="row" data-tabs><button>Slope &amp; intercept</button><button>Find the intersection</button></div>
    <div class="row" style="margin-top:12px" data-sliders></div>
    <p aria-live="polite"></p>`
  const tabs = controls.querySelectorAll('button'),
    sliders = controls.querySelector('[data-sliders]')
  const text = (a, b, t, col = ink, size = 17, anchor = 'middle') =>
    `<text x="${a}" y="${b}" fill="${col}" font-size="${size}" text-anchor="${anchor}">${t}</text>`
  const line = (a, b, d, e, col, w = 1, dash = '') =>
    `<line x1="${a}" y1="${b}" x2="${d}" y2="${e}" stroke="${col}" stroke-width="${w}" stroke-dasharray="${dash}"/>`
  function draw() {
    const scale = mode ? 8 : 32,
      ox = mode ? 80 : 210,
      oy = mode ? 345 : 200
    const X = (v) => ox + v * scale,
      Y = (v) => oy - v * scale
    let pic =
      '<defs><clipPath id="graph"><rect x="30" y="20" width="360" height="360"/></clipPath></defs>'
    for (let j = -5; j <= (mode ? 35 : 5); j += mode ? 5 : 1) {
      pic +=
        line(X(j), 20, X(j), 380, '#dce6e2') +
        line(30, Y(j), 390, Y(j), '#dce6e2')
      if (j)
        pic +=
          text(X(j), oy + 20, j, '#526875', 15) +
          text(ox - 8, Y(j) + 5, j, '#526875', 15, 'end')
    }
    pic +=
      line(30, oy, 394, oy, ink, 2) +
      line(ox, 380, ox, 15, ink, 2) +
      text(405, oy + 5, 'x') +
      text(ox + 14, 19, 'y') +
      text(ox - 12, oy + 18, 0, ink, 14)
    function plot(k, b, color, dash = '') {
      return (
        '<g clip-path="url(#graph)">' +
        line(
          X(-10),
          Y(-10 * k + b),
          X(45),
          Y(45 * k + b),
          color,
          dash ? 2.6 : 4,
          dash,
        ) +
        '</g>'
      )
    }
    const dot = (a, b, r, col) =>
      `<circle cx="${X(a)}" cy="${Y(b)}" r="${r}" fill="${col}" stroke="white" stroke-width="2"/>`
    const note = controls.querySelector('p')
    if (!mode) {
      pic +=
        plot(2, 0, ink, '7 4') +
        plot(2, -1, orange, '7 4') +
        plot(m, c, blue) +
        dot(0, c, 6, blue)
      pic +=
        text(435, 85, 'YOUR LINE', blue, 15, 'start') +
        text(435, 123, equation(m, c), blue, 26, 'start')
      pic += text(435, 157, 'y-intercept  (0, ' + c + ')', ink, 19, 'start')
      pic +=
        text(435, 228, 'REFERENCE LINES', '#526875', 15, 'start') +
        text(435, 263, 'y = 2x', ink, 22, 'start') +
        text(435, 302, 'y = 2x − 1', orange, 22, 'start')
      const explanation =
        m === 2
          ? c === 0 || c === -1
            ? 'The blue line covers one reference line exactly.'
            : 'All three gradients are 2. Change c to move the blue line vertically.'
          : m === 0
            ? 'Zero gradient makes a horizontal line.'
            : m < 0
              ? 'A negative gradient slopes down to the right.'
              : 'A positive gradient slopes up to the right.'
      note.textContent = explanation
    } else {
      const [a, b] = values(x)
      pic +=
        plot(1, 5, orange) +
        plot(0.5, 15, blue) +
        line(X(x), oy, X(x), Y(Math.max(a, b)), green, 2, '4 3')
      for (const [v, col] of [
        [a, orange],
        [b, blue],
      ])
        pic += line(ox, Y(v), X(x), Y(v), col, 1.5, '4 3') + dot(x, v, 6, col)
      if (a === b) pic += dot(x, a, 8, green)
      pic +=
        text(435, 88, 'x = ' + x, ink, 26, 'start') +
        text(435, 147, 'x + 5 = ' + a, orange, 21, 'start') +
        text(435, 190, '0.5x + 15 = ' + b, blue, 21, 'start')
      pic +=
        text(
          435,
          265,
          a === b ? 'Intersection' : 'Vertical gap',
          green,
          18,
          'start',
        ) +
        text(
          435,
          304,
          a === b ? '(20, 25)' : Math.abs(a - b),
          green,
          28,
          'start',
        )
      note.innerHTML =
        a === b
          ? 'Both lines pass through (20, 25). Move x to compare their heights.'
          : 'Drag the vertical guide until the gap is zero. Both equations must give the same y for the same x.'
    }
    if (!mode) {
      // A one-unit horizontal step makes the vertical change equal to m.
      const run = Math.abs(c + m) <= 5 ? 1 : -1,
        start = run === 1 ? 0 : -1
      const y = c + m * start
      pic +=
        line(X(start), Y(y), X(start + 1), Y(y), green, 3) +
        line(X(start + 1), Y(y), X(start + 1), Y(y + m), green, 3)
      pic += dot(start === 0 ? 1 : -1, c + m * run, 5, green)
      pic += text(435, 359, 'Run 1, rise ' + m, green, 19, 'start')
    }
    svg.innerHTML = pic
    svg.setAttribute(
      'aria-label',
      mode
        ? 'At x = ' + x + ', the two heights are ' + values(x).join(' and ')
        : equation(m, c),
    )
  }
  function show(n) {
    mode = n
    setPage(mode ? 21 : 18)
    svg.style.cursor = mode ? 'ew-resize' : 'default'
    tabs.forEach((t, j) => {
      t.classList.toggle('primary', j === n)
      t.setAttribute('aria-pressed', j === n)
    })
    sliders.replaceChildren()
    function range(key, val, min, max, step, update) {
      const label = document.createElement('label')
      label.style =
        'display:flex;align-items:center;gap:10px;flex:1;min-width:135px'
      label.innerHTML = `<b style="min-width:61px">${key} = <output>${val}</output></b><input aria-label="${key}" type="range" value="${val}" min="${min}" max="${max}" step="${step}" style="width:100%;min-width:50px">`
      label.querySelector('input').oninput = (e) => {
        label.querySelector('output').value = e.target.value
        update(+e.target.value)
        draw()
      }
      sliders.append(label)
    }
    if (mode) range('x', x, 0, 30, 1, (v) => (x = v))
    else {
      range('m', m, -3, 3, 0.5, (v) => {
        m = v
        setPage(17)
      })
      range('c', c, -4, 4, 1, (v) => {
        c = v
        setPage(18)
      })
    }
    draw()
  }
  tabs.forEach((t, i) => (t.onclick = () => show(i)))
  let drag = false
  function move(e) {
    if (!drag || !mode) return
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      svg.getScreenCTM().inverse(),
    )
    const input = sliders.querySelector('input')
    input.value = Math.round((p.x - 80) / 8)
    input.dispatchEvent(new Event('input'))
  }
  svg.onpointerdown = (e) => {
    if (!mode) return
    svg.setPointerCapture(e.pointerId)
    drag = true
    move(e)
  }
  svg.onpointermove = move
  svg.onlostpointercapture = () => (drag = false)
  show(0)
}

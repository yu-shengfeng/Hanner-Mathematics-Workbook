// PDF 26, print 27. Round with largest remainders to avoid a 179.9° display.
export function measure(points) {
  const geometry = points.map(([x, y], i) => {
    const bearing = ([a, b]) => Math.atan2(b - y, a - x)
    const start = bearing(points[(i + 2) % 3]),
      end = bearing(points[(i + 1) % 3])
    const turn = Math.atan2(Math.sin(end - start), Math.cos(end - start))
    const units = (Math.abs(turn) * 1800) / Math.PI
    return { start, turn, units, value: Math.floor(units) }
  })
  const remaining = 1800 - geometry.reduce((n, a) => n + a.value, 0)
  const ranked = [...geometry].sort(
    (a, b) => b.units - b.value - (a.units - a.value),
  )
  for (let j = 0; j < remaining; j++) ranked[j].value++
  return geometry
}
export default function mount({ stage, controls, setPage }) {
  const p = [
    [245, 67],
    [90, 276],
    [560, 276],
  ]
  const colors = ['#007965', '#3567c5', '#c14921']
  let dragging = null
  stage.innerHTML =
    '<svg viewBox="0 0 660 400" role="group" aria-label="Triangle ABC, drag each vertex or use arrow keys" style=";user-select:none"><g></g></svg>'
  const svg = stage.firstChild
  const handles = p.map((_, i) => {
    const g = document.createElementNS(svg.namespaceURI, 'g')
    g.setAttribute('tabindex', 0)
    g.setAttribute('aria-label', 'Move vertex ' + 'ABC'[i] + ' with arrow keys')
    g.style.cursor = 'grab'
    g.innerHTML = `<circle r="23" fill="transparent"/><circle r="11" stroke="white" stroke-width="3" fill="${colors[i]}"/><circle r="3" fill="white"/>`
    svg.append(g)
    g.onpointerdown = (e) => {
      dragging = i
      svg.setPointerCapture(e.pointerId)
    }
    g.onkeydown = (e) => {
      const d = {
        ArrowLeft: [-6, 0],
        ArrowRight: [6, 0],
        ArrowDown: [0, 6],
        ArrowUp: [0, -6],
      }[e.key]
      if (d) {
        e.preventDefault()
        move(i, p[i][0] + d[0], p[i][1] + d[1])
      }
    }
    return g
  })
  controls.innerHTML = `<div class="row"><button class="primary">Bring the angles together</button><button>Right triangle</button><button>Obtuse triangle</button></div>
    <p aria-live="polite"></p>`
  const [add, right, obtuse] = controls.querySelectorAll('button')
  let sum = false,
    t = 0,
    frame
  function join(on) {
    cancelAnimationFrame(frame)
    sum = on
    setPage(on ? 25 : 26)
    add.textContent = on ? 'Separate angles' : 'Bring the angles together'
    const from = t,
      now = performance.now(),
      duration = matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 0
        : 950
    function tick(time) {
      const u = duration ? Math.min(1, Math.max(0, (time - now) / duration)) : 1
      t = from + (Number(on) - from) * u * u * (3 - 2 * u)
      draw()
      if (u < 1) frame = requestAnimationFrame(tick)
    }
    tick(now)
  }
  add.onclick = () => join(!sum)
  right.onclick = () => {
    p.splice(0, 3, [136, 55], [136, 273], [535, 273])
    draw()
  }
  obtuse.onclick = () => {
    p.splice(0, 3, [275, 146], [90, 269], [558, 269])
    draw()
  }
  function move(i, x, y) {
    const next = p.slice()
    next[i] = [Math.max(42, Math.min(618, x)), Math.max(45, Math.min(278, y))]
    const [[u, v], [a, b], [c, d]] = next
    if ((b - v) * (c - u) - (a - u) * (d - v) < 11000) return
    if (
      next.some(
        ([x, y], i) =>
          Math.hypot(x - next[(i + 1) % 3][0], y - next[(i + 1) % 3][1]) < 98,
      )
    )
      return
    p[i] = next[i]
    draw()
  }
  svg.onpointermove = (e) => {
    if (dragging === null) return
    const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      svg.getScreenCTM().inverse(),
    )
    move(dragging, x, y)
  }
  svg.onlostpointercapture = () => (dragging = null)
  function draw() {
    const angles = measure(p)
    controls.querySelector('p').textContent = sum
      ? 'The three corners form a straight angle. Choose another triangle and see how the three sectors change while the sum stays at 180°.'
      : 'Drag any vertex. Can you predict the sum? Angles are shown to one decimal place.'
    let startAngle = Math.PI,
      pieces = ''
    let out = `<polygon points="${p.join(' ')}" fill="#d7f1e9" opacity="${1 - t}" fill-opacity=".65" stroke="#172b38" stroke-linejoin="round" stroke-width="2.6"/>`
    angles.forEach(({ start, turn, value }, i) => {
      const [x, y] = p[i],
        col = colors[i]
      const point = (t, r) => [x + r * Math.cos(t), y + r * Math.sin(t)]
      const [tx, ty] = point(start + turn / 2, -27)
      handles[i].style.visibility = t > 0 ? 'hidden' : 'visible'
      handles[i].setAttribute('transform', `translate(${x},${y})`)
      const destination = turn > 0 ? startAngle : startAngle + Math.abs(turn)
      const rotation = Math.atan2(
        Math.sin(destination - start),
        Math.cos(destination - start),
      )
      startAngle += Math.abs(turn)
      pieces += `<g transform="translate(${x + (330 - x) * t},${y + (240 - y) * t}) rotate(${(rotation * t * 180) / Math.PI}) scale(${1 + 2.3 * t}) translate(${-x},${-y})"><path d="M${x} ${y} L${point(start, 43)} A43 43 0 0 ${turn > 0 ? 1 : 0} ${point(start + turn, 43)}Z" fill="${col}" fill-opacity=".28" stroke="${col}" stroke-width="${2 / (1 + 2.3 * t)}"/></g>`
      out += `<text opacity="${1 - t}" x="${tx}" y="${ty + 7}" font-size="22" font-style="italic" font-family="Georgia" fill="${col}" text-anchor="middle">${'ABC'[i]}</text>
      <text x="${100 + i * 145}" y="333" text-anchor="middle" fill="${col}" font-size="17">∠${['CAB', 'ABC', 'BCA'][i]}</text>
      <text x="${100 + i * 145}" y="370" text-anchor="middle" fill="${col}" font-size="27">${(value / 10).toFixed(1)}°</text>
      <text x="${174 + i * 145}" y="369" text-anchor="middle" fill="#526875" font-size="25">${i === 2 ? '=' : '+'}</text>`
    })
    if (t > 0)
      pieces +=
        '<g opacity="' +
        t +
        '"><path stroke="#172b38" stroke-width="2" d="M164 240H496"/><text x="330" y="68" font-size="22" fill="#172b38" text-anchor="middle">One straight angle</text></g>'
    svg.firstChild.innerHTML =
      out +
      pieces +
      `<text x="551" y="370" text-anchor="middle" fill="#172b38" font-size="32">${t === 1 ? angles.reduce((s, a) => s + a.value, 0) / 10 + '°' : '?'}</text>`
  }
  draw()
  return () => cancelAnimationFrame(frame)
}

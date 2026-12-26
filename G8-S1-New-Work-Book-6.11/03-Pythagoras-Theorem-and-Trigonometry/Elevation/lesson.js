import * as THREE from 'three'
import { SVGRenderer } from 'three/examples/jsm/renderers/SVGRenderer.js'

// Orthographic diorama. A single measurement plane at z = 0 contains
// the two observers, their horizontal rays and the entire line of sight.
function landscape(scene, useFlatColor) {
  const cube = new THREE.BoxGeometry()
  const foliage = new THREE.IcosahedronGeometry(1, 0)
  const round = new THREE.CylinderGeometry(1, 1, 1, 28)
  const paints = new Map()
  const group = (parent, x, y, z) => {
    const g = new THREE.Group()
    g.position.set(x, y, z)
    parent.add(g)
    return g
  }
  function put(parent, x, y, z, w, h, d, color, shape = cube) {
    if (!paints.has(color))
      paints.set(
        color,
        useFlatColor
          ? new THREE.MeshBasicMaterial({ color })
          : new THREE.MeshLambertMaterial({ color, flatShading: true }),
      )
    const m = new THREE.Mesh(shape, paints.get(color))
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    parent.add(m)
    return m
  }
  function rod(parent, from, to, width, color) {
    const a = new THREE.Vector3(...from),
      b = new THREE.Vector3(...to)
    const v = b.clone().sub(a)
    const m = put(
      parent,
      ...a.lerp(b, 0.5).toArray(),
      width,
      v.length(),
      width,
      color,
    )
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize())
  }
  const land = group(scene, 0, 60, 0)
  put(land, 330, -6, 0, 300, 8, 106, 0x98bea9, round)
  put(land, 330, -1.5, 0, 300, 3, 106, 0xc3ddbf, round)
  put(land, 324, 0.5, 28, 206, 1, 18, 0xf6e5bf, round)
  for (const [x, z, r] of [
    [75, -22, 17],
    [108, -41, 22],
    [169, -61, 26],
    [205, -52, 14],
    [290, -73, 19],
    [380, -56, 22],
    [409, -51, 18],
    [586, -35, 16],
    [601, -16, 19],
    [592, 11, 14],
    [123, 36, 11],
    [389, 48, 10],
  ]) {
    put(land, x, 9, z, 4, 22, 4, 0x815236)
    put(land, x, 2 * r, z, r, 1.48 * r, r, x % 2 ? 0x60ac80 : 0x27856d, foliage)
    put(land, x + 4, 0.7, z, r, 1, 0.64 * r, 0x9abf96, round)
  }
  const house = group(land, 0, 0, 0)
  put(house, 0, 2, 0, 84, 4, 65, 0xb59a81)
  put(house, 0, 24, 0, 76, 42, 55, 0xffdfa3)
  put(house, 0, 20, 29, 16, 33, 4, 0x2f766c)
  put(house, 3, 19, 31.5, 2, 2, 2, 0xffcf67)
  put(house, 0, 3, 34, 24, 4, 9, 0xffeed3)
  for (const s of [-1, 1]) {
    put(house, s * 23, 24, 28, 17, 20, 3, 0xfff7dc)
    put(house, s * 23, 24, 30, 13, 16, 1, 0x386488)
    put(house, s * 23, 24, 31, 1, 16, 1, 0xfaf3dd)
    put(house, s * 23, 24, 31, 13, 1, 1, 0xfaf3dd)
    put(house, s * 38, 26, 0, 2, 16, 14, 0x386488)
    put(house, s * 20, 58, 0, 54, 6, 68, 0xd95835).rotation.z =
      -s * Math.atan(0.72)
  }
  put(house, 0, 45, 0, 43, 43, 54, 0xffe9aa).rotation.z = Math.PI / 4
  put(house, -23, 67, -9, 11, 28, 11, 0xb94e38)
  put(house, -23, 82, -9, 15, 4, 15, 0xd36c42)
  put(house, 0, 54, 28, 6, 2, 6, 0x395971, round).rotation.x = Math.PI / 2
  // A faceted, four-sided lattice tower with two platforms and a spire.
  const tower = group(land, 520, 0, 0)
  const iron = 0x224656,
    shade = 0x3f6d75
  const rings = [
    [0, 62],
    [32, 44],
    [64, 31],
    [96, 21],
    [128, 14],
    [172, 9],
    [210, 6],
    [230, 5],
  ]
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      for (let n = 1; n < rings.length; n++) {
        const [y, r] = rings[n - 1],
          [v, s] = rings[n]
        rod(tower, [i * r, y, j * r], [i * s, v, j * s], n < 4 ? 6 : 4, iron)
        if (n > 1) {
          rod(tower, [i * r, y, j * r], [-i * s, v, j * s], 2.5, shade)
          rod(tower, [i * r, y, j * r], [i * s, v, -j * s], 2.5, shade)
        }
      }
      put(tower, i * 62, 2, j * 62, 16, 5, 16, 0x938475)
      for (let k = 0; k < 8; k++) {
        const p = (t) => [
          i * 59 * Math.sin(t),
          54 * Math.cos(t),
          j * (62 - 30 * Math.cos(t)),
        ]
        rod(
          tower,
          p((k * Math.PI) / 16),
          p(((k + 1) * Math.PI) / 16),
          3.5,
          iron,
        )
      }
    }
  for (const [y, r] of [
    [64, 40],
    [116, 24],
    [227, 11],
  ]) {
    put(tower, 0, y, 0, r * 2, 7, r * 2, iron)
    put(tower, 0, y + 4, 0, r * 2, 2, r * 2, 0xe7af5d)
  }
  put(tower, 0, 235, 0, 13, 11, 13, iron)
  put(tower, 0, 251, 0, 3, 22, 3, iron)
  return {
    house,
    clear() {
      ;[cube, foliage, round].forEach((g) => g.dispose())
      paints.forEach((m) => m.dispose())
    },
  }
}

export default function mount({ stage, controls, setPage }) {
  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-330, 330, 200, -200, 1, 2000)
  const light = new THREE.DirectionalLight(0xfff6e6, 2.05)
  light.position.set(-240, 510, 350)
  scene.add(light, new THREE.HemisphereLight(0xfffeff, 0xcce2f2, 1.86))
  let renderer
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2', {
      antialias: true,
      alpha: true,
    })
    if (!context) throw Error('SVG mode')
    renderer = new THREE.WebGLRenderer({
      canvas,
      context,
      alpha: true,
      antialias: true,
    })
    renderer.setPixelRatio(2)
  } catch {
    renderer = new SVGRenderer()
    renderer.setPrecision(2)
    renderer.setClearColor(0xffffff, 0)
  }
  const { house, clear } = landscape(scene, !renderer.isWebGLRenderer)
  renderer.setSize(660, 400)
  const layer = renderer.domElement
  const overlay = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  overlay.setAttribute('viewBox', '0 0 660 400')
  for (const el of [layer, overlay])
    el.style.cssText =
      'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  const wrap = document.createElement('div')
  wrap.style.cssText = 'position:absolute;inset:0;cursor:grab;user-select:none'
  wrap.setAttribute('role', 'img')
  wrap.append(layer, overlay)
  stage.replaceChildren(wrap)
  const h = 322 - 84 // Model units from eye level to the tip of the tower.
  controls.innerHTML = `
    <div class="row" style="gap:8px">
      <button data-mode>Side view</button>
      <span>Distance</span>
      <div class="row" style="gap:3px">
        <button data-less aria-label="Decrease distance by one unit" style="width:36px">−</button>
        <input type="range" aria-label="Horizontal distance in model units" min="195" max="380" value="320" step="1" style="width:clamp(108px,19vw,195px)">
        <button data-more aria-label="Increase distance by one unit" style="width:36px">+</button>
      </div>
      <output style="color:#007965;font-weight:700;font-variant-numeric:tabular-nums"></output>
    </div>
    <p data-tip></p>
    <p data-model style="font-variant-numeric:tabular-nums"></p>
    <p style="margin-bottom:12px"><strong>Make both angles 45°.</strong> <span data-reason role="status"></span></p>
    <details><summary style="cursor:pointer;font-weight:600">From the picture to an equation · p. 14</summary>
      <ol style="margin-bottom:0;padding-left:22px">
        <li>In side view, draw a vertical from the tower tip to the lower horizontal.</li>
        <li>From the house, the opposite side is the height difference <i>h</i>. The adjacent side is the horizontal distance <i>d</i>.</li>
        <li>Use tangent to relate these two sides.</li>
        <li>Write tan θ = h/d.</li>
        <li>Find θ using inverse tangent in degree mode. <span data-solve></span></li>
      </ol>
    </details>`
  const details = controls.querySelector('details')
  details.ontoggle = () => setPage(details.open ? 14 : 13)
  const button = controls.querySelector('[data-mode]'),
    slider = controls.querySelector('input'),
    output = controls.querySelector('output')
  const less = controls.querySelector('[data-less]'),
    more = controls.querySelector('[data-more]')
  const solve = controls.querySelector('[data-solve]'),
    model = controls.querySelector('[data-model]'),
    reason = controls.querySelector('[data-reason]')
  let yaw = 0.33,
    pitch = 0.22,
    side = false,
    animation = 0
  const blue = '#3567c5',
    green = '#007965',
    ink = '#172b38',
    orange = '#c6451e'
  function draw() {
    const d = Number(slider.value),
      x = 520 - d,
      angle = d === h ? '45' : ((Math.atan2(h, d) * 180) / Math.PI).toFixed(1)
    house.position.x = x - 51
    camera.position.set(
      330 + 920 * Math.sin(yaw) * Math.cos(pitch),
      196 + 920 * Math.sin(pitch),
      920 * Math.cos(yaw) * Math.cos(pitch),
    )
    camera.lookAt(330, 196, 0)
    renderer.render(scene, camera)
    layer.style.background = 'transparent'
    function point(x, y) {
      const v = new THREE.Vector3(x, y, 0).project(camera)
      return [330 * (1 + v.x), 200 * (1 - v.y)]
    }
    const [a, b] = point(x, 84),
      [u, v] = point(520, 322)
    const phi = Math.atan2(b - v, u - a)
    const [left, top] = point(48, 322),
      [right, bottom] = point(612, 84)
    const az = Math.atan2(bottom - b, right - a)
    const label = (x, y, s, color, anchor = 'middle', size = 17) =>
      `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" stroke="#fffef9" stroke-width="5" paint-order="stroke" stroke-linejoin="round" style="font:600 ${size}px system-ui,sans-serif">${s}</text>`
    const arc = (X, Y, sign, color) => {
      const radius = 51
      return `<path d="M${X},${Y}l${sign * radius * Math.cos(az)},${sign * radius * Math.sin(az)} A${radius} ${radius} 0 0 0 ${X + sign * radius * Math.cos(phi)} ${Y - sign * radius * Math.sin(phi)}Z" fill="${color}" fill-opacity=".17" stroke="${color}" stroke-width="2"/>`
    }
    const flat = Math.abs(pitch) < 0.001 && Math.abs(yaw) < 0.001
    const mid = (a + u) / 2,
      high = (b + v) / 2
    overlay.innerHTML = `
      <path d="M${left} ${top}L${u} ${v} M${a} ${b}L${right} ${bottom}" stroke="${ink}" stroke-width="2.4" fill="none" stroke-dasharray="10 7"/>
      ${arc(a, b, 1, green)}${arc(u, v, -1, orange)}
      <path d="M${a},${b}L${u},${v}" stroke="${blue}" stroke-width="3" fill="none"/>
      <g transform="translate(${mid},${high}) rotate(${(-phi * 180) / Math.PI})">${label(0, -9, 'Line of sight', blue)}</g>
      <circle cx="${a}" cy="${b}" r="5" stroke="white" stroke-width="2" fill="${green}"/>
      <circle cx="${u}" cy="${v}" r="5" stroke="white" stroke-width="2" fill="${orange}"/>
      ${label(u - 24, v - 15, 'Depression' + (flat ? '  ' + angle + '°' : ''), orange, 'end', 19)}
      ${label(a + 14, b + 29, 'Elevation' + (flat ? '  ' + angle + '°' : ''), green, 'start', 19)}
      ${
        flat
          ? `<path d="M${u} ${v}V${b} M${u - 16} ${b}v-16h16" stroke="${ink}" stroke-width="2" fill="none" stroke-dasharray="5 4"/>
        ${label(u + 20, (v + b) / 2, 'h = ' + h, ink, 'start')}${label((u + a) / 2, b - 9, 'd = ' + d, ink)}`
          : ''
      }`
    wrap.setAttribute(
      'aria-label',
      `The house and tower share one line of sight. Elevation and depression are both ${angle} degrees in this model.`,
    )
    if (slider.dataset.shown === slider.value) return
    slider.dataset.shown = slider.value
    less.disabled = d === Number(slider.min)
    more.disabled = d === Number(slider.max)
    output.textContent = 'θ ' + (d === h ? '=' : '≈') + ' ' + angle + '°'
    model.textContent = `In model units, h = ${h} and d = ${d}. So tan θ = ${h}/${d} ${d === h ? '= 1' : '≈ ' + (h / d).toFixed(3)}.`
    solve.textContent = `θ = tan⁻¹(${h}/${d}) ${d === h ? '=' : '≈'} ${angle}°.`
    reason.style.color = d === h ? green : ink
    reason.textContent =
      d === h
        ? 'You got it! Equal legs give h/d = 1, so the elevation is 45°. The parallel horizontals make the depression angle match.'
        : d > h
          ? 'The distance exceeds the rise, so h/d < 1. Move closer to steepen the line of sight.'
          : 'The rise exceeds the distance, so h/d > 1. Move farther away to flatten the line of sight.'
  }
  function instructions() {
    button.textContent = side ? '3D view' : 'Side view'
    controls.querySelector('[data-tip]').textContent = side
      ? 'The line of sight crosses two parallel horizontals. The marked angles are equal alternate interior angles.'
      : 'Drag to rotate. Switch to side view to see the right triangle and both angles.'
  }
  button.onclick = () => {
    drag = null
    cancelAnimationFrame(animation)
    side = !side
    wrap.style.cursor = side ? 'default' : 'grab'
    instructions()
    const y = yaw,
      p = pitch,
      start = performance.now()
    const move = (t) => {
      const f = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 1
        : Math.max(0, Math.min(1, (t - start) / 460))
      const k = f * f * (3 - 2 * f)
      yaw = y * (1 - k) + (side ? 0 : 0.33) * k
      pitch = p * (1 - k) + (side ? 0 : 0.22) * k
      draw()
      if (f < 1) animation = requestAnimationFrame(move)
    }
    animation = requestAnimationFrame(move)
  }
  less.onclick = () => {
    slider.stepDown()
    draw()
  }
  more.onclick = () => {
    slider.stepUp()
    draw()
  }
  slider.oninput = draw
  let drag
  wrap.onpointerdown = (e) => {
    if (side) return
    cancelAnimationFrame(animation)
    wrap.setPointerCapture(e.pointerId)
    wrap.style.cursor = 'grabbing'
    pitch = 0.22
    drag = { start: e.clientX, yaw }
  }
  wrap.onpointermove = (e) => {
    if (!drag) return
    yaw = Math.max(
      -0.7,
      Math.min(
        0.7,
        drag.yaw + ((e.clientX - drag.start) * 2) / wrap.clientWidth,
      ),
    )
    draw()
  }
  wrap.onlostpointercapture = () => {
    drag = null
    wrap.style.cursor = 'grab'
  }
  instructions()
  draw()
  return () => {
    cancelAnimationFrame(animation)
    clear()
    renderer.dispose?.()
    renderer.forceContextLoss?.()
  }
}

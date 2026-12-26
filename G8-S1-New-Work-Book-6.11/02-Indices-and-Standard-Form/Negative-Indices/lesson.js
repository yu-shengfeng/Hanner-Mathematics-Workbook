// Workbook §2.3, PDF 169–170. The three pairs cancel from the right.
export default function mount({ stage, controls, setPage }) {
  const ink = '#172b38',
    teal = '#007965',
    rust = '#d45225',
    blue = '#3567c5'
  const steps = [
    'Write both powers as products. How many pairs can cancel?',
    'Divide the numerator and denominator by 6.',
    'Cancel one more pair of sixes.',
    'All three pairs cancel. The numerator becomes 1.',
    'Two factors of 6 remain below the fraction bar.',
    'Subtract the indices. Both methods give the same value.',
    'Use the same reasoning for x² ÷ x³, with x ≠ 0.',
    'For any nonzero base, move a negative power across the fraction bar and change the sign of its index.',
  ]
  const examples = [
    ['a⁻⁵', '1', 'a⁵', 'Only a is raised to −5.'],
    ['2b⁻⁵', '2', 'b⁵', 'The coefficient 2 stays in the numerator.'],
    ['t⁻⁴ × t³ = t⁻¹', '1', 't', 'Add the indices. −4 + 3 = −1.'],
    ['p⁴ ÷ p⁹ = p⁻⁵', '1', 'p⁵', 'Subtract the indices. 4 − 9 = −5.'],
    ['3(x²)⁻³ = 3x⁻⁶', '3', 'x⁶', 'The 3 is outside the brackets.'],
    [
      '(3x²)⁻³ = 3⁻³x⁻⁶',
      '1',
      '27x⁶',
      'The 3 is inside the brackets. Its cube is 27.',
    ],
  ]
  let step = 0,
    timer,
    ex = null
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 660 400')
  svg.setAttribute('role', 'img')
  svg.style.cssText =
    'display:block;width:100%;height:100%;font-family:Georgia,serif'
  stage.replaceChildren(svg)
  const txt = (x, y, s, size = 35, col = ink, italic = false) =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${col}" font-style="${italic ? 'italic' : 'normal'}">${s}</text>`
  const fraction = (x, y, w, num, den, col = teal, size = 43) =>
    txt(x, y - 15, num, size, col) +
    `<path d="M${x - w / 2} ${y}h${w}" stroke="${col}" stroke-width="2.5"/>` +
    txt(x, y + size + 5, den, size, col)
  const card = (x, y, v, cancelled, animate) => {
    const color = cancelled ? '#82918f' : teal
    return `<g transform="translate(${x} ${y})">
      <rect x="-28" y="-30" width="56" height="60" rx="10" fill="${cancelled ? '#e9eeee' : '#d3f2e7'}"/>
      ${txt(0, 13, v, 42, color, v === 'x')}
      ${cancelled ? `<path ${animate ? 'class="new-strike"' : ''} d="M-20 22L20 -22" stroke="${rust}" stroke-width="3.6" stroke-linecap="round"/>` : ''}
    </g>`
  }
  function products(base, top, bottom, count, all = false) {
    const total = Math.max(top, bottom)
    const x = (i) => 330 + (i - (total - 1) / 2) * 101
    const row = (n, y) =>
      Array.from({ length: n }, (_, j) => {
        const i = total - n + j
        return (
          (j ? txt(x(i) - 50.5, y + 10, '×', 31, '#6b7c87') : '') +
          card(x(i), y, base, i >= total - count, all || i === total - count)
        )
      }).join('')
    return (
      row(top, 134) +
      `<path d="M${x(0) - 46} 195 H${x(total - 1) + 46}" stroke="${ink}" stroke-width="2.4"/>` +
      row(bottom, 253)
    )
  }
  function diagram() {
    if (ex !== null) {
      const [expression, num, den] = examples[ex]
      return (
        txt(330, 65, 'Example 16 (' + 'abcdef'[ex] + ')', 26, blue) +
        txt(330, 133, expression, 45, ink, true) +
        txt(263, 247, '=', 41) +
        fraction(358, 233, 132, num, den) +
        txt(330, 357, 'abtpxx'[ex] + ' ≠ 0', 25, teal, true)
      )
    }
    if (step < 4)
      return (
        txt(330, 64, '6³ ÷ 6⁵', 45) +
        products('6', 3, 5, step) +
        txt(
          330,
          355,
          ['6³ ÷ 6⁵', '6² ÷ 6⁴', '6 ÷ 6³', '1 ÷ 6²'][step],
          38,
          teal,
        )
      )
    if (step === 4)
      return (
        txt(330, 72, '6³ ÷ 6⁵', 45) +
        fraction(132, 208, 165, '1', '6 × 6') +
        txt(234, 222, '=') +
        fraction(330, 208, 115, '1', '6²') +
        txt(432, 222, '=') +
        fraction(526, 208, 108, '1', '36') +
        txt(330, 342, '6 × 6 = 36', 32, blue)
      )
    if (step === 5)
      return (
        txt(330, 97, '6³ ÷ 6⁵ = 6³⁻⁵ = 6⁻²', 44) +
        txt(166, 252, '6⁻²', 55, rust) +
        txt(251, 249, '=', 42) +
        fraction(328, 234, 81, '1', '6²') +
        txt(406, 249, '=', 42) +
        fraction(499, 234, 84, '1', '36')
      )
    if (step === 6)
      return (
        txt(330, 62, 'x² ÷ x³ = x²⁻³ = x⁻¹', 40, ink, true) +
        products('x', 2, 3, 2) +
        txt(330, 359, 'x⁻¹ = 1 / x', 42, teal, true)
      )
    return (
      txt(330, 70, '6⁻² = 1 / 6²       x⁻¹ = 1 / x', 32, blue, true) +
      txt(218, 216, 'a⁻ⁿ', 61, rust, true) +
      txt(313, 215, '=', 48) +
      fraction(419, 196, 125, '1', 'aⁿ', teal, 56) +
      txt(330, 344, 'a ≠ 0', 33, ink, true)
    )
  }
  controls.innerHTML = `<div class="row" data-guide>
    <button type="button" data-back>← Back</button>
    <span data-count></span>
    <button type="button" class="primary" data-next></button>
    <button type="button" data-play>Play</button>
    <button type="button" data-ex>Example 16</button>
    <button type="button" data-explore>Try your own</button>
  </div>
  <div data-lab hidden>
    <div class="row">
      <label>Top index <b data-m></b><br><input aria-label="Top index" type="range" min="1" max="5" value="3" data-top></label>
      <label>Bottom index <b data-n></b><br><input aria-label="Bottom index" type="range" min="1" max="5" value="5" data-bottom></label>
      <button type="button" data-exit>← Workbook</button>
    </div>
    <p style="margin:6px 0">After cancelling, where will the sixes remain?</p>
    <div class="row">
      <button type="button" data-predict="1">On top</button>
      <button type="button" data-predict="-1">On the bottom</button>
      <button type="button" data-predict="0">Neither</button>
    </div>
  </div><p data-message aria-live="polite"></p>`
  const get = (id) => controls.querySelector('[data-' + id + ']')
  const play = get('play'),
    next = get('next'),
    back = get('back'),
    example = get('ex')
  function stop() {
    clearInterval(timer)
    timer = null
    play.textContent = 'Play'
  }
  function draw() {
    setPage(ex !== null || step >= 5 ? 170 : 169)
    const last =
      ex === null ? step === steps.length - 1 : ex === examples.length - 1
    if (last) stop()
    svg.innerHTML = diagram()
    svg.setAttribute('aria-label', svg.textContent)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const lines = svg.querySelectorAll('.new-strike')
      for (const line of lines)
        line.animate(
          [
            { strokeDasharray: '65', strokeDashoffset: 65 },
            { strokeDasharray: '65', strokeDashoffset: 0 },
          ],
          { duration: 450 },
        )
      if (!lines.length && (step || ex !== null))
        svg.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 300 })
    }
    get('message').textContent = ex === null ? steps[step] : examples[ex][3]
    get('count').textContent =
      ex === null ? step + 1 + ' / ' + steps.length : '(' + 'abcdef'[ex] + ')'
    next.textContent = last
      ? 'Replay'
      : ex === null && step < 3
        ? 'Cancel a pair →'
        : 'Next →'
    back.disabled = (ex ?? step) === 0
    example.textContent = ex === null ? 'Example 16' : 'Derivation'
    play.style.display = ex !== null ? 'none' : ''
  }
  function advance() {
    if (ex === null) step = (step + 1) % steps.length
    else ex = (ex + 1) % examples.length
    draw()
  }
  next.onclick = () => {
    stop()
    advance()
  }
  back.onclick = () => {
    stop()
    if (ex === null) step--
    else ex--
    draw()
  }
  example.onclick = () => {
    stop()
    ex = ex === null ? 0 : null
    draw()
  }
  play.onclick = () => {
    if (timer) return stop()
    if (step === steps.length - 1) {
      step = 0
      draw()
    }
    play.textContent = 'Pause'
    timer = setInterval(advance, 2250)
  }
  const indices = '⁰¹²³⁴⁵'
  const choices = controls.querySelectorAll('[data-predict]')
  function experiment(guess) {
    setPage(170)
    const m = get('top').valueAsNumber,
      n = get('bottom').valueAsNumber
    get('m').textContent = m
    get('n').textContent = n
    const pairs = Math.min(m, n),
      left = Math.abs(m - n)
    const answer = Math.sign(m - n)
    const revealed = guess !== undefined
    const expression = '6' + indices[m] + ' ÷ 6' + indices[n]
    const value =
      answer === 0 ? '1' : answer < 0 ? '1 / ' + 6 ** left : 6 ** left
    const power = '6' + (answer < 0 ? '⁻' : '') + indices[left]
    svg.innerHTML =
      txt(330, 64, expression, 45) +
      products('6', m, n, revealed ? pairs : 0, true) +
      txt(
        330,
        355,
        revealed
          ? expression + ' = ' + power + ' = ' + value
          : '6' + indices[m] + '⁻' + indices[n] + ' = ?',
        39,
        teal,
      )
    svg.setAttribute(
      'aria-label',
      expression + (revealed ? ' equals ' + value : ' in expanded form'),
    )
    choices.forEach((button) => {
      button.classList.toggle(
        'primary',
        revealed && +button.dataset.predict === answer,
      )
      button.disabled = revealed
    })
    if (!revealed) {
      get('message').textContent = 'Choose the indices, then make a prediction.'
      return
    }
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const strokes = svg.querySelectorAll('.new-strike')
      strokes.forEach((line, i) =>
        line.animate(
          [
            { strokeDasharray: '65', strokeDashoffset: 65 },
            { strokeDasharray: '65', strokeDashoffset: 0 },
          ],
          {
            delay: (pairs - 1 - (i % pairs)) * 135,
            duration: 320,
            fill: 'backwards',
          },
        ),
      )
    }
    const feedback =
      answer === guess ? 'Correct! ' : 'Look at the uncrossed factors. '
    const why =
      answer === 0
        ? 'Every pair gives 1, so equal indices give 6⁰ = 1.'
        : left +
          ' ' +
          (left === 1 ? 'six remains' : 'sixes remain') +
          (answer > 0 ? ' on top.' : ' on the bottom, so take the reciprocal.')
    get('message').textContent =
      feedback +
      'Cancel ' +
      pairs +
      (pairs === 1 ? ' pair. ' : ' pairs. ') +
      why +
      ' Change either index to try again.'
  }
  get('explore').onclick = () => {
    stop()
    get('guide').hidden = true
    get('lab').hidden = false
    experiment()
    get('top').focus()
  }
  get('exit').onclick = () => {
    get('lab').hidden = true
    get('guide').hidden = false
    draw()
    get('explore').focus()
  }
  get('top').oninput = get('bottom').oninput = () => experiment()
  choices.forEach((button) => {
    button.onclick = () => experiment(+button.dataset.predict)
  })
  draw()
  return () => {
    stop()
    svg.remove()
    controls.replaceChildren()
  }
}

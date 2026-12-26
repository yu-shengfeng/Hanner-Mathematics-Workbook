import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { lessons } from '../shared/catalog.js'
import {
  equation,
  values,
} from '../04-Coordinate-Geometry/Straight-Lines/lesson.js'
import { measure } from '../06-Triangles-Polygons-and-Congruence/Angle-Sum/lesson.js'

test('Every activity has a working entry point and a unique designated answer', async () => {
  assert.equal(new Set(lessons.map((l) => l.id)).size, lessons.length)
  for (const l of lessons) {
    const entry = await readFile(l.folder + '/index.html', 'utf8')
    assert.ok(entry.includes('../../index.html#' + l.id))
    assert.ok(l.pdf && l.book && l.hint && l.why && l.options[l.answer])
    assert.equal(new Set(l.options).size, l.options.length)
    assert.equal(
      typeof (await import('../' + l.folder + '/lesson.js')).default,
      'function',
    )
  }
})
test('The desktop file embeds all activities and the library licence', async () => {
  const html = await readFile('index.html', 'utf8')
  assert.ok(html.includes('three.js authors'))
  assert.doesNotMatch(
    html,
    /<script [^>]*src=|<link [^>]*rel="stylesheet"|\p{Script=Han}/u,
  )
  for (const l of lessons) assert.ok(html.includes(l.folder))
})
test('Parallel examples, signs and horizontal lines', () => {
  assert.equal(equation(2, 1), 'y = 2x + 1')
  assert.equal(equation(2, -1), 'y = 2x − 1')
  assert.equal(equation(-1, 0), 'y = −x')
  assert.equal(equation(0, 0), 'y = 0')
})
test('Both straight lines meet at (20,25) and the order reverses there', () => {
  for (let x = 0; x <= 30; x++) {
    const [a, b] = values(x)
    assert.equal(Math.sign(a - b), Math.sign(x - 20))
  }
  assert.deepEqual(values(20), [25, 25])
})
test('Triangle angles are measured independently and round to a straight angle', () => {
  assert.deepEqual(
    measure([
      [0, 0],
      [0, 10],
      [10, 0],
    ]).map((n) => n.value),
    [900, 450, 450],
  )
  for (let x = -10; x <= 15; x++)
    for (let y = 1; y <= 20; y++) {
      const angles = measure([
        [x, y],
        [0, 0],
        [10, 0],
      ])
      assert.ok(Math.abs(angles.reduce((s, a) => s + a.units, 0) - 1800) < 1e-8)
      assert.equal(
        angles.reduce((s, a) => s + a.value, 0),
        1800,
      )
      for (const a of angles) assert.ok(Math.abs(a.value - a.units) < 1)
    }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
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
    const manifest = JSON.parse(
      await readFile(l.folder + '/activity.json', 'utf8'),
    )
    assert.equal(manifest.id, l.id)
    assert.equal(manifest.entry, 'index.html')
    assert.equal(
      manifest.pdf,
      l.pages
        .map(([p]) => p)
        .sort((a, b) => a - b)
        .join(', '),
    )
    assert.ok(!Object.hasOwn(manifest, 'folder'))
    assert.ok(entry.includes(l.folder), l.id)
    assert.doesNotMatch(
      entry,
      /http-equiv=["']refresh|<script [^>]*src=|<link [^>]*rel="stylesheet"/i,
    )
    for (const other of lessons) {
      if (l !== other)
        assert.ok(!entry.includes('"' + other.folder + '"'), l.id)
    }
    assert.ok(l.pages.length && l.hint && l.why && l.options[l.answer])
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

test('Each sample embeds every referenced original page', async () => {
  const html = await readFile('index.html', 'utf8')
  const refs = new Map()
  for (const lesson of lessons) {
    const seen = new Set()
    for (const [pdf, print, title] of lesson.pages) {
      assert.ok(pdf > 0 && pdf <= 278 && print && title)
      assert.ok(!seen.has(pdf))
      seen.add(pdf)
      const image = await readFile('reference/pages/' + pdf + '.jpg')
      assert.equal(image.readUInt16BE(0), 0xffd8)
      assert.ok(html.includes(image.toString('base64')))
      refs.set(pdf, image.toString('base64'))
    }
  }
  for (const lesson of lessons) {
    const single = await readFile(lesson.folder + '/index.html', 'utf8')
    for (const [pdf, encoded] of refs)
      assert.equal(
        single.includes(encoded),
        lesson.pages.some(([p]) => p === pdf),
        lesson.id + ' page ' + pdf,
      )
  }
})

test('Topic links resolve and allow independent projects nested under a mapped folder', async () => {
  const mapped = new Set()
  for (const filename of await readdir('docs')) {
    const doc = await readFile('docs/' + filename, 'utf8')
    for (const row of doc.split('\n')) {
      const folder = row.match(/\]\(\.\.\/(.+)\/\)/)?.[1]
      if (!folder) continue
      await readdir(folder)
      mapped.add(folder)
      if (row.includes('| Sample |'))
        assert.ok(
          lessons.some((l) => l.folder === folder),
          folder,
        )
    }
  }
  for (const lesson of lessons)
    assert.ok(
      [...mapped].some(
        (folder) =>
          lesson.folder === folder || lesson.folder.startsWith(folder + '/'),
      ),
      lesson.folder,
    )
})

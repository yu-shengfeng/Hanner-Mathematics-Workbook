import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdir, mkdtemp, realpath, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { shelf } from './server.mjs'

async function start(t, root) {
  const server = shelf(root).listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => new Promise((resolve) => server.close(resolve)))
  const base = 'http://127.0.0.1:' + server.address().port
  return (path, options) => fetch(new URL(path, base), options)
}

test('the shelf serves both textbooks, individual G8 samples and the complete offline lab', async (t) => {
  const get = await start(t)
  const { books } = await (await get('/api/library')).json()
  const g8 = books.find((b) => b.id === 'g8')
  const cambridge = books.find((b) => b.id === 'cambridge')
  assert.equal(g8.pages, 278)
  assert.equal(cambridge.pages, 714)
  assert.ok(cambridge.chapters.length >= 24)
  assert.ok(g8.chapters.flatMap((c) => c.topics).length >= 88)
  for (const book of [g8, cambridge]) {
    const res = await get(book.pdf, { headers: { Range: 'bytes=0-4' } })
    assert.equal(res.status, 206)
    assert.match(res.headers.get('content-range'), /^bytes 0-4\/\d+$/)
    assert.equal(await res.text(), '%PDF-')
  }
  const links = g8.chapters.flatMap((c) => c.activities.map((a) => a.url))
  const ids = [
    'expansion',
    'indices',
    'pythagoras',
    'elevation',
    'lines',
    'triangle',
  ]
  for (const id of ids) {
    const url = '/books/g8/activity/' + id + '/index.html'
    assert.ok(links.includes(url), url)
    const page = await get(url)
    assert.equal(page.status, 200)
    assert.match(page.headers.get('content-type'), /^text\/html/)
    assert.ok((await page.text()).length > 0)
  }
  assert.equal(g8.offline, '/books/g8/offline.html')
  const lab = await get('/books/g8/lab')
  assert.equal(lab.status, 200)
  assert.match(lab.headers.get('content-type'), /^text\/html/)
  const html = await lab.text()
  for (const id of ids) assert.ok(html.includes(id), id)
  const download = await get(g8.offline)
  assert.equal(download.status, 200)
  assert.match(download.headers.get('content-disposition'), /^attachment/)
  assert.ok((await download.text()) === html)
  assert.equal((await get('/.git/config')).status, 404)
  assert.equal((await get('/api/library', { method: 'POST' })).status, 405)
})

test('nested activities refresh independently and a bad manifest does not hide siblings', async (t) => {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'shelf-')))
  t.after(() => rm(root, { recursive: true, force: true }))
  const get = await start(t, root)
  const refresh = async () => (await get('/api/library')).json()
  assert.deepEqual((await refresh()).books, [])

  const dir = join(root, 'Workbook')
  const folder = '01-Shapes'
  const exercise = join(dir, folder, 'Topic', 'Exercise')
  const external = 'https://example.org/shapes'
  async function register(question, id, entry = 'index.html') {
    const app = join(exercise, question, 'Variant')
    await mkdir(app, { recursive: true })
    if (entry === 'index.html') {
      await mkdir(join(app, 'assets'))
      await writeFile(
        join(app, entry),
        '<script src="./assets/main.js"></script>',
      )
      await writeFile(
        join(app, 'assets/main.js'),
        'document.title = "' + id + '"',
      )
    }
    await writeFile(
      join(app, 'activity.json'),
      JSON.stringify({ id, title: id, entry, pdf: '1' }),
    )
  }

  await register('Q1', 'circles')
  await register('Resources', 'more', external)
  await writeFile(join(dir, 'book.pdf'), '%PDF-1.4')
  await writeFile(
    join(dir, 'book.json'),
    JSON.stringify({
      id: 'new',
      title: 'Workbook',
      subtitle: 'Geometry',
      pages: 1,
      pdf: 'book.pdf',
      chapters: [{ folder, title: 'Shapes', page: 1 }],
    }),
  )
  const first = await refresh()
  assert.deepEqual(first.warnings, [])
  assert.equal(first.books[0].chapters[0].activities.length, 2)

  await register('Q2', 'squares')
  const updated = await refresh()
  assert.deepEqual(updated.warnings, [])
  assert.equal(updated.books[0].chapters[0].activities.length, 3)

  await mkdir(join(exercise, 'Broken'))
  await writeFile(join(exercise, 'Broken', 'activity.json'), '{')
  const { books, warnings } = await refresh()
  assert.ok(Array.isArray(warnings) && warnings.length > 0)
  assert.ok(warnings.every((w) => typeof w === 'string' && w.trim()))
  assert.deepEqual(books, updated.books)
  const links = books[0].chapters[0].activities
  assert.equal(links.find((a) => a.title === 'more').url, external)
  for (const id of ['circles', 'squares']) {
    const { url } = links.find((a) => a.title === id)
    assert.equal(url, '/books/new/activity/' + id + '/index.html')
    const page = await get(url)
    assert.equal(page.status, 200)
    const [, src] = (await page.text()).match(/src="([^"]+)"/)
    const asset = await get(new URL(src, page.url))
    assert.equal(asset.status, 200)
    assert.equal(await asset.text(), 'document.title = "' + id + '"')
  }
})

test('independent activities need no PDF and extensions retain their source', async (t) => {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'archive-')))
  t.after(() => rm(root, { recursive: true, force: true }))
  const get = await start(t, root)
  const refresh = async () => (await get('/api/library')).json()
  const collection = join(root, 'Independent-Activities')
  const workbook = join(root, 'Workbook')
  const json = (file, data) => writeFile(file, JSON.stringify(data))
  async function add(dir, title, metadata) {
    const app = join(dir, title)
    await mkdir(app, { recursive: true })
    await writeFile(join(app, 'index.html'), '<title>' + title + '</title>')
    await json(join(app, 'activity.json'), {
      title,
      entry: 'index.html',
      ...metadata,
    })
  }

  await add(join(collection, 'Originals'), 'Garden', { kind: 'original' })
  await json(join(collection, 'book.json'), {
    id: 'independent',
    title: 'Independent activities',
    collection: true,
    chapters: ['Originals', 'Inbox'].map((folder) => ({
      title: folder,
      folder,
    })),
  })
  const first = await refresh()
  const independent = first.books.find((b) => b.id === 'independent')
  assert.equal(independent?.collection, true)
  assert.ok(!independent.pdf && !independent.pages)
  const initial = independent.chapters.find((c) => c.folder === 'Originals')
  assert.equal(initial.activities[0].title, 'Garden')

  await add(join(collection, 'Inbox'), 'Puzzle', { kind: 'unclassified' })
  const extension = {
    kind: 'extension',
    pdf: '1',
    source: 'Exercise A',
    note: 'New values',
    provenance: 'Adapted from a classroom worksheet',
  }
  const chapter = join(workbook, 'Shapes')
  await add(chapter, 'Variations', extension)
  await writeFile(join(workbook, 'book.pdf'), '%PDF-1.4')
  await json(join(workbook, 'book.json'), {
    id: 'workbook',
    title: 'Workbook',
    pages: 1,
    pdf: 'book.pdf',
    chapters: [{ title: 'Shapes', folder: 'Shapes', page: 1 }],
  })

  const { books, warnings } = await refresh()
  assert.deepEqual(warnings, [])
  const { chapters } = books.find((b) => b.id === 'independent')
  const originals = chapters.find((c) => c.folder === 'Originals')
  const inbox = chapters.find((c) => c.folder === 'Inbox')
  const [shapes] = books.find((b) => b.id === 'workbook').chapters
  for (const [section, title, fields] of [
    [originals, 'Garden', { kind: 'original' }],
    [inbox, 'Puzzle', { kind: 'unclassified' }],
    [shapes, 'Variations', extension],
  ]) {
    const activity = section.activities.find((a) => a.title === title)
    assert.ok(activity, title)
    if (!fields.pdf) assert.ok(!activity.pdf)
    for (const [key, value] of Object.entries(fields)) {
      assert.equal(activity[key], value, title + ' ' + key)
    }
    const res = await get(activity.url)
    assert.equal(res.status, 200)
    assert.equal(await res.text(), '<title>' + title + '</title>')
  }

  await add(chapter, 'MissingPage', { ...extension, pdf: undefined })
  const invalid = await refresh()
  assert.ok(invalid.warnings.some((message) => message.includes('MissingPage')))
  assert.deepEqual(invalid.books, books)
})

test('the shelf only browses and loads the common search module', async (t) => {
  const get = await start(t)
  const html = await (await get('/')).text()
  assert.doesNotMatch(
    html,
    /<dialog|<form|<textarea|localStorage|Plan activity/i,
  )
  assert.match(html, /type="search"/)
  assert.equal((await get('/search.mjs')).status, 200)
  assert.equal((await get('/planner.js')).status, 404)
})

test('a fresh agent can locate a topic, both chapter 2s and existing activities without the server', async () => {
  const { execFileSync } = await import('node:child_process')
  const find = (...args) =>
    JSON.parse(
      execFileSync(process.execPath, ['find.mjs', '--book', 'g8', ...args], {
        encoding: 'utf8',
      }),
    ).results[0]
  const byPage = find('--page', '236')
  const topic = byPage.chapters[0].topics[0]
  assert.match(topic.folder, /3\.3\.1-Tangent-Ratio$/)
  assert.equal(find('Tangent ratio').chapters[0].topics[0].folder, topic.folder)
  assert.equal(find('--chapter', '2').chapters.length, 2)
  assert.ok(
    find('--chapter', '3').chapters[0].activities.some((a) =>
      a.manifest.endsWith('/Elevation/activity.json'),
    ),
  )
  assert.ok(
    find('--page', '222').chapters[0].activities.every((a) =>
      a.pdf.includes('222'),
    ),
  )
})

test('the same question can have several approaches without matching a different number', async () => {
  const { searchBook } = await import('./search.mjs')
  const items = ['Example 6(a)', 'Example 6(a)', 'Example 16(a)'].map(
    (question, index) => ({
      question,
      title: 'View ' + index,
      source: 'Section 1.1.2',
      folder: '01-Expansion/Project-' + index,
      pdf: '97',
    }),
  )
  const book = {
    chapters: [
      {
        title: 'Expansion',
        folder: '01-Expansion',
        page: 92,
        topics: [],
        activities: items,
      },
    ],
  }
  const [result] = searchBook(book, { chapter: 1, question: '6(a)', page: 97 })
  assert.deepEqual(result.activities, items.slice(0, 2))
  assert.deepEqual(searchBook(book, { question: '6(a)', page: 98 }), [])
})

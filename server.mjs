// A read-only, loopback-only shelf. No upload, shell or Git endpoints.
import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { readdir, readFile, realpath, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { pipeline } from 'node:stream/promises'
const libraryRoot = fileURLToPath(new URL('.', import.meta.url))
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.wasm': 'application/wasm',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.vtt': 'text/vtt',
  '.pdf': 'application/pdf',
}
const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
async function within(dir, filename) {
  if (
    !filename ||
    filename.split(/[\\/]/).some((piece) => piece.startsWith('.'))
  )
    throw Error('Invalid path')
  const resolved = await realpath(path.resolve(dir, filename))
  if (!resolved.startsWith(dir + path.sep)) throw Error('Outside library')
  return resolved
}
async function discover(
  dir,
  chapter,
  prefix,
  entries,
  warnings,
  pages,
  collection,
) {
  const actions = []
  const skip = new Set(['node_modules', '__pycache__', 'venv', 'coverage'])
  async function visit(folder) {
    let children
    try {
      children = await readdir(path.join(dir, folder), { withFileTypes: true })
    } catch {
      warnings.push(folder + ' could not be read.')
      return
    }
    for (const child of children) {
      if (child.name.startsWith('.') || skip.has(child.name)) continue
      if (child.isDirectory()) {
        await visit(path.join(folder, child.name))
        continue
      }
      if (!child.isFile() || child.name !== 'activity.json') continue
      try {
        const base = path.join(dir, folder)
        const {
          title,
          pdf,
          entry,
          id,
          order,
          kind = 'direct',
          source,
          question,
          note,
          provenance,
          lab,
          strings,
          exercise,
        } = await readJson(path.join(base, child.name))
        if (
          !title ||
          typeof title !== 'string' ||
          typeof entry !== 'string' ||
          !entry
        )
          throw Error('Missing title or entry')
        for (const text of [source, question, note, provenance]) {
          if (text !== undefined && (typeof text !== 'string' || !text.trim()))
            throw Error(
              'Expected a nonempty source, question, note or provenance string',
            )
        }
        if (collection) {
          const expected = chapter === 'Inbox' ? 'unclassified' : 'original'
          if (kind !== expected || pdf != null || source != null)
            throw Error(
              'Use kind ' + expected + ' without textbook references here',
            )
        } else {
          if (!['direct', 'extension'].includes(kind))
            throw Error('Expected a direct activity or extension')
          if (kind === 'extension' && !source)
            throw Error('An extension needs a source question or section')
          const ranges = String(pdf)
            .split(',')
            .map((s) => s.trim())
          for (const range of ranges) {
            const [first, last = first] = range.split(/[–-]/).map(Number)
            if (
              !/^\d+(?:[–-]\d+)?$/.test(range) ||
              first < 1 ||
              last < first ||
              last > pages
            )
              throw Error('Invalid PDF position')
          }
        }
        const a = {
          id,
          folder,
          title,
          pdf: collection ? undefined : String(pdf),
          order,
          kind,
          source,
          question,
          note,
          provenance,
          // Index only descriptive fields. Keep quiz content out of the shelf API.
          descriptions: [
            exercise,
            strings,
            lab?.goal,
            lab?.activity,
            lab?.label,
            lab?.ref,
            lab?.exercise,
            lab?.strings,
            lab?.note,
            ...(Array.isArray(lab?.pages)
              ? lab.pages.map((p) => (Array.isArray(p) ? p[2] : p?.heading))
              : []),
          ]
            .flat()
            .filter((s) => typeof s === 'string'),
        }
        if (/^https?:\/\//.test(entry)) a.url = new URL(entry).href
        else {
          if (
            id !== undefined &&
            (typeof id !== 'string' || !/^[a-z0-9_-]+$/.test(id))
          )
            throw Error('Invalid activity ID')
          const key =
            prefix +
            '/activity/' +
            (id || '~' + encodeURIComponent(folder)) +
            '/'
          if (entries.has(key)) throw Error('Duplicate activity ID')
          const start = await within(base, entry)
          if (
            !(await stat(start)).isFile() ||
            !types[path.extname(start).toLowerCase()]
          )
            throw Error('Unsupported entry file')
          entries.set(key, {
            dir: path.dirname(start),
            entry: path.basename(start),
          })
          a.url = key + encodeURIComponent(path.basename(start))
        }
        actions.push(a)
      } catch (error) {
        warnings.push(
          folder +
            '/activity.json — ' +
            (error.code
              ? 'Entry unavailable'
              : error instanceof SyntaxError
                ? 'Invalid JSON'
                : error.message),
        )
      }
    }
  }
  const root = await within(dir, chapter).catch((error) => {
    if (collection && chapter === 'Inbox' && error.code === 'ENOENT')
      return null
    throw error
  })
  if (!root) return []
  await visit(path.relative(dir, root))
  return actions.sort(
    (a, b) =>
      (a.order ?? Infinity) - (b.order ?? Infinity) ||
      a.folder.localeCompare(b.folder, 'en', { numeric: true }),
  )
}

export async function library(root = libraryRoot) {
  const books = [],
    entries = new Map(),
    files = new Map(),
    warnings = []
  for (const d of await readdir(root, { withFileTypes: true })) {
    if (!d.isDirectory() || d.name.startsWith('.') || d.name === 'node_modules')
      continue
    const dir = path.join(root, d.name)
    try {
      const bookFiles = new Map(),
        bookEntries = new Map()
      let data
      try {
        data = await readJson(await within(dir, 'book.json'))
      } catch (error) {
        if (error.code === 'ENOENT') continue
        throw error
      }
      const { id, title, subtitle, pages, collection = false } = data
      if (
        !id ||
        !title ||
        !/^[a-z0-9_-]+$/.test(id) ||
        books.some((b) => b.id === id)
      )
        throw Error('Invalid or duplicate book ID')
      if (!collection && (!Number.isInteger(pages) || pages < 1))
        throw Error('Missing book page count')
      const prefix = '/books/' + id
      const book = {
        id,
        title,
        subtitle,
        pages,
        collection,
        folder: d.name,
        pdf: collection ? null : prefix + '/source.pdf',
        offline: null,
        chapters: [],
      }
      if (!collection) bookFiles.set(book.pdf, await within(dir, data.pdf))
      if (data.lab) {
        book.offline = prefix + '/offline.html'
        bookFiles.set(book.offline, await within(dir, data.lab.entry))
        bookFiles.set(prefix + '/lab', bookFiles.get(book.offline))
      }
      // Reuse workbook maps where present. Other books may supply topics directly.
      const topics = []
      for (const map of data.topicMaps || []) {
        const markdown = await readFile(await within(dir, map), 'utf8')
        for (const line of markdown.split('\n')) {
          const row = line.match(
            /^\| ([\d–-]+) \| ([^|]+) \| \[.+?\]\(\.\.\/(.+?)\/\) \|/,
          )
          if (row) topics.push({ pdf: row[1], title: row[2], folder: row[3] })
        }
      }
      for (const chapter of data.chapters) {
        const { folder, title, page } = chapter
        const actions = await discover(
          dir,
          folder,
          prefix,
          bookEntries,
          warnings,
          pages,
          collection,
        )
        book.chapters.push({
          folder,
          title,
          page,
          activities: actions,
          topics:
            chapter.topics ||
            topics.filter((t) => t.folder.startsWith(folder + '/')),
        })
      }
      books.push(book)
      for (const [key, file] of bookFiles) files.set(key, file)
      for (const [key, folder] of bookEntries) entries.set(key, folder)
    } catch (error) {
      warnings.push(
        d.name +
          ' could not be loaded. Check its book.json and referenced files.',
      )
      console.error(d.name, error.message)
    }
  }
  books.sort(
    (a, b) =>
      Number(a.collection) - Number(b.collection) ||
      Number(b.offline !== null) - Number(a.offline !== null) ||
      a.title.localeCompare(b.title),
  )
  return { books, files, entries, warnings }
}
async function send(req, res, file) {
  const info = await stat(file)
  const type = types[path.extname(file).toLowerCase()]
  if (!info.isFile() || !type) throw Error('Unknown file')
  res.setHeader('Content-Type', type)
  res.setHeader('Accept-Ranges', 'bytes')
  const size = info.size
  let start = 0,
    end = size - 1
  if (req.headers.range) {
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range)
    if (range) {
      start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]))
      if (range[1] && range[2]) end = Math.min(Number(range[2]), size - 1)
    }
    if (!range || (!range[1] && !range[2]) || start > end || start >= size) {
      res.writeHead(416, { 'Content-Range': 'bytes */' + size })
      return res.end()
    }
    res.statusCode = 206
    res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`)
  }
  res.setHeader('Content-Length', end - start + 1)
  if (req.method === 'HEAD' || !size) return res.end()
  await pipeline(createReadStream(file, { start, end }), res)
}
export function shelf(root = libraryRoot) {
  // The shelf refreshes the directory. Individual asset requests reuse the route map.
  let snapshot
  return createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    try {
      if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/i.test(req.headers.host || '')) {
        res.writeHead(403)
        return res.end()
      }
      if (!['GET', 'HEAD'].includes(req.method)) {
        res.writeHead(405)
        return res.end()
      }
      const url = new URL(req.url, 'http://127.0.0.1')
      const name = url.pathname
      if (name === '/' || name === '/index.html' || name === '/search.mjs')
        return await send(
          req,
          res,
          path.join(root, name === '/search.mjs' ? 'search.mjs' : 'index.html'),
        )
      if (!snapshot || name === '/api/library') snapshot = await library(root)
      const { books, entries, files, warnings } = snapshot
      if (name === '/api/library') {
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        return res.end(JSON.stringify({ books, warnings }))
      }
      if (files.has(name)) {
        if (name.endsWith('/offline.html'))
          res.setHeader(
            'Content-Disposition',
            'attachment; filename="Hanner-' + name.split('/')[2] + '.html"',
          )
        return await send(req, res, files.get(name))
      }
      const prefix = name.match(/^\/books\/[^/]+\/activity\/[^/]+\//)?.[0]
      if (prefix) {
        if (!entries.has(prefix)) snapshot = await library(root)
        const route = snapshot.entries.get(prefix)
        if (route)
          return await send(
            req,
            res,
            await within(
              route.dir,
              decodeURIComponent(name.slice(prefix.length)) || route.entry,
            ),
          )
      }
      res.writeHead(404)
      res.end('Unknown library entry')
    } catch (error) {
      if (res.headersSent) return res.destroy()
      res.writeHead(404)
      res.end('Library entry unavailable')
      if (error.code !== 'ENOENT' && error.code !== 'ECONNRESET')
        console.error(error.message)
    }
  })
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 4173)
  shelf().listen(port, '127.0.0.1', () =>
    console.log('Hanner Mathematics Library · http://127.0.0.1:' + port + '/'),
  )
}

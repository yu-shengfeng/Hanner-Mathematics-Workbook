import { relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { library } from './server.mjs'
import { searchBook } from './search.mjs'

const { values, positionals } = parseArgs({
  options: {
    book: { type: 'string' },
    page: { type: 'string' },
    chapter: { type: 'string' },
  },
  allowPositionals: true,
})
for (const key of ['chapter', 'page']) {
  if (
    values[key] !== undefined &&
    (!/^\d+$/.test(values[key]) || Number(values[key]) < 1)
  ) {
    console.error('--' + key + ' needs a positive number.')
    process.exit(2)
  }
}
const { books, files, warnings } = await library()
const text = positionals.join(' ')
const page = Number(values.page) || undefined
const chapter = Number(values.chapter) || undefined
const results = []
for (const book of books) {
  if (values.book && values.book !== book.id) continue
  const found = searchBook(book, { text, page, chapter })
  if (!found.length) continue
  const chapters = found.map((section) => ({
    title: section.title,
    folder: section.folder,
    startPage: section.page,
    ...(text || page || chapter ? { topics: section.topics } : {}),
    activities: section.activities.map(
      ({ title, kind, pdf, source, folder, url }) => ({
        title,
        kind,
        pdf,
        source,
        manifest: folder + '/activity.json',
        url,
      }),
    ),
  }))
  results.push({
    id: book.id,
    title: book.title,
    root: book.folder,
    pdf: book.pdf
      ? relative(
          fileURLToPath(new URL('.', import.meta.url)) + '/' + book.folder,
          files.get(book.pdf),
        )
      : undefined,
    chapters,
  })
}
console.log(JSON.stringify({ results, warnings }, null, 2))
if (!results.length || warnings.length) process.exitCode = 1

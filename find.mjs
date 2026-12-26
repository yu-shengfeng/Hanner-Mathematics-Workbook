import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { library } from './server.mjs'
import { searchBook } from './search.mjs'

const root = fileURLToPath(new URL('.', import.meta.url))

function history(path) {
  if (!existsSync(join(root, '.git'))) return null
  const git = (...args) =>
    execFileSync(
      'git',
      [
        '--no-optional-locks',
        '--literal-pathspecs',
        ...args,
        '--',
        dirname(path),
      ],
      { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    ).trim()
  try {
    // No names, commit messages or paths from the checkout in lookup results.
    const changes = git(
      'status',
      '--porcelain=v1',
      '--no-renames',
      '--untracked-files=normal',
    )
    const log = git(
      'log',
      '-5',
      '--no-notes',
      '--no-show-signature',
      '--format=%h %cs',
    )
    const commits = log
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        const [hash, date] = line.split(' ')
        return { hash, date }
      })
    return { commits, status: changes ? 'modified' : 'clean' }
  } catch {
    return null
  }
}

const { values, positionals } = parseArgs({
  options: {
    book: { type: 'string' },
    page: { type: 'string' },
    chapter: { type: 'string' },
    history: { type: 'boolean' },
    question: { type: 'string' },
  },
  allowPositionals: true,
})
if (values.question !== undefined && !values.question.trim()) {
  console.error('--question needs an identifier.')
  process.exit(2)
}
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
  const found = searchBook(book, {
    text,
    page,
    chapter,
    question: values.question,
  })
  if (!found.length) continue
  const chapters = found.map((section) => ({
    title: section.title,
    folder: section.folder,
    startPage: section.page,
    ...(text || page || chapter ? { topics: section.topics } : {}),
    activities: section.activities.map(
      ({ id, title, kind, pdf, source, question, folder, url }) => {
        const manifest = folder + '/activity.json'
        const path = (book.folder + '/' + manifest).split(sep).join('/')
        return {
          id,
          title,
          kind,
          pdf,
          source,
          question,
          manifest,
          path,
          url,
          ...(values.history ? { history: history(path) } : {}),
        }
      },
    ),
  }))
  results.push({
    id: book.id,
    title: book.title,
    root: book.folder,
    pdf: book.pdf
      ? relative(join(root, book.folder), files.get(book.pdf))
      : undefined,
    chapters,
  })
}
console.log(JSON.stringify({ results, warnings }, null, 2))
if (!results.length || warnings.length) process.exitCode = 1

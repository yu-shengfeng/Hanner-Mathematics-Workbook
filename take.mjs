// Copy one committed activity out of the archive. Never write into the checkout.
import { execFileSync } from 'node:child_process'
import {
  closeSync,
  mkdirSync,
  openSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const root = realpathSync(fileURLToPath(new URL('.', import.meta.url)))
const git = (...args) =>
  execFileSync('git', ['--literal-pathspecs', ...args], {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trimEnd()
const commit = (ref) =>
  git('rev-parse', '--verify', '--end-of-options', ref + '^{commit}')
const read = (rev, file) => JSON.parse(git('show', rev + ':' + file))
function validatePath(path) {
  if (
    typeof path !== 'string' ||
    path.includes('\\') ||
    path.split('/').some((p) => !p || p.startsWith('.')) ||
    !path.endsWith('/activity.json') ||
    path.split('/').length < 3
  )
    throw Error('Use the repository-relative path to an activity.json file.')
}
function changed(revision, folder) {
  const local = git(
    'status',
    '--porcelain',
    '--untracked-files=all',
    '--',
    folder,
  )
  const saved = git('diff', '--name-only', revision, 'HEAD', '--', folder)
  return Boolean(local || saved)
}

function run() {
  const { values, positionals } = parseArgs({
    options: { ref: { type: 'string' }, check: { type: 'string' } },
    allowPositionals: true,
  })
  if (values.check !== undefined) {
    if (positionals.length || values.ref)
      throw Error('Only supply --check and the exported directory.')
    const { revision, path } = JSON.parse(
      readFileSync(join(values.check, 'origin.json'), 'utf8'),
    )
    validatePath(path)
    if (!revision || commit(revision) !== revision)
      throw Error('The original revision is unavailable.')
    read(revision, path)
    if (changed(revision, dirname(path)))
      throw Error(
        'The archive has changed. Compare and reconcile before returning this activity.',
      )
    console.log(
      'The source folder matches the exported revision in this checkout.',
    )
    return
  }
  if (positionals.length !== 2)
    throw Error(
      'Use take.mjs <path/to/activity.json> <new-directory> [--ref <commit>]',
    )
  const [path, destination] = positionals
  validatePath(path)
  const folder = dirname(path),
    book = path.split('/')[0]
  const revision = commit(values.ref || 'HEAD')
  const activity = read(revision, path)
  const target = join(
    realpathSync(dirname(resolve(destination))),
    resolve(destination).split(sep).at(-1),
  )
  const rel = relative(root, target)
  if (!rel || !(rel === '..' || rel.startsWith('..' + sep)))
    throw Error('Choose a new directory outside this checkout.')
  if (!values.ref && changed(revision, folder))
    throw Error(
      'Local edits exist. Review them or explicitly select a committed --ref.',
    )
  const files = [folder]
  if (activity.lab) {
    files.push(
      'package.json',
      'package-lock.json',
      book + '/build.mjs',
      book + '/shared',
      book + '/THREE-LICENSE.txt',
    )
    for (const [page] of activity.lab.pages) {
      if (!Number.isInteger(page) || page < 1)
        throw Error('Invalid reference page.')
      files.push(book + '/reference/pages/' + page + '.jpg')
    }
  }
  const listing = git('ls-tree', '-r', '-z', revision, '--', ...files)
  const rows = listing
    .split('\0')
    .filter(Boolean)
    .map((row) => {
      const i = row.indexOf('\t')
      const [mode, , hash] = row.slice(0, i).split(' ')
      return { mode, hash, name: row.slice(i + 1) }
    })
  const nested = rows
    .filter((r) => r.name !== path && r.name.endsWith('/activity.json'))
    .map((r) => dirname(r.name) + '/')
  const selected = rows.filter(
    (r) => !nested.some((prefix) => r.name.startsWith(prefix)),
  )
  for (const { mode, name } of selected) {
    if (!['100644', '100755'].includes(mode))
      throw Error('Check external dependency or symbolic link at ' + name)
  }
  const linked = /^https?:\/\//.test(activity.entry)
  if (!linked && !selected.some((r) => r.name === join(folder, activity.entry)))
    throw Error('The local entry was not found at the selected revision.')
  mkdirSync(target)
  for (const { mode, hash, name } of selected) {
    const out = join(target, name)
    mkdirSync(dirname(out), { recursive: true })
    const fd = openSync(out, 'wx', mode === '100755' ? 0o755 : 0o644)
    try {
      execFileSync('git', ['cat-file', 'blob', hash], {
        cwd: root,
        stdio: ['ignore', fd, 'pipe'],
      })
    } finally {
      closeSync(fd)
    }
  }
  if (activity.lab) {
    // Only the selected chapter belongs in this external build.
    const data = read(revision, book + '/book.json')
    data.chapters = data.chapters.filter((c) =>
      path.startsWith(book + '/' + c.folder + '/'),
    )
    writeFileSync(
      join(target, book, 'book.json'),
      JSON.stringify(data, null, 2) + '\n',
    )
  }
  const origin = {
    revision,
    path,
    title: activity.title,
    source: activity.source,
    question: activity.question,
    pdf: activity.pdf,
    entry: linked ? activity.entry : join(folder, activity.entry),
  }
  writeFileSync(
    join(target, 'origin.json'),
    JSON.stringify(origin, null, 2) + '\n',
  )
  if (linked)
    console.error(
      'This archive contains a link. The remote application was not downloaded.',
    )
  console.log(JSON.stringify(origin, null, 2))
}
try {
  run()
} catch (error) {
  console.error(
    error.code === 'EEXIST'
      ? 'Destination exists. Choose a new directory.'
      : error.message,
  )
  process.exitCode = 1
}

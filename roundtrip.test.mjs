// A local bare repository plays the remote. Never use workspace Git credentials or configuration.
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

// A valid two-page document keeps the test independent of any real textbook.
function blankBook() {
  const page =
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 400] /Resources << >> >>'
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Count 2 /Kids [3 0 R 4 0 R] >>',
    page,
    page,
  ]
  let pdf = '%PDF-1.4\n',
    xref = 'xref\n0 5\n0000000000 65535 f \n'
  objects.forEach((body, i) => {
    xref += String(pdf.length).padStart(10, '0') + ' 00000 n \n'
    pdf += i + 1 + ' 0 obj\n' + body + '\nendobj\n'
  })
  return (
    pdf +
    xref +
    'trailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n' +
    pdf.length +
    '\n%%EOF\n'
  )
}

test('archive, retrieve, revise and compare two versions of a single question across clean clones', (t) => {
  const tmp = realpathSync(mkdtempSync(join(tmpdir(), 'hannah-roundtrip-')))
  t.after(() => rmSync(tmp, { recursive: true, force: true }))
  const env = {
    PATH: process.env.PATH,
    HOME: tmp,
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_ALLOW_PROTOCOL: 'file',
    GIT_AUTHOR_NAME: 'Test',
    GIT_AUTHOR_EMAIL: 'test@example.invalid',
    GIT_COMMITTER_NAME: 'Test',
    GIT_COMMITTER_EMAIL: 'test@example.invalid',
  }
  function run(cwd, command, args, status = 0) {
    const result = spawnSync(command, args, { cwd, env, encoding: 'utf8' })
    assert.equal(
      result.status,
      status,
      [args.join(' '), result.stdout, result.stderr].join('\n'),
    )
    return result.stdout.trim()
  }
  const git = (cwd, ...args) => run(cwd, 'git', args)
  const cli = (cwd, ...args) => run(cwd, process.execPath, args)
  const read = (file) => readFileSync(file, 'utf8')
  const json = (file) => JSON.parse(read(file))
  const put = (file, text) => {
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, text)
  }
  const repo = join(tmp, 'initial'),
    remote = join(tmp, 'local.git')
  const agent = join(tmp, 'agent'),
    fresh = join(tmp, 'fresh')
  git(tmp, 'init', '--bare', '-b', 'main', remote)
  git(tmp, 'init', '-b', 'main', repo)
  git(repo, 'remote', 'add', 'origin', remote)
  for (const tool of [
    'server.mjs',
    'search.mjs',
    'find.mjs',
    'take.mjs',
    'check.mjs',
  ])
    cpSync(new URL(tool, import.meta.url), join(repo, tool))
  const chapter = 'Demo/Chapter-01'
  put(
    join(repo, 'Demo/book.json'),
    JSON.stringify({
      id: 'demo',
      title: 'Demo',
      pages: 2,
      pdf: 'source.pdf',
      chapters: [{ folder: 'Chapter-01', title: 'Shapes', page: 1 }],
    }),
  )
  put(join(repo, 'Demo/source.pdf'), blankBook())
  put(join(repo, chapter, '.gitkeep'), '')
  git(repo, 'add', '.')
  git(repo, 'commit', '-m', 'Initial library')

  const topic = chapter + '/Topic/Exercise-A/Question-01/Diagram'
  const alternative = topic.replace('Exercise-A', 'Exercise-B')
  const path = topic + '/activity.json'
  const script = 'assets/draw.js'
  const project = join(tmp, 'draft')
  const v1 = 'document.querySelector("output").textContent = "Triangle"'
  const v2 = v1.replace('Triangle', 'Square')
  put(
    join(project, 'index.html'),
    '<output></output><script src="./assets/draw.js"></script>',
  )
  put(join(project, script), v1)
  const manifest = {
    title: 'Diagram',
    entry: 'index.html',
    source: 'Exercise A',
    question: 'Question 1',
    pdf: '2',
  }
  put(join(project, 'activity.json'), JSON.stringify(manifest))
  cpSync(project, join(repo, topic), { recursive: true })
  cpSync(project, join(repo, alternative), { recursive: true })
  put(
    join(repo, alternative, 'activity.json'),
    JSON.stringify({ ...manifest, source: 'Exercise B' }),
  )
  cli(repo, 'check.mjs', path)
  git(repo, 'add', '--', topic, alternative)
  git(repo, 'commit', '-m', 'Archive two Question 1 diagrams')
  const first = git(repo, 'rev-parse', 'HEAD')
  git(repo, 'push', 'origin', 'main')
  git(tmp, 'clone', '--no-local', remote, agent)

  function find(cwd) {
    const { results, warnings } = JSON.parse(
      cli(cwd, 'find.mjs', '--book', 'demo', '--question', '1', '--history'),
    )
    assert.deepEqual(warnings, [])
    const matches = results[0].chapters[0].activities
    assert.equal(matches.length, 2)
    const selected = matches.find((a) => a.source === 'Exercise A')
    assert.equal(selected.path, path)
    assert.equal(selected.history.status, 'clean')
    return selected
  }
  function take(cwd, destination, revision, expected, ...options) {
    const out = join(tmp, destination)
    cli(cwd, 'take.mjs', path, out, ...options)
    const origin = json(join(out, 'origin.json'))
    assert.equal(origin.revision, revision)
    assert.equal(origin.path, path)
    assert.deepEqual(json(join(out, path)), manifest)
    assert.equal(origin.entry, topic + '/index.html')
    assert.equal(existsSync(join(out, alternative)), false)
    assert.equal(
      read(join(out, origin.entry)),
      read(join(project, 'index.html')),
    )
    assert.equal(read(join(out, topic, script)), expected)
    return out
  }
  assert.ok(first.startsWith(find(agent).history.commits[0].hash))
  const edit = take(agent, 'editable copy', first, v1)
  run(agent, process.execPath, ['take.mjs', path, edit], 1)
  run(agent, process.execPath, ['take.mjs', path, join(agent, 'new-copy')], 1)
  const other = join(tmp, 'other')
  cli(agent, 'take.mjs', alternative + '/activity.json', other)
  put(join(edit, topic, script), v2)
  assert.equal(read(join(repo, topic, script)), v1)
  assert.equal(git(agent, 'status', '--porcelain'), '')
  cli(agent, 'take.mjs', '--check', edit)

  // Simulate approval by copying only the edited file, never the origin record.
  cpSync(join(edit, topic, script), join(agent, topic, script))
  run(agent, process.execPath, ['take.mjs', '--check', edit], 1)
  git(agent, 'add', '--', topic)
  assert.equal(
    git(agent, 'diff', '--cached', '--name-only'),
    topic + '/' + script,
  )
  git(agent, 'commit', '-m', 'Update only the first diagram')
  const second = git(agent, 'rev-parse', 'HEAD')
  git(agent, 'push', 'origin', 'main')
  git(tmp, 'clone', '--no-local', remote, fresh)
  const history = find(fresh).history.commits
  assert.ok(
    second.startsWith(history[0].hash) && first.startsWith(history[1].hash),
  )
  assert.equal(read(join(fresh, alternative, script)), v1)
  cli(fresh, 'take.mjs', '--check', other)
  run(fresh, process.execPath, ['take.mjs', '--check', edit], 1)
  const latest = take(fresh, 'latest', second, v2)
  cli(fresh, 'take.mjs', '--check', latest)
  take(fresh, 'previous', first, v1, '--ref', first)
  assert.equal(git(fresh, 'status', '--porcelain'), '')
})

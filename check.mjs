// A read-only archive check, usable before starting a browser or a server.
import { library } from './server.mjs'
import { basename, dirname, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('.', import.meta.url))
const { books, warnings } = await library()
const requested = process.argv[2]
const target =
  requested &&
  relative(
    root,
    resolve(
      basename(requested) === 'activity.json' ? dirname(requested) : requested,
    ),
  )
let count = 0
for (const book of books) {
  for (const chapter of book.chapters) {
    for (const item of chapter.activities) {
      const path = book.folder + sep + item.folder
      if (target && target !== path && !path.startsWith(target + sep)) continue
      const dest = item.url.startsWith('/')
        ? 'http://127.0.0.1:' + (process.env.PORT || 4173) + item.url
        : 'External link'
      console.log(
        [path, item.kind, item.pdf && 'PDF ' + item.pdf, item.source, dest]
          .filter(Boolean)
          .join(' · '),
      )
      count++
    }
  }
}
if (requested && !count)
  warnings.push('No registered activities at the requested path.')
for (const warning of warnings) console.error(warning)
console.log(
  count +
    ' entries found, ' +
    warnings.length +
    ' warnings. Open each changed entry to check its assets and interactions.',
)
if (warnings.length) process.exitCode = 1

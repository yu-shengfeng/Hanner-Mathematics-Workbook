// Build-time catalogue only. A project without a lab block owns its own build.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const book = JSON.parse(readFileSync(join(root, 'book.json'), 'utf8'))

export function discoverLabs(base, chapters) {
  const found = new Map()
  function visit(folder) {
    for (const file of readdirSync(join(base, folder), {
      withFileTypes: true,
    })) {
      if (file.name.startsWith('.') || file.name === 'node_modules') continue
      if (file.isDirectory()) {
        visit(folder + '/' + file.name)
        continue
      }
      if (!file.isFile() || file.name !== 'activity.json') continue
      const path = join(base, folder, file.name)
      const { id, title, entry, pdf, order, lab } = JSON.parse(
        readFileSync(path, 'utf8'),
      )
      if (!lab) continue
      if (!id || !title || entry !== 'index.html' || !lab.pages?.length)
        throw new Error('Invalid lab metadata in ' + path)
      if (found.has(id))
        throw new Error('Duplicate lab id ' + id + ' in ' + path)
      found.set(id, { ...lab, id, title, pdf, order, folder })
    }
  }
  for (const { folder } of chapters) visit(folder)
  return [...found.values()].sort(
    (a, b) =>
      (a.order ?? Infinity) - (b.order ?? Infinity) ||
      a.folder.localeCompare(b.folder, 'en'),
  )
}

export const lessons = discoverLabs(root, book.chapters)

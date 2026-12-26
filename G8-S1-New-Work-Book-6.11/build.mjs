import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { lessons } from './shared/catalog.js'

const root = fileURLToPath(new URL('./', import.meta.url))
const source = (path) => readFile(join(root, path), 'utf8')
const css = await source('shared/style.css')

async function buildPage(selection, output, single) {
  const pages = {}
  const imports = ['import start from "./shared/app.js"']
  for (const [i, lesson] of selection.entries()) {
    for (const [pdf] of lesson.pages) {
      if (!Number.isInteger(pdf) || pdf < 1)
        throw new Error('Invalid page for ' + lesson.id)
      pages[pdf] ??= (
        await readFile(join(root, 'reference/pages', pdf + '.jpg'))
      ).toString('base64')
    }
    const path = './' + lesson.folder + '/lesson.js'
    imports.push('import L' + i + ' from ' + JSON.stringify(path))
  }
  const mounts = selection.map((_, i) => 'L' + i).join(',')
  const code =
    imports.join(';\n') +
    ';\nstart([' +
    mounts +
    '],' +
    JSON.stringify(pages) +
    ',' +
    JSON.stringify(selection) +
    ',' +
    single +
    ');'
  const bundle = await build({
    stdin: { contents: code, resolveDir: root },
    bundle: true,
    minify: true,
    write: false,
    metafile: true,
    legalComments: 'inline',
    target: 'es2020',
  })
  const usesThree = Object.keys(bundle.metafile.inputs).some((name) =>
    name.includes('node_modules/three/'),
  )
  const license = usesThree
    ? '<!--' + (await source('THREE-LICENSE.txt')) + '-->'
    : ''
  const html =
    '<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>Hanner · Mathematics Lab</title>' +
    license +
    '\n<style>' +
    css +
    '</style><body><div id="app"></div><script>' +
    bundle.outputFiles[0].text.replaceAll('</script', '<\\/script') +
    '</script></body></html>'
  await writeFile(join(root, output), html)
}

const id = process.argv[2]
const selected =
  id === undefined ? lessons : lessons.filter((lesson) => lesson.id === id)
if (!selected.length)
  throw new Error(
    id === undefined
      ? 'No lab activities found'
      : 'Unknown lab activity: ' + id,
  )
for (const lesson of selected) {
  await buildPage([lesson], lesson.folder + '/index.html', true)
}
if (id === undefined) await buildPage(lessons, 'index.html', false)

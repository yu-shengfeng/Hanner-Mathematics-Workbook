import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'
import { lessons } from './shared/catalog.js'
const pages = {}
let code = 'import start from "./shared/app.js";\n'
for (const [i, lesson] of lessons.entries()) {
  for (const [pdf] of lesson.pages) {
    const bytes = await readFile('reference/pages/' + pdf + '.jpg')
    pages[pdf] = bytes.toString('base64')
  }
  const path = './' + lesson.folder + '/lesson.js'
  code += 'import L' + i + ' from "' + path + '";\n'
  await writeFile(
    lesson.folder + '/index.html',
    '<!doctype html><meta charset="utf-8"><title>' +
      lesson.title +
      '</title><meta http-equiv="refresh" content="0;url=../../index.html#' +
      lesson.id +
      '"><a href="../../index.html#' +
      lesson.id +
      '">' +
      lesson.title +
      '</a>\n',
  )
}
code +=
  'start([' +
  lessons.map((_, i) => 'L' + i).join(',') +
  '],' +
  JSON.stringify(pages) +
  ');'
const bundle = await build({
  stdin: { contents: code, resolveDir: process.cwd() },
  bundle: true,
  minify: true,
  write: false,
  legalComments: 'inline',
  target: 'es2020',
})
const css = await readFile('shared/style.css', 'utf8')
const license = await readFile('THREE-LICENSE.txt', 'utf8')
const html =
  '<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>Hanner · Mathematics Lab</title><!--' +
  license +
  '-->\n<style>' +
  css +
  '</style><body><div id="app"></div><script>' +
  bundle.outputFiles[0].text.replaceAll('</script', '<\\/script') +
  '</script></body></html>'
await writeFile('index.html', html)

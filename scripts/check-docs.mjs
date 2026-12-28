import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const root = 'docs/.vitepress/dist'
const read = file => readFileSync(join(root, file), 'utf8')
const preview = process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL
const origin = new URL(process.env.DOCS_ORIGIN ||
  (preview ? 'https://' + preview : 'https://docs.openfrp.net')).origin
const files = readdirSync(root, { recursive: true })
const pages = files.filter(file => file.endsWith('.html') && file !== '404.html')
const index = read('llms.txt')
const full = read('llms-full.txt')
const sitemap = read('sitemap.xml')
const ids = new Map()
const failures = new Set()
let links = 0

for (const file of pages) {
  const html = read(file)
  const md = file.replaceAll('\\', '/').replace(/\.html$/, '.md')
  const url = '/' + md.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
  const body = read(md)
  ids.set(url, new Set(Array.from(html.matchAll(/\sid="([^"]+)"/g), m => m[1])))
  assert.ok(html.includes('type="text/markdown"') && html.includes('href="/' + md + '"'), md)
  assert.ok(index.includes('](' + origin + '/' + md + ')'), 'Missing index entry ' + md)
  assert.ok(sitemap.includes('<loc>' + origin + url + '</loc>'), 'Missing sitemap URL ' + url)
  assert.ok(body.startsWith('# ') && body.includes('[网页原文](' + origin + url + ')'), md)
  assert.doesNotMatch(body, /^:::|<HomeHero|<DocIcon|<TunnelPicker|^\[\[TOC\]\]/m, md)
  assert.equal(full.includes(body), !md.endsWith('/frpc-old.md'), 'Full text mismatch ' + md)
}

for (const file of pages) {
  const url = '/' + file.replaceAll('\\', '/').replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '')
  for (const [, value] of read(file).matchAll(/<(?:a|img|link|script)\b[^>]*?\s(?:href|src)="([^"]+)"/g)) {
    const target = new URL(value, origin + url)
    if (target.origin !== origin) continue
    links++
    const path = decodeURIComponent(target.pathname)
    const hash = decodeURIComponent(target.hash.slice(1))
    if (ids.has(path)) {
      if (hash && !ids.get(path).has(hash)) failures.add(url + ' → ' + path + '#' + hash)
    } else if (!existsSync(join(root, path))) {
      failures.add(url + ' → ' + path)
    }
  }
}
assert.ok(pages.length && !failures.size, [...failures].join('\n'))
console.log('Checked ' + pages.length + ' pages, Markdown exports, sitemap and ' + links + ' internal references.')

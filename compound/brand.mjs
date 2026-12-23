#!/usr/bin/env node
/*
 * Compound: this copy of Tuff, under its own name, logo and colours.
 *
 * Tuff's licence does not cover its name or logo, and this copy (Bidemi
 * Adedire's, for her teams) is called Compound. Everything that makes it
 * Compound lives in this folder, and this script applies it at build time,
 * so none of Tuff's own files are edited in the repository and Tuff's
 * updates keep applying cleanly:
 *
 *   node compound/brand.mjs        (before `pnpm build`; the Dockerfile runs it)
 *
 * 1. Name: the standalone word "Tuff" becomes "Compound" in the words
 *    people read. Code names such as openTuff, addresses such as
 *    usetuff.com, settings such as TUFF_VERSION and the x-tuff-signature
 *    header are left alone, and new screens from Tuff are renamed too.
 * 2. Logo: compound/logo/ replaces Tuff's icons in web/public.
 * 3. Colours: compound/theme.css is linked from index.html, and the page's
 *    first-paint dark colour becomes Night.
 *
 * Safe to run more than once. Set COMPOUND_NAME to try another name.
 */
import { copyFileSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const NAME = process.env.COMPOUND_NAME || 'Compound'
const root = fileURLToPath(new URL('..', import.meta.url))
const at = (...p) => join(root, ...p)

// 1. Name
const targets = ['web/src', 'server/src', 'web/index.html', 'web/public/manifest.webmanifest']
const exts = new Set(['.ts', '.tsx', '.html', '.webmanifest'])
const word = /(?<![A-Za-z0-9_]|X-)Tuff(?![A-Za-z0-9_])/g
let files = 0
let swaps = 0
function visit(path) {
  const stat = statSync(path, { throwIfNoEntry: false })
  if (!stat) return
  if (stat.isDirectory()) {
    if (path.includes('node_modules') || path.endsWith('/dist')) return
    for (const entry of readdirSync(path)) visit(join(path, entry))
    return
  }
  if (!exts.has(extname(path))) return
  const before = readFileSync(path, 'utf8')
  let count = 0
  const after = before.replace(word, () => {
    count++
    return NAME
  })
  if (count) {
    writeFileSync(path, after)
    files++
    swaps += count
  }
}
for (const target of targets) visit(at(target))

// 2. Logo
const logos = {
  'icon.svg': 'web/public/icon.svg',
  'icon-tab.svg': 'web/public/icon-tab.svg',
  'mark.svg': 'web/public/landing/mark.svg',
  'favicon.png': 'web/public/favicon.png',
  'icon-192.png': 'web/public/icon-192.png',
  'icon-512.png': 'web/public/icon-512.png',
  'apple-touch-icon.png': 'web/public/apple-touch-icon.png',
}
for (const [from, to] of Object.entries(logos)) copyFileSync(at('compound/logo', from), at(to))

// 3. Colours
copyFileSync(at('compound/theme.css'), at('web/public/compound-theme.css'))
const indexPath = at('web/index.html')
let html = readFileSync(indexPath, 'utf8')
html = html.replaceAll('#090909', '#0e0b16')
if (!html.includes('compound-theme.css')) {
  html = html.replace('</head>', '    <link rel="stylesheet" href="/compound-theme.css" />\n  </head>')
}
/* The workspace's colour (web/src/data/compoundPalette.ts), put on before
   anything is drawn, as the page puts on light or dark. */
if (!html.includes('compound-palette:')) {
  html = html.replace(
    '</head>',
    "    <script>try{var p=localStorage.getItem('compound-palette:'+(location.pathname.split('/')[1]||''));if(p)document.documentElement.dataset.palette=p}catch(e){}</script>\n  </head>",
  )
}
writeFileSync(indexPath, html)

console.log(`compound/brand.mjs: name "${NAME}" (${swaps} swaps in ${files} files), ${Object.keys(logos).length} logo files, colours linked.`)

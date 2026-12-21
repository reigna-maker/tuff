// Writes the hosted service's own code: for each language with a folder
// under `web/src/cloud/words/`, the files of the public site it translates,
// each fetched on its own — `cloud/words/theirs.ts`, `docs/specs/languages.md`,
// "The public site".
//
//   node web/scripts/site-words-index.mjs
//
// Run after adding a language's file. Nothing else is read or written.
import { readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const WORDS = join(dirname(fileURLToPath(import.meta.url)), '../src/cloud/words')
const ORDER = ['es', 'it', 'ru', 'uk', 'tr', 'id', 'ko', 'zh-CN', 'zh-TW', 'hy', 'pl', 'hi', 'ja']

const languages = readdirSync(WORDS, { withFileTypes: true })
  .filter((e) => e.isDirectory())
  .map((e) => e.name)
  .sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b))
for (const l of languages) if (!ORDER.includes(l)) throw new Error(`cloud/words/${l}/ is not a language of the site`)

const filesOf = (l) =>
  readdirSync(join(WORDS, l))
    .filter((f) => /\.tsx?$/.test(f))
    .map((f) => f.replace(/\.tsx?$/, ''))
    .sort()

const lines = [
  `/* The public site's words in each language beyond its first three, a file a page, each fetched`,
  `   on its own — written by \`web/scripts/site-words-index.mjs\`; run it again after adding a file.`,
  `   \`cloud/words/theirs.ts\`, \`docs/specs/languages.md\`, "The public site". */`,
  '',
  'export const SITE_WORDS = {',
]
for (const l of languages) {
  lines.push(`  ${/^[a-z]+$/.test(l) ? l : `'${l}'`}: {`)
  for (const f of filesOf(l)) lines.push(`    ${f}: () => import('./${l}/${f}.js'),`)
  lines.push('  },')
}
lines.push('}', '')
writeFileSync(join(WORDS, 'languages.ts'), lines.join('\n'))
console.log(languages.map((l) => `${l}: ${filesOf(l).length}`).join(', ') || 'no languages')

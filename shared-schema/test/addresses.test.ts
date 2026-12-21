import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addresses } from '../src/index.js'
import { fromMarkdown } from '../src/markdown.js'

/* An address typed as words — `docs/specs/rich-text.md`, "Addresses". */

const hrefs = (s: string) => addresses(s).map((a) => a.href)

test('an address is linked as written, `www.` given its https', () => {
  assert.deepEqual(hrefs('see https://a.example/x, and www.b.example.'), ['https://a.example/x', 'https://www.b.example'])
  /* An @ after the host is part of the path, not a name. */
  assert.deepEqual(hrefs('https://a.example/@me and https://a.example/?to=x@y'), ['https://a.example/@me', 'https://a.example/?to=x@y'])
})

test('a name or a password before the host is no address: it reads as one place and goes to another', () => {
  for (const s of [
    'https://u@h.example',
    'https://u:p@h.example/x',
    'https://good.example@evil.example',
    'http://good.example:443@evil.example/login',
    'www.good.example@evil.example',
  ]) {
    assert.deepEqual(addresses(`go to ${s} now`), [], s)
  }
  /* Nor is anything inside one found as an address of its own. */
  assert.deepEqual(hrefs('https://u@www.evil.example'), [])
  /* Markdown leaves it as words too. */
  assert.ok(!JSON.stringify(fromMarkdown('see https://good.example@evil.example now')).includes('"link"'))
})

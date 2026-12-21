import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HEAD_CHARS, HEAD_LINES, headOf, isLong, linesIn, pastedName, textKind } from '../src/data/pasted.js'

/* A long paste becomes a file. */
const lines = (n: number, each = 'x') => Array.from({ length: n }, (_, i) => `${each} ${i}`).join('\n')

test('long is more than 40 lines or more than 4,000 characters', () => {
  assert.equal(isLong(lines(40)), false)
  assert.equal(isLong(lines(41)), true)
  /* Line breaks at the end are not lines. */
  assert.equal(isLong(`${lines(40)}\n\n\n`), false)
  assert.equal(isLong('a'.repeat(4000)), false)
  assert.equal(isLong('a'.repeat(4001)), true)
  assert.equal(isLong(''), false)
  assert.equal(linesIn('a\r\nb\rc\n'), 3)
})

test('the extension is what the text plainly is', () => {
  assert.equal(textKind('{"a": [1, 2, {"b": null}]}'), 'json')
  assert.equal(textKind('[1, 2'), 'txt')
  assert.equal(textKind('TypeError: x is undefined\n    at foo (/app/a.js:1:2)\n    at bar (/app/b.js:3:4)'), 'log')
  assert.equal(textKind('Traceback (most recent call last):\n  File "a.py", line 1'), 'log')
  assert.equal(textKind('2026-12-12 14:32:01 INFO started\n2026-12-12 14:32:02 ERROR failed'), 'log')
  assert.equal(textKind('# Notes\n\nSome words.\n\n- one\n- two'), 'md')
  assert.equal(textKind('Before\n```ts\nconst a = 1\n```'), 'md')
  /* A script of `#` comments is not Markdown. */
  assert.equal(textKind('# setup\n# more\n# and more\nrun --flag\n- not a list really'), 'txt')
  assert.equal(textKind('Just some words\non two lines'), 'txt')
})

test('named pasted-<date>-<time>.<ext>, by the reader’s clock', () => {
  const at = new Date(2026, 11, 2, 9, 5)
  assert.equal(pastedName('plain words', at), 'pasted-2026-12-02-0905.txt')
  assert.equal(pastedName('{"a":1}', at), 'pasted-2026-12-02-0905.json')
})

test('the start a card shows: the first lines, cut', () => {
  assert.equal(headOf('\n\n  first\nsecond   \nthird'), '  first\nsecond\nthird')
  assert.equal(headOf(lines(20)).split('\n').length, HEAD_LINES)
  assert.equal(headOf('a'.repeat(5000)).length, HEAD_CHARS)
  assert.equal(headOf('   \n  \n'), '')
})

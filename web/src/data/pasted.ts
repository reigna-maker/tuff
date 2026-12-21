/**
 * A long paste, held as a file.
 *
 * What counts as long, what the file is called, and the first lines a card
 * shows of it. No screen and no network here: the line decides with these
 * and `useAttach` does the rest.
 */

/** More than this many lines is a wall: past what a chat column shows. */
export const LONG_LINES = 40
/** Or more than this many characters on few lines — a blob, not prose. */
export const LONG_CHARS = 4000

/** How many lines, not counting the line breaks at the very end. */
export function linesIn(text: string): number {
  const t = text.replace(/\r\n?/g, '\n').replace(/\n+$/, '')
  return t ? t.split('\n').length : 0
}

/** Whether a paste is held as a file rather than put in the line. */
export function isLong(text: string): boolean {
  return text.length > LONG_CHARS || linesIn(text) > LONG_LINES
}

export type TextKind = 'json' | 'md' | 'log' | 'txt'

/** What the text plainly is, for its extension; `txt` when it is not plain. */
export function textKind(text: string): TextKind {
  const t = text.trim()
  if ((t.startsWith('{') || t.startsWith('[')) && json(t)) return 'json'
  const lines = t.split(/\r?\n/)
  const head = lines.slice(0, 50)
  /* A trace says so on its own; a log by a time or a level on enough of
     its first lines. */
  if (/^\s+at \S.*\(.*\)\s*$/m.test(t) || /^Traceback \(most recent call last\)/m.test(t)) return 'log'
  const logged = head.filter(
    (l) => /^\[?\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(l) || /\b(ERROR|WARN|WARNING|INFO|DEBUG|TRACE|FATAL)\b/.test(l),
  )
  if (head.length > 0 && logged.length / head.length >= 0.3) return 'log'
  /* Markdown: a fence, or a heading with a list or a link — and not a
     script whose lines are mostly `#` comments. */
  if (/^```/m.test(t)) return 'md'
  const headings = lines.filter((l) => /^#{1,6} \S/.test(l)).length
  const hashes = lines.filter((l) => l.startsWith('#')).length
  const listed = /^\s*([-*+]|\d+\.) \S/m.test(t) || /\[[^\]\n]+\]\([^)\s]+\)/.test(t)
  if (headings > 0 && listed && hashes / lines.length < 0.3) return 'md'
  return 'txt'
}

function json(t: string): boolean {
  try {
    JSON.parse(t)
    return true
  } catch {
    return false
  }
}

const two = (n: number) => String(n).padStart(2, '0')

/** `pasted-2026-12-12-1432.log`, by the reader's clock. */
export function pastedName(text: string, at: Date = new Date()): string {
  const day = `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}`
  return `pasted-${day}-${two(at.getHours())}${two(at.getMinutes())}.${textKind(text)}`
}

/** The first lines a card shows of a text file. */
export const HEAD_LINES = 6
export const HEAD_CHARS = 480

/** The start of a text, for its card: its first lines, blank ones at the
    top skipped, cut to `HEAD_CHARS`. Empty for a text with no words. */
export function headOf(text: string): string {
  const lines = text
    .replace(/\r\n?/g, '\n')
    .replace(/^\s*\n/, '')
    .split('\n')
    .slice(0, HEAD_LINES)
  let out = lines.map((l) => l.replace(/\s+$/, '')).join('\n')
  if (out.length > HEAD_CHARS) out = out.slice(0, HEAD_CHARS)
  return out.trim() ? out : ''
}

/** Names whose words a card can show the start of. */
export const TEXT_NAME = /\.(txt|log|json|md|markdown)$/i

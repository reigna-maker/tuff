import { parseCsv } from '@tracker/shared-schema'

/**
 * What a file opened over the page shows, and how it is read.
 *
 * A PDF is the browser's own viewer. A CSV and a Markdown file are read
 * here, with our own code: CSV with the parser the import already uses,
 * Markdown with the one an agent's bodies go through, drawn by `Doc` as
 * every body is — never as HTML. A workbook and a Word file need a parser
 * nobody writes for a preview, so each is a chunk of its own
 * (`sheet.ts`, `word.ts`), fetched the first time one is opened and never
 * for anything else: not with the app, not for a picture.
 *
 * Every read is bounded twice — the size the row says, before anything is
 * fetched, and the bytes as they arrive, since a size is only what was
 * said — and a table is cut to its first rows and columns, said as cut.
 */

export type Viewable = 'pdf' | 'csv' | 'markdown' | 'sheet' | 'word' | 'text'

const SHEET_TYPES = new Set([
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel.sheet.macroenabled.12',
  'application/vnd.ms-excel',
  'application/vnd.oasis.opendocument.spreadsheet',
])
const WORD_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

/** Whether a file opens over the page, and as what — by its type when the
    row knows one, else by its name. A presentation does not: it is saved. */
export function viewable(name: string, type?: string | null): Viewable | null {
  const t = (type ?? '').toLowerCase().split(';')[0]!.trim()
  if (t === 'application/pdf' || /\.pdf$/i.test(name)) return 'pdf'
  if (t === 'text/csv' || t === 'text/tab-separated-values' || /\.(csv|tsv)$/i.test(name)) return 'csv'
  if (t === 'text/markdown' || /\.(md|markdown)$/i.test(name)) return 'markdown'
  if (SHEET_TYPES.has(t) || /\.(xlsx|xlsm|xls|ods)$/i.test(name)) return 'sheet'
  if (t === WORD_TYPE || /\.docx$/i.test(name)) return 'word'
  /* Plain words — a pasted log, a config — as written, in monospace: */
  if (t === 'text/plain' || t === 'application/json' || /\.(txt|log|json)$/i.test(name)) return 'text'
  return null
}

const MB = 1024 * 1024
/** The most of each kind read for a preview; past it, a way to save it. A
    PDF is the browser's to read, at any size. */
export const VIEW_BYTES: Record<Viewable, number> = {
  pdf: Number.POSITIVE_INFINITY,
  csv: 5 * MB,
  markdown: 1 * MB,
  sheet: 5 * MB,
  word: 5 * MB,
  text: 1 * MB,
}
/** A table's first rows and columns; the rest is said, not drawn. */
export const VIEW_ROWS = 500
export const VIEW_COLUMNS = 50
/** A workbook's first sheets, as tabs. */
export const VIEW_SHEETS = 20

/** One table: its first rows, cut to the first columns, and its whole size
    when it is known. */
export type Table = { name: string; rows: string[][]; totalRows: number | null; totalColumns: number }

/** What a Word file is drawn as: elements from a short list, never markup. */
export type WordNode = string | { tag: string; attrs?: Record<string, string>; kids: WordNode[] }

export type Seen =
  | { kind: 'pdf' }
  | { kind: 'table'; sheets: Table[]; letters: boolean }
  | { kind: 'markdown'; doc: unknown }
  | { kind: 'word'; nodes: WordNode[]; leftOut: number }
  | { kind: 'text'; text: string }
  | { kind: 'empty' }
  | { kind: 'tooBig' }
  | { kind: 'failed' }

/* The bytes of a file, or null when there are more than `most`: counted
   as they arrive rather than trusted from a header. */
async function bytesOf(url: string, most: number): Promise<Uint8Array | null> {
  const r = await fetch(url, { credentials: 'same-origin' })
  if (!r.ok || !r.body) throw new Error(`status ${r.status}`)
  const reader = r.body.getReader()
  const parts: Uint8Array[] = []
  let read = 0
  for (;;) {
    const next = await reader.read()
    if (next.done) break
    read += next.value.byteLength
    if (read > most) {
      await reader.cancel().catch(() => {})
      return null
    }
    parts.push(next.value)
  }
  const out = new Uint8Array(read)
  let at = 0
  for (const p of parts) {
    out.set(p, at)
    at += p.byteLength
  }
  return out
}

/** The first rows of a CSV, each cut to the first columns. */
export function csvTable(text: string, name: string): Table {
  const all = parseCsv(text, VIEW_ROWS + 1)
  const more = all.length > VIEW_ROWS
  const rows = all.slice(0, VIEW_ROWS)
  return {
    name,
    rows: rows.map((r) => r.slice(0, VIEW_COLUMNS)),
    totalRows: more ? null : rows.length,
    totalColumns: rows.reduce((m, r) => Math.max(m, r.length), 0),
  }
}

/** A file read for its preview. Anything that goes wrong is `failed`, said
    in the window with a way to save the file — never thrown at the page. */
export async function readView(kind: Viewable, url: string, name: string): Promise<Seen> {
  if (kind === 'pdf') return { kind: 'pdf' }
  try {
    const bytes = await bytesOf(url, VIEW_BYTES[kind])
    if (!bytes) return { kind: 'tooBig' }
    if (bytes.byteLength === 0) return { kind: 'empty' }
    if (kind === 'csv') {
      const table = csvTable(new TextDecoder().decode(bytes), name)
      return table.rows.length ? { kind: 'table', sheets: [table], letters: false } : { kind: 'empty' }
    }
    if (kind === 'markdown') {
      const { fromMarkdown } = await import('@tracker/shared-schema/markdown')
      return { kind: 'markdown', doc: fromMarkdown(new TextDecoder().decode(bytes)) }
    }
    if (kind === 'text') {
      /* Words or nothing: bytes that are not UTF-8 are not a text file,
         whatever it is called, and are saved instead. */
      if (bytes.includes(0)) return { kind: 'failed' }
      return { kind: 'text', text: new TextDecoder('utf-8', { fatal: true }).decode(bytes) }
    }
    if (kind === 'sheet') {
      const { readSheets } = await import('./sheet.js')
      const sheets = readSheets(bytes)
      return sheets.length ? { kind: 'table', sheets, letters: true } : { kind: 'empty' }
    }
    const { readWord } = await import('./word.js')
    const { nodes, leftOut } = await readWord(bytes)
    return nodes.length ? { kind: 'word', nodes, leftOut } : { kind: 'empty' }
  } catch {
    return { kind: 'failed' }
  }
}

/** A spreadsheet's name for a column: A … Z, AA … */
export function letterOf(column: number): string {
  let s = ''
  for (let c = column + 1; c > 0; c = Math.floor((c - 1) / 26)) s = String.fromCharCode(65 + ((c - 1) % 26)) + s
  return s
}

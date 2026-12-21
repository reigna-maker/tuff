import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './glyphs.jsx'
import { Doc } from './Doc.jsx'
import { fileLinks } from '../data/files.js'
import {
  letterOf,
  readView,
  type Seen,
  type Table,
  VIEW_BYTES,
  VIEW_COLUMNS,
  VIEW_ROWS,
  type Viewable,
  viewable,
  type WordNode,
} from '../data/preview.js'
import { BAR } from '../data/words.js'
import { DOC as W } from '../words/doc.js'
import { PREVIEW as P } from '../words/preview.js'

/**
 * A file opened over the page — a PDF, a CSV, a Markdown file, a workbook,
 * a Word file or plain text — with a way to save it.
 *
 * It opens whole: the file is fetched and read when it is pressed, and the
 * window comes up with it drawn. Only when that takes longer than 400 ms
 * does the window come up first, its page the size it will be, and the
 * file is drawn into it in place.
 */

export type Opening = { id: string; name: string; size?: number | null; type?: string | null }
type Open = { name: string; kind: Viewable; url: string | null; seen: Seen | null }

/** The window, and a way to open a file in it. `open` answers false for a
    file that does not open here, which the caller then saves or links. */
export function useFileView(): { open: (f: Opening) => boolean; view: React.ReactNode } {
  const [state, setState] = useState<Open | null>(null)
  const turn = useRef(0)
  const open = useCallback((f: Opening) => {
    const kind = viewable(f.name, f.type)
    if (!kind) return false
    const n = ++turn.current
    const late = setTimeout(() => {
      if (turn.current === n) setState((s) => s ?? { name: f.name, kind, url: null, seen: null })
    }, 400)
    void (async () => {
      const links = await fileLinks(f.id).catch(() => null)
      const seen: Seen = !links
        ? { kind: 'failed' }
        : typeof f.size === 'number' && f.size > VIEW_BYTES[kind]
          ? { kind: 'tooBig' }
          : await readView(kind, links.url, f.name)
      clearTimeout(late)
      if (turn.current === n) setState({ name: f.name, kind, url: links?.url ?? null, seen })
    })()
    return true
  }, [])
  const close = useCallback(() => {
    turn.current++
    setState(null)
  }, [])
  return { open, view: state ? <FileView {...state} onClose={close} /> : null }
}

function FileView({ name, kind, url, seen, onClose }: Open & { onClose: () => void }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [onClose])
  const save = url ? `${url}&download=1&name=${encodeURIComponent(name)}` : undefined
  return createPortal(
    <div
      data-file-view={kind}
      data-pdf-view={kind === 'pdf' || undefined}
      role="dialog"
      aria-modal="true"
      aria-label={name}
      className="fixed inset-0 z-50 flex flex-col bg-dialog-scrim"
      /* Dimmed and a little out of focus, as every window over the work is
         — nothing glass stands on this one. */
      style={{ backdropFilter: 'blur(var(--scrim-blur))', WebkitBackdropFilter: 'blur(var(--scrim-blur))' }}
      onPointerDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="flex h-14 shrink-0 items-center gap-3 px-4" style={{ color: '#fff' }}>
        <span className="min-w-px flex-1 truncate text-md font-medium">{name}</span>
        <a
          data-testid="file-view-save"
          href={save}
          download={name}
          aria-disabled={!save || undefined}
          className="flex h-8 items-center gap-2 rounded-full px-4 text-base font-medium"
          style={{ background: 'rgb(255 255 255 / 0.14)', color: '#fff' }}
        >
          <Icon name="download" size={16} />
          {W.download}
        </a>
        <button
          aria-label={BAR.close}
          onClick={onClose}
          className="flex size-8 items-center justify-center rounded-full"
          style={{ background: 'rgb(255 255 255 / 0.14)', color: '#fff' }}
        >
          <Icon name="close" size={16} />
        </button>
      </div>
      {/* One page, one size, from the first frame: what is drawn on it
          scrolls inside it, and nothing it shows moves the window. */}
      <div
        data-file-page
        className="mx-auto mb-4 flex min-h-px w-[min(1000px,calc(100vw-32px))] flex-1 flex-col overflow-hidden rounded-[12px]"
        style={{ background: kind === 'pdf' ? '#fff' : 'var(--surface)' }}
      >
        {seen?.kind === 'pdf' && url && <iframe title={name} src={url} className="size-full flex-1" />}
        {seen?.kind === 'table' && <Tables sheets={seen.sheets} letters={seen.letters} />}
        {seen?.kind === 'markdown' && (
          <div data-preview-markdown className="min-h-px flex-1 overflow-y-auto">
            <Doc body={seen.doc} className="mx-auto max-w-[720px] px-8 py-8" />
          </div>
        )}
        {seen?.kind === 'word' && <WordPage nodes={seen.nodes} leftOut={seen.leftOut} />}
        {seen?.kind === 'text' && (
          <div data-preview-text className="min-h-px flex-1 overflow-auto">
            <pre className="min-w-max px-8 py-8 font-mono text-sm whitespace-pre text-ink">{seen.text}</pre>
          </div>
        )}
        {(seen?.kind === 'tooBig' || seen?.kind === 'failed' || seen?.kind === 'empty') && (
          <div data-preview-none={seen.kind} className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <Icon name="doc" size={32} className="text-ink-3" />
            <p className="max-w-[360px] text-md text-ink-2">
              {seen.kind === 'tooBig' ? P.tooBig : seen.kind === 'empty' ? P.emptyFile : P.failed}
            </p>
            {save && seen.kind !== 'empty' && (
              <a
                href={save}
                download={name}
                className="flex h-8 items-center gap-2 rounded-full bg-accent px-4 text-base font-medium text-on-accent"
              >
                <Icon name="download" size={16} />
                {W.download}
              </a>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}

/* ----------------------------------------------------------------- tables */

/**
 * A CSV, or a workbook's sheets with their names as tabs along the foot,
 * as a spreadsheet keeps them. A workbook is drawn with its column letters
 * and row numbers; a CSV's first row is its headings, kept in view.
 */
function Tables({ sheets, letters }: { sheets: Table[]; letters: boolean }) {
  const [at, setAt] = useState(0)
  const sheet = sheets[Math.min(at, sheets.length - 1)]!
  const shown = sheet.rows.length
  const columns = Math.min(sheet.totalColumns, VIEW_COLUMNS)
  const cutRows = sheet.totalRows === null || sheet.totalRows > VIEW_ROWS
  const cutColumns = sheet.totalColumns > VIEW_COLUMNS
  const said = [
    cutRows ? P.firstRows(shown, sheet.totalRows) : P.rows(sheet.totalRows ?? shown),
    cutColumns ? P.firstColumns(VIEW_COLUMNS, sheet.totalColumns) : null,
  ]
    .filter(Boolean)
    .join(' · ')
  const cell = 'max-w-[320px] truncate border-r border-b border-line px-2 py-1 text-left align-top'
  const head = rowsHead(sheet, letters)
  const body = letters ? sheet.rows : sheet.rows.slice(1)
  return (
    <>
      <div data-preview-table className="min-h-px flex-1 overflow-auto">
        {shown === 0 ? (
          <p className="px-8 py-8 text-md text-ink-3">{P.emptySheet}</p>
        ) : (
          <table className="border-separate border-spacing-0 text-sm text-ink tabular-nums">
            <thead>
              <tr>
                {letters && <th className={`${cell} sticky top-0 left-0 z-20 bg-sunken`} />}
                {Array.from({ length: columns }, (_, c) => (
                  <th
                    key={c}
                    className={`${cell} sticky top-0 z-10 bg-sunken font-medium ${letters ? 'text-center text-ink-3' : 'text-ink'}`}
                  >
                    {head[c] ?? ''}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {body.map((row, r) => (
                <tr key={r}>
                  {letters && <th className={`${cell} sticky left-0 z-10 bg-sunken text-right font-normal text-ink-3`}>{r + 1}</th>}
                  {Array.from({ length: columns }, (_, c) => (
                    <td key={c} className={cell} title={(row[c] ?? '').length > 40 ? row[c] : undefined}>
                      {row[c] ?? ''}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div className="flex h-12 shrink-0 items-center gap-2 border-t border-line px-2">
        {letters && (
          <div role="tablist" aria-label={P.sheets} className="flex min-w-px flex-1 items-center gap-1 overflow-x-auto">
            {sheets.map((s, i) => (
              <button
                key={`${i}-${s.name}`}
                role="tab"
                data-sheet-tab={s.name}
                aria-selected={i === at}
                onClick={() => setAt(i)}
                className={`h-8 shrink-0 rounded-[var(--r-row)] px-3 text-base ${i === at ? 'bg-hover font-medium text-ink' : 'text-ink-2 mouse:hover:bg-hover'}`}
              >
                {s.name}
              </button>
            ))}
          </div>
        )}
        <span data-preview-rows className={`shrink-0 px-2 text-sm text-ink-3 tabular-nums ${letters ? '' : 'ml-auto'}`}>
          {said}
        </span>
      </div>
    </>
  )
}

const rowsHead = (sheet: Table, letters: boolean): string[] =>
  letters ? Array.from({ length: Math.min(sheet.totalColumns, VIEW_COLUMNS) }, (_, c) => letterOf(c)) : (sheet.rows[0] ?? [])

/* ------------------------------------------------------------------- word */

/** How each kept element of a Word file is drawn; nothing else is. */
const WORD_CLASS: Record<string, string> = {
  p: 'my-2',
  h1: 'mt-6 mb-2 text-xl font-semibold',
  h2: 'mt-6 mb-2 text-lg font-semibold',
  h3: 'mt-4 mb-2 text-md font-semibold',
  h4: 'mt-4 mb-1 font-semibold',
  h5: 'mt-4 mb-1 font-semibold',
  h6: 'mt-4 mb-1 font-semibold text-ink-2',
  ul: 'my-2 list-disc pl-6',
  ol: 'my-2 list-decimal pl-6',
  li: 'my-1',
  blockquote: 'my-2 border-l-2 border-line-strong pl-4 text-ink-2',
  pre: 'my-2 overflow-x-auto rounded-[var(--r-row)] bg-sunken p-4 font-mono text-sm',
  code: 'font-mono text-sm',
  table: 'my-4 border-separate border-spacing-0 border-t border-l border-line text-sm',
  th: 'border-r border-b border-line px-2 py-1 text-left align-top font-semibold [&>p]:my-0',
  td: 'border-r border-b border-line px-2 py-1 align-top [&>p]:my-0',
  a: 'text-accent underline',
  img: 'my-2 inline-block h-auto max-w-full',
  strong: 'font-semibold',
  b: 'font-semibold',
  em: 'italic',
  i: 'italic',
  u: 'underline',
  s: 'line-through',
}

function drawWord(node: WordNode, key: number): React.ReactNode {
  if (typeof node === 'string') return node
  const Tag = node.tag as 'p'
  const kids = node.kids.length ? node.kids.map(drawWord) : undefined
  const a = node.attrs ?? {}
  const props: Record<string, unknown> = { className: WORD_CLASS[node.tag] }
  if (node.tag === 'a') Object.assign(props, { href: a.href, target: '_blank', rel: 'noreferrer noopener' })
  if (node.tag === 'img') return <img key={key} src={a.src} alt={a.alt ?? ''} className={WORD_CLASS.img} />
  if (node.tag === 'br') return <br key={key} />
  if (a.colspan) props.colSpan = Number(a.colspan)
  if (a.rowspan) props.rowSpan = Number(a.rowspan)
  return (
    <Tag key={key} {...props}>
      {kids}
    </Tag>
  )
}

function WordPage({ nodes, leftOut }: { nodes: WordNode[]; leftOut: number }) {
  return (
    <div data-preview-word className="min-h-px flex-1 overflow-y-auto">
      <article className="mx-auto max-w-[720px] px-8 py-8 text-base text-ink" style={{ letterSpacing: 'var(--track-body)' }}>
        {leftOut > 0 && <p className="mb-4 rounded-[var(--r-row)] bg-sunken px-4 py-2 text-sm text-ink-2">{P.picturesLeftOut}</p>}
        {nodes.map(drawWord)}
      </article>
    </div>
  )
}

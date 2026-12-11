/**
 * A written document as a page of its own.
 *
 * The body walked into elements, each word escaped as it is written:
 * nothing in a body is ever written into the page as markup, whatever it
 * says. A link keeps its address only when it is `http`, `https` or
 * `mailto`; a picture's `src` is only ever bytes this server read and
 * sniffed. And the page forbids itself scripts in a CSP of its own, so an
 * escape missed here still runs nothing.
 */

type Node = {
  type?: string
  text?: string
  attrs?: Record<string, unknown>
  marks?: { type: string; attrs?: Record<string, unknown> }[]
  content?: Node[]
}

/** What a file a body shows is written as: its address in Compound, and its bytes when it is a picture that was read. */
export type Shown = { href: string | null; src: string | null }

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/** An address a link may keep: the web's and mail's, nothing that runs. */
export function safeHref(href: unknown): string | null {
  if (typeof href !== 'string') return null
  const h = href.trim()
  return /^(https?:\/\/|mailto:)/i.test(h) ? h : null
}

const word = (v: unknown) => (typeof v === 'string' ? v : '')
const count = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) && v > 1 && v < 1000 ? v : null)

/* The PDF page's styles (`web/src/data/print.ts`), for a screen as well as paper. */
const STYLE = `
* { box-sizing: border-box; }
body { font: 16px/1.6 -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", system-ui, sans-serif; color: #111; background: #fff; margin: 0; padding: 48px 16px; }
main { max-width: 720px; margin: 0 auto; }
h1.title { font-size: 32px; line-height: 1.2; letter-spacing: -0.01em; margin: 0 0 8px; }
p.facts { color: #666; font-size: 14px; margin: 0 0 24px; padding-bottom: 16px; border-bottom: 1px solid #ddd; }
h2, h3, h4, h5, h6 { line-height: 1.25; margin: 24px 0 8px; }
p { margin: 0 0 12px; }
ul, ol { margin: 0 0 12px; padding-left: 24px; }
li > p { margin: 0; }
blockquote { margin: 0 0 12px; padding-left: 12px; border-left: 4px solid #ddd; color: #444; }
pre, code { font-family: ui-monospace, "SF Mono", Menlo, monospace; font-size: 14px; }
code { background: #f2f2f3; padding: 0 4px; border-radius: 4px; }
pre { background: #f5f5f5; padding: 12px 16px; border-radius: 8px; white-space: pre-wrap; overflow-wrap: anywhere; }
pre code { background: none; padding: 0; }
figure { margin: 0 0 12px; }
figcaption { color: #666; font-size: 14px; margin-top: 4px; }
img { max-width: 100%; height: auto; border-radius: 8px; }
table { border-collapse: collapse; margin: 0 0 12px; width: 100%; }
td, th { border: 1px solid #ddd; padding: 4px 8px; vertical-align: top; text-align: left; }
th { background: #f5f5f5; font-weight: 600; }
td > p, th > p { margin: 0; }
a { color: #1a5fd0; }
hr { border: 0; border-top: 1px solid #ddd; margin: 16px 0; }
.callout { display: flex; gap: 8px; padding: 12px 16px; margin: 0 0 12px; border-radius: 8px; background: #f2f2f3; }
.callout[data-tone="blue"] { background: #e7f1ff; }
.callout[data-tone="green"] { background: #e8f7ec; }
.callout[data-tone="yellow"] { background: #fff8db; }
.callout[data-tone="red"] { background: #ffeceb; }
.callout-emoji { flex: none; }
.callout-body { flex: 1; min-width: 0; }
.callout-body p:last-child { margin-bottom: 0; }
details { margin: 0 0 12px; }
details > summary { font-weight: 600; margin: 0 0 4px; cursor: pointer; }
details > .toggle-inside { padding-left: 16px; }
@media print { body { padding: 0; } }
`

/** A body, as elements. */
export function bodyHtml(body: unknown, shown: (fileId: string) => Shown | null): string {
  const all = (kids: Node[] | undefined) => (kids ?? []).map(node).join('')
  function text(n: Node): string {
    let t = esc(n.text ?? '')
    for (const m of n.marks ?? []) {
      if (m.type === 'bold') t = `<strong>${t}</strong>`
      else if (m.type === 'italic') t = `<em>${t}</em>`
      else if (m.type === 'strike') t = `<s>${t}</s>`
      else if (m.type === 'underline') t = `<u>${t}</u>`
      else if (m.type === 'code') t = `<code>${t}</code>`
      else if (m.type === 'link') {
        const href = safeHref(m.attrs?.href)
        if (href) t = `<a href="${esc(href)}">${t}</a>`
      }
    }
    return t
  }
  function node(n: Node): string {
    switch (n.type) {
      case 'text':
        return text(n)
      case 'hardBreak':
        return '<br>'
      case 'mention':
        return word(n.attrs?.label) ? `@${esc(word(n.attrs?.label))}` : ''
      /* A task named in it, as its handle and title — the chip's words. */
      case 'taskref': {
        const key = word(n.attrs?.key) ? `${word(n.attrs?.key)}-` : '#'
        const number = typeof n.attrs?.number === 'number' ? `${key}${n.attrs.number} ` : ''
        return esc(`${number}${word(n.attrs?.title)}`)
      }
      case 'docref':
        return esc(word(n.attrs?.title))
      case 'doc':
        return all(n.content)
      case 'paragraph':
        return `<p>${all(n.content)}</p>`
      /* One below the title, which is the page's only first heading. */
      case 'heading': {
        const level = Math.min(6, Math.max(2, (Number(n.attrs?.level) || 1) + 1))
        return `<h${level}>${all(n.content)}</h${level}>`
      }
      case 'blockquote':
        return `<blockquote>${all(n.content)}</blockquote>`
      case 'callout': {
        const tone = /^[a-z]{1,16}$/.test(word(n.attrs?.tone)) ? word(n.attrs?.tone) : ''
        const emoji = word(n.attrs?.emoji).trim()
        return `<div class="callout"${tone ? ` data-tone="${tone}"` : ''}>${
          emoji ? `<span class="callout-emoji">${esc(emoji)}</span>` : ''
        }<div class="callout-body">${all(n.content)}</div></div>`
      }
      /* A toggle as HTML's own fold, open: a page read later, or printed,
         should not hide what it says. */
      case 'details': {
        const summary = n.content?.find((k) => k.type === 'detailsSummary')
        const inside = n.content?.find((k) => k.type === 'detailsContent')
        return `<details open><summary>${all(summary?.content)}</summary><div class="toggle-inside">${all(inside?.content)}</div></details>`
      }
      case 'codeBlock': {
        const language = word(n.attrs?.language)
          .replace(/[^\w+#.-]/g, '')
          .slice(0, 32)
        const code = (n.content ?? []).map((k) => k.text ?? '').join('')
        return `<pre><code${language ? ` class="language-${language}"` : ''}>${esc(code)}</code></pre>`
      }
      case 'horizontalRule':
        return '<hr>'
      case 'bulletList':
        return `<ul>${all(n.content)}</ul>`
      case 'orderedList': {
        const start = count(n.attrs?.start)
        return `<ol${start ? ` start="${start}"` : ''}>${all(n.content)}</ol>`
      }
      case 'listItem':
        return `<li>${all(n.content)}</li>`
      case 'table':
        return `<table><tbody>${all(n.content)}</tbody></table>`
      case 'tableRow':
        return `<tr>${all(n.content)}</tr>`
      case 'tableHeader':
      case 'tableCell': {
        const tag = n.type === 'tableHeader' ? 'th' : 'td'
        const span = [
          count(n.attrs?.colspan) ? ` colspan="${count(n.attrs?.colspan)}"` : '',
          count(n.attrs?.rowspan) ? ` rowspan="${count(n.attrs?.rowspan)}"` : '',
        ].join('')
        return `<${tag}${span}>${all(n.content)}</${tag}>`
      }
      case 'attachment': {
        const id = word(n.attrs?.fileId)
        const name = word(n.attrs?.name) || 'file'
        const file = id ? shown(id) : null
        const named = file?.href ? `<a href="${esc(file.href)}">${esc(name)}</a>` : esc(name)
        if (file?.src) return `<figure><img src="${esc(file.src)}" alt="${esc(name)}"><figcaption>${named}</figcaption></figure>`
        return `<p>${named}</p>`
      }
      /* Anything else is what it holds — a block nobody has taught this yet
         still says its words. */
      default:
        return typeof n.text === 'string' ? text(n) : all(n.content)
    }
  }
  return node((body ?? { type: 'doc' }) as Node)
}

/** The whole page: its title, a line of facts, and the body. */
export function docHtml(o: {
  title: string
  facts: string[]
  body: unknown
  shown: (fileId: string) => Shown | null
  lang?: string
}): string {
  const facts = o.facts.filter(Boolean)
  return `<!doctype html>
<html lang="${/^[A-Za-z]{2}(-[A-Za-z]{2})?$/.test(o.lang ?? '') ? o.lang : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'">
<title>${esc(o.title)}</title>
<style>${STYLE}</style>
</head>
<body>
<main>
<h1 class="title">${esc(o.title)}</h1>
${facts.length ? `<p class="facts">${facts.map(esc).join(' · ')}</p>\n` : ''}<article>${bodyHtml(o.body, o.shown)}</article>
</main>
</body>
</html>
`
}

/** A name a file system takes: what one refuses taken out, at most 120 characters. */
export function fileNameOf(name: string, fallback: string): string {
  const clean = name
    .replace(/[\u0000-\u001f\u007f/\\:*?"<>|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+/, '')
    .slice(0, 120)
    .trim()
  return clean || fallback
}

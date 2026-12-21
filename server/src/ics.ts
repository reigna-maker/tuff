/**
 * iCalendar, written — RFC 5545, as much of it as a calendar link needs.
 * A `VCALENDAR` of `VEVENT`s, nothing
 * else: no `VTIMEZONE` (a moment is written in UTC), no `VALARM`, no
 * attendees.
 *
 * Every word in it that somebody typed — a title, a project's name, an
 * address — goes through `text` or `uri`, so it is a value and never a
 * line or a property of its own: a title with a newline and
 * `END:VEVENT` in it is one escaped value.
 */

/** A day, `YYYY-MM-DD`. */
export type Day = string

export type IcsEvent = {
  uid: string
  title: string
  /** Days, both included, for an all-day line; or moments, ISO. */
  when: { days: { first: Day; last: Day } } | { moments: { starts: string; ends: string } }
  url?: string | null
  location?: string | null
  description?: string | null
  /** A task: free time, not a meeting. */
  free?: boolean
  updated?: string | null
}

const CRLF = '\r\n'

/**
 * A TEXT value (3.3.11): a backslash, a semicolon and a comma escaped, a
 * line break written as `\n`. Every other control character goes, C1's
 * too, and the Unicode line and paragraph separators — a calendar has no
 * use for them, and a lenient parser may take one for the end of a line
 * and read what follows as a property of its own.
 */
export function text(s: string): string {
  return s
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u2028\u2029]/g, '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n')
}

/**
 * A URI value (3.3.13) is not escaped as text, so only an address that
 * could not break a line or a property is written at all: `http` or
 * `https`, no space, no control character, no quote. Anything else is
 * left out rather than mended.
 */
export function uri(s: string | null | undefined): string | null {
  if (!s) return null
  if (!/^https?:\/\/[^\s"\u0000-\u001f\u007f-\u009f\u2028\u2029]+$/i.test(s)) return null
  return s
}

/**
 * A content line folded at 75 octets (3.1): the rest goes on lines that
 * begin with a space. Cut between characters, never inside one, so a
 * title in Armenian or with an emoji is not split into bytes no decoder
 * reads.
 */
export function fold(line: string): string {
  const enc = new TextEncoder()
  if (enc.encode(line).length <= 75) return line
  const out: string[] = []
  let cur = ''
  let size = 0
  /* The first line holds 75 octets; each after it a space and 74. */
  let room = 75
  for (const ch of line) {
    const n = enc.encode(ch).length
    if (size + n > room) {
      out.push(cur)
      cur = ''
      size = 0
      room = 74
    }
    cur += ch
    size += n
  }
  out.push(cur)
  return out.join(`${CRLF} `)
}

/** `20261218` from `2026-12-18`. */
export const dateValue = (d: Day): string => d.replace(/-/g, '')

/** `20261218T090000Z` from any ISO moment. */
export function utcValue(iso: string): string {
  return new Date(iso)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '')
}

/** The day after, for an all-day line's end, which RFC 5545 leaves out. */
export function nextDay(d: Day): Day {
  const t = new Date(`${d}T00:00:00Z`)
  t.setUTCDate(t.getUTCDate() + 1)
  return t.toISOString().slice(0, 10)
}

export type IcsCalendar = {
  name: string
  /** The moment it was written, for every `DTSTAMP`. */
  now: string
  events: IcsEvent[]
}

/** The whole calendar, CRLF line endings, each line folded. */
export function calendar(c: IcsCalendar): string {
  const stamp = utcValue(c.now)
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Tuff//Calendar link//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${text(c.name)}`,
    `NAME:${text(c.name)}`,
    /* Ask again hourly: Outlook and Apple read these; Google keeps its own pace. */
    'REFRESH-INTERVAL;VALUE=DURATION:PT1H',
    'X-PUBLISHED-TTL:PT1H',
  ]
  for (const e of c.events) {
    lines.push('BEGIN:VEVENT', `UID:${text(e.uid)}`, `DTSTAMP:${stamp}`)
    if ('days' in e.when) {
      lines.push(`DTSTART;VALUE=DATE:${dateValue(e.when.days.first)}`, `DTEND;VALUE=DATE:${dateValue(nextDay(e.when.days.last))}`)
    } else {
      lines.push(`DTSTART:${utcValue(e.when.moments.starts)}`, `DTEND:${utcValue(e.when.moments.ends)}`)
    }
    lines.push(`SUMMARY:${text(e.title)}`)
    const url = uri(e.url)
    if (url) lines.push(`URL:${url}`)
    /* Asked again here, beside the read that chose it: a place is only an
       address, and only one that could not break the line. */
    const place = uri(e.location)
    if (place) lines.push(`LOCATION:${text(place)}`)
    if (e.description) lines.push(`DESCRIPTION:${text(e.description)}`)
    lines.push(`TRANSP:${e.free ? 'TRANSPARENT' : 'OPAQUE'}`)
    if (e.updated) lines.push(`LAST-MODIFIED:${utcValue(e.updated)}`)
    lines.push('END:VEVENT')
  }
  lines.push('END:VCALENDAR')
  return lines.map(fold).join(CRLF) + CRLF
}

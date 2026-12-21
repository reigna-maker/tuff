import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../data/api.js'
import { onHeard } from '../data/live.js'
import { dayAndClock } from '../data/said.js'
import { SEEN as W, type SeenThing } from '../words/seen.js'
import { Icon } from './glyphs.jsx'
import { Avatar, Popover } from './kit.jsx'

/**
 * Seen by.
 *
 * Who has been shown an announcement or a document, and who of the people
 * who can see it has not. The lists come in the thing's own read, so the
 * line is drawn with it; a face somebody else adds arrives on the shell's
 * socket as a word (`seen`), and the lists are read again in place.
 */
export type SeenPerson = { actor_id: string; name: string; avatar_url?: string | null; seen_at?: string }
export type Seen = { by: SeenPerson[]; not_yet: SeenPerson[] }

/**
 * The lists, and the mark this screen sends for the person looking at it.
 *
 * Sent when the thing is drawn and the window is in front — never by a
 * read, which the screen also does ahead of time under the pointer. Once
 * per thing on this screen; the server keeps the first anyway. The face
 * moves from Not seen yet to Seen by at once, and stays there through a
 * read that was asked before the mark landed.
 */
export function useSeen({
  kind,
  id,
  read,
  meId,
  mark,
}: {
  kind: SeenThing
  id: string
  /** What the thing's read carried, or null where nothing is marked. */
  read: Seen | null | undefined
  meId: string
  /** Whether to say this person was shown it: published, and not theirs. */
  mark: boolean
}): Seen | null {
  const sent = useRef<string | null>(null)
  const withMe = useCallback(
    (s: Seen | null): Seen | null => {
      if (!s || sent.current !== id || s.by.some((p) => p.actor_id === meId)) return s
      const me = s.not_yet.find((p) => p.actor_id === meId)
      if (!me) return s
      return { by: [...s.by, { ...me, seen_at: new Date().toISOString() }], not_yet: s.not_yet.filter((p) => p !== me) }
    },
    [id, meId],
  )
  const [seen, setSeen] = useState<Seen | null>(() => read ?? null)
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new read of the thing is a new answer; `withMe` keeps the mark this screen sent
  useEffect(() => setSeen(withMe(read ?? null)), [read])

  const path = `/${kind === 'post' ? 'posts' : 'files'}/${id}/seen`
  useEffect(() => {
    if (!mark || sent.current === id) return
    const send = () => {
      if (document.visibilityState !== 'visible' || sent.current === id) return
      sent.current = id
      setSeen((s) => withMe(s))
      void api<{ seen: Seen | null }>(path, { method: 'POST' })
        .then((r) => setSeen(withMe(r.seen)))
        .catch(() => {
          /* Not marked: asked again the next time it is opened. */
          sent.current = null
        })
    }
    send()
    document.addEventListener('visibilitychange', send)
    return () => document.removeEventListener('visibilitychange', send)
  }, [mark, id, path, withMe])

  /* Somebody else was shown it: the lists again, in place. */
  useEffect(
    () =>
      onHeard((word, said) => {
        if (word !== 'seen' || said?.object_id !== id) return
        void api<{ seen: Seen | null }>(path)
          .then((r) => setSeen(withMe(r.seen)))
          .catch(() => {})
      }),
    [id, path, withMe],
  )
  return seen
}

/** "Ann", "Ann and Bruno", "Ann, Bruno and Carla", "Ann, Bruno and 3 others". */
function names(people: SeenPerson[]): string {
  const n = people.map((p) => p.name)
  if (n.length <= 1) return n[0] ?? ''
  if (n.length === 2) return W.two(n[0]!, n[1]!)
  if (n.length === 3) return W.two(`${n[0]}, ${n[1]}`, n[2]!)
  return W.andMore(`${n[0]}, ${n[1]}`, n.length - 2)
}

/** Whoever has a face: a person on a list here, or a chat message's reader. */
type Faced = { actor_id: string; name: string; avatar_url?: string | null | undefined }

export function Faces({ people, size, max, ground }: { people: Faced[]; size: 20 | 24; max: number; ground: string }) {
  return (
    <span className={`flex shrink-0 items-center ${size === 24 ? '-space-x-2' : '-space-x-1'}`}>
      {people.slice(0, max).map((p) => (
        /* A box of the face's own size, ringed in the ground it is on, so
           the overlap reads as faces in a row and not as one blot. */
        <span
          key={p.actor_id}
          data-seen-face={p.name}
          className={`af-stack flex ${size === 24 ? 'size-6' : 'size-5'} shrink-0 items-center justify-center`}
          style={{ boxShadow: `0 0 0 2px ${ground}`, borderRadius: 9999, ['--af-ground' as string]: ground }}
        >
          <Avatar name={p.name} id={p.actor_id} url={p.avatar_url ?? null} size={size} />
        </span>
      ))}
    </span>
  )
}

/** Both lists, each first view with its day — what either face opens. */
function Panel({ kind, seen, meId }: { kind: SeenThing; seen: Seen; meId: string }) {
  const row = (p: SeenPerson) => (
    <div key={p.actor_id} data-seen-row={p.name} className="flex h-10 shrink-0 items-center gap-3 px-2">
      <Avatar name={p.name} id={p.actor_id} url={p.avatar_url ?? null} size={24} />
      <span className="min-w-px flex-1 truncate text-base text-ink">
        {p.name}
        {p.actor_id === meId && <span className="text-ink-3">{W.you}</span>}
      </span>
      {p.seen_at && <span className="shrink-0 text-sm text-ink-3">{dayAndClock(p.seen_at)}</span>}
    </div>
  )
  return (
    <div data-seen-panel className="flex max-h-[420px] flex-col overflow-y-auto px-2 py-2">
      {seen.by.length > 0 && (
        <>
          <div className="flex h-8 shrink-0 items-center px-2 text-sm font-medium text-ink-2">
            {W.seenBy(kind)} · {seen.by.length}
          </div>
          {seen.by.map(row)}
        </>
      )}
      {seen.not_yet.length > 0 && (
        <>
          <div className={`flex h-8 shrink-0 items-center px-2 text-sm font-medium text-ink-2 ${seen.by.length ? 'mt-2' : ''}`}>
            {W.notYet(kind)} · {seen.not_yet.length}
          </div>
          {seen.not_yet.map(row)}
        </>
      )}
    </div>
  )
}

/**
 * Under an announcement: the faces and who they are, and who has not seen
 * it yet, on one line of one height — a face arriving never moves the
 * replies under it. The rest of the names are behind the press.
 */
export function SeenLine({ kind, seen, meId }: { kind: SeenThing; seen: Seen | null; meId: string }) {
  if (!seen || (seen.by.length === 0 && seen.not_yet.length === 0)) return null
  const face = (
    <span data-seen-line className="flex h-8 min-w-px items-center gap-2">
      {seen.by.length > 0 ? (
        <Faces people={seen.by} size={24} max={6} ground="var(--canvas)" />
      ) : (
        <span className="flex size-6 shrink-0 items-center justify-center text-ink-3">
          <Icon name="eye" size={16} />
        </span>
      )}
      <span className="min-w-px truncate text-base">
        {seen.by.length > 0 && (
          <span className="text-ink-2">{seen.not_yet.length === 0 ? W.everyone(kind) : W.seenByNames(kind, names(seen.by))}</span>
        )}
        {seen.by.length > 0 && seen.not_yet.length > 0 && <span className="text-ink-3"> · </span>}
        {seen.not_yet.length > 0 && <span className="text-ink-3">{W.notYetNames(kind, names(seen.not_yet))}</span>}
      </span>
    </span>
  )
  return (
    <Popover shape="bare" width={320} testId="seen-by" said={W.seenBy(kind)} label={face}>
      {() => <Panel kind={kind} seen={seen} meId={meId} />}
    </Popover>
  )
}

/**
 * In a document's ⋯, first: "Seen by 1 of 3" and the first faces at the
 * row's end, as a chat message's ⋯ has it. The
 * head keeps to who can see it; who has is one press further, where it is
 * looked for. Pressed, the menu becomes the panel.
 */
export function SeenRow({ kind, seen, onPress }: { kind: SeenThing; seen: Seen | null; onPress: () => void }) {
  if (!seen || (seen.by.length === 0 && seen.not_yet.length === 0)) return null
  const of = seen.by.length + seen.not_yet.length
  const said = seen.by.length === 0 ? W.notYet(kind) : seen.not_yet.length === 0 ? W.everyone(kind) : W.seenOf(kind, seen.by.length, of)
  return (
    <button
      data-row
      data-testid="seen-by"
      onClick={onPress}
      className="flex w-full items-center gap-3 px-3 text-left text-base text-ink"
      style={{ height: 'var(--row-h)' }}
    >
      <Icon name="eye" size={16} className="text-ink-2" />
      <span className="min-w-0 flex-1 truncate">{said}</span>
      {seen.by.length > 0 && (
        <span data-seen-faces className="flex shrink-0">
          <Faces people={seen.by} size={20} max={3} ground="var(--surface)" />
        </span>
      )}
    </button>
  )
}

/** Both lists, in a menu's place. */
export function SeenPanel({ kind, seen, meId }: { kind: SeenThing; seen: Seen; meId: string }) {
  return <Panel kind={kind} seen={seen} meId={meId} />
}

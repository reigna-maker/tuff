import { useContext, useEffect, useMemo, useState } from 'react'
import type { EventInList, ProjectHome as Home } from '@tracker/shared-schema'
import { unlessOffline } from '../../data/api.js'
import { ahead, known, whenRead } from '../../data/ahead.js'
import { daysAfter, today } from '../../data/calendar.js'
import { drawnOf } from '../../data/events.js'
import { homePath } from '../../data/home.js'
import { LABEL, TOOL_ICON, toolsOf } from '../../data/tools.js'
import { useWeek, weekOrder, isoDayOf, leadOf } from '../../data/week.js'
import { monthName, weekday } from '../../data/words.js'
import { PROJECT_SAID as W } from '../../words/project.js'
import { ago } from '../chat/messageRow.jsx'
import { Icon, type IconName } from '../glyphs.jsx'
import type { ProjectProps } from '../Project.jsx'
import { Avatar, Dot, DocMark, PageTitle, Popover, Toolbar, folderColor, writtenDay } from '../kit.jsx'
import { PersonDoorsContext, personOf } from '../PersonCard.jsx'
import { calendarAhead } from '../tasks/useTaskData.js'
import { Picture } from '../pictureMark.jsx'

/**
 * A project's home.
 *
 * A card for each tool the project has on, in the project's own order, and
 * each card is one press: anywhere on it opens its tool. What is inside is
 * the tool's latest, live and read-only — a picture of the tool, not a
 * second way to work in it. One read answers every card (`GET
 * /api/projects/:id/home`), asked ahead when the pointer is on the
 * project's row and kept on the device, so the page opens whole on what it
 * showed last and the server's answer replaces it in place. Each card's
 * body has a height of its own whatever it holds, so nothing under it
 * moves when an answer lands.
 */

type HomeFile = NonNullable<Home['files']>[number]
type Project = ProjectProps['project']
type Navigate = (to: { tool?: string; objectId?: string | null; kind?: string | null }) => void

export function ProjectHome({
  project,
  canReadActivity,
  canSettings,
  revision,
  onNavigate,
}: {
  project: Project
  canReadActivity: boolean
  /** Whether Settings is a tab for this reader: with the column put away, the head is its door. */
  canSettings: boolean
  /** Changes when the project says something in it changed: read again. */
  revision: number
  onNavigate: Navigate
}) {
  const path = homePath(project.id)
  const [home, setHome] = useState<Home | null>(() => known<Home>(path))
  /* Drawn once the answer is in hand or four hundred milliseconds have
     gone by, whichever comes first: a frame that fills a moment later is
     what "opens whole" rules out. */
  const [ready, setReady] = useState(() => known(path) !== null)
  useEffect(() => {
    let live = true
    setHome(known<Home>(path))
    if (known(path) === null) {
      setReady(false)
      void whenRead([path]).then(() => live && setReady(true))
    }
    return () => {
      live = false
    }
  }, [path])
  // biome-ignore lint/correctness/useExhaustiveDependencies: revision is the trigger: the cards are read again when the project says something changed
  useEffect(() => {
    let live = true
    ahead<Home>(path, true)
      .then((h) => {
        if (!live) return
        setHome(h)
        setReady(true)
      })
      .catch(
        unlessOffline(() => {
          if (live) setReady(true)
        }),
      )
    return () => {
      live = false
    }
  }, [path, revision])

  const tools = toolsOf(project)
  const head = (
    <Toolbar>
      <span className="mr-auto flex min-w-px items-center gap-3">
        <PageTitle>{project.name}</PageTitle>
      </span>
      {home && home.faces.length > 0 && <Faces faces={home.faces} />}
      {canReadActivity && (
        <button
          type="button"
          data-testid="home-activity"
          onClick={() => onNavigate({ tool: 'activity', objectId: null })}
          className="flex h-8 shrink-0 items-center gap-2 rounded-[var(--r-row)] px-3 text-base text-ink-2 transition-colors mouse:hover:bg-[var(--hover)] mouse:hover:text-ink"
        >
          <Icon name="history" size={16} />
          {W.viewActivity}
        </button>
      )}
      {/* The column is put away on the home, and Settings is the one tab
          that has no card and no other door here. */}
      {canSettings && (
        <button
          type="button"
          data-testid="home-settings"
          onClick={() => onNavigate({ tool: 'settings', objectId: null })}
          className="flex h-8 shrink-0 items-center gap-2 rounded-[var(--r-row)] px-3 text-base text-ink-2 transition-colors mouse:hover:bg-[var(--hover)] mouse:hover:text-ink"
        >
          <Icon name={TOOL_ICON.settings ?? 'gear'} size={16} />
          {LABEL.settings}
        </button>
      )}
    </Toolbar>
  )

  return (
    /* Its own top, where every other tool takes twelve from the body: the
       description stands close under the name it describes, as a subtitle,
       and without one the cards start where any tool's work does. */
    <div
      data-testid="project-home"
      className={`flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto ${project.description ? '' : 'pt-3'}`}
      data-foot
    >
      {head}
      {project.description && <p className="shrink-0 text-base text-ink-2">{project.description}</p>}
      {ready && (
        <div className="grid shrink-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {tools.map((t) => (
            <HomeCard
              key={t}
              tool={t}
              onOpen={() => (t === 'calendar' ? openCalendar(project.id, onNavigate) : onNavigate({ tool: t, objectId: null, kind: null }))}
              {...(t === 'calendar' ? { onNear: () => void calendarAhead(project.id) } : {})}
            >
              {t === 'tasks' && <TasksCard home={home} />}
              {t === 'messages' && <ChatCard home={home} />}
              {t === 'calendar' && <CalendarCard home={home} projectId={project.id} />}
              {t === 'files' && <FilesCard home={home} />}
              {t === 'posts' && <PostsCard home={home} />}
            </HomeCard>
          ))}
        </div>
      )}
    </div>
  )
}

/** The projects whose Calendar card is waiting for its weeks: once each. */
const calendarOpening = new Set<string>()

/**
 * The Calendar opened from its card as from its tab in the column: its
 * first weeks asked as the pointer arrives and waited for on the press, up
 * to 400 ms and usually not at all, so the month opens drawn.
 */
function openCalendar(projectId: string, onNavigate: Navigate) {
  if (calendarOpening.has(projectId)) return
  calendarOpening.add(projectId)
  void Promise.race([calendarAhead(projectId), new Promise((r) => setTimeout(r, 400))]).then(() => {
    calendarOpening.delete(projectId)
    onNavigate({ tool: 'calendar', objectId: null, kind: null })
  })
}

/* ------------------------------------------------------------- a card */

/**
 * A card: one press, the whole of it, to its tool.
 *
 * The a call: the home is a page of doors, as Basecamp's
 * project page is, and what is on a card is the tool's latest to look at —
 * no row, day or list inside it is a press of its own, so the card is one
 * stop for Tab and one target for the hand. A button, as the sidebar's
 * rows are, holding only phrasing content (spans), so nothing in it is
 * interactive and the markup stays valid. Its name is the tool's; what it
 * shows is a picture of the tool and is not read out as the button's name.
 *
 * Flat, as every content surface is (`glass.md`), its head the tool's own
 * icon and name, and a body of one height whatever is in it.
 */
function HomeCard({
  tool,
  onOpen,
  onNear,
  children,
}: {
  tool: string
  onOpen: () => void
  onNear?: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      data-testid={`home-card-${tool}`}
      aria-label={LABEL[tool]}
      onClick={onOpen}
      onPointerEnter={onNear}
      className="group flex w-full min-w-0 flex-col overflow-hidden border border-[var(--line)] bg-[var(--card)] text-left transition-[border-color,box-shadow] duration-150 ease-[var(--ease-out)] mouse:hover:border-[var(--line-strong)] mouse:hover:shadow-[0_4px_16px_rgb(0_0_0/0.06)]"
      style={{ borderRadius: 'var(--r-card)' }}
    >
      <span
        className="flex h-12 w-full shrink-0 items-center gap-2 px-4 text-md font-medium text-ink"
        style={{ letterSpacing: 'var(--track-body)' }}
      >
        <Icon name={TOOL_ICON[tool] ?? 'doc'} size={16} tone="quiet" />
        <span className="min-w-0 flex-1 truncate">{LABEL[tool]}</span>
        <Icon
          name="chevR"
          size={14}
          tone="quiet"
          className="opacity-0 transition-opacity group-focus-visible:opacity-100 mouse:group-hover:opacity-100"
        />
      </span>
      <span data-home-body className="flex h-[288px] w-full flex-col overflow-hidden px-2 pb-2">
        {children}
      </span>
    </button>
  )
}

/** A line in a card: what it names, to look at — the card is the press. */
function Row({ children, tall = false }: { children: React.ReactNode; tall?: boolean }) {
  return (
    <span data-testid="home-row" className={`flex w-full min-w-0 shrink-0 items-center gap-3 px-2 ${tall ? 'py-2' : 'h-10'}`}>
      {children}
    </span>
  )
}

function Empty({ children }: { children: React.ReactNode }) {
  return <span className="block px-2 py-2 text-base text-ink-3">{children}</span>
}

/**
 * The faces of who was active lately, and on a press the list of them with
 * their names, each opening that person's window — as a room's faces do.
 */
function Faces({ faces }: { faces: Home['faces'] }) {
  const doors = useContext(PersonDoorsContext)
  const face = (
    <span className="flex shrink-0 items-center -space-x-1" data-testid="home-faces" title={W.activeLately}>
      {faces.map((f) => (
        <span
          key={f.id}
          className="flex size-6 shrink-0 items-center justify-center rounded-full"
          style={{ boxShadow: '0 0 0 2px var(--chrome)' }}
        >
          <Avatar name={f.name} id={f.id} url={f.avatar_url} size={24} />
        </span>
      ))}
    </span>
  )
  return (
    <Popover shape="bare" width={280} align="right" testId="home-people" said={W.activeLately} label={face}>
      {(close) => (
        <div data-home-people className="flex max-h-[420px] flex-col">
          <div className="px-4 pt-4 pb-2 text-sm text-ink-3">{W.activeLately}</div>
          <div className="flex min-h-0 flex-col gap-1 overflow-y-auto px-2 pb-2">
            {faces.map((f) => (
              <button
                key={f.id}
                type="button"
                data-testid="home-person"
                onPointerEnter={() => void personOf(f.id)}
                onClick={() => {
                  close()
                  if (doors?.show) doors.show(f.id)
                  else doors?.open?.(f.id)
                }}
                className="flex h-12 shrink-0 items-center gap-3 rounded-[var(--r-row)] px-2 text-left mouse:hover:bg-[var(--hover)]"
              >
                <Avatar name={f.name} id={f.id} url={f.avatar_url} size={32} />
                <span className="min-w-px flex-1 truncate text-base font-medium text-ink">{f.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </Popover>
  )
}

/* ------------------------------------------------------------- the cards */

function TasksCard({ home }: { home: Home | null }) {
  const part = home?.tasks
  if (!part) return null
  if (part.next.length === 0 && part.lists.every((l) => l.tasks === 0)) return <Empty>{W.homeNoTasks}</Empty>
  const listOf = new Map(part.lists.map((l) => [l.id, l]))
  const now = today()
  return (
    <>
      {part.next.map((t) => {
        const list = t.list_id ? listOf.get(t.list_id) : undefined
        return (
          <Row key={t.id}>
            <span className="flex size-5 shrink-0 items-center justify-center">
              <Dot icon={list?.icon ?? null} color={list?.color ?? null} />
            </span>
            <span className="min-w-0 flex-1 truncate text-base text-ink">{t.title}</span>
            {t.due_on && (
              <span className={`shrink-0 text-sm tabular-nums ${t.due_on < now ? 'text-danger' : 'text-ink-3'}`}>
                {writtenDay(t.due_on)}
              </span>
            )}
          </Row>
        )
      })}
    </>
  )
}

function ChatCard({ home }: { home: Home | null }) {
  const part = home?.messages
  if (!part) return null
  const room = part.room
  if (!room || part.messages.length === 0) return <Empty>{W.homeNoMessages}</Empty>
  /* Oldest at the top, as a room reads: the newest line is the last. */
  const lines = [...part.messages].reverse()
  return (
    <span className="mt-auto flex w-full flex-col">
      {lines.map((m) => (
        <Row key={m.id} tall>
          <Avatar
            name={m.author_name ?? ''}
            {...(m.author_id ? { id: m.author_id } : {})}
            url={m.author_avatar_url}
            size={24}
            on="var(--card)"
          />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="flex min-w-0 items-baseline gap-2">
              <span className="min-w-0 truncate text-sm font-medium text-ink">{m.author_name ?? ''}</span>
              <span className="shrink-0 text-sm text-ink-3">{ago(m.created_at)}</span>
            </span>
            <span className="min-w-0 truncate text-base text-ink-2">{m.excerpt ?? W.homeAttachment}</span>
          </span>
        </Row>
      ))}
    </span>
  )
}

function CalendarCard({ home, projectId }: { home: Home | null; projectId: string }) {
  const week = useWeek(projectId)
  const now = today()
  const part = home?.calendar
  /* The days with something on them: open tasks due, and every day an
     event is drawn across. */
  const { marked, next } = useMemo(() => {
    const marked = new Set<string>(part?.due.map((d) => d.day) ?? [])
    const coming: { event: EventInList; first: string; time: string | null; key: string }[] = []
    for (const e of part?.events ?? [])
      for (const o of e.occurrences) {
        const d = drawnOf(e, o)
        if (!d) continue
        for (let day = d.first; day <= d.last; day = daysAfter(day, 1)) marked.add(day)
        if (d.last >= now) coming.push({ event: e, first: d.first < now ? now : d.first, time: d.time, key: d.key })
      }
    coming.sort((a, b) => (a.first === b.first ? (a.time ?? '').localeCompare(b.time ?? '') : a.first < b.first ? -1 : 1))
    return { marked, next: coming.slice(0, 3) }
  }, [part, now])
  if (!part) return null

  const first = `${now.slice(0, 8)}01`
  const [y, m] = [Number(now.slice(0, 4)), Number(now.slice(5, 7))]
  const lead = leadOf(isoDayOf(new Date(y, m - 1, 1)), week.starts)
  const length = new Date(y, m, 0).getDate()
  const cells = Array.from({ length: Math.ceil((lead + length) / 7) * 7 }, (_, i) => i - lead)
  const order = weekOrder(week.starts)
  /* A Monday — 2024-01-01 was one — and the days after it, for each weekday's letter. */
  const letter = (iso: number) => weekday(new Date(2024, 0, iso), 'narrow')

  return (
    <span className="flex h-full w-full flex-col gap-2 px-2">
      <span className="flex h-6 shrink-0 items-center text-sm font-medium text-ink-2">{monthName(new Date(y, m - 1, 1))}</span>
      <span className="grid shrink-0 grid-cols-7">
        {order.map((iso) => (
          <span key={iso} className="flex h-6 items-center justify-center text-xs text-ink-3">
            {letter(iso)}
          </span>
        ))}
        {cells.map((n) => {
          if (n < 0 || n >= length) return <span key={n} className="h-6" />
          const day = daysAfter(first, n)
          const on = day === now
          return (
            <span
              key={n}
              data-home-day={day}
              className={`relative flex h-6 items-center justify-center text-sm tabular-nums ${on ? 'font-medium text-accent' : 'text-ink-2'}`}
            >
              {n + 1}
              {marked.has(day) && (
                <span aria-hidden className="absolute bottom-0 left-1/2 size-1 -translate-x-1/2 rounded-full bg-[var(--accent)]" />
              )}
            </span>
          )
        })}
      </span>
      <span className="-mx-2 mt-auto flex flex-col">
        {next.length === 0 ? (
          <Empty>{W.homeNoEvents}</Empty>
        ) : (
          next.map((n) => (
            <Row key={n.key}>
              <span className="w-16 shrink-0 text-sm tabular-nums text-ink-3">{writtenDay(n.first)}</span>
              <span className="min-w-0 flex-1 truncate text-base text-ink">{n.event.title}</span>
              {n.time && <span className="shrink-0 text-sm tabular-nums text-ink-3">{n.time}</span>}
            </Row>
          ))
        )}
      </span>
    </span>
  )
}

/**
 * A file's mark on its row: a picture as itself, as the Files tab draws it,
 * or a folder's, a document's own, or what kind of upload it is. Every
 * mark stands in the same thirty-two, so the names start on one line and a
 * picture arriving moves nothing.
 */
function FileMark({ f }: { f: HomeFile }) {
  const glyph: IconName =
    f.kind === 'folder' ? 'folder' : f.kind === 'link' ? 'link' : f.content_type?.startsWith('image/') ? 'image' : 'upload'
  const mark = <Icon name={glyph} size={18} {...(f.kind === 'folder' ? {} : { tone: 'quiet' as const })} />
  if (f.thumb_url)
    return (
      <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden bg-sunken" style={{ borderRadius: 8 }}>
        <span className="absolute inset-0 flex items-center justify-center">{mark}</span>
        {/* A link that ran out stands down for the mark under it — `Picture`. */}
        <Picture data-home-thumb src={f.thumb_url} decoding="async" width={32} height={32} className="relative size-full object-cover" />
      </span>
    )
  return (
    <span
      className="flex size-8 shrink-0 items-center justify-center"
      style={f.kind === 'folder' ? { color: folderColor(f.mark_tint) } : undefined}
    >
      {f.kind === 'document' ? <DocMark icon={f.mark_icon} tint={f.mark_tint} size={24} /> : mark}
    </span>
  )
}

function FilesCard({ home }: { home: Home | null }) {
  const part = home?.files
  if (!part) return null
  if (part.length === 0) return <Empty>{W.homeNoFiles}</Empty>
  return (
    <>
      {part.map((f) => (
        <Row key={f.id}>
          <FileMark f={f} />
          <span className="min-w-0 flex-1 truncate text-base text-ink">{f.name}</span>
          <span className="shrink-0 text-sm text-ink-3">{ago(f.updated_at)}</span>
        </Row>
      ))}
    </>
  )
}

function PostsCard({ home }: { home: Home | null }) {
  const part = home?.posts
  if (!part) return null
  if (part.length === 0) return <Empty>{W.homeNoPosts}</Empty>
  return (
    <>
      {part.map((p) => (
        <Row key={p.id} tall>
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="min-w-0 truncate text-base font-medium text-ink">{p.title}</span>
            {p.excerpt && <span className="line-clamp-2 text-sm text-ink-2">{p.excerpt}</span>}
            <span className="flex min-w-0 items-center gap-2 text-sm text-ink-3">
              <Avatar
                name={p.author_name ?? ''}
                {...(p.author_id ? { id: p.author_id } : {})}
                url={p.author_avatar_url}
                size={16}
                on="var(--card)"
              />
              <span className="min-w-0 truncate">{p.author_name ?? ''}</span>
              <span className="shrink-0">{ago(p.created_at)}</span>
            </span>
          </span>
        </Row>
      ))}
    </>
  )
}

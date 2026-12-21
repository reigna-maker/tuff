import type { PersonInWorkspace, Report, ReportDashboard, ReportTask } from '@tracker/shared-schema'
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ahead, known, REPORTS_DASHBOARD, REPORTS_QUEUE, reportsListPath, whenRead } from '../data/ahead.js'
import { api } from '../data/api.js'
import { today as todayHere } from '../data/calendar.js'
import { numbered, REPORT_NOBODY, type ReportLens } from '../data/route.js'
import { dayMonthLong, PLACES } from '../data/words.js'
import { REPORTS as W } from '../words/reports.js'
import { Icon } from './glyphs.jsx'
import { Avatar, Dot, EmptyState, Find, Fluid, Hairline, PageTitle, Panel, ProjectChip, ProjectPick, useListKeys, WhoPick } from './kit.jsx'
import { type Marked } from './icons.jsx'
import { short } from './MyTasks.jsx'
import { Carried, TaskLine, useHanding } from './reports/Hand.jsx'
import { Card, Lane, More } from './reports/parts.jsx'
import { NextTwoWeeks } from './reports/NextTwoWeeks.jsx'
import { Projects } from './reports/Projects.jsx'
import { Weeks } from './reports/Weeks.jsx'
import { Workload } from './reports/Workload.jsx'
import { readPerson } from './Stats.jsx'
import { near, seen, taskReady } from './TaskDetail.jsx'

/** Who is in the workspace, from the shell: their faces, and whom a task
    may be given to. */
type Person = PersonInWorkspace

/** How many of the queue are drawn before Show all. */
const QUEUED = 8

/** What a list reads — its first page, kept for the next visit. */
export const lensPath = (lens: ReportLens, who?: string, on?: string): string => reportsListPath(lens, who, on)

/** A day as a day's list names it: "18 December". */
const dayOf = (day: string) => {
  const [y, m, d] = day.split('-').map(Number)
  return dayMonthLong(new Date(y!, m! - 1, d!, 12))
}

/** A tile's second line, kept when it has nothing to say. */
const NBSP = '\u00a0'

/** Each list's name over it, and what it says with nothing in it. */
const LISTS: Record<ReportLens, { title: (on?: string) => string; empty: () => string }> = {
  open: { title: () => W.listOpen, empty: () => W.noneOpen },
  overdue: { title: () => W.listOverdue, empty: () => W.noneOverdue },
  week: { title: () => W.listWeek, empty: () => W.noneWeek },
  later: { title: () => W.listLater, empty: () => W.noneLater },
  undated: { title: () => W.listUndated, empty: () => W.noneUndated },
  upcoming: { title: () => W.listUpcoming, empty: () => W.noneUpcoming },
  unassigned: { title: () => W.listUnassigned, empty: () => W.noneUnassigned },
  done: { title: () => W.listDone, empty: () => W.noneDone },
  day: { title: (on) => W.listDay(on ? dayOf(on) : ''), empty: () => W.noneDay },
}

/* Where each address was scrolled to, so Back lands where the press was. */
const scrolled = new Map<string, number>()

/**
 * Reports. One page of everybody's work across
 * every project: five numbers, the workload, done and added by week, the
 * projects, and the next two weeks. Every number and mark is a press, and
 * what it opens is a list of the tasks it counts, kept in the address.
 *
 * The list takes the charts' place under the numbers rather than sitting
 * under them: the numbers stay where they were, the one pressed lit, and
 * the list is there without scrolling past four charts to find it. Back,
 * or the press on the lit number, puts the charts back where they were.
 *
 * A sum of what the reader can already open: the server reads as them.
 */
export function Reports({
  lens,
  who,
  on,
  person,
  onPersonOpen,
  people,
  projects,
  everywhere,
  onLens,
  onPerson,
  onTask,
  onProject,
}: {
  /** The list under the numbers, from the address; the charts without one. */
  lens?: ReportLens | undefined
  /** A person's id, or `nobody` — from the address. */
  who?: string | undefined
  /** The day a day's list is of — from the address. */
  on?: string | undefined
  /** The workload's row opened into that person's tasks — from the address. */
  person?: string | undefined
  /** A row opened, or closed with nothing. */
  onPersonOpen: (actorId?: string) => void
  /** Everybody in the workspace, for their faces. */
  people: readonly Person[]
  /** The reader's projects, for the queue's project menu. */
  projects: readonly Marked[]
  /** Whether the reader sees every project — the owner. Anybody else reads
      a slice, and the screen says so. */
  everywhere: boolean
  onLens: (lens?: ReportLens, who?: string, on?: string) => void
  onPerson: (actorId: string) => void
  onTask: (projectId: string, taskId: string) => void
  onProject: (projectId: string) => void
}) {
  /*
   * What the address asks, drawn from the last answer to it and replaced in
   * place by the fresh one: a screen opens on what it showed last. Decided
   * while drawing, by the path — an answer kept in state belongs to the path
   * it was read for, so a list drawn in the frame before its fresh answer
   * lands draws the kept one, never the list it came from or nothing.
   */
  const [fresh, setFresh] = useState<Map<string, Report>>(() => new Map())
  const read = (path: string) => fresh.get(path) ?? known<Report>(path)
  const served = read(REPORTS_DASHBOARD)?.dashboard ?? null
  const path = lens ? lensPath(lens, who, on) : null
  const answer = path ? read(path) : null
  /*
   * Beside the workload: what nobody has, and the opened row's tasks.
   *
   * The queue found by words and narrowed to a project is the server's
   * answer to that, not the drawn rows filtered — it comes a hundred at a
   * time (`reports.md`, "Finding one in the queue"). The words are asked a
   * moment after the last key, and until the answer lands the queue shows
   * what it showed: a field that blanks the list on every key jerks.
   */
  const [findWords, setFindWords] = useState('')
  const [asked, setAsked] = useState('')
  const [findIn, setFindIn] = useState('')
  useEffect(() => {
    const t = setTimeout(() => setAsked(findWords.trim()), 150)
    return () => clearTimeout(t)
  }, [findWords])
  const queuePath =
    asked || findIn
      ? `${REPORTS_QUEUE}${asked ? `&q=${encodeURIComponent(asked)}` : ''}${findIn ? `&project=${findIn}` : ''}`
      : REPORTS_QUEUE
  const narrowed = queuePath !== REPORTS_QUEUE
  const queueRead = read(queuePath)
  const lastQueue = useRef<Report | null>(null)
  if (queueRead) lastQueue.current = queueRead
  const queueFirst = queueRead ?? lastQueue.current
  /*
   * The queue past its first page, read when Show all is pressed: it said
   * "Show all 100" over 121 and showed the hundred the first page held.
   * Up to five hundred more at once, and Load more after them — a queue of
   * ten thousand is not drawn whole on one press. Of the path it was read
   * for, so new words or another project start from their own first page.
   */
  const [queueMore, setQueueMore] = useState<{
    path: string
    tasks: ReportTask[]
    people: NonNullable<Report['project_people']>
    next: string | null
  } | null>(null)
  const [queueLoading, setQueueLoading] = useState(false)
  const queueRest = queueMore?.path === queuePath ? queueMore : null
  const queue = useMemo<Report | null>(
    () =>
      queueFirst && queueRest
        ? {
            ...queueFirst,
            tasks: [...(queueFirst.tasks ?? []), ...queueRest.tasks],
            project_people: [...(queueFirst.project_people ?? []), ...(queueRest.people ?? [])],
            next_cursor: queueRest.next,
          }
        : queueFirst,
    [queueFirst, queueRest],
  )
  const queueNext = queue?.next_cursor ?? null
  const readQueueMore = async () => {
    if (!queueNext || queueLoading) return
    const p = queuePath
    setQueueLoading(true)
    try {
      const page = await api<Report>(`${p}&limit=500&cursor=${encodeURIComponent(queueNext)}`)
      numbered(page.tasks ?? [], undefined, 'task')
      for (const t of page.tasks ?? []) seen(t)
      setQueueMore((m) => {
        const had = m?.path === p ? m : null
        return {
          path: p,
          tasks: [...(had?.tasks ?? []), ...(page.tasks ?? [])],
          people: [...(had?.people ?? []), ...(page.project_people ?? [])],
          next: page.next_cursor ?? null,
        }
      })
    } catch {
      // The button stays, to try again.
    } finally {
      setQueueLoading(false)
    }
  }
  const theirsPath = person && !lens ? lensPath('open', person) : null
  const theirs = theirsPath ? read(theirsPath) : null

  const keep = (p: string, r: Report) => {
    numbered(r.tasks ?? [], undefined, 'task')
    for (const t of r.tasks ?? []) seen(t)
    setFresh((m) => new Map(m).set(p, r))
  }
  // biome-ignore lint/correctness/useExhaustiveDependencies: once a visit, the page's own answer
  useEffect(() => {
    let live = true
    for (const p of [REPORTS_DASHBOARD, REPORTS_QUEUE])
      void ahead<Report>(p, true)
        .then((r) => live && keep(p, r))
        .catch(() => {})
    /* And what the five numbers open, so a press on one draws it whole. */
    for (const l of ['open', 'overdue', 'week', 'unassigned', 'done'] as const) void ahead(lensPath(l)).catch(() => {})
    return () => {
      live = false
    }
  }, [])
  // biome-ignore lint/correctness/useExhaustiveDependencies: on the words and the project, not on each draw
  useEffect(() => {
    if (!narrowed) return
    let live = true
    void ahead<Report>(queuePath, true)
      .then((r) => live && keep(queuePath, r))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [queuePath])
  // biome-ignore lint/correctness/useExhaustiveDependencies: on the opened row, not on each draw
  useEffect(() => {
    if (!theirsPath) return
    let live = true
    void ahead<Report>(theirsPath, true)
      .then((r) => live && keep(theirsPath, r))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [theirsPath])
  // biome-ignore lint/correctness/useExhaustiveDependencies: on the address's list, not on each draw
  useEffect(() => {
    if (!path) return
    let live = true
    void ahead<Report>(path, true)
      .then((r) => live && keep(path, r))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [path])

  /*
   * A list is opened when it can be drawn: the press waits for its read —
   * up to 400 ms, and usually not at all, since it was read ahead — with
   * the page still on the screen. The last press is the one that goes.
   */
  const going = useRef<string | null>(null)
  const go = (next?: ReportLens, nextWho?: string, nextOn?: string) => {
    const p = next ? lensPath(next, nextWho, nextOn) : REPORTS_DASHBOARD
    /* A list opened afresh starts at its top. */
    if (next) scrolled.delete(p)
    going.current = p
    void whenRead([p]).then(() => {
      if (going.current !== p) return
      going.current = null
      onLens(next, nextWho, nextOn)
    })
  }
  useEffect(
    () => () => {
      going.current = null
    },
    [],
  )
  const warmList = (l: ReportLens, w?: string, d?: string) => void ahead(lensPath(l, w, d)).catch(() => {})

  /*
   * A row opened when its tasks can be drawn, as a list is: read on the
   * way to the name, waited for up to 400 ms. Pressed again, it closes.
   */
  const openingRow = useRef<string | null>(null)
  const openPerson = (id: string) => {
    if (person === id) {
      openingRow.current = null
      return onPersonOpen()
    }
    const p = lensPath('open', id)
    openingRow.current = p
    void whenRead([p]).then(() => {
      if (openingRow.current !== p) return
      openingRow.current = null
      onPersonOpen(id)
    })
  }

  /* Everything the hand-out draws, read again after a write and kept. */
  const theirsNow = useRef(theirsPath)
  theirsNow.current = theirsPath
  const queueNow = useRef(queuePath)
  queueNow.current = queuePath
  // biome-ignore lint/correctness/useExhaustiveDependencies: keep only sets state
  const reread = useCallback(async () => {
    const paths = [
      REPORTS_DASHBOARD,
      REPORTS_QUEUE,
      ...(queueNow.current !== REPORTS_QUEUE ? [queueNow.current] : []),
      ...(theirsNow.current ? [theirsNow.current] : []),
    ]
    const got = await Promise.all(paths.map((p) => ahead<Report>(p, true)))
    paths.forEach((p, i) => keep(p, got[i]!))
  }, [])
  /* Pages after the first, read by Load more — this list's only. */
  const [more, setMore] = useState<{ path: string; tasks: ReportTask[]; next: string | null } | null>(null)
  /* The open list, every page of it, for the face at the end of each row:
     a task given from a list is given the way a drop gives it. */
  const listed = useMemo<Report | null>(
    () => (answer?.tasks ? { ...answer, tasks: [...answer.tasks, ...(more?.path === path ? more.tasks : [])] } : null),
    [answer, more, path],
  )
  /*
   * What the server took, written into the open list as it is kept, so the
   * row shows its new face and stays where it is. Unassigned is the queue's
   * own answer and is read again with it, so a task given from there leaves
   * it, as a task dropped on a person leaves the queue.
   */
  const pathNow = useRef(path)
  pathNow.current = path
  const saved = useCallback((id: string, next: string[]) => {
    const p = pathNow.current
    if (!p) return
    const put = (ts: ReportTask[]) => ts.map((x) => (x.id === id ? { ...x, assignee_ids: next } : x))
    setFresh((m) => {
      const was = m.get(p) ?? known<Report>(p)
      return was?.tasks ? new Map(m).set(p, { ...was, tasks: put(was.tasks) }) : m
    })
    setMore((m) => (m && m.path === p ? { ...m, tasks: put(m.tasks) } : m))
  }, [])
  const hand = useHanding({
    dashboard: served,
    queue,
    theirs,
    list: listed,
    saved,
    person: theirsPath ? person : undefined,
    people,
    reread,
  })

  /*
   * The workload's rows in the order they had when the page opened: the
   * most pressing first, and held there while work is handed out, so a row
   * never moves from under the pointer that is about to drop on it. The
   * next visit sorts them again.
   */
  const order = useRef<Map<string, number> | null>(null)
  if (served && !order.current) order.current = new Map(served.people.map((p, i) => [p.actor_id, i]))
  const dashboard = hand.dashboard
    ? {
        ...hand.dashboard,
        people: [...hand.dashboard.people].sort(
          (a, b) => (order.current?.get(a.actor_id) ?? 1e9) - (order.current?.get(b.actor_id) ?? 1e9),
        ),
      }
    : null
  const [allQueued, setAllQueued] = useState(false)
  /* What Show all promises: the whole queue's count, as the head says it —
     or, narrowed, what was found, which is known whole only once the last
     page is in. */
  const queueTotal = dashboard
    ? narrowed
      ? hand.queued.length
      : Math.max(dashboard.numbers.unassigned, hand.queued.length)
    : hand.queued.length

  /* Where this address was scrolled to, put back before the first paint. */
  const scroller = useRef<HTMLDivElement>(null)
  const here = path ?? REPORTS_DASHBOARD
  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollTop = scrolled.get(here) ?? 0
  }, [here])

  const faces = new Map(people.map((p) => [p.actor_id, p]))
  const nameOf = (id: string) =>
    id === REPORT_NOBODY ? W.nobody : (faces.get(id)?.name ?? dashboard?.people.find((p) => p.actor_id === id)?.name ?? '')

  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)
  const tasks = answer?.tasks ? [...answer.tasks, ...(more?.path === path ? more.tasks : [])] : []
  const next = more?.path === path ? more.next : (answer?.next_cursor ?? null)
  /* A page that did not come is said under the list, which keeps what it
     showed; the button stays, to try again. */
  const loadMore = async () => {
    if (!next || loading || !path) return
    setLoading(true)
    setFailed(null)
    try {
      const page = await api<Report>(`${path}&cursor=${encodeURIComponent(next)}`)
      numbered(page.tasks ?? [], undefined, 'task')
      for (const t of page.tasks ?? []) seen(t)
      setMore((m) => ({ path, tasks: [...(m?.path === path ? m.tasks : []), ...(page.tasks ?? [])], next: page.next_cursor ?? null }))
    } catch {
      setFailed(path)
    } finally {
      setLoading(false)
    }
  }

  /* A task is opened when it can be drawn, as My Tasks opens one. */
  const opening = useRef<string | null>(null)
  const openTask = (projectId: string, taskId: string) => {
    if (opening.current === taskId) return
    opening.current = taskId
    void taskReady(taskId).then(() => {
      if (opening.current !== taskId) return
      opening.current = null
      onTask(projectId, taskId)
    })
  }
  useEffect(
    () => () => {
      opening.current = null
    },
    [],
  )

  const { at, setAt } = useListKeys(lens ? tasks : [], (t) => openTask(t.project_id, t.id))
  useEffect(() => {
    const t = at >= 0 ? tasks[at] : undefined
    if (t) near(t.id)
  }, [at, tasks])

  /* The charts' ways out, kept current without being new props: a drag
     draws the page again on every row it crosses, and the charts — which
     a drag never changes — were most of that frame. */
  const act = useRef<Acts>({ go, warmList, onProject })
  act.current = { go, warmList, onProject }

  const day = todayHere()
  /* A pointer that carries rows; a finger gives a task from its face. */
  const fine = typeof matchMedia === 'function' && matchMedia('(pointer: fine)').matches

  return (
    <div className="flex h-full flex-col">
      <div
        ref={scroller}
        data-reports
        data-reads-down
        data-steady
        data-foot
        /* `relative`: whatever in it is positioned is placed in it, so the
           window never grows past the screen and scrolls the panel away.
           And its gutter kept with nothing to scroll, so a short list and
           the dashboard put the column at the same x. */
        className="relative min-h-0 flex-1 overflow-y-auto px-[var(--gutter)] pt-7 pb-6 [scrollbar-gutter:stable] max-sm:pt-3"
        onScroll={(e) => scrolled.set(here, e.currentTarget.scrollTop)}
        onPointerLeave={() => setAt(-1)}
      >
        <div className="mx-auto flex w-full max-w-[800px] flex-col gap-4">
          <div className="flex flex-col gap-2 empty:hidden">
            {/* The same word the column says to get here. */}
            <PageTitle>{PLACES.reports}</PageTitle>
            {!everywhere && (
              /* A slice, and it says so: a colleague at 0 here may be busy on
                 a project this reader is not on. */
              <p data-reports-slice className="text-sm text-ink-3">
                {W.onlyYours}
              </p>
            )}
          </div>

          {dashboard && (
            <Numbers d={dashboard} lens={who ? undefined : lens} onOpen={(l) => go(l === lens && !who ? undefined : l)} onNear={warmList} />
          )}

          {!lens && dashboard && (
            <div data-reports-dashboard className="flex flex-col gap-4">
              {/* The workload and the queue under it, at every width: one
                  place a task is carried across, so the drag's own machinery
                  measures both. The charts follow, outside it. */}
              <Lane
                id="people"
                title={W.lanePeople}
                folded={dashboard.numbers.unassigned ? `${W.queue} ${dashboard.numbers.unassigned}` : undefined}
              >
                <div ref={hand.board} data-reports-hand className="flex flex-col gap-1" {...hand.handlers}>
                  <Workload
                    people={dashboard.people}
                    nobody={dashboard.unassigned}
                    faces={faces}
                    onPart={(l, w) => go(l, w || undefined)}
                    onNear={(l, w) => warmList(l, w || undefined)}
                    open={theirsPath ? person : undefined}
                    onOpen={openPerson}
                    onOpenNear={(id) => warmList('open', id)}
                    dropping={hand.dropping}
                    landing={hand.landing}
                    opened={
                      person && (
                        <>
                          {hand.theirs?.length === 0 && (
                            <p data-workload-none className="flex h-10 items-center text-base text-ink-3">
                              {W.noneOnThem(nameOf(person))}
                            </p>
                          )}
                          {/* Lit by the light every list has, travelling
                            between rows — not while a task is carried. */}
                          {!hand.drag && <Fluid what="[data-hand-task]" />}
                          {hand.theirs?.map((t) => (
                            <TaskLine
                              key={t.id}
                              task={t}
                              from={person}
                              hand={hand}
                              today={dashboard.today}
                              onOpen={(x) => openTask(x.project_id, x.id)}
                            />
                          ))}
                          <div className="flex">
                            <button
                              type="button"
                              data-workload-page
                              onClick={() => {
                                void readPerson(person).catch(() => {})
                                onPerson(person)
                              }}
                              className="-ml-2 h-8 rounded-full px-2 text-sm text-ink-2 mouse:hover:bg-[var(--hover)]"
                            >
                              {W.openPage}
                            </button>
                          </div>
                        </>
                      )
                    }
                  />
                  <Card
                    title={W.queue}
                    testId="queue"
                    /* The count beside the title and the one thing to do under
                     it: a sentence saying the count over again took two
                     lines of a narrow column. A finger cannot carry, so a
                     phone keeps the sentence and no hint. */
                    note={dashboard.numbers.unassigned && fine ? String(dashboard.numbers.unassigned) : undefined}
                    say={!dashboard.numbers.unassigned ? undefined : fine ? W.queueHint : W.queueSay(dashboard.numbers.unassigned)}
                    aside={
                      dashboard.numbers.unassigned > 0 && (
                        <div data-queue-find className="flex min-w-0 items-center gap-2">
                          <Find value={findWords} onChange={setFindWords} label={W.queueFind} testId="queue-find" quiet />
                          {projects.length > 1 && (
                            <ProjectPick
                              projects={[...projects]}
                              value={findIn}
                              onPick={setFindIn}
                              any={W.queueAnyProject}
                              testId="queue-project"
                            />
                          )}
                        </div>
                      )
                    }
                  >
                    <div data-hand-queue className="relative flex flex-col">
                      {!hand.drag && <Fluid what="[data-hand-task]" />}
                      {(allQueued ? hand.queued : hand.queued.slice(0, QUEUED)).map((t) => (
                        <TaskLine
                          key={t.id}
                          task={t}
                          from="nobody"
                          hand={hand}
                          today={dashboard.today}
                          onOpen={(x) => openTask(x.project_id, x.id)}
                        />
                      ))}
                    </div>
                    {narrowed && queueRead && hand.queued.length === 0 && (
                      <p data-queue-none className="text-base text-ink-2">
                        {W.queueNoMatch}
                      </p>
                    )}
                    {allQueued && queueNext && (
                      <div className="flex">
                        <button
                          type="button"
                          data-queue-more
                          onClick={() => void readQueueMore()}
                          disabled={queueLoading}
                          className="-ml-2 h-8 rounded-full px-2 text-sm text-ink-2 mouse:hover:bg-[var(--hover)]"
                        >
                          {W.loadMore}
                        </button>
                      </div>
                    )}
                    <More
                      shown={QUEUED}
                      all={queueTotal}
                      open={allQueued}
                      onToggle={() => {
                        if (!allQueued && queueNext) void readQueueMore()
                        setAllQueued((a) => !a)
                      }}
                      label={W.showAll(queueTotal)}
                      fewer={W.showFewer}
                    />
                    {hand.failed && (
                      <p data-hand-failed className="text-sm text-ink-2">
                        {W.notGiven}
                      </p>
                    )}
                  </Card>
                </div>
              </Lane>
              <Charts
                weeks={dashboard.weeks}
                startedOn={dashboard.started_on}
                projects={dashboard.projects}
                days={dashboard.days}
                today={dashboard.today}
                weekEnds={dashboard.week_ends}
                act={act}
              />
              <Carried hand={hand} />
              <p role="status" className="sr-only">
                {hand.said}
              </p>
            </div>
          )}

          {lens && answer?.view === lens && (
            <div data-reports-list={who ? `${lens}:${who}` : lens} className="flex flex-col gap-4">
              <div className="flex min-h-8 flex-wrap items-center gap-3">
                <h2 className="text-xl font-medium text-ink" style={{ letterSpacing: 'var(--track-title)' }}>
                  {LISTS[lens].title(on)}
                </h2>
                {who && (
                  /* Narrowed to one person or to nobody, said, and undone in one press. */
                  <button
                    type="button"
                    data-report-who={who}
                    onClick={() => go(lens, undefined, on)}
                    title={W.showEveryone}
                    className="flex h-8 items-center gap-2 rounded-full pr-2 pl-1 text-base text-ink mouse:hover:bg-[var(--hover)]"
                    style={{ background: 'var(--track)' }}
                  >
                    {who === REPORT_NOBODY ? (
                      <span className="flex size-6 items-center justify-center text-ink-3">
                        <Icon name="person" size={14} />
                      </span>
                    ) : (
                      <Avatar name={nameOf(who)} id={who} url={faces.get(who)?.avatar_url ?? null} size={24} on="var(--track)" />
                    )}
                    <span>{who === REPORT_NOBODY ? W.nobody : W.assignedTo(nameOf(who))}</span>
                    <span className="flex text-ink-3" aria-label={W.showEveryone}>
                      <Icon name="close" size={14} />
                    </span>
                  </button>
                )}
                <span className="flex-1" />
                <button
                  type="button"
                  data-reports-close
                  onClick={() => go()}
                  className="-mr-2 flex h-8 items-center gap-1 rounded-full px-2 text-sm text-ink-2 mouse:hover:bg-[var(--hover)]"
                >
                  {W.close}
                </button>
              </div>
              {tasks.length === 0 &&
                (who && who !== REPORT_NOBODY ? (
                  <EmptyState art="inbox" title={W.noneForThem(nameOf(who))} />
                ) : (
                  <EmptyState art="inbox" title={LISTS[lens].empty()} />
                ))}
              <Panel also="[data-lit]">
                {tasks.map((t, i) => {
                  const date = lens === 'done' ? (t.done_on ?? null) : t.due_on
                  return (
                    <div key={t.id} className="contents">
                      {i > 0 && <Hairline away={at === i || at === i - 1} />}
                      <div
                        data-report-task={t.id}
                        data-row
                        data-selected={i === at || undefined}
                        data-lit={i === at ? '' : undefined}
                        onPointerEnter={() => {
                          setAt(i)
                          near(t.id)
                        }}
                        onPointerDown={() => near(t.id)}
                        onClick={(e) => {
                          if ((e.target as Element).closest('button,a')) return
                          openTask(t.project_id, t.id)
                        }}
                        /* The row My Tasks draws, to the pixel, with who has it
                           where My Tasks needs no column for it. */
                        className="flex items-center gap-3 py-3 pr-4"
                        style={{ paddingLeft: 16 }}
                      >
                        <span className="flex size-5 shrink-0 items-center justify-center">
                          <Dot icon={t.icon ?? null} color={t.color} />
                        </span>
                        <button
                          type="button"
                          data-open-task
                          onClick={() => openTask(t.project_id, t.id)}
                          className="flex min-w-px flex-1 flex-col text-left text-base text-ink"
                          style={{ letterSpacing: 'var(--track-body)' }}
                        >
                          <span className="truncate">{t.title}</span>
                          <span className="truncate text-xs text-ink-3 sm:hidden">
                            {t.project_key}-{t.number} · {t.project_name}
                          </span>
                        </button>
                        <span data-id className="w-[72px] shrink-0 font-mono text-sm text-ink-3 max-sm:hidden">
                          {t.project_key}-{t.number}
                        </span>
                        <span className="flex h-5 w-[104px] shrink-0 items-center justify-end max-sm:w-auto">
                          {date && (
                            <span
                              data-due={date}
                              className="flex items-center gap-1 whitespace-nowrap text-base tabular-nums"
                              style={{ color: lens !== 'done' && date <= day ? 'var(--due)' : 'var(--ink-3)' }}
                            >
                              <Icon name={lens === 'done' ? 'check' : 'cal'} size={14} />
                              {short(date)}
                            </span>
                          )}
                        </span>
                        <span className="flex w-auto shrink-0 items-center overflow-hidden max-sm:hidden sm:w-[148px]">
                          <ProjectChip id={t.project_id} name={t.project_name} />
                        </span>
                        {/* Who has it, and the menu that gives it — the face
                            a project's list ends its row with, and the
                            question this screen is asked. */}
                        <span data-no-drag className="flex shrink-0">
                          <WhoPick
                            people={hand.peopleFor(t)}
                            value={hand.drawn(t).assignee_ids}
                            said={t.title}
                            project={t.project_id}
                            disabled={t.may_assign !== true}
                            onPick={(to) => hand.assign(t, to)}
                          />
                        </span>
                      </div>
                    </div>
                  )
                })}
              </Panel>
              {next && (
                <div className="flex flex-col items-center gap-2">
                  {failed === path && (
                    <p data-load-failed role="status" className="text-sm text-ink-3">
                      {W.loadFailed}
                    </p>
                  )}
                  <button
                    type="button"
                    data-load-more
                    onClick={() => void loadMore()}
                    disabled={loading}
                    className="h-8 rounded-full px-4 text-base text-ink-2 mouse:hover:bg-[var(--hover)]"
                  >
                    {W.loadMore}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/**
 * The five numbers. Each a press that opens the
 * list of what it counts; the one whose list is open is lit, and pressing
 * it again puts the charts back. Figures that line up in columns, so a
 * number changing from 9 to 10 moves nothing beside it.
 */
type Acts = {
  go: (l?: ReportLens, w?: string, d?: string) => void
  warmList: (l: ReportLens, w?: string, d?: string) => void
  onProject: (id: string) => void
}

/**
 * The charts under the workload, drawn again only when their numbers are.
 *
 * Carrying a task from the queue draws the page on every row the pointer
 * crosses, so the row can open under it; with the charts in that render a
 * crossing cost two frames (24 to 34 ms measured), and the copy in the
 * hand stuttered at every row.
 */
const Charts = memo(function Charts({
  weeks,
  startedOn,
  projects,
  days,
  today,
  weekEnds,
  act,
}: {
  weeks: ReportDashboard['weeks']
  startedOn: ReportDashboard['started_on']
  projects: ReportDashboard['projects']
  days: ReportDashboard['days']
  today: ReportDashboard['today']
  weekEnds: ReportDashboard['week_ends']
  act: React.RefObject<Acts>
}) {
  return (
    <Lane id="charts" title={W.laneCharts}>
      <div className="flex flex-col gap-1">
        <Weeks weeks={weeks} startedOn={startedOn} />
        <Projects projects={projects} onProject={(id) => act.current.onProject(id)} />
        <NextTwoWeeks
          dashboard={{ days, today, week_ends: weekEnds }}
          onDay={(d) => act.current.go('day', undefined, d)}
          onDayNear={(d) => act.current.warmList('day', undefined, d)}
          onAll={() => act.current.go('upcoming')}
          onAllNear={() => act.current.warmList('upcoming')}
        />
      </div>
    </Lane>
  )
})

function Numbers({
  d,
  lens,
  onOpen,
  onNear,
}: {
  d: ReportDashboard
  lens: ReportLens | undefined
  onOpen: (lens: ReportLens) => void
  onNear: (lens: ReportLens) => void
}) {
  const n = d.numbers
  const tiles: { lens: ReportLens; label: string; value: number; sub: string; danger?: boolean }[] = [
    { lens: 'open', label: W.open, value: n.open, sub: W.inProjects(d.projects.filter((p) => p.done < p.total).length) },
    {
      lens: 'overdue',
      label: W.overdue,
      value: n.overdue,
      sub: n.oldest_overdue_days ? W.oldest(n.oldest_overdue_days) : W.noneLate,
      danger: n.overdue > 0,
    },
    { lens: 'week', label: W.dueThisWeek, value: n.this_week, sub: W.unassignedOf(n.this_week_unassigned) },
    { lens: 'unassigned', label: W.unassigned, value: n.unassigned, sub: W.withDate(n.unassigned_dated) },
    { lens: 'done', label: W.doneWeek, value: n.done, sub: W.weekBefore(n.done_before) },
  ]
  return (
    <Lane id="numbers" title={W.laneNumbers} folded={tiles.map((t) => `${t.label} ${t.value}`).join(' · ')}>
      <div data-report-numbers className="grid gap-1 max-sm:grid-cols-2 sm:grid-cols-5">
        {tiles.map((t, i) => (
          <button
            key={t.lens}
            type="button"
            data-report-tile={t.lens}
            data-count={t.value}
            aria-pressed={lens === t.lens}
            aria-label={`${t.label}: ${t.value}${t.sub ? `. ${t.sub}` : ''}`}
            onClick={() => onOpen(t.lens)}
            onPointerEnter={() => onNear(t.lens)}
            onFocus={() => onNear(t.lens)}
            data-control
            className={`flex min-w-0 flex-col p-4 text-left transition-transform duration-150 ease-[var(--ease-out)] active:scale-[0.98] motion-reduce:transition-none ${
              i === tiles.length - 1 ? 'max-sm:col-span-2' : ''
            }`}
            style={{
              background: lens === t.lens ? 'var(--accent-soft)' : 'var(--card)',
              borderRadius: 'calc(var(--r-card) - 4px)',
              boxShadow: lens === t.lens ? 'inset 0 0 0 2px var(--accent)' : undefined,
            }}
          >
            <span className="truncate text-sm leading-5 text-ink-2">{t.label}</span>
            <span
              className="text-display leading-10 font-medium tabular-nums"
              style={{ color: t.danger ? 'var(--danger)' : 'var(--ink)', letterSpacing: 'var(--track-display)' }}
            >
              {t.value}
            </span>
            {/* Two lines at most, so "Oldest is 2538 days late" wraps on a
              narrow tile rather than being cut; the grid's row keeps the
              tiles one height, so a tile with one line has no empty second
              one under it. */}
            <span data-tile-sub className="line-clamp-2 text-sm leading-5 text-ink-3">
              {t.sub || NBSP}
            </span>
          </button>
        ))}
      </div>
    </Lane>
  )
}

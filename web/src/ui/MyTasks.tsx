import type { Repeat } from '@tracker/shared-schema'
import { repeatSaid } from '../words/repeat.js'
import { Stats, readPerson, type PersonRead } from './Stats.jsx'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { api } from '../data/api.js'
import { Dot, EmptyState, Hairline, PageTitle, Panel, ProjectChip, Segments, useListKeys, usePhone } from './kit.jsx'
import { Icon } from './glyphs.jsx'
import { near, seen, taskReady } from './TaskDetail.jsx'
import { recall, remember } from '../data/memory.js'
import { onHeard } from '../data/live.js'
import { goTo, numbered } from '../data/route.js'
import { PLACES, dayMonth } from '../data/words.js'
import { MY_TASKS as W } from '../words/myTasks.js'
import { REMIND } from '../words/remind.js'
import { today as todayHere } from '../data/calendar.js'
import { CALENDAR } from '../words/calendar.js'
import { isKey } from '../data/keys.js'
import { PLAIN_WEEK } from '../data/week.js'
import { firstWeeks, useCalendar } from './tasks/calendarBar.jsx'
import { CalendarView, eventOnCalendar, type CalTask, type Dates } from './tasks/calendarView.jsx'
import { eventsAhead, useCalendarEvents } from '../data/events.js'
import { useEventAhead } from './EventWindow.jsx'
import { offerUndo } from '../data/undo.js'
import { EVENTS } from '../words/events.js'
import { dayOf, isoOf } from './tasks/timeline/scale.js'
import { spanOf } from './tasks/calendar/month.js'

type Mine = {
  id: string
  /** What the address calls it in its project. */
  number: number
  title: string
  due_on: string | null
  /** The day it starts. */
  starts_on?: string | null
  /** The mark of the list it is in. */
  icon: string | null
  /** The list's colour, or null for the mark's own. */
  color?: string | null
  completed_at: string | null
  /** When **you** asked to be reminded of it. */
  reminder_at?: string | null
  /** How it repeats — the loop in place of the calendar, as on a project's
      row. */
  repeat?: Repeat | null
  project_id: string
  project_name: string
  /** What a sentence calls that project: `STU`, for `STU-41`. */
  project_key: string
}
/**
 * How a task is mine.
 *
 * One list with four sources rather than four screens: the row, the keys and
 * where a task opens are the same whichever way it came to be mine.
 */
export type MyTab = 'assigned' | 'created' | 'subscribed' | 'activity'
const TABS: { key: MyTab; label: string }[] = [
  { key: 'assigned', label: W.assigned },
  { key: 'created', label: W.created },
  { key: 'subscribed', label: W.subscribed },
  /* No "Activity": what you touched lately, under the name a project's
     feed has, read as that feed and was the tab nobody needed.
     An old link to it opens Assigned. */
]
/**
 * The tab an address asks for, if it is one that exists and one you may see.
 *
 * Anything else is the default rather than an error: a link to Activity sent
 * to somebody who cannot read the log should still open on their own work.
 */
export function myTab(asked: string | undefined, canActivity: boolean): MyTab {
  const known = TABS.find((t) => t.key === asked)?.key
  if (!known || (known === 'activity' && !canActivity)) return 'assigned'
  return known
}
const EMPTY: Record<MyTab, { title: string; body: string }> = {
  assigned: { title: W.noneAssigned, body: W.noneAssignedBody },
  created: { title: W.noneCreated, body: W.noneCreatedBody },
  subscribed: { title: W.noneSubscribed, body: W.noneSubscribedBody },
  activity: { title: W.noActivity, body: W.noActivityBody },
}

/** Whether the numbers over Assigned have anything in them yet. */
function somethingToCount(read: PersonRead): boolean {
  return read.open.length > 0 || read.weeks.some((w) => w.done > 0 || w.said > 0) || read.days.some((d) => d.n > 0)
}

/** `5 Oct` — `5 oct.` in French — and the year only when the day and the
    month alone could mean another one. Shared with the person screen, which
    asks the same question about somebody else. */
export function short(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return iso
  /*
   * No year on a day inside the coming twelve months, though it is next
   * year's: `1 Jun` in December is the June ahead, and one already gone is
   * drawn as late. "1 Jun 2027" did not fit the date's column on My Tasks
   * and broke onto a second line. A year behind or more than one ahead
   * still says it, in full: two digits — `11 Feb 27` — read as the
   * twenty-seventh of February.
   */
  const at = new Date(y, m - 1, d)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const yearOn = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate())
  return dayMonth(at, y !== now.getFullYear() && !(at >= today && at < yearOn))
}

/**
 * One tab's list from the server, kept for the next time it is drawn.
 */
const asking = new Map<MyTab, Promise<Mine[]>>()
function readTab(tab: MyTab): Promise<Mine[]> {
  /* A tab pressed while it is still being read ahead waits for that answer
     rather than asking twice. */
  const already = asking.get(tab)
  if (already) return already
  const p = readTabNow(tab).finally(() => asking.delete(tab))
  asking.set(tab, p)
  return p
}
async function readTabNow(tab: MyTab): Promise<Mine[]> {
  const { tasks } = await api<{ tasks: Mine[] }>(`/my/tasks?tab=${tab}`)
  // The address says the number.
  /* Each row says which project it is in, so the way back from a number
     to an id is recorded here too: opening one of these used to ask the
     server what number 3 was in a project whose list had just said. */
  numbered(tasks, undefined, 'task')
  /* And what the row says, for the screen that opens next: this one used
     to draw nothing until its own fetch landed. */
  for (const t of tasks) seen(t)
  return remember(`my:tasks:${tab}`, tasks)
}

/* ------------------------------------------------------------ the calendar */

const calWeekKey = (tab: MyTab, w: number) => `my-calendar:${tab}:${isoOf(w)}`
/* A week's read in the air, and when each last landed: the calendar opened
   just after its weeks were read ahead takes that answer rather than
   asking the same question again. */
const weeksInAir = new Map<string, Promise<Mine[]>>()
const weekLanded = new Map<string, number>()
/** How long a week read ahead counts as just read. */
const FRESH_MS = 10_000

/** One week of a tab's tasks by their days, every page, kept — or, `sharing`,
    the read of it already going: never after a change, which a read begun
    before it misses. `fresh` is a read the calendar about to open takes as
    its own, not asking again. */
function readMyWeek(tab: MyTab, w: number, sharing = false, fresh = false): Promise<Mine[]> {
  const key = calWeekKey(tab, w)
  const going = sharing ? weeksInAir.get(key) : undefined
  if (going) return going
  const read = (async () => {
    let all: Mine[] = []
    let cursor: string | null = null
    do {
      const page: { tasks: Mine[]; next_cursor?: string | null } = await api(
        `/my/tasks?tab=${tab}&from=${isoOf(w)}&to=${isoOf(w + 6)}&limit=500${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`,
      )
      all = [...all, ...page.tasks]
      cursor = page.next_cursor ?? null
    } while (cursor)
    numbered(all, undefined, 'task')
    for (const t of all) seen(t)
    if (fresh) weekLanded.set(key, Date.now())
    return remember(key, all)
  })()
  weeksInAir.set(key, read)
  void read
    .finally(() => {
      if (weeksInAir.get(key) === read) weeksInAir.delete(key)
    })
    .catch(() => {})
  return read
}

/**
 * The weeks the calendar opens on — its tasks and the events you are on —
 * read ahead into the memory, so a press on the button draws the month
 * whole on its first frame. `again` reads weeks the memory already holds;
 * without it only the ones it has never had, which is what opening the list
 * asks for: once, not every visit.
 */
function calendarAhead(tab: MyTab, again: boolean): Promise<unknown> {
  const weeks = firstWeeks('my', PLAIN_WEEK.starts)
  return Promise.all([
    ...weeks
      .filter((w) => (again ? Date.now() - (weekLanded.get(calWeekKey(tab, w)) ?? 0) >= FRESH_MS : !recall(calWeekKey(tab, w))))
      .map((w) => readMyWeek(tab, w, true, again).catch(() => null)),
    eventsAhead({ mine: true }, weeks, again),
  ])
}

/**
 * What is on me, across every project.
 *
 * The first question of the day, and it does not belong to a project — which
 * is why it is a screen rather than a filter somebody applies in each project
 * in turn and then forgets in one of them.
 *
 * It was half a screen for a while: a switch turned it into the overview —
 * what is late across the company, by five lenses — which is a different
 * question asked at a different time of day, on a screen whose name then
 * described one of its halves. It had no address either, so "what is
 * overdue" could not be sent to anybody, reloaded into, or left by pressing
 * back.
 *
 * It came back as a screen of its own, Reports, with its row under this
 * one and its address at `/reports`.
 */
export function MyTasks({
  tab,
  mode = 'list',
  meId,
  canActivity,
  onTab,
  onMode = () => {},
  onOpen,
}: {
  tab: MyTab
  /** The list, or the calendar. From the address. */
  mode?: 'list' | 'calendar'
  onMode?: (mode: 'list' | 'calendar') => void
  /** Whose numbers the head of Assigned shows. */
  meId: string
  /** The tab is built from the activity log, and asks what the log asks. */
  canActivity: boolean
  onTab: (tab: MyTab) => void
  /**
   * Open the task itself.
   *
   * It opened the project and left you on its list to find the row again —
   * a screen whose whole point is "what is on me" handing back "here is
   * where it lives". The task has an address of its own; this is it.
   */
  onOpen: (projectId: string, taskId: string) => void
}) {
  /* `null` until the first answer — see `Empty` in the kit. "Nothing is on
     you" is a good thing to read and a bad thing to read by mistake. */
  /* Your own numbers and weeks, the ones your page in Members shows —
     kept, so they are there with the list. */
  /* Kept under `my:stats` as well: `person:` is one thing's answer, which a
     start does not read back off the disk (`hydrate`, light), so the list
     came back at once from last time and the numbers over it waited for
     the server — the whole block held, then drawn late. */
  const [mineRead, setMineRead] = useState<PersonRead | null>(() => recall(`person:${meId}`) ?? recall(`my:stats:${meId}`))
  const [settled, setSettled] = useState(mineRead !== null)
  useEffect(() => {
    void readPerson(meId, true)
      .then((r) => setMineRead(remember(`my:stats:${meId}`, r)))
      .catch(() => {})
      .finally(() => setSettled(true))
  }, [meId])
  const key = `my:tasks:${tab}`
  const [mine, setMine] = useState<Mine[] | null>(() => recall(key))
  /* Each tab keeps its last answer, so switching back draws at once and then
     refreshes, rather than showing an empty list while it asks. */
  const load = useCallback(
    async (signal: { stale: boolean }) => {
      const tasks = await readTab(tab)
      // An answer for the tab you have already left is not this tab's answer.
      if (!signal.stale) setMine(tasks)
    },
    [tab],
  )
  useEffect(() => {
    setMine(recall(key))
    const signal = { stale: false }
    void load(signal)
    return () => {
      signal.stale = true
    }
  }, [key, load])
  /* And the other tabs read ahead as the screen opens, so pressing one draws
     its list whole. Asked only when pressed, a tab opened the first time on
     nothing — or on what it held last session — and its rows came in a
     moment later under the reader. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: once per visit to the screen, not on every tab change
  useEffect(() => {
    for (const t of TABS) if (t.key !== tab) void readTab(t.key).catch(() => {})
  }, [])
  /* And the calendar's first weeks, behind the list's own read, the ones
     never read before only — so the first press on the calendar draws its
     month whole, and a visit after that costs nothing. Its button's hover
     and press read them again. */
  const calTab: MyTab = tab === 'activity' ? 'assigned' : tab
  useEffect(() => {
    if (mode !== 'list') return
    const t = setTimeout(() => void calendarAhead(calTab, false), 800)
    return () => clearTimeout(t)
  }, [mode, calTab])

  /*
   * And again when something addressed to this person happens.
   *
   * This screen is the one place that crosses projects, so the per-project
   * socket cannot carry it: a task somebody puts on you in a project you are
   * not looking at arrived on the next reload. The shell holds the socket for
   * what is addressed to a person and says so.
   */
  useEffect(() => {
    let again: ReturnType<typeof setTimeout> | null = null
    /* A word about the inbox — a task put on you, a thread you follow —
       not every message said in every room, which read this list again
       for each of them. */
    const off = onHeard((kind) => {
      if (kind !== 'notification') return
      if (again) return
      again = setTimeout(() => {
        again = null
        void load({ stale: false }).catch(() => {})
        /* The tabs you are not on too: kept answers that the news has
           made wrong would be drawn the moment one is pressed. */
        for (const t of TABS) if (t.key !== tab) void readTab(t.key).catch(() => {})
      }, 1000)
    })
    return () => {
      if (again) clearTimeout(again)
      off()
    }
  }, [load, tab])

  /* Finishing a task is the most common thing done to one, so a list of what
     I touched keeps what I finished. The other three are about work still to
     do, and count the finished rather than list it. */
  const everything = tab === 'activity'
  const open = (mine ?? []).filter((t) => everything || !t.completed_at)
  const tabs = TABS
  const today = todayHere()
  /*
   * Opened when it can be drawn: the press waits for the task's read — up
   * to 400 ms, and usually not at all, since the pointer resting on the row
   * asked for it — with this list still on the screen. Navigated at once,
   * the task's screen drew nothing until that read landed, and on a slow
   * machine that was the whole window blank for four to seven frames.
   * The last press is the one that opens, and none once the
   * list has gone.
   */
  const going = useRef<string | null>(null)
  useEffect(
    () => () => {
      going.current = null
    },
    [],
  )
  const openTask = (t: Mine) => {
    if (going.current === t.id) return
    going.current = t.id
    void taskReady(t.id).then(() => {
      if (going.current !== t.id) return
      going.current = null
      onOpen(t.project_id, t.id)
    })
  }
  const { at, setAt } = useListKeys(mode === 'calendar' ? [] : open, openTask)
  /* Read ahead on the row the keys are on, as on the one under the pointer. */
  useEffect(() => {
    const t = at >= 0 ? open[at] : undefined
    if (t) near(t.id)
  }, [at, open])

  /* The calendar, a round button beside the tabs that the list is the
     other side of — a decision: a switch of two words for one
     thing the list can turn into. */
  const cal = mode === 'calendar'
  /* Opened when it can be drawn, as a task is: the press waits for the
     month's weeks — up to 400 ms, and usually not at all, since the pointer
     resting on the button asked for them — with the list still on the
     screen. Navigated at once, the month drew its ground and then its
     weeks, tasks and events in pieces. */
  const opening = useRef(false)
  const openCalendar = () => {
    if (opening.current) return
    opening.current = true
    void Promise.race([calendarAhead(calTab, true), new Promise((r) => setTimeout(r, 400))]).then(() => {
      if (!opening.current) return
      opening.current = false
      onMode?.('calendar')
    })
  }
  useEffect(
    () => () => {
      opening.current = false
    },
    [],
  )
  const drawings = (
    <button
      type="button"
      data-testid="my-view-calendar"
      aria-label={CALENDAR.calendar}
      title={CALENDAR.calendar}
      aria-pressed={cal}
      onPointerEnter={cal ? undefined : () => void calendarAhead(calTab, true)}
      onFocus={cal ? undefined : () => void calendarAhead(calTab, true)}
      onClick={() => (cal ? onMode?.('list') : openCalendar())}
      className="flex shrink-0"
    >
      <span
        data-control
        className="flex size-9 items-center justify-center rounded-full"
        style={{
          background: cal ? 'var(--track-on)' : 'var(--track)',
          boxShadow: cal ? 'var(--control-shadow)' : undefined,
          color: cal ? 'var(--ink)' : 'var(--ink-2)',
        }}
      >
        <Icon name="calendar" size={16} />
      </span>
    </button>
  )

  if (mode === 'calendar') {
    return (
      /* In the list's own column, 800 wide and centred, so the title, the
         tabs and the button stay where they were when it opens — the
         author's ask. The tray steps aside when the month needs the room. */
      <div className="mx-auto flex h-full w-full max-w-[calc(800px+2*var(--gutter))] flex-col px-[var(--gutter)] pt-7 pb-6 max-sm:pt-3">
        <PageTitle>{PLACES.myTasks}</PageTitle>
        <div className="flex shrink-0 items-center gap-3 overflow-x-auto pt-5 pb-4 [scrollbar-width:none] max-sm:pt-0">
          <Segments items={tabs.filter((t) => t.key !== 'activity')} value={tab} onPick={onTab} />
          <span className="ml-auto flex shrink-0">{drawings}</span>
        </div>
        <MyCalendar tab={tab === 'activity' ? 'assigned' : tab} onOpen={openTask} />
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      {/* One scroller for the whole screen, the title and the tabs going up
          with the list — the way Projects reads. Held still over a list of
          their own, they were a lid over the one long thing on the screen,
          and the list scrolled in a box under them. */}
      {/* The highlight goes out with the pointer — see the tasks list. */}
      {/*
        The width is capped inside the scroller, not on it, so the scrollbar
        stays at the window's edge.
      */}
      {/* The scrollbar's room kept on both sides whether or not a tab's
          list is long enough to need it, so going from a short tab to a
          long one does not slide the column sideways — on a mouse, where
          the bar takes room. */}
      <div
        data-reads-down
        data-steady
        data-foot
        className="min-h-0 flex-1 overflow-y-auto px-[var(--gutter)] pt-7 pb-6 max-sm:pt-3"
        onPointerLeave={() => setAt(-1)}
      >
        <div className="mx-auto w-full max-w-[800px]">
          {/* The same words the sidebar uses to get here. A door and the room
            behind it with different names on them is two places to somebody
            reading the screen, and the name of the person is not news to the
            person reading it. */}
          <PageTitle>{PLACES.myTasks}</PageTitle>
          {/* Scrolls sideways rather than running off a phone's edge. */}
          <div className="flex items-center gap-3 overflow-x-auto pt-5 [scrollbar-width:none] max-sm:pt-0">
            <Segments items={tabs} value={tab} onPick={onTab} />
            <span className="ml-auto flex shrink-0">{drawings}</span>
          </div>
        </div>

        {/* Drawn with the numbers or not at all: the list arriving first
            and then pushed down by them is the screen moving under the
            reader. Remembered from the last time, it is at once. */}
        <div className="mx-auto max-w-[800px] pt-5" hidden={tab === 'assigned' && !settled}>
          {/* How your weeks have gone, over what is on you — on Assigned,
                the tab that is about you. Only when there is something to
                count: three zeros and an empty year read as a broken
                screen, not a fresh one. */}
          {tab === 'assigned' && mineRead && somethingToCount(mineRead) && (
            <div className="mb-5 [&>[data-person-stats]]:mt-0">
              <Stats open={mineRead.open} weeks={mineRead.weeks} days={mineRead.days ?? []} />
            </div>
          )}
          {mine && open.length === 0 && (
            <EmptyState art="inbox" title={EMPTY[tab].title}>
              {EMPTY[tab].body}
            </EmptyState>
          )}
          {/* The keyboard walks these, so the highlight follows its
                cursor when the pointer is somewhere else — `Fluid`. */}
          <Panel also="[data-lit]">
            {open.map((t, i) => (
              <div key={t.id} className="contents">
                {/* Not beside the lit row — the same rule the project's list
                  keeps, because it is the same list of tasks. */}
                {i > 0 && <Hairline away={at === i || at === i - 1} />}
                <div
                  data-mine
                  data-row
                  data-selected={i === at || undefined}
                  /* Marked, not painted: the panel's one highlight travels
                   between these the way it does in a project's list. The
                   cursor is still said, because the keyboard walks it. */
                  data-lit={i === at ? '' : undefined}
                  onPointerEnter={() => {
                    setAt(i)
                    /* Read ahead, the way a project's list does: the words
                     then arrive with the screen rather than after it. */
                    near(t.id)
                  }}
                  onPointerDown={() => near(t.id)}
                  /* The whole row opens it, the same as a project's list: a
                   row lit end to end that answers a press on one word of
                   it is a target inside a target. */
                  onClick={(e) => {
                    if ((e.target as Element).closest('button,a,input,select')) return
                    openTask(t)
                  }}
                  /* The row a project's list draws, to the pixel: its gap,
                   its padding and its height, so the two screens are the
                   same list seen from two places. A thirty-two pixel row
                   here against a forty-four pixel one there read as a
                   smaller product on the screen you open first. */
                  className="flex items-center gap-3 py-3 pr-4"
                  style={{ paddingLeft: 16 }}
                >
                  <span className="flex size-5 shrink-0 items-center justify-center">
                    <Dot icon={t.icon} color={t.color} />
                  </span>
                  <button
                    data-open-mine
                    onClick={() => openTask(t)}
                    className="flex min-w-px flex-1 flex-col text-left text-base text-ink"
                    style={{ letterSpacing: 'var(--track-body)' }}
                  >
                    <span className="flex min-w-px items-center gap-2">
                      <span className="truncate">{t.title}</span>
                      {/* A reminder of yours waits on it: a bell and no more,
                        since the time is in the task. */}
                      {t.reminder_at && Date.parse(t.reminder_at) > Date.now() && (
                        <span data-reminder title={REMIND.reminder} className="flex shrink-0 text-ink-3">
                          <Icon name="bell" size={12} />
                        </span>
                      )}
                    </span>
                    {/* A phone has no room for the columns, so the handle and
                      the project go under the title — the title was the
                      thing squeezed to nothing. */}
                    <span className="truncate text-xs sm:hidden text-ink-3">
                      {t.project_key}-{t.number} · {t.project_name}
                    </span>
                  </button>
                  {/*
                  The facts, in the columns a project's list puts them in.
                  
                  They were a caption under the title, on the grounds that a
                  column on the right cut the title to make room for a date
                  it had nothing to do with. What that cost is the thing
                  this screen is for: four projects' work read as one list,
                  and a list is read down its columns. The same two widths
                  as `Tasks` — the handle at 74 and the date at 86 — so the
                  two screens line up with each other, and the project after
                  them because here it is the one fact that is not on every
                  row of the same project.
                */}
                  <span data-id className="w-[74px] shrink-0 font-mono text-sm max-sm:hidden text-ink-3">
                    {t.project_key}-{t.number}
                  </span>
                  <span className="flex h-5 w-[86px] shrink-0 items-center justify-end max-sm:w-auto">
                    {t.due_on && (
                      <span
                        data-due={t.due_on}
                        {...(t.repeat ? { 'data-repeats': repeatSaid(t.repeat), title: repeatSaid(t.repeat) } : {})}
                        className="flex items-center gap-1 text-base tabular-nums"
                        style={{
                          // The only colour on the screen, and only for the one
                          // thing here that is wrong rather than merely true.
                          color: t.due_on <= today ? 'var(--due)' : 'var(--ink-3)',
                        }}
                      >
                        <Icon name={t.repeat ? 'repeat' : 'cal'} size={14} />
                        {short(t.due_on)}
                      </span>
                    )}
                  </span>
                  {/*
                   * Which project it is in, which is the whole point of this
                   * screen — the tasks on it come from everywhere.
                   *
                   * A fixed 150 lines the chips up down the list on a wide
                   * screen and runs off the right of a phone. Below 640 it
                   * takes what it needs and no more: the column is gone, and
                   * what is left is a chip at the end of the row.
                   */}
                  <span className="flex w-auto shrink-0 items-center overflow-hidden max-sm:hidden sm:w-[150px]">
                    <ProjectChip id={t.project_id} name={t.project_name} />
                  </span>
                </div>
              </div>
            ))}
          </Panel>
          {/* No "n finished" under the list: the numbers over it say what
                was finished, and a count with nothing to open was a line
                to read past. */}
        </div>
      </div>
    </div>
  )
}

/**
 * My Tasks on the days they are on: the tab's
 * tasks across every project, read by the days each week shows on
 * `/api/my/tasks` — no tray: the undated are the list's. Each tab's rows
 * are its own. A week is kept as it lands, so a month opens on what it showed last. Monday first with
 * Saturday and Sunday off: its tasks come from projects with weeks of
 * their own. A drag writes the task's dates at once, and ⌘Z puts them back.
 */
function MyCalendar({ tab, onOpen }: { tab: MyTab; onOpen: (t: Mine) => void }) {
  const phone = usePhone()
  const cal = useCalendar('my', PLAIN_WEEK.starts, phone)
  /* The events you are on, across every project. */
  const events = useCalendarEvents({ mine: true }, cal.grid.weeks)
  const weekKey = useCallback((w: number) => calWeekKey(tab, w), [tab])
  const [rows, setRows] = useState<Map<string, Mine>>(() => new Map())
  const known = useRef(new Set<string>())
  const [, setKnown] = useState(0)
  const inAir = useRef(new Set<string>())
  /** Rows read laid over the screen's; one the read says is gone leaves. */
  const mergeIn = useCallback((fresh: Mine[], gone: (t: Mine) => boolean) => {
    setRows((now) => {
      const next = new Map<string, Mine>()
      const by = new Map(fresh.map((t) => [t.id, t]))
      for (const [id, t] of now) {
        const f = by.get(id)
        if (f) {
          next.set(id, inAir.current.has(id) ? t : f)
          by.delete(id)
        } else if (inAir.current.has(id) || !gone(t)) next.set(id, t)
      }
      for (const [id, t] of by) next.set(id, t)
      return next
    })
  }, [])
  const onWeek = (w: number) => (t: Mine) => {
    const s = spanOf(t)
    return !!s && s.to >= w && s.from <= w + 6
  }
  const readWeek = useCallback((w: number, sharing = false) => readMyWeek(tab, w, sharing), [tab])
  const weeks = cal.grid.weeks.join()
  /** The weeks read from the server this visit, by tab. */
  const read = useRef(new Set<string>())
  const know = (key: string) => {
    if (known.current.has(key)) return
    known.current.add(key)
    setKnown((n) => n + 1)
  }
  /* The tab the rows are of. Pressed from Created back to Assigned, the
     rows were Created's with Assigned's laid over them week by week: a week
     Assigned had no answer for yet kept Created's, and Created's reads
     still in the air landed in Assigned afterwards and stayed, the weeks
     being read already that visit (the author's find). */
  const rowsOf = useRef(tab)
  /* What each week showed last, before the paint; then the read. A tab
     pressed starts from nothing but its own. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: on a change of the weeks shown or of the tab
  useLayoutEffect(() => {
    if (rowsOf.current !== tab) {
      rowsOf.current = tab
      setRows(new Map())
    }
    for (const w of cal.grid.weeks) {
      const kept = recall<Mine[]>(weekKey(w))
      if (!kept) continue
      mergeIn(kept, onWeek(w))
      know(weekKey(w))
    }
  }, [weeks, weekKey])
  // biome-ignore lint/correctness/useExhaustiveDependencies: on a change of the weeks shown or of the tab
  useEffect(() => {
    let live = true
    /* A window moved by a screen as the month scrolls reads only the weeks
       new to this visit; they are laid in whatever moved since. */
    void Promise.all(
      cal.grid.weeks
        /* Or read already, and let go of by the memory since: asked again,
           or the week stays empty for the rest of the visit. */
        .filter((w) => !read.current.has(weekKey(w)) || !recall(weekKey(w)))
        .map(async (w) => {
          /* Read ahead a moment ago, by the button's hover or press, and
             laid in before the paint: not asked again. Still in the air,
             that read is the one waited for. */
          const just = Date.now() - (weekLanded.get(weekKey(w)) ?? 0) < FRESH_MS
          const got = just ? recall<Mine[]>(weekKey(w)) : await readWeek(w, true).catch(() => null)
          /* A read of the tab left is that tab's, kept in its memory, never
             laid in this one's. */
          if (!got || rowsOf.current !== tab) return
          read.current.add(weekKey(w))
          mergeIn(got, onWeek(w))
          know(weekKey(w))
        }),
    ).then(() => {
      if (!live) return
      for (const w of cal.ahead) if (!recall(weekKey(w))) void readWeek(w).catch(() => {})
    })
    return () => {
      live = false
    }
  }, [weeks, weekKey])
  /* Drawn once the weeks it opens on are in, tasks and events: the rest of
     the window is out of view, and lands where nobody is looking. */
  const opening = cal.opening ?? cal.grid.weeks
  const ready = opening.every((w) => known.current.has(weekKey(w)) && events.holds(w))
  const ahead = useEventAhead()

  /* One write, the screen first; refused, the dates go back. */
  const write = useCallback(async (id: string, next: Dates, sent: Partial<Dates>) => {
    let was: Mine | undefined
    setRows((now) => {
      was = now.get(id)
      if (!was) return now
      const out = new Map(now)
      out.set(id, { ...was, ...next })
      return out
    })
    inAir.current.add(id)
    try {
      await api(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(sent) })
      inAir.current.delete(id)
      return true
    } catch {
      inAir.current.delete(id)
      setRows((now) => {
        const out = new Map(now)
        if (was) out.set(id, was)
        return out
      })
      return false
    }
  }, [])
  /* ⌘Z: the last move taken back by another — as on a project's board —
     or what puts an event back. */
  const undone = useRef<({ id: string; starts_on: string | null; due_on: string | null } | { back: () => void })[]>([])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!isKey(e, 'z') || !(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey) return
      const el = e.target as HTMLElement | null
      if (el?.isContentEditable || (el && ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))) return
      if (document.querySelector('[role="dialog"]')) return
      const step = undone.current.pop()
      if (!step) return
      e.preventDefault()
      if ('back' in step) return step.back()
      const back = { starts_on: step.starts_on, due_on: step.due_on }
      void write(step.id, back, back)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [write])
  const onDates = (c: CalTask, next: Dates, sent: Partial<Dates>) => {
    /* An event carried by whole days, its times kept. */
    if (c.event) {
      const to = next.starts_on ?? next.due_on
      if (!to || !c.starts_on) return
      const by = dayOf(to) - dayOf(c.starts_on)
      const id = c.event.id
      const step = { back: () => void events.move(id, -by) }
      undone.current.push(step)
      void events.move(id, by).then((ok) => {
        if (!ok) undone.current = undone.current.filter((x) => x !== step)
      })
      return
    }
    const t = rows.get(c.id)
    if (!t) return
    const before = { starts_on: t.starts_on ?? null, due_on: t.due_on ?? null }
    if (before.starts_on === next.starts_on && before.due_on === next.due_on) return
    undone.current.push({ id: c.id, ...before })
    void write(c.id, next, sent)
  }

  const eventItems = useMemo(() => events.drawn.map(eventOnCalendar), [events.drawn])
  const tasks = useMemo(
    (): CalTask[] => [
      ...(cal.show === 'tasks' ? [] : eventItems),
      ...[...(cal.show === 'events' ? [] : rows.values())].map((t) => ({
        id: t.id,
        number: t.number,
        title: t.title,
        starts_on: t.starts_on ?? null,
        due_on: t.due_on,
        completed_at: t.completed_at,
        repeat: t.repeat ?? null,
        icon: t.icon,
        color: t.color ?? null,
        key: t.project_key,
      })),
    ],
    [rows, eventItems, cal.show],
  )
  return (
    <CalendarView
      tasks={tasks}
      ready={ready}
      cal={cal}
      week={PLAIN_WEEK}
      canWrite
      shows={{ id: false, who: false }}
      phone={phone}
      onOpen={(c) => {
        /* An event opens over its project's calendar, at its address. */
        if (c.event) {
          const e = events.events.get(c.event.id)
          if (e) goTo({ view: 'projects', projectId: e.project_id, tool: 'events', objectId: e.id })
          return
        }
        const t = rows.get(c.id)
        if (t) onOpen(t)
      }}
      onDates={onDates}
      onDeleteEvent={(c) => {
        if (!c.event) return
        const id = c.event.id
        offerUndo(EVENTS.deleted, events.remove(id), () => events.restore(id))
        undone.current.push({ back: () => void events.restore(id) })
      }}
      onNear={(c) => c.event && ahead(c.event.id)}
      showing={{ value: cal.show, onPick: cal.setShow }}
      todayInHead
      noTray
    />
  )
}

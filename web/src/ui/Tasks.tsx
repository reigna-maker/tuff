import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ACTS, HEADS, MAKE } from '../data/words.js'
import { TASKS as W } from '../words/tasks.js'
import { TIMELINE } from '../words/timeline.js'
import { TimelineView } from './tasks/timelineView.jsx'
import { useTimeline } from './tasks/timelineBar.jsx'
import { CalendarView, eventOnCalendar, type CalTask, type Dates } from './tasks/calendarView.jsx'
import { readEvent, useCalendarEvents, type EventInDetail } from '../data/events.js'
import { eventToOpen, useEventAhead } from './EventWindow.jsx'
import { offerUndo } from '../data/undo.js'
import { EVENTS } from '../words/events.js'
import { dayOf as dayOfIso } from './tasks/timeline/scale.js'
import { useCalendar } from './tasks/calendarBar.jsx'
import { CALENDAR } from '../words/calendar.js'
import { useWeek } from '../data/week.js'
import { underWay, workingAgent } from '../data/agentWorking.js'
import { WhoPick, usePhone, useWide, whoOf } from './kit.jsx'
import { given, viewOf, drawnSort, holdVotes, letVotesGo, votesOf } from './tasks/model.jsx'
import { NewButton, NewDialog, type What } from './New.jsx'
import { PageTitle, Segments, Toolbar } from './kit.jsx'
import { TaskDetail } from './TaskDetail.jsx'
import { Over } from './kit.jsx'
import { UndoBar } from './UndoToast.jsx'
import { View, ViewPanel } from './tasks/view.jsx'
import { boardView } from './tasks/boardView.jsx'
import { listView } from './tasks/listView.jsx'
import { peopleView, personColumns, labelColumns, peopleWalk, usePeopleMoves } from './tasks/peopleView.jsx'
import { takenBar } from './tasks/takenBar.jsx'
import { taskMenu } from './tasks/taskMenu.jsx'
import { useColumnPanes } from './tasks/useColumnPanes.js'
import { useTaskKeys } from './tasks/useTaskKeys.js'
import { rowRenderer } from './tasks/rowRenderer.jsx'
import { cardRenderer } from './tasks/cardRenderer.jsx'
import { type CardFns } from './tasks/board.jsx'
import { type Task } from './tasks/model.jsx'
import { FromList, useListDrop, type Dropped } from './tasks/fromList.jsx'
import { DropHere } from './DropFiles.jsx'
import { useListShape } from './tasks/useListShape.js'
import { useTaskActions } from './tasks/useTaskActions.js'
import { useUndoOffer } from '../data/undo.js'
import { useBoardLayout } from './tasks/useBoardLayout.js'
import { useBoardMoves } from './tasks/useBoardMoves.js'
import { useTaskData } from './tasks/useTaskData.js'
import { useProjectRuns } from '../data/taskRuns.js'
export { given } from './tasks/model.jsx'
export type { Task } from './tasks/model.jsx'
export { readShut, readPanel, readFolds, readShows } from './tasks/view.jsx'
export type { Shows } from './tasks/view.jsx'

export type TasksProps = {
  projectId: string
  /** What a sentence calls this project: `STU`, for `STU-41`. */
  projectKey: string
  /** Editing and dragging what is already here. */
  canWrite: boolean
  /** `content.edit.said`: whether somebody else's words are yours to change. */
  canEditAny: boolean
  /** `approval.answer`. */
  canApprove?: boolean
  /** `pull.merge` — Approve & merge on a task's pull request. */
  canMerge?: boolean
  /** `task.create` on this project — making a task or a list to put one in. */
  canMake: boolean
  /** `task.delete` — somebody else's. Your own needs nothing. */
  canDelete: boolean
  /** `task.remind` — a reminder for yourself on a task. */
  canRemind?: boolean
  /** `task.vote` — a 👍 on a task. */
  canVote?: boolean
  /** Whether a task's own history is drawn. */
  canReadActivity: boolean
  /** Changes when a task was added here from somewhere else, such as the palette. */
  revision: number
  /** The task open on top of the list, from the address bar. */
  openId: string | null
  /** The event open over the calendar, from the address — `/events/12`, */
  eventId?: string | null
  /** The Calendar tab — the same screen, drawn as the calendar alone, with
      no List, Board or Timeline beside it. */
  asCalendar?: boolean
  /** Whether the project has its Tasks tool: without it the Calendar is its
      events alone, with no task anywhere on it. */
  hasTasks?: boolean
  /**
   * How the list is being looked at, all of it from the address.
   *
   * What somebody is looking at is a thing they can
   * send, so it lives in the query rather than in this component. What a row
   * *shows* is not here — that is how they like it drawn, and it stays on
   * their machine.
   */
  mode: string
  group: string
  sort: string
  dir: string
  /** Whose: `all`, `mine`, `none`, or one person's id. */
  who: string
  /** Which labels, by id, comma-separated; empty is any. */
  labels?: string
  /** The calendar's statuses, by list id, comma-separated; empty is every list. */
  status?: string
  /** Which one list is on the screen, or null for all of them. */
  list: string | null
  onNavigate: (
    to: {
      tool?: string | undefined
      objectId?: string | null | undefined
      mode?: string | undefined
      group?: string | undefined
      sort?: string | undefined
      dir?: string | undefined
      who?: string | undefined
      labels?: string | undefined
      status?: string | undefined
      list?: string | null | undefined
    },
    how?: 'settle' | 'back',
  ) => void
  /** Whose work "mine" means. */
  meId: string
}

export function Tasks({
  projectId,
  projectKey,
  canWrite,
  canEditAny,
  canApprove = false,
  canMerge = false,
  canMake,
  canDelete,
  canRemind = false,
  canVote = false,
  canReadActivity,
  revision,
  openId,
  eventId = null,
  asCalendar = false,
  hasTasks = true,
  mode,
  group,
  sort: asked,
  dir,
  who,
  labels = '',
  status = '',
  list,
  onNavigate,
  meId,
}: TasksProps) {
  /* By status settles to manual where the lists are already the groups —
     `drawnSort`. Everything below reads the ordering as it is drawn; the
     address keeps what was asked. */
  const sort = drawnSort(asked, viewOf(mode, group, useWide()), group)
  /* The calendar's month or week, and the project's week it is laid out
     by — made before the read, which reads the weeks it shows. */
  const week = useWeek(projectId)
  /* A project's Calendar shows its events first — a call. */
  const cal = useCalendar(projectId, week.starts, usePhone(), 'events')
  /* Tasks, events or both; events alone where the project has no Tasks. */
  const show = hasTasks ? cal.show : 'events'
  const {
    tasks,
    setTasks,
    view,
    wide,
    panel,
    setPanel,
    shows,
    setShows,
    phone,
    drawn,
    folds,
    setFoldsState,
    isShut,
    narrow,
    byKey,
    justDone,
    open,
    setOpen,
    people,
    lists,
    cycles,
    load,
    more,
    unread,
    patch,
    taskWhat,
    move,
    setPriority,
    vote,
    fitsWho,
    fitsLabels,
    byColumn,
    EDGE,
    settle,
    write,
    lay,
    takeOff,
    calendarReady,
    trayMore,
  } = useTaskData({
    projectId,
    revision,
    openId,
    mode,
    group,
    sort,
    dir,
    who,
    list,
    onNavigate,
    meId,
    labels,
    calendar: mode === 'calendar' ? { weeks: cal.grid.weeks, opening: cal.opening, ahead: cal.ahead } : null,
  })
  const { moveTo, taken, setTaken, bar, anchor, carriedWith, undone, undo, setUndo, gone, back, drag, board, layer, handlers } =
    useBoardMoves({
      projectId,
      canWrite,
      sort,
      tasks,
      setTasks,
      lists,
      load,
      patch,
      byColumn,
      EDGE,
    })
  const { arranged, held, stack } = useBoardLayout({
    tasks,
    lists,
    byColumn,
    taken,
    carriedWith,
    drag,
    board,
  })
  /* The runs under way on its tasks, read once for the screen while the
     line under a task is shown. */
  useProjectRuns(projectId, shows.agentRun)
  /* A newer delete elsewhere — a comment's — holds the foot until it goes. */
  const elsewhere = useUndoOffer()
  const { today, anyLabels, onTask, setOnTask, triageStart, setTriageStart, duplicate, remove, removeAll, putBack } = useTaskActions({
    tasks,
    setTasks,
    load,
    lay,
    setTaken,
    undone,
    undo,
    setUndo,
    gone,
    back,
  })
  const {
    parts,
    partsShown,
    partsDrawn,
    partsFolded,
    partsFold,
    foldParts,
    foldAllParts,
    bandParts,
    foldBandParts,
    quiet,
    allLabels,
    setAllLabels,
    foldKey,
    shut,
    bands,
    walkable,
    indexOf,
    at,
    setAt,
    take,
  } = useListShape({
    projectId,
    group,
    sort,
    dir,
    list,
    tasks,
    folds,
    justDone,
    view,
    open,
    setOpen,
    people,
    lists,
    cycles,
    fitsWho,
    fitsLabels,
    setTaken,
    anchor,
    today,
  })
  const { card } = cardRenderer({
    projectId,
    projectKey,
    canWrite,
    shows,
    byKey,
    setOpen,
    people,
    lists,
    cycles,
    patch,
    move,
    setPriority,
    vote,
    meId,
    canVote,
    sort,
    today,
    parts,
  })
  /* The list's column of votes: once any task here has one, or the list is
     ordered by them. */
  const votesShown = sort === 'votes' || (tasks ?? []).some((t) => votesOf(t) > 0)
  /* A held order is let go when the order or the project changes, or the
     screen goes — a touch's hold included. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: the order and the project are the triggers
  useEffect(() => () => letVotesGo(), [sort, projectId])
  const { row } = rowRenderer({
    projectId,
    projectKey,
    canWrite,
    phone,
    drawn,
    setOpen,
    people,
    lists,
    cycles,
    patch,
    move,
    setPriority,
    vote,
    meId,
    canVote,
    votesShown,
    taken,
    setTaken,
    today,
    anyLabels,
    setOnTask,
    parts,
    partsShown,
    partsFolded,
    foldParts,
    quiet,
    indexOf,
    at,
    setAt,
    take,
  })
  /* Expand all or Collapse all, offered on the list while some task has
     sub-tasks. */
  const subtasks =
    view === 'list' && parts.size > 0
      ? {
          value: partsFold.folded ? ('folded' as const) : ('shown' as const),
          onPick: (to: 'shown' | 'folded') => foldAllParts(to === 'folded'),
        }
      : undefined
  const { cardFns, look, partsSaid, makeLabel, sharedLabels, toAll, fold } = useTaskKeys({
    projectId,
    projectKey,
    canWrite,
    tasks,
    shows,
    folds,
    setFoldsState,
    byKey,
    setOpen,
    people,
    lists,
    cycles,
    patch,
    byColumn,
    taken,
    setTaken,
    today,
    setOnTask,
    parts,
    allLabels,
    setAllLabels,
    foldKey,
    walkable,
    at,
    setAt,
    take,
    card,
    openId,
    remove,
  })
  /* Each assignee's open work as a column, from the board's own columns —
     only while the people view is on the screen. */
  /* Or each label's, the same way. */
  const columns = useMemo(
    () =>
      view === 'people'
        ? personColumns({ lists, cycles, byColumn, people, who, meId, sort, dir })
        : view === 'labels'
          ? labelColumns({ lists, cycles, byColumn, allLabels, labels, sort, dir })
          : [],
    [view, lists, cycles, byColumn, people, who, meId, sort, dir, allLabels, labels],
  )
  const walk = useMemo(() => peopleWalk(columns), [columns])
  /* The board's drag with a drop of its own: carried to a column, a card
     is given to that person, or that label. */
  const peopleMoves = usePeopleMoves({
    projectId,
    canWrite,
    sort,
    tasks,
    patch,
    undone,
    people,
    lists,
    columns,
    EDGE,
    by: view === 'labels' ? 'label' : 'who',
  })
  /* The board card's handlers, drawing each card for the column it is in,
     with its status where the board draws the face. */
  const columnCard = (t: Task, col: string) => (view === 'labels' ? card(t, col, undefined, col) : card(t, col, col))
  /* The timeline's scale, its panel and the way back to today, shared by
     its bar and its drawing. */
  const timeline = useTimeline(projectId)
  /* The calendar's tasks: the board's, narrowed by whose and which labels,
     each with its list's mark. */
  const byListId = useMemo(() => new Map(lists.map((l) => [l.id, l])), [lists])
  const byTaskId = useMemo(() => new Map((tasks ?? []).map((t) => [t.id, t])), [tasks])
  /* The calendar's statuses: the lists whose tasks it shows; none picked is every list. */
  const statusPicked = useMemo(() => new Set(status.split(',').filter(Boolean)), [status])
  const fitsStatus = useCallback(
    (t: { list_id?: string | null }) => statusPicked.size === 0 || (!!t.list_id && statusPicked.has(t.list_id)),
    [statusPicked],
  )
  const calTasks = useMemo((): CalTask[] => {
    if (view !== 'calendar') return []
    const out: CalTask[] = []
    for (const t of tasks ?? []) {
      if (t.parent_id || !fitsWho(t) || !fitsLabels(t) || !fitsStatus(t)) continue
      const l = t.list_id ? byListId.get(t.list_id) : undefined
      out.push({
        id: t.id,
        number: t.number,
        title: t.title,
        starts_on: t.starts_on ?? null,
        due_on: t.due_on,
        completed_at: t.completed_at,
        repeat: t.repeat ?? null,
        icon: l?.icon ?? null,
        color: l?.color ?? null,
        finishes: !!l?.finishes,
        key: projectKey,
        sort_key: t.sort_key,
      })
    }
    return out
  }, [view, tasks, fitsWho, fitsLabels, fitsStatus, byListId, projectKey])
  /* The project's events on the weeks the calendar shows, among its tasks:
     whose they are by who is on them, and none while the calendar is
     narrowed by labels or lists, which an event has neither of. */
  const events = useCalendarEvents(view === 'calendar' ? { projectId } : null, cal.grid.weeks, revision, cal.opening)
  const eventItems = useMemo((): CalTask[] => {
    if (view !== 'calendar' || labels || status) return []
    const fits = (ids: readonly string[]) =>
      who === 'all' || (who === 'mine' ? ids.includes(meId) : who === 'none' ? ids.length === 0 : ids.includes(who))
    return events.drawn.filter((d) => fits(d.event.participant_ids)).map(eventOnCalendar)
  }, [view, labels, status, who, meId, events.drawn])
  /* Tasks, events or both, as the View panel's Show says. */
  const shownOnCalendar = useMemo(
    () => [...(show === 'tasks' ? [] : eventItems), ...(show === 'events' ? [] : calTasks)],
    [eventItems, calTasks, show],
  )
  /* An event opened: its address, which the window over the calendar
     follows; closed, back to the calendar. */
  const openEvent = (id: string) => onNavigate({ tool: 'events', objectId: id })
  const closeEvent = () => onNavigate({ tool: 'calendar', objectId: null })
  /* The calendar is a tab of its own now: an old link to the tasks drawn
     as one settles on it, with whatever it had open. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: when the address says so
  useEffect(() => {
    if (!asCalendar && mode === 'calendar') onNavigate({ tool: 'calendar' }, 'settle')
  }, [asCalendar, mode])
  const [eventOpen, setEventOpen] = useState<EventInDetail | null>(null)
  // biome-ignore lint/correctness/useExhaustiveDependencies: the address says which; the row is read when it is known
  useEffect(() => {
    if (!eventId) return setEventOpen(null)
    const row = events.events.get(eventId)
    if (row) return setEventOpen((was) => (was?.id === eventId ? was : eventToOpen(row)))
    let live = true
    void readEvent(eventId)
      .then((e) => {
        if (!live) return
        setEventOpen(e)
        /* An address with its id is settled on its number. */
        if (e.id === eventId) onNavigate({ tool: 'events', objectId: e.id }, 'settle')
      })
      .catch(() => live && closeEvent())
    return () => {
      live = false
    }
  }, [eventId])
  const ahead = useEventAhead()
  /* Carried to another day: moved by the days carried, its times kept, at
     once; ⌘Z carries it back. Deleted from a right-click: gone at once,
     Undo in the toast and on ⌘Z. */
  const moveEvent = (c: CalTask, next: Dates) => {
    if (!c.event || !c.starts_on) return
    const to = next.starts_on ?? next.due_on
    if (!to) return
    const by = dayOfIso(to) - dayOfIso(c.starts_on)
    const id = c.event.id
    /* On the stack at once, as the move is on the screen at once; taken
       off again if the server refuses it. */
    const step = { kind: 'run' as const, back: () => void events.move(id, -by) }
    undone.current.push(step)
    void events.move(id, by).then((ok) => {
      if (!ok) undone.current = undone.current.filter((x) => x !== step)
    })
  }
  const deleteEvent = (c: CalTask) => {
    if (!c.event) return
    const id = c.event.id
    const deleting = events.remove(id)
    offerUndo(EVENTS.deleted, deleting, () => events.restore(id))
    undone.current.push({ kind: 'run', back: () => void events.restore(id) })
  }
  /* A task's dates moved on the calendar: the screen first, one request,
     and ⌘Z puts both back — the board's own history. */
  const calDates = (c: CalTask, next: Dates, sent: Partial<Dates>) => {
    if (c.event) return moveEvent(c, next)
    const t = byTaskId.get(c.id)
    if (!t) return
    const before = { starts_on: t.starts_on ?? null, due_on: t.due_on ?? null }
    if (before.starts_on === next.starts_on && before.due_on === next.due_on) return
    undone.current.push({ kind: 'dates', id: t.id, ...before })
    void patch(t.id, next, sent)
  }
  /* Who has it, the List row's own picker. */
  const calWho = (c: CalTask, size: number) => {
    const t = byTaskId.get(c.id)
    if (!t) return null
    return (
      <WhoPick
        people={people}
        value={whoOf(t)}
        said={t.title}
        size={size}
        disabled={!canWrite}
        task={t.id}
        project={projectId}
        working={workingAgent(t, underWay(c.icon), people)?.name ?? null}
        onPick={(to) => void patch(t.id, { assignee_ids: to }, given(to))}
      />
    )
  }
  /* The day whose + was pressed: the new-task window, that day due. */
  /* Or the days drawn across the calendar: the first the start, the last
     the due date; one day, the due date alone. */
  const [makingOn, setMakingOn] = useState<{ due: string; starts?: string } | null>(null)
  /* Narrower than a desk the timeline is not offered, and a link to it
     opens the list in its place, the address put right without a step
     back through it. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when the address or the width says so
  useEffect(() => {
    if (mode === 'timeline' && !wide && !open) onNavigate({ mode: 'list' }, 'settle')
  }, [mode, wide, open])
  /* A list dropped on the tasks, waiting to be asked about. */
  const [dropped, setDropped] = useState<Dropped | null>(null)
  const listDrop = useListDrop(canMake, setDropped)
  const peopleFns = useRef<CardFns>(null as unknown as CardFns)
  peopleFns.current = { ...cardFns.current, card: columnCard }
  const { columnPane, paneNode, paneReady, pane, before, after, pageTo } = useColumnPanes({
    projectId,
    mode,
    list,
    view,
    isShut,
    open,
    setOpen,
    lists,
    byColumn,
    setTriageStart,
    walkable,
    indexOf,
    setAt,
    peopleWalk: walk,
  })

  if (open) {
    return (
      <TaskDetail
        taskId={open}
        projectId={projectId}
        projectKey={projectKey}
        revision={revision}
        allLabels={allLabels}
        onMakeLabel={makeLabel}
        people={people}
        canWrite={canWrite}
        canEditAny={canEditAny}
        canApprove={canApprove}
        canMerge={canMerge}
        canDelete={canDelete}
        canMake={canMake}
        canRemind={canRemind}
        canVote={canVote}
        canReadActivity={canReadActivity}
        onAllActivity={() => onNavigate({ tool: 'activity', objectId: null })}
        meId={meId}
        lists={lists}
        triageStart={triageStart}
        onOpen={(id) => {
          setTriageStart(null)
          setOpen(id)
        }}
        onPrev={pageTo(before)}
        onNext={pageTo(after)}
        /* Back to the list, as a step back when it was opened from it. */
        onClose={() => {
          setTriageStart(null)
          onNavigate({ objectId: null }, 'back')
        }}
        /* Every write there goes through this list's own: its row moves
           with the screen and the answer settles it in place. The project
           is not read again for an edit, which on ten thousand tasks was
           half a second. */
        behind={{ write, lay, takeOff, settle }}
        /* The board's own delete, so the toast and ⌘Z on the list it goes
           back to offer it back. */
        onDelete={(id, title) => void remove(id, title)}
      />
    )
  }

  return (
    <div className="flex h-full flex-col">
      {/* Where the pointer was, not where the row is: a menu opened by a
          right-click belongs under the hand that opened it. */}
      {onTask && <Over onClose={() => setOnTask(null)} />}
      {taskMenu({ projectId, tasks, setOpen, lists, move, onTask, setOnTask, setTriageStart, duplicate, remove })}
      {/*
        The way back, where a thing that just happened belongs.
        
        Bottom centre and over everything: it is about the whole screen
        rather than about a row, and the row it was about has gone. It
        carries the title, because "Deleted" alone makes somebody check
        which one — and checking is the thing the toast exists to spare.
      */}
      <UndoBar
        offer={undo && !elsewhere ? { key: undo.ids.join(), said: undo.said } : null}
        onUndo={() => void putBack()}
        onGone={() => setUndo(null)}
      />
      {/*
        Both create buttons sit on the project's own bar, beside the tabs,
        rather than on a second bar of their own — two bars of chrome above a
        board is a board that starts a hundred pixels down.

        The view switch used to be here and is in the View panel now: it is
        an answer about how this work is looked at, and the panel is where
        the rest of those live.
      */}
      <Toolbar>
        {/*
          What this is, and not how much of it there is.
          
          There was a count of the open work beside the name. Every band
          already carries the number of rows in it, and those are the numbers
          somebody is looking at — this one was the sum of them, said again
          in a place nobody was reading, and it changed under the eye every
          time a ring was pressed.
        */}
        <span className="mr-auto flex min-w-px items-center gap-3">
          <PageTitle>{asCalendar ? CALENDAR.calendar : HEADS.tasks}</PageTitle>
          {/*
            Making one, beside the name of the thing being made.
            
            It was a pill at the far right of the bar, the width of two
            words, with the whole of the bar between it and anything it
            relates to. A round plus next to "Tasks" is the same action said
            in a quarter of the room and read without crossing the screen.
          */}
          {/* Not on a phone's Tasks, where a task is made from the menu
              down the side and this bar holds the tabs and the view. The
              Calendar keeps it there: an event is made nowhere else on a
              phone, whose list by day has no days to press. */}
          {canMake && (wide || asCalendar) && (
            <NewButton
              /* On the Calendar it opens on an event, and says so. */
              label={asCalendar ? EVENTS.newEvent : MAKE.newTask}
              {...(asCalendar ? { testId: 'create-new-event' } : {})}
              variant="round"
              /* On the Calendar, a task or an event. */
              what={
                !asCalendar
                  ? taskWhat()
                  : hasTasks
                    ? { ...(taskWhat() as Extract<What, { kind: 'task' }>), orEvent: true, eventFirst: true, me: meId }
                    : { kind: 'event', projectId, me: meId }
              }
              onMade={async () => {
                await Promise.all([load(), asCalendar ? events.refresh() : Promise.resolve()])
              }}
            />
          )}
        </span>
        {/*
          How this is drawn and how it is arranged, on the line with its
          name.
          
          They had a row of their own, which was there to hold a strip as
          wide as a project has lists. With the lists in the panel the strip
          is two chips, and a second row of chrome above a board is a board
          that starts forty pixels further down for no answer it gives.
        */}
        {/*
          Two drawings and no third: a board of members is a way of drawing
          the board, chosen in its View menu.
        */}
        {/* The drawings of the Tasks tab; the Calendar is a tab of its own. */}
        {!asCalendar && (
          <Segments
            items={[
              { key: 'list', label: ACTS.list, icon: 'listView' as const, testId: 'view-list-mode' },
              { key: 'board', label: W.board, icon: 'board' as const, testId: 'view-board' },
              /* A third drawing, on a desk only. */
              ...(wide ? [{ key: 'timeline', label: TIMELINE.timeline, icon: 'timeline' as const, testId: 'view-timeline' }] : []),
            ]}
            value={view === 'list' ? 'list' : view === 'timeline' ? 'timeline' : 'board'}
            onPick={(k) => onNavigate({ mode: k })}
            /* Three drawings beside the title, or two beside the tabs' menu
             on a phone: narrower than 1280 the open one keeps its word and
             the others their glyphs (`phone.md`). */
            glyphsWhenNarrow="xl"
          />
        )}
        {/* The calendar's Month, Week or Agenda, on the bar left of View —
            a decision: the question asked most here, and it sat
            one press deep in the panel. A phone draws a list by day and has
            none. */}
        {view === 'calendar' && !phone && (
          <Segments
            items={[
              { key: 'month' as const, label: CALENDAR.month, testId: 'calendar-month' },
              { key: 'week' as const, label: CALENDAR.week, testId: 'calendar-week' },
              { key: 'agenda' as const, label: CALENDAR.agenda, testId: 'calendar-agenda' },
            ]}
            value={cal.chosen}
            onPick={cal.setScale}
          />
        )}
        {/* On the timeline too, with the answers that apply to its rows:
            whose, which labels, and an order inside a band. */}
        <View
          on={view}
          {...(wide ? { open: panel, onOpen: setPanel } : {})}
          group={group}
          sort={sort}
          dir={dir}
          who={who}
          labels={labels}
          people={people}
          meId={meId}
          allLabels={allLabels}
          lists={lists}
          list={list}
          shows={shows}
          onShows={setShows}
          onPick={onNavigate}
          subtasks={subtasks}
          {...(view === 'calendar' && !phone
            ? {
                ...(hasTasks ? { calShow: { value: cal.show, onPick: cal.setShow } } : {}),
                eventsOnly: show === 'events',
              }
            : {})}
        />
      </Toolbar>

      {/*
        What is being looked at: everything, one list, or the board.
        
        One row, because it is one question. List and Board were a pair of
        pills on the bar above, which made "which of the two drawings" look
        like a different kind of choice from "which of the lists" — and it is
        not: both answer what is on the screen. The line before Board is
        there because the things left of it narrow the list and it replaces
        it.
      */}
      {/*
        While anything is taken, this strip says what is taken instead.
        
        The same strip, the same height, the same place — a panel floating
        over the work would be chrome on a content surface, which
        the glass spec refuses, and anything appearing beside the list
        moves the list. `docs/specs/many-at-once.md`.
      */}
      {takenBar({
        canWrite,
        tasks,
        people,
        lists,
        cycles,
        patch,
        taken,
        setTaken,
        bar,
        removeAll,
        allLabels,
        makeLabel,
        sharedLabels,
        toAll,
      })}

      {/*
        A list file dropped anywhere on the work, list or board, becomes
        tasks — once the window it opens is answered.
      */}
      <div
        data-list-drop
        className="relative flex min-h-0 flex-1 flex-col"
        {...listDrop.handlers}
        /* Ordered by votes, the order holds while the pointer is on the
           work and settles when it leaves.
           A finger is never "on" the
           list between presses, so a touch's hold lasts until the list is
           opened again. */
        onPointerEnter={(e) => {
          if (sort === 'votes' && e.pointerType !== 'touch') holdVotes(tasks ?? [])
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== 'touch') letVotesGo()
        }}
      >
        {listDrop.held && <DropHere solid said={W.dropAList} />}
        {dropped && (
          <FromList
            read={dropped.read}
            tooLarge={dropped.tooLarge}
            projectId={projectId}
            lists={lists}
            into={null}
            onClose={() => setDropped(null)}
            onMade={() => void load()}
          />
        )}
        {listView({
          canWrite,
          canMake,
          group,
          sort,
          dir,
          who,
          list,
          onNavigate,
          meId,
          labels,
          tasks,
          view,
          wide,
          panel,
          shows,
          setShows,
          people,
          lists,
          load,
          more,
          unread,
          taskWhat,
          partsDrawn,
          bandParts,
          foldBandParts,
          subtasks,
          allLabels,
          shut,
          bands,
          indexOf,
          at,
          setAt,
          row,
          fold,
          paneNode,
          paneReady,
          pane,
        })}

        {peopleView({
          projectId,
          canMake,
          view,
          wide,
          panel,
          shows,
          setShows,
          people,
          lists,
          load,
          group,
          sort,
          dir,
          who,
          list,
          labels,
          meId,
          onNavigate,
          allLabels,
          columns,
          columnPane,
          taken,
          look,
          partsSaid,
          card: columnCard,
          fns: peopleFns,
          moves: peopleMoves,
        })}

        {view === 'timeline' && (
          <TimelineView
            projectId={projectId}
            projectKey={projectKey}
            canWrite={canWrite}
            revision={revision}
            timeline={timeline}
            tasks={tasks}
            lists={lists}
            people={people}
            isShut={isShut}
            narrow={narrow}
            patch={patch}
            undone={undone}
            setOpen={setOpen}
            canMake={canMake}
            load={load}
            more={more}
            unread={unread}
            taskWhat={taskWhat}
            byColumn={byColumn}
            moveTo={moveTo}
            answers={{
              open: panel,
              on: 'timeline',
              group,
              sort,
              dir,
              who,
              labels,
              people,
              meId,
              allLabels,
              lists,
              list,
              shows,
              onShows: setShows,
              onPick: onNavigate,
            }}
          />
        )}

        {view === 'calendar' && (
          <>
            <NewDialog
              open={makingOn !== null}
              /* Task or Event at its head: days drawn can be either. */
              what={
                hasTasks
                  ? {
                      ...(taskWhat() as Extract<What, { kind: 'task' }>),
                      ...(makingOn ?? {}),
                      orEvent: canMake,
                      eventFirst: asCalendar,
                      me: meId,
                    }
                  : {
                      kind: 'event',
                      projectId,
                      ...(makingOn ? { starts: makingOn.starts ?? makingOn.due, due: makingOn.due } : {}),
                      me: meId,
                    }
              }
              onClose={() => setMakingOn(null)}
              onMade={async () => {
                await Promise.all([load(), events.refresh()])
              }}
            />
            {/* The event open over the calendar, from its address. */}
            <NewDialog
              open={eventOpen !== null}
              what={{ kind: 'event', projectId, ...(eventOpen ? { event: eventOpen } : {}), me: meId }}
              onClose={closeEvent}
              onMade={() => events.refresh()}
            />
            <CalendarView
              makesEvent={asCalendar}
              tasks={shownOnCalendar}
              ready={calendarReady && (cal.opening ?? cal.grid.weeks).every(events.holds)}
              cal={cal}
              week={week}
              canWrite={canWrite}
              shows={{ id: shows.id, who: shows.who, repeats: shows.repeats }}
              phone={phone}
              onOpen={(c) => (c.event ? openEvent(c.event.id) : setOpen(c.id))}
              onDates={calDates}
              onDeleteEvent={deleteEvent}
              onNear={(c) => c.event && ahead(c.event.id)}
              {...(hasTasks ? { showing: { value: cal.show, onPick: cal.setShow } } : {})}
              onMake={canMake ? (day) => setMakingOn({ due: day }) : undefined}
              onDraw={canMake ? (from, to) => setMakingOn(from === to ? { due: to } : { due: to, starts: from }) : undefined}
              who={calWho}
              trayMore={() => void trayMore()}
              todayInHead={!wide}
              panel={
                wide ? (
                  <ViewPanel
                    open={panel}
                    on="calendar"
                    group={group}
                    sort={sort}
                    dir={dir}
                    who={who}
                    labels={labels}
                    status={status}
                    people={people}
                    meId={meId}
                    allLabels={allLabels}
                    lists={lists}
                    list={list}
                    shows={shows}
                    onShows={setShows}
                    onPick={onNavigate}
                    {...(hasTasks ? { calShow: { value: cal.show, onPick: cal.setShow } } : {})}
                    eventsOnly={show === 'events'}
                    onToday={cal.toToday}
                  />
                ) : null
              }
            />
          </>
        )}

        {boardView({
          canMake,
          group,
          sort,
          dir,
          who,
          list,
          onNavigate,
          meId,
          labels,
          view,
          wide,
          panel,
          shows,
          setShows,
          isShut,
          narrow,
          people,
          lists,
          load,
          more,
          unread,
          taskWhat,
          byColumn,
          taken,
          drag,
          board,
          layer,
          handlers,
          arranged,
          held,
          stack,
          allLabels,
          card,
          cardFns,
          look,
          partsSaid,
          columnPane,
        })}
      </div>
    </div>
  )
}

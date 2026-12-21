import { useCallback, useEffect, useRef, useState } from 'react'
import type { PublicBoard as Board, PublicBoardTask } from '@tracker/shared-schema'
import { wearBrand } from '../data/brand.js'
import { seedLinks } from '../data/files.js'
import {
  cardOf,
  nameOf,
  offSharedBoard,
  onSharedBoard,
  primeShared,
  sharedAhead,
  sharedHead,
  sharedLabelId,
  sharedLabels,
  sharedLists,
  sharedNumber,
  sharedPeople,
  sharedPersonId,
  sharedProjectId,
  type SharedSaid,
} from '../data/sharedBoard.js'
import { setWeek } from '../data/week.js'
import { FACTS, MORE } from '../data/words.js'
import { PUBLIC_BOARD as W } from '../words/publicBoard.js'
import { TASK_DETAIL as TASK } from '../words/taskDetail.js'
import { Doc } from './Doc.jsx'
import { Icon } from './glyphs.jsx'
import { Looks, MadeBy } from './PublicDoc.jsx'
import { ProjectMark } from './icons.jsx'
import { Fact } from './taskDetail/aside.jsx'
import {
  Button,
  DateButton,
  Dialog,
  LabelChip,
  LabelPick,
  PRIORITY_SAID,
  PriorityPick,
  SecretInput,
  Status,
  ToolbarSlot,
  WhoPick,
  usePhone,
  type Label,
} from './kit.jsx'
import { Tasks } from './Tasks.jsx'

/**
 * A project's board anybody can see by its link.
 *
 * The app's own Tasks screen — its List, Board and Timeline, its View
 * panel, its columns, cards and rows — on the sheet a project's tasks are
 * drawn on, read-only, with every read it makes answered from the board's
 * public reads (`data/sharedBoard.ts`). A card or a row opens the card's
 * window over it; nothing writes. What the view controls change is the
 * visitor's: the drawing, the grouping, the order and the filters are in
 * the address, a person and a label by name, and the rest on the device.
 *
 * Read again when the tab comes back into view and every minute while it
 * is in view, so a board kept open on a wall is at most a minute behind.
 * No session: the password, when there is one, leaves a grant for this
 * link alone, kept by the browser where this page cannot read it.
 */

const LIVE_EVERY = 60_000
/** The least time between two reads the page starts itself. */
const AGAIN_AFTER = 10_000

type State = { at: 'loading' } | { at: 'missing' } | { at: 'locked' } | { at: 'trouble' } | { at: 'board'; board: Board }

/* What the address may say, and what it says by default: a board opens on
   Board. The orders and groupings a stranger's read cannot answer — by
   sprint, by votes — are not taken from it. */
const MODES = ['list', 'board', 'timeline']
const GROUPS = ['list', 'who', 'priority', 'label', 'due']
const SORTS = ['manual', 'status', 'priority', 'title', 'due', 'start', 'recent', 'created']

/** How the board is being looked at, as the screen's props: a person and a
    label by the ids the page made for them from their names. */
type Look = { mode: string; group: string; sort: string; dir: string; who: string; labels: string; list: string | null }

function readLook(): Look {
  const q = new URLSearchParams(location.search)
  const one = (key: string, of: string[], or: string) => {
    const v = q.get(key)
    return v && of.includes(v) ? v : or
  }
  const who = q.get('who')
  return {
    mode: one('view', MODES, 'board'),
    group: one('group', GROUPS, 'list'),
    sort: one('sort', SORTS, 'manual'),
    dir: one('dir', ['asc', 'desc'], 'asc'),
    who: !who || who === 'all' || who === 'mine' ? 'all' : who === 'none' ? 'none' : sharedPersonId(who),
    labels: (q.get('labels') ?? '').split(',').filter(Boolean).map(sharedLabelId).join(','),
    list: q.get('list') || null,
  }
}

/** And back into the address, leaving out what is as it starts. */
function addressOf(look: Look): string {
  const q = new URLSearchParams()
  if (look.mode !== 'board') q.set('view', look.mode)
  if (look.group !== 'list') q.set('group', look.group)
  if (look.sort !== 'manual') q.set('sort', look.sort)
  if (look.dir !== 'asc') q.set('dir', look.dir)
  if (look.who !== 'all') q.set('who', nameOf(look.who))
  if (look.labels) q.set('labels', look.labels.split(',').map(nameOf).join(','))
  if (look.list) q.set('list', look.list)
  const said = q.toString()
  return `${location.pathname}${said ? `?${said}` : ''}`
}

export function PublicBoard({ token }: { token: string }) {
  const base = `/api/public/boards/${encodeURIComponent(token)}`
  const [projectId] = useState(() => sharedProjectId(token))
  const [state, setState] = useState<State>({ at: 'loading' })
  const [revision, setRevision] = useState(0)
  const [look, setLook] = useState<Look>(readLook)
  const [open, setOpen] = useState<PublicBoardTask | null>(null)
  const [gone, setGone] = useState(false)
  const [slot, setSlot] = useState<HTMLDivElement | null>(null)
  /* Whether the screen has been drawn: until it has, a board's answer is
     laid into its memory first, so it opens on the board. */
  const drawn = useRef(false)

  /* What the screen's reads say about the board, said here: the name, the
     brand and the week as they read now, or that the password is asked
     again, or that the link stopped. */
  const told = useCallback(
    (said: SharedSaid) => {
      if (said.at !== 'board') return setState(said)
      setWeek(projectId, { starts: said.board.week.starts, weekend: said.board.week.weekend })
      if (!drawn.current) {
        primeShared(said.board)
        drawn.current = true
      }
      setState({ at: 'board', board: said.board })
    },
    [projectId],
  )
  /* The screen's `api` is the board's while the page is open — set before
     the board is first read, so before the screen is ever drawn. */
  useEffect(() => {
    onSharedBoard(token, projectId, told)
    return () => offSharedBoard()
  }, [token, projectId, told])

  /* The board read whole, with nothing on the screen yet or after the
     password: what the screen draws from. */
  const load = useCallback(() => {
    void sharedHead(0).catch(() => setState((s) => (s.at === 'board' || s.at === 'locked' || s.at === 'missing' ? s : { at: 'trouble' })))
  }, [])
  /* Again, while the board is on the screen: the screen reads itself.
     Never in a tab nobody is looking at, and once for a return — coming
     back to a tab is a focus and a change of visibility together, and a
     minute's tick may land beside them. */
  const lastRead = useRef(Date.now())
  const again = useCallback(() => {
    if (document.visibilityState !== 'visible') return
    if (Date.now() - lastRead.current < AGAIN_AFTER) return
    lastRead.current = Date.now()
    if (state.at === 'board') setRevision((r) => r + 1)
    else if (state.at === 'trouble') load()
  }, [state.at, load])
  useEffect(() => {
    load()
  }, [load])
  useEffect(() => {
    const every = setInterval(again, LIVE_EVERY)
    document.addEventListener('visibilitychange', again)
    window.addEventListener('focus', again)
    return () => {
      clearInterval(every)
      document.removeEventListener('visibilitychange', again)
      window.removeEventListener('focus', again)
    }
  }, [again])

  /* Back and forward walk the views as they do inside. */
  useEffect(() => {
    const back = () => setLook(readLook())
    window.addEventListener('popstate', back)
    return () => window.removeEventListener('popstate', back)
  }, [])

  const board = state.at === 'board' ? state.board : null
  useEffect(() => {
    document.title = board
      ? `${board.name} — ${board.brand?.name ?? 'Tuff'}`
      : state.at === 'missing'
        ? W.notSharedTitle
        : state.at === 'locked'
          ? W.lockedTitle
          : 'Tuff'
    wearBrand(board?.brand ?? null)
  }, [board, state.at])

  /* A card's window, read ahead on the hand's way to it and kept, so it
     opens whole on the press. */
  const read = useRef(new Map<number, Promise<PublicBoardTask | null>>())
  const task = useCallback(
    (number: number) => {
      let got = read.current.get(number)
      if (!got) {
        got = fetch(`${base}/tasks/${number}`, { headers: { 'x-api-version': '1' } })
          .then(async (r) => {
            if (r.status === 401) {
              setState({ at: 'locked' })
              return null
            }
            if (!r.ok) return null
            const t = (await r.json()) as PublicBoardTask
            seedLinks(t.pictures)
            return t
          })
          .catch(() => null)
        read.current.set(number, got)
        /* Read once for the press it was read ahead of; the next opening reads again. */
        void got.then(() => setTimeout(() => read.current.delete(number), 30_000))
      }
      return got
    },
    [base],
  )
  useEffect(() => {
    sharedAhead((n) => void task(n))
    return () => sharedAhead(null)
  }, [task])
  const press = async (number: number) => {
    const t = await task(number)
    read.current.delete(number)
    if (t) setOpen(t)
    else setGone(true)
  }

  /* What the screen asks to go to: a task opens its card's window; a view,
     a grouping, an order or a filter goes into the address. Nothing else is
     anywhere to go on this page. */
  const navigate = (to: Record<string, string | null | undefined>, how?: 'settle' | 'back') => {
    if (to.objectId !== undefined) {
      const n = to.objectId ? sharedNumber(to.objectId) : null
      if (n === null) setOpen(null)
      else void press(cardOf(n))
    }
    const next: Look = { ...look }
    let moved = false
    for (const key of ['mode', 'group', 'sort', 'dir', 'who', 'labels', 'list'] as const) {
      const v = to[key]
      if (v === undefined) continue
      if (key === 'list') next.list = v ?? null
      else next[key] = v ?? ''
      moved = true
    }
    if (!moved) return
    setLook(next)
    const at = addressOf(next)
    if (at === `${location.pathname}${location.search}`) return
    if (how === 'settle') history.replaceState(history.state, '', at)
    else history.pushState(history.state, '', at)
  }

  return (
    <div data-public-board data-page className={`flex flex-col bg-canvas text-ink ${board ? 'h-dvh overflow-hidden' : 'min-h-screen'}`}>
      {state.at === 'locked' ? (
        <Unlock base={base} onOpen={load} />
      ) : state.at === 'missing' || state.at === 'trouble' ? (
        <main className="mx-auto flex max-w-[720px] flex-col gap-3 px-4 pt-32 text-center">
          <h1 className="text-title font-semibold">{state.at === 'missing' ? W.notShared : W.couldntLoad}</h1>
          {state.at === 'missing' && <p className="text-md text-ink-2">{W.notSharedBody}</p>}
        </main>
      ) : board ? (
        <>
          <header className="flex flex-wrap items-center gap-3 px-4 pt-4 pb-3 sm:px-8">
            {/* The project's mark as the sidebar draws it, beside its name —
                its edge on the line "Tasks" starts on under it. */}
            <span className="flex min-w-0 flex-1 items-center gap-2">
              <ProjectMark id="" name={board.name} url={board.mark.url} icon={board.mark.icon} tint={board.mark.tint} size={24} />
              <h1 data-public-name className="min-w-0 truncate text-lg font-semibold">
                {board.name}
              </h1>
            </span>
            <span data-testid="public-board-view-only" className="rounded-full px-3 py-1 text-sm whitespace-nowrap bg-track text-ink-2">
              {W.viewOnly}
            </span>
          </header>
          {/* The sheet a project's tasks are drawn on in the app (`ui/Project.tsx`:
              `--chrome`, `--r-lift`, `--lift` from the window's edges), with
              the bar the screen puts its head in — Tasks, the switch between
              List, Board and Timeline, and View — as a board by link has it. */}
          <div
            data-board-sheet
            className="flex min-h-0 flex-1 flex-col overflow-hidden bg-chrome"
            style={{ borderRadius: 'var(--r-lift)', margin: '0 var(--lift)' }}
          >
            <div
              ref={setSlot}
              data-tool-bar
              className="flex h-9 shrink-0 items-center justify-end gap-3 px-4 pt-4 sm:px-6"
              style={{ boxSizing: 'content-box' }}
            />
            <main data-public-tasks className="mx-auto flex min-h-0 w-full flex-1 flex-col px-4 pt-3 pb-4 sm:px-6">
              <ToolbarSlot value={slot}>
                <Tasks
                  projectId={projectId}
                  projectKey={board.key}
                  canWrite={false}
                  canEditAny={false}
                  canMake={false}
                  canDelete={false}
                  canReadActivity={false}
                  revision={revision}
                  openId={null}
                  mode={look.mode}
                  group={look.group}
                  sort={look.sort}
                  dir={look.dir}
                  who={look.who}
                  labels={look.labels}
                  list={look.list}
                  /* Nobody on a shared board is "me". */
                  meId=""
                  onNavigate={navigate}
                />
              </ToolbarSlot>
            </main>
          </div>
        </>
      ) : (
        <main className="flex-1" />
      )}
      <footer className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 px-4 py-4 text-sm text-ink-3 sm:px-8">
        <span className="ml-auto flex items-center gap-4">
          <Looks />
          <MadeBy known={state.at !== 'loading'} brand={board?.brand} />
        </span>
      </footer>
      {open && board && <TaskWindow task={open} board={board} projectId={projectId} onClose={() => setOpen(null)} />}
      {gone && (
        <Dialog
          title={W.taskGone}
          testId="public-board-gone"
          onClose={() => setGone(false)}
          footer={<Button onClick={() => setGone(false)}>{W.close}</Button>}
        >
          {null}
        </Dialog>
      )}
    </div>
  )
}

/**
 * A card's window, read as an open task is inside — `TaskDetail.tsx`, its
 * `data-task-facts`: the title, then the facts in two columns (chips on a
 * phone) — Status with the list's own ring, Assigned, Labels, Priority,
 * Start and Due — each drawn by the control the inside draws it with, read
 * only; then its description and its steps. No Close at the foot: the ×,
 * Escape and the scrim shut it.
 */
function TaskWindow({ task, board, projectId, onClose }: { task: PublicBoardTask; board: Board; projectId: string; onClose: () => void }) {
  const t = task.task
  const chips = usePhone()
  const lists = sharedLists(board)
  /* Everybody the filters know and anybody on this card besides. */
  const people = [
    ...sharedPeople(board),
    ...t.assignees
      .filter((p) => !board.people.some((q) => q.name === p.name))
      .map((p) => ({ actor_id: sharedPersonId(p.name), name: p.name, avatar_url: p.avatar_url, role: 'member' as const })),
  ]
  const assigned = t.assignees.map((p) => sharedPersonId(p.name))
  const labels: Label[] = t.labels.map((l) => ({ id: sharedLabelId(l.name), name: l.name, color: l.color }))
  const nothing = () => {}
  return (
    <Dialog
      title={t.title}
      testId="public-board-task"
      /* The title is the window's head, level with its ×: a head of its own
         over it held nothing but the × and stood the title a row lower. */
      head={
        <h2
          className={`min-w-0 flex-1 text-xl leading-[1.3] font-semibold ${t.completed_at ? 'text-ink-3' : 'text-ink'}`}
          style={{ letterSpacing: '-0.01em' }}
        >
          {t.title}
        </h2>
      }
      onClose={onClose}
      onWork
    >
      <div className="flex flex-col gap-6 px-4 pt-4 pb-6">
        <div
          data-task-facts
          data-chips={chips || undefined}
          className={chips ? 'flex flex-wrap gap-2 py-1' : 'grid grid-cols-1 gap-x-8 py-1 sm:grid-cols-2'}
        >
          <Fact chip={chips} icon="statusDoing" label={MORE.status}>
            <Status lists={lists} value={t.list_id} said={t.title} disabled onPick={nothing} />
            <span data-public-task-list className="truncate">
              {t.list_name}
            </span>
          </Fact>
          <Fact chip={chips} icon="person" label={MORE.assigned} testId="task-assignees">
            <WhoPick people={people} value={assigned} said={t.title} size={20} disabled project={projectId} onPick={nothing} />
            <span className="truncate" style={{ color: assigned.length ? 'var(--ink)' : 'var(--ink-3)' }}>
              {t.assignees.map((p) => p.name).join(', ') || (chips ? MORE.assigned : TASK.noOne)}
            </span>
          </Fact>
          <Fact chip={chips} grow snug={labels.length === 1} icon="tag" label={FACTS.labels}>
            <LabelPick
              wrap={!chips}
              all={sharedLabels(board)}
              value={labels}
              said={t.title}
              disabled
              {...(chips
                ? {
                    face:
                      labels.length === 1 ? (
                        <LabelChip label={labels[0]!} size={14} />
                      ) : (
                        <span className="flex items-center gap-2" style={{ color: labels.length ? 'var(--ink)' : 'var(--ink-3)' }}>
                          <Icon name="tag" size={14} />
                          {labels.length ? TASK.nLabels(labels.length) : FACTS.labels}
                        </span>
                      ),
                  }
                : {})}
              onMake={async () => null}
              onPick={nothing}
            />
          </Fact>
          <Fact chip={chips} icon="flag" label={FACTS.priority}>
            <PriorityPick value={t.priority} said={t.title} disabled onPick={nothing} />
            <span style={{ color: t.priority ? 'var(--ink)' : 'var(--ink-3)' }}>
              {t.priority ? PRIORITY_SAID[t.priority] : chips ? FACTS.priority : TASK.noPriority}
            </span>
          </Fact>
          <Fact chip={chips} lead icon="cal" label={FACTS.start}>
            <DateButton
              project={projectId}
              testId="task-start"
              said={TASK.startDateOf(t.title)}
              {...(chips ? { empty: FACTS.start } : {})}
              value={t.starts_on}
              disabled
              onPick={nothing}
            />
          </Fact>
          <Fact chip={chips} lead icon="cal" label={FACTS.due}>
            <DateButton
              project={projectId}
              className="flex min-w-0 max-w-full items-center gap-2 text-base tabular-nums"
              testId="task-due"
              said={TASK.dueDateOf(t.title)}
              {...(chips ? { empty: FACTS.due } : {})}
              value={t.due_on}
              disabled
              onPick={nothing}
            />
          </Fact>
        </div>
        {/* The window's own column, not `.reads`: that one reaches out over a
            screen's gutter for its scrollbar, and inside a window it reached
            past the window's edge and scrolled it sideways. */}
        {t.body != null && (
          <div className="min-w-0">
            <Doc body={t.body} />
          </div>
        )}
        {t.steps.length > 0 && (
          <section className="flex flex-col gap-2">
            <h3 className="text-sm font-medium text-ink-3">{W.steps}</h3>
            <ul className="flex flex-col gap-2">
              {t.steps.map((s, i) => (
                <li key={`${i}.${s.title}`} data-public-step={s.done ? 'done' : 'open'} className="flex items-start gap-2 text-base">
                  <span
                    aria-hidden
                    className="mt-1 flex size-4 shrink-0 items-center justify-center rounded-full"
                    style={
                      s.done ? { background: 'var(--accent)', color: 'var(--on-accent)' } : { boxShadow: 'inset 0 0 0 1px var(--ink-3)' }
                    }
                  >
                    {s.done && <Icon name="check" size={12} />}
                  </span>
                  <span className={s.done ? 'text-ink-3 line-through' : 'text-ink'}>{s.title}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </Dialog>
  )
}

/**
 * The password, asked before anything of the board is read: the page says
 * nothing of the project behind it.
 */
function Unlock({ base, onOpen }: { base: string; onOpen: () => void }) {
  const [password, setPassword] = useState('')
  const [said, setSaid] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!password || busy) return
    setBusy(true)
    setSaid(null)
    try {
      const r = await fetch(`${base}/unlock`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-version': '1' },
        body: JSON.stringify({ password }),
      })
      if (r.ok) return onOpen()
      setSaid(r.status === 429 ? W.tooMany : r.status === 403 ? W.wrongPassword : W.couldntLoad)
    } catch {
      setSaid(W.couldntLoad)
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="mx-auto flex w-full max-w-[360px] flex-1 flex-col gap-4 px-4 pt-32">
      <h1 className="text-title font-semibold">{W.locked}</h1>
      <p className="text-md text-ink-2">{W.lockedBody}</p>
      <form data-public-unlock onSubmit={(e) => void send(e)} className="flex flex-col gap-3">
        <SecretInput
          aria-label={W.password}
          placeholder={W.password}
          data-testid="public-board-password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="h-10 rounded-[var(--r-field)] px-3 text-base outline-none placeholder:text-[var(--ink-3)]"
          style={{ background: 'var(--sunken)', color: 'var(--ink)' }}
        />
        {/* Its line is always there, so a word about the password moves nothing. */}
        <span data-testid="public-board-said" className="min-h-[20px] text-sm text-danger">
          {said}
        </span>
        <span>
          <Button tone="primary" type="submit" disabled={!password || busy} data-testid="public-board-unlock">
            {W.unlock}
          </Button>
        </span>
      </form>
    </main>
  )
}

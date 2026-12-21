import { useState, useRef, useCallback, useEffect, useLayoutEffect } from 'react'
import { useWidth, useWide, usePhone, COLUMN_MS } from '../kit.jsx'
import { carried, tabs, toolsOf, useToolOrder } from '../../data/tools.js'
import { useLift } from '../useLift.js'
import { saveOrder, useOrderUndo } from './toolOrder.js'
import { warmRoom } from '../../data/warm.js'
import { digit } from '../../data/keys.js'
import { roomCount } from '../Sidebar.jsx'
import { recall } from '../../data/memory.js'
import { fold, lastByKey, rest, useFold } from './fold.js'
import { settledTab } from '../../data/home.js'
import { type Post, type ProjectProps } from '../Project.jsx'

/**
 * The frame of an open project: which tool is shown, how wide its columns
 * are, and what is held for a moment while a screen arrives.
 */
export function useProjectFrame({
  project,
  canReadActivity,
  rooms,
  waitingPosts,
  can,
  tool,
  objectId,
  navigate,
  onChanged,
}: { navigate: ProjectProps['onNavigate'] } & Pick<
  ProjectProps,
  'project' | 'canReadActivity' | 'rooms' | 'waitingPosts' | 'can' | 'tool' | 'objectId' | 'onChanged'
>) {
  /* Settings is the holder of `manage`'s — the owner, or whoever was given it. */
  const canSettings = can.includes('project.tools')
  /* A row drawn before the server has answered has no address yet — its id
     is the screen's own — so opening one waits for the real row instead of
     asking for something that cannot exist. */
  /* Each such row's request, which answers with the id it will have. A
     press on the row waits for it and then opens the real thing — a dead
     press reads as a broken row. */
  const resolving = useRef(new Map<string, Promise<string | null>>())
  const onNavigate = useCallback<typeof navigate>(
    (to, how) => {
      const id = to.objectId
      if (id?.startsWith('pending:')) {
        void resolving.current.get(id)?.then((real) => real && navigate({ ...to, objectId: real }, how))
        return
      }
      navigate(to, how)
    },
    [navigate],
  )

  /* `null` until the first answer. An empty list is a claim — "nothing has
     been posted here" — and one made before the server has spoken is a claim
     that is usually false, held for a frame and taken back. */
  const [posts, setPosts] = useState<Post[] | null>(() => recall(`posts:${project.id}`))
  /* Files' rows are read a page at a time, one list per kind and whose —
     `useProjectContent`. */

  /** Bumped by the socket, so the tools below refetch too. */
  const [beat, setBeat] = useState(0)
  /* State and not a ref: the portal has to render again once the node is
     there, and a ref changing does not say so. */
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  const { width: toolsWidth, set: setToolsWidth, keep: keepToolsWidth, initial: toolsInitial } = useWidth('tools-width', 256, 168, 320)
  /*
   * Folded by its edge, the column comes back at the width it had before
   * the hand took the edge.
   *
   * The drag that folds it crosses the narrowest width on the way to 120,
   * and every step under 168 was the width 168, kept — so it came back
   * cut, the project's name and "Announcements" each ending in an ellipsis.
   * What somebody chose is the width at the start of the gesture: kept at
   * once, and given back to the column once it has gone, so the sheet
   * folding away is drawn at its own width throughout.
   */
  const toolsGrabbed = useRef(toolsWidth)
  const toolsBack = useRef<number | null>(null)
  const grabToolsEdge = useCallback(() => {
    toolsGrabbed.current = toolsWidth
  }, [toolsWidth])
  const foldByEdge = useCallback(() => {
    toolsBack.current = toolsGrabbed.current
    keepToolsWidth(toolsGrabbed.current)
    fold(true)
  }, [keepToolsWidth])
  const { folded: toolsFolded, moving: toolsMoving } = useFold()
  useLayoutEffect(() => {
    if (toolsBack.current === null || (toolsFolded && toolsMoving)) return
    setToolsWidth(toolsBack.current)
    toolsBack.current = null
  }, [toolsFolded, toolsMoving, setToolsWidth])
  const wide = useWide()
  const phone = usePhone()
  /** The scrolling tab row, which says it scrolls. */

  /*
   * A project opened without a tab settles on its first one.
   *
   * Said in the address bar rather than kept here, so the tab survives a
   * reload and can be linked to. The tab used to live in this component and
   * depend on `project.tools` by identity — a new array on every refetch —
   * which threw you back to Tasks mid-edit with nothing on screen to explain
   * it.
   */
  /*
   * A project opened without a tab is drawn on its first one straight away,
   * not once the address has been corrected.
   *
   * The correction below is still what makes the address true, and still a
   * `replace` so the back button does not walk through it. But waiting for
   * it meant a frame with no tool at all: every section gone, the screen
   * empty, and then everything mounted again.
   */
  /* `tool` is a segment of the address, so it is any string somebody can
     type; `tools` is the four the contract names. Widened at the comparison
     rather than loosening the type, because the question here is "is this
     one of them" and the answer for anything else is no. */
  /* The five, the Calendar among them where it is on, in the project's
     order. */
  const order = useToolOrder(project)
  const five = toolsOf(project)
  /* Carried into another order in the column, by whoever may change the
     project's tools; ⌘Z takes the last move back. */
  const arranged = five.filter((t) => t !== 'activity' && t !== 'settings')
  const { lift: liftTool } = useLift(arranged, canSettings, (id, to) => {
    void saveOrder(project.id, carried(order, arranged, id, to), order, onChanged)
  })
  useOrderUndo()
  /* Its home, a page of cards, when the project has it on. */
  const home = project.home === true
  /* The Calendar is a tab of a project with tasks — the work seen by date,
     its events among it — and an event's address opens it with the event's
     window over it: `events` is a word in the address, not a tab.
     A project opened on
     no tab, or on one it lacks, is drawn on its home when that is on and
     on its first tool when it is not (`data/home.ts`). */
  const shown = settledTab(tool, { tools: five, home, canSettings })

  /*
   * The home puts the project's tools away: its cards are the doors to
   * them, and the column beside the cards said the same five things a
   * second time. In the column and folded under the project's row alike,
   * one rule.
   *
   * The column goes and comes back on the fold's own movement, and only
   * when the person moved between the home and a tool of this project with
   * a pointer: another project is a new screen, drawn at once, and a key's
   * answer is never animated. Worked out while drawing, not after, so the
   * width that changes and the transition that eases it land in the same
   * frame.
   */
  const resting = shown === 'home'
  const [was, setWas] = useState({ project: project.id, resting })
  /* Counted rather than a flag, so a second move inside the first one's
     travel waits out its own. */
  const [travels, setTravels] = useState(0)
  if (was.project !== project.id || was.resting !== resting) {
    setWas({ project: project.id, resting })
    setTravels(was.project === project.id && !lastByKey() ? travels + 1 : 0)
  }
  useEffect(() => {
    if (travels === 0) return
    const t = setTimeout(() => setTravels(0), COLUMN_MS + 40)
    return () => clearTimeout(t)
  }, [travels])
  const restMoving = travels > 0
  /* Said to the bar's and the row's fold press, which have nothing to fold
     while the tools are put away. */
  useLayoutEffect(() => {
    rest(resting)
  }, [resting])
  useLayoutEffect(() => () => rest(false), [])

  /*
   * 1…7 open the tabs, in the order they are drawn.
   *
   * The numbers are positions and not names: `2` is whatever is second in
   * this project, which for a project with every tool is Chat and for one
   * without a chat is Docs. A fixed number per tool would mean a project
   * missing one has a hole in its keyboard, and somebody learning "2 is the
   * second tab" learns it once for every project.
   *
   * The same guards as `c` and ⌘K: a bare key belongs to whoever is typing,
   * so this stands down for fields, for anything editable, and for a dialog
   * or the palette already asking a question. And for the row menus, whose
   * own digits are picking — a menu open over the list is one question, and
   * answering it with a tab switch is the wrong answer to it.
   */
  /* The tabs in the project's order as drawn now, a drag's included. */
  const keyed = useRef<string[]>([])
  keyed.current = tabs(five, canReadActivity, canSettings)
  /* And `0` the home, while it is on: the key before the tabs, so turning
     it on moves none of theirs. */
  const homeKeyed = useRef(home)
  homeKeyed.current = home
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
      const zero = e.code === 'Digit0' || e.code === 'Numpad0' || (e.key === '0' && !/^(?:Digit|Numpad)/.test(e.code))
      const n = zero ? 0 : digit(e)
      if (n === null) return
      const el = e.target as HTMLElement | null
      if (el?.isContentEditable) return
      if (el && ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)) return
      if (document.querySelector('[role="dialog"], [data-testid="palette-input"]')) return
      if (document.querySelector('[data-status-menu],[data-priority-menu],[data-who-menu]')) return
      const where = n === 0 ? (homeKeyed.current ? 'home' : undefined) : keyed.current[n - 1]
      if (!where) return
      e.preventDefault()
      onNavigate({ tool: where, objectId: null })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onNavigate])

  /*
   * The measure the pane is held to, and the tool that is not.
   *
   * Tasks takes the width. The board has to — columns of cards are not
   * lines of text, and held to 1200 a board of five lists showed three on a
   * screen with room for six — and the list cannot be held while the board
   * is not, because they are two views of one screen: switching between
   * them moved everything sideways, which is a jump in the middle of a
   * gesture that is supposed to change only how the work is drawn.
   *
   * So the exception is the screen, not the view. What is left under the
   * measure is the tools that are columns of words — a document, an
   * announcement, the settings — and an open task, which holds itself to
   * the same 1200 from inside `TaskDetail` because it is a screen within
   * this one.
   */
  /*
   * How wide each tool's column of work is, and its bar with it.
   *
   * Tasks runs the window's width. The rest read at the chat's measure —
   * eight hundred and the gutter either side — with the bar the same width
   * as the work under it, so the name and the controls sit over the column
   * they are about. (The bar ran the window's width for a while; we
   * asked for it back over the content.) A room keeps room for a thread
   * beside it in the column of work, and its bar stays at the room's
   * measure. `docs/specs/tool-bar.md`.
   */
  const measure = 'max-w-[calc(800px+2*var(--gutter))]'
  /* The column of work runs the full width so its scrollbar is at the
     window's edge rather than in the middle of the screen; what scrolls in
     it is held to the measure by `.reads`, padding rather than a width. A
     room centres itself. */
  /* The home's cards run three across, held to 1200 as the reading tools
     are — the cards and the bar over them alike, so the name sits over the
     cards. The bar alone was held once, and on a wide window the cards ran
     the whole width under a name standing in from their edge. */
  const homeHeld = 'max-w-[calc(1200px+2*var(--gutter))]'
  const held = shown === 'messages' ? 'max-w-[calc(824px+var(--thread-w,360px)+2*var(--gutter))]' : shown === 'home' ? homeHeld : ''
  /* A thread open beside the room widens the room's column, and the bar
     over it with it, over the same fast ease — `docs/specs/chat-threads.md`. */
  const [threadWide, setThreadWide] = useState(false)
  /* A task or a document open: its head runs the width, padded the same
     on every side, with a line under it — one head for the two things a
     project opens. `docs/specs/docs.md`. */
  const objectHead =
    (shown === 'tasks' || shown === 'calendar' || shown === 'files' || shown === 'posts') && Boolean(objectId) && tool !== 'events'
  /* The Chat tab on anything wider than a phone: its head is the room's
     bar, as the room has from the sidebar — across the sheet, padded eight
     on every side, with the line under it. `docs/specs/room-people.md`. */
  const roomBar = shown === 'messages' && !phone
  const barHeld =
    shown === 'tasks' || shown === 'calendar' || objectHead || roomBar
      ? ''
      : shown === 'home'
        ? homeHeld
        : shown === 'messages'
          ? `thread-ease ${threadWide ? 'max-w-[calc(824px+var(--thread-w,360px)+2*var(--gutter))]' : measure}`
          : measure

  /*
   * What is waiting behind each tab.
   *
   * One place, so a number cannot be drawn two ways. Chat is every room of
   * this project added up — the column below says which room, and the tab
   * only has to say there is something to go and see.
   */
  const waiting: Record<string, number> = {
    /* Keyed by the tool's own name — `messages`, which the tabs call Chat. */
    messages: rooms.filter((r) => r.project_id === project.id).reduce((n, r) => n + roomCount(r).count, 0),
    posts: waitingPosts,
  }

  /*
   * The project's rooms, warmed while somebody is anywhere in it — their
   * newest messages and the pictures in them — so the Chat tab opens on a
   * conversation that is already drawn, pictures sharp. Once per project
   * per visit, when the browser is idle; and at once under the pointer on
   * the tab itself. `data/warm.ts`.
   */
  const ownRooms = rooms.filter((r) => r.project_id === project.id)
  const roomKey = ownRooms.map((r) => r.id).join(',')
  const warmedHere = useRef('')
  const warmRooms = useCallback(() => {
    if (!roomKey || warmedHere.current === `${project.id}:${roomKey}`) return
    warmedHere.current = `${project.id}:${roomKey}`
    for (const id of roomKey.split(',').slice(0, 3)) void warmRoom(id).catch(() => {})
  }, [project.id, roomKey])
  useEffect(() => {
    if (shown === 'messages') return
    const idle = (f: () => void) =>
      'requestIdleCallback' in window ? window.requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 2000)
    idle(warmRooms)
  }, [warmRooms, shown])

  const available = `${[...five].sort().join(',')}${home ? '+home' : ''}`
  /* Where this frame settled the address itself, and from what. A window
     opens on the project as it was last kept, and the server's answer can
     say otherwise a moment later — the home turned on since, a tool
     turned off — so a tab this frame chose is chosen again from what the
     address first said; a tab somebody chose is left alone. */
  const settledHere = useRef<{ project: string; from: string | null | undefined; to: string } | null>(null)
  // biome-ignore lint/correctness/useExhaustiveDependencies: a project opened without a tab, or on one it no longer has, goes to its home or its first: asked when the project, its tools, its home or the tab change
  useEffect(() => {
    const mine = settledHere.current
    const ours = mine && mine.project === project.id && mine.to === tool
    const want = ours ? settledTab(mine.from, { tools: five, home, canSettings }) : shown
    if (want === tool || (tool === 'events' && want === 'calendar')) {
      if (!ours) settledHere.current = null
      return
    }
    settledHere.current = { project: project.id, from: ours ? mine.from : tool, to: want }
    /* Settled, not a step: back leaves the project rather than walking
       through the app deciding what it meant. */
    onNavigate({ tool: want }, 'settle')
  }, [project.id, available, tool])

  /*
   * The last read asked for is the only one drawn.
   *
   * A delete reloads the list, and so does every event the project's
   * socket hears — and a read sent a moment before the delete, for the
   * comment just made, could land after the one sent after it, putting the
   * deleted announcement back on the screen until the next event. Answers
   * arrive in whatever order the network gives; this keeps the newest
   * question's.
   */
  const asked = useRef(0)
  return {
    canSettings,
    resolving,
    onNavigate,
    posts,
    setPosts,
    beat,
    setBeat,
    slot,
    setSlot,
    toolsWidth,
    setToolsWidth,
    toolsInitial,
    grabToolsEdge,
    foldByEdge,
    wide,
    phone,
    shown,
    resting,
    restMoving,
    held,
    setThreadWide,
    objectHead,
    roomBar,
    barHeld,
    waiting,
    warmRooms,
    asked,
    liftTool,
  } as const
}
export type ProjectFrame = ReturnType<typeof useProjectFrame>

import { edition } from '../edition.jsx'
import { onHost } from '../data/host.js'
import { HostSignIn } from './app/hostSignIn.jsx'
import { UndoToast } from './UndoToast.jsx'
import { MorePage, PhoneTabs } from './PhoneTabs.jsx'
import { Chats } from './chat/Chats.jsx'
import { membersDoor, reportsDoor } from '../data/doors.js'
import { mayReadLoad } from '../data/load.js'
import { PLACES } from '../data/words.js'
import { APP as W } from '../words/app.js'
import { api, AFTER_SIGN_IN, signOut, stored } from '../data/api.js'
import { Nowhere } from './Nowhere.jsx'
import { Unconfirmed, type Waiting as Unanswered } from './Unconfirmed.jsx'
import { useEffect, useState } from 'react'
import { forget, setBeside, useBeside, type Route } from '../data/route.js'
import { Beside } from './app/beside.jsx'
import { Palette } from './Palette.jsx'
import { NewDialog } from './New.jsx'
import { roomCount } from './Sidebar.jsx'
import { MyTasks, myTab } from './MyTasks.jsx'
import { Reports } from './Reports.jsx'
import { FirstProject } from './FirstProject.jsx'
import { Projects } from './Projects.jsx'
import { AddMembers } from './AddMembers.jsx'
import { Empty, PageTitle, ProjectMarksContext } from './kit.jsx'
import { Instance } from './Instance.jsx'
import { INSTANCE } from '../words/instance.js'
import { Chat } from './Chat.jsx'
import { PersonDoorsContext, PersonWindow } from './PersonCard.jsx'
import { AgentIdsContext } from './Origin.jsx'
import { TopBar } from './TopBar.jsx'
import { inboxCount, bumped, type Unread } from './app/model.js'
import { NotesPanel, readable } from './app/notes.jsx'
import { SignInNotice } from './app/signInNotice.jsx'
import { lookAtNewSignIns } from './account/sessions.jsx'
import { SignIn } from './app/signIn.jsx'
import { RoomBar } from './app/shell.jsx'
import { SettingsScreen } from './app/settingsScreen.jsx'
import { doorSection } from '../data/settings.js'
import { membersScreen } from './app/membersScreen.jsx'
import { projectsScreen } from './app/projectsScreen.jsx'
import { sideColumn } from './app/sideColumn.jsx'
import { shellParts } from './app/shellParts.jsx'
import { useAppPlace } from './app/useAppPlace.js'
import { useAppEvents } from './app/useAppEvents.js'
import { useAppLoad } from './app/useAppLoad.js'
import { useAppState } from './app/useAppState.js'
import { useAskedTask } from './app/askedTask.js'

/*
 * Back in the browser after a sign-in the Mac app began: the page that
 * hands the ticket to the app, whoever this browser is already signed in
 * as — a browser signed in to Tuff is the usual case, and the app would
 * otherwise draw its own screens over the way back. Read once, as the page
 * loads: the page takes the ticket out of the address at once.
 */
const BACK_TO_MAC = (() => {
  if (edition.desktop === null || typeof location === 'undefined' || location.pathname !== '/signin') return false
  const q = new URLSearchParams(location.search)
  return q.get('app_client') === 'desktop' && q.has('handoff')
})()

export function App() {
  const {
    me,
    setMe,
    projects,
    setProjects,
    archivedProjects,
    setArchivedProjects,
    people,
    setPeople,
    shownPerson,
    setShownPerson,
    channelDraft,
    setChannelDraft,
    route,
    navigate,
    replace,
    back: stepBack,
    phone,
    under,
    beneath,
    view,
    instanceWhole,
    reportsWhole,
    rooms,
    setRooms,
    roomsNow,
    loaded,
    setLoaded,
    revision,
    setRevision,
    found,
    setFound,
    palette,
    setPalette,
    drawer,
    setDrawer,
    wide,
    agents,
    loadAgents,
    membersWhole,
    column,
    toggleSidebar,
    making,
    setMaking,
    notes,
    setNotes,
    newHere,
    setNewHere,
    unread,
    setUnread,
    signedIn,
    setSignedIn,
    findPeople,
    setFindPeople,
    adding,
    setAdding,
    shutGroups,
    foldGroup,
    invites,
    setInvites,
    loadInvites,
  } = useAppState()
  const { load, shelve, stranded, setStranded, kept, fromShelf } = useAppLoad({
    setMe,
    setProjects,
    setArchivedProjects,
    setPeople,
    setRooms,
    setLoaded,
    setNotes,
    setUnread,
  })
  useAppEvents({
    me,
    projects,
    route,
    replace,
    rooms,
    setRooms,
    roomsNow,
    setRevision,
    setNotes,
    setUnread,
    signedIn,
    setSignedIn,
    load,
    shelve,
    setStranded,
    fromShelf,
  })
  const {
    onProject,
    forgetProject,
    goTab,
    look,
    keepLook,
    at,
    key,
    carriedAt,
    projectNear,
    roomNear,
    pressRoom,
    pressing,
    shell,
    agentIds,
    projectMarks,
  } = useAppPlace({
    me,
    projects,
    archivedProjects,
    people,
    route,
    navigate,
    replace,
    phone,
    beneath,
    view,
    rooms,
    loaded,
    found,
    setFound,
    setMaking,
    toggleSidebar,
    unread,
    signedIn,
    loadInvites,
    stranded,
    kept,
  })

  /* A new task from a link, its fields filled in and nothing made until
     Create is pressed. */
  const { asked, done: askedDone } = useAskedTask({ route, replace, projects, loaded, setMaking })

  /*
   * An announcement opened is its notes read. The Announcements tab counts
   * the unread notes about this project's posts, and the only thing that
   * read them was the bell: somebody opened the post the number was about,
   * read it, and the number stayed. A room is read by being looked at; so
   * is a post. Each note by its id, so nothing else in the bell is touched.
   */
  /* The address says the post's number; its id is what the screen resolved
     it to, the same way the project screen is handed it. */
  const openPost =
    beneath.view === 'projects' && beneath.tool === 'posts' ? (beneath.objectId ?? (key ? (found[key] ?? carriedAt(key)) : null)) : null
  useEffect(() => {
    if (!openPost) return
    const open = openPost
    const waiting = (notes ?? []).filter((n) => !n.read_at && n.object_type === 'post' && n.object_id === open)
    if (waiting.length === 0) return
    const ids = new Set(waiting.map((n) => n.id))
    const now = new Date().toISOString()
    setNotes((had) => had && had.map((n) => (ids.has(n.id) ? { ...n, read_at: n.read_at ?? now } : n)))
    for (const id of ids) void api('/inbox/read', { method: 'POST', body: JSON.stringify({ id }) }).catch(() => null)
  }, [openPost, notes, setNotes])

  /* A conversation beside the work. An id
     that is none of this reader's rooms leaves the address once the rooms
     are known: a link from another workspace, a conversation since gone. */
  const besideId = useBeside()
  useEffect(() => {
    if (besideId && loaded && rooms.length > 0 && !rooms.some((r) => r.id === besideId)) setBeside(null)
  }, [besideId, loaded, rooms])

  /*
   * Workspaces joined before the address was confirmed — `ui/Unconfirmed.tsx`,
   * Asked beside the rest rather than
   * before it, so a load that has none waits for nothing; when there are
   * some, their screen comes first. A session in no workspace asks on its
   * own screen (`Nowhere.tsx`).
   */
  /* How much is on each person, for every assign menu — `data/load.ts`.
     Read when the workspace opens, for whoever may open Reports. */
  const loadsFor = me && reportsDoor(me.can) ? me.workspace.id : null
  useEffect(() => {
    mayReadLoad(loadsFor !== null, loadsFor ?? '')
  }, [loadsFor])

  const [unanswered, setUnanswered] = useState<Unanswered[]>([])
  useEffect(() => {
    if (!signedIn || stored()?.workspace_id == null) return
    void api<{ waiting: Unanswered[] }>('/me/unconfirmed')
      .then((r) => setUnanswered(r.waiting))
      .catch(() => {})
  }, [signedIn])

  /* On a workspace's own domain: a code or a provider, never a password. */
  const host = onHost()
  if (BACK_TO_MAC && !host) return <SignIn onDone={() => setSignedIn(true)} />
  if (!signedIn && host) return <HostSignIn host={host} onDone={() => setSignedIn(true)} />
  if (!signedIn)
    return (
      <SignIn
        onDone={() => {
          /* Sent to sign in by a page that wants them back — an agent
             asking to be connected (`Connect.tsx`). Only a path here. */
          let back: string | null = null
          try {
            back = sessionStorage.getItem(AFTER_SIGN_IN)
            sessionStorage.removeItem(AFTER_SIGN_IN)
          } catch {
            /* No storage: the app, as always. */
          }
          /* Or where the edition kept for the tab a sign-in by Google or
             Apple comes back to. */
          back ??= edition.returnTo()
          if (back?.startsWith('/') && !back.startsWith('//')) location.assign(back)
          else setSignedIn(true)
        }}
      />
    )
  /* In no workspace: the one screen such a session has. */
  if (stored()?.workspace_id === null) return <Nowhere />
  /* Every one answered: on into the workspace, read again when one was joined. */
  if (unanswered.length > 0)
    return (
      <Unconfirmed
        waiting={unanswered}
        onDone={(joined) => {
          if (joined) location.reload()
          else setUnanswered([])
        }}
      />
    )
  /* Nothing of its own until `/me` answers: the frame under the app is
     what is on the screen, and it is the right thing to be looking at. */
  if (!me && stranded)
    return (
      <div className="grid h-[calc(var(--app-h)-var(--above))] place-items-center px-6 text-center text-ink-3">{W.strandedOffline}</div>
    )
  if (!me) return null
  const {
    created,
    current,
    room,
    reading,
    project,
    reloadRooms,
    startDirect,
    roomBeside,
    besideRoom,
    canMembers,
    mayConnect,
    mayInvite,
    agentsHeld,
    openedId,
    agentOpen,
    onAgents,
    doors,
    canCreate,
    listed,
    left,
    tabs,
    barTitle,
    tabTitle,
    open_,
    reachable,
    away,
    findable,
    waitingIn,
    go,
  } = shellParts({
    me,
    projects,
    archivedProjects,
    people,
    setShownPerson,
    navigate,
    phone,
    wide,
    beneath,
    view,
    rooms,
    setRooms,
    setRevision,
    agents,
    unread,
    invites,
    load,
    onProject,
    keepLook,
    setAdding,
  })

  return (
    <PersonDoorsContext.Provider value={doors}>
      <AgentIdsContext.Provider value={agentIds}>
        <ProjectMarksContext.Provider value={projectMarks}>
          {/* Somebody's window, over whatever screen this is — the one window
          every face and name opens. `docs/specs/person-card.md`. */}
          {shownPerson && <PersonWindow actorId={shownPerson} meId={me.actor.id} doors={doors} onClose={() => setShownPerson(null)} />}
          <div
            ref={shell}
            data-app-shell
            /* Less the writing dock while it is on the keys, so what is being
         written in ends on the dock, not under it — `--dock-h`. */
            className="flex h-[calc(var(--app-h)-var(--above)-var(--dock-h))] flex-col text-base leading-shell"
            /* Nothing stands clear of tabs that are not there — inside a room,
         or on anything wider than a phone. */
            /* No tabs inside a room, but still the home indicator: the line to
         write on stands clear of it. */
            style={tabs ? undefined : ({ '--foot': 'env(safe-area-inset-bottom, 0px)' } as React.CSSProperties)}
          >
            {/*
        One horizon across the window.
        
        Above the sidebar as well as the work, because what is in it is
        about the window rather than a place in it: the workspace everything
        is inside of, the thing this product makes most of, the search over
        all of it, what is addressed to you, how it looks, and you.
      */}
            {/* Not over a room on a phone: the room's own head says where you
          are and has the way back, and a second band above it was two
          strips of chrome over the conversation. */}
            {!(phone && view === 'chat' && room) && (
              <TopBar
                me={me}
                title={barTitle}
                /* The bar's left block is the column's width, so the workspace and
             what it opens stand over the column they are about. */
                column={wide ? column.width : 0}
                moving={wide && column.moving}
                waiting={inboxCount(unread)}
                view={view}
                wide={wide}
                /* The gear opens Settings where its own address settles — your
                   profile — or at General when the workspace's own domain
                   stopped. */
                onView={(v) =>
                  navigate(v === 'settings' ? { view: 'settings', section: doorSection(me.can, me.workspace) } : ({ view: v } as Route))
                }
                onMake={() => setMaking(true)}
                onDrawer={() => setDrawer(true)}
                phone={phone}
                /* The way out of a screen pushed inside a tab: a room back to the
             rooms, Members and Settings back to More. */
                onBack={
                  !phone
                    ? undefined
                    : view === 'chat' && room
                      ? () => navigate({ view: 'chat' })
                      : /* A project back to all of them, and Projects forgets it. */
                        /* The Chat tab's room is the tab's own state said in the
                     address, not something opened over it. */
                        view === 'projects' && onProject && (!onProject.objectId || onProject.tool === 'messages')
                        ? () => {
                            forgetProject()
                            navigate({ view: 'projects-all' })
                          }
                        : /* A section of Settings back to their list, which is
                             the screen a phone's More opened. */
                          beneath.view === 'settings' && beneath.section
                          ? () => navigate({ view: 'settings' })
                          : (view === 'members' && !(beneath.view === 'members' && beneath.actorId)) || view === 'settings'
                            ? () => navigate({ view: 'more' })
                            : undefined
                }
                onChanged={load}
                onSignOut={() =>
                  void signOut().then(() => {
                    /* The names go with the session, so the address falls back to
                 `/`. It was left wherever the
                 person had got to, so the next sign-in on that browser opened
                 the last one's project. And a fresh page: the last person's
                 people, projects and rooms were still in this one, and the
                 next to sign in was drawn them until their own arrived. */
                    forget()
                    location.replace('/signin')
                  })
                }
              />
            )}
            {/*
        The columns float on the ground rather than butting against it.
        
        One gap on all four sides and between each column, so the three —
        the sidebar, a project's tools and the work — read as three sheets
        laid on the window rather than three regions of one. The gap and the
        corner are `--lift` and `--r-lift`, said once, because three columns
        each carrying their own number is three chances to disagree.
      */}
            <div className="flex min-h-0 flex-1" style={{ gap: 'var(--lift)', padding: 'var(--lift)', paddingTop: 0 }}>
              {/*
        Search is this, and only this.
        
        There was a screen as well, with the filters on it, and a palette with
        the same word in it — two places to type one question. The filters
        came here and the screen went. `/search?q=` is still an address, so a
        search can be sent to somebody; it opens this over whatever screen was
        there rather than replacing the screen, and closing it puts the
        address back.
      */}
              {/*
        One key for it, and the same dialog the buttons open.
        
        `c` and not ⌘N: the browser owns that one, and a shortcut the browser
        takes first is a shortcut that works on one platform in one window
        state. A bare letter is only free while nobody is typing, which is
        what the guard below is for.
      */}
              <NewDialog
                open={making}
                what={{
                  kind: 'task',
                  /* From a link, the project it named when this person may
                     make tasks there, and none when not. */
                  projectId: asked ? asked.projectId : current,
                  list: null,
                  ...(asked ? { asked: asked.asked } : {}),
                }}
                onClose={() => {
                  setMaking(false)
                  askedDone()
                }}
                onMade={async () => {
                  /* A link's words are for the one task it asked for. */
                  askedDone()
                  /* Where it landed is opened by the window itself — the task, at
             its own address; what is left here is
             telling the lists behind it. */
                  await load()
                  setRevision((r) => r + 1)
                }}
              />
              <Palette
                projects={projects}
                people={people}
                rooms={findable}
                counts={waitingIn}
                views={reachable}
                away={away}
                inProject={beneath.view === 'projects' ? project : null}
                openTask={beneath.view === 'projects' && beneath.tool === 'tasks' ? (beneath.objectId ?? null) : null}
                canWrite={me.can.includes('content.create')}
                onGo={(to) => void go(to)}
                mayConnect={mayConnect}
                /* The real address, not the screen underneath: `view` is what is
           drawn and that is deliberately never `search` — the palette is
           the one thing that has to know the address says it. */
                open={palette || (route.view === 'search' && !phone)}
                startQ={route.view === 'search' ? (route.q ?? '') : ''}
                onOpenChange={(next) => {
                  setPalette(next)
                  /*
                   * Opened by a keystroke it is not an address; arrived at by one
                   * it is, and closing has to give the address back or the URL
                   * keeps claiming a screen that is no longer open.
                   *
                   * Back to the screen it opened over, not to My tasks. It sent
                   * somebody home from a project they had not left — the palette
                   * closed and took the screen underneath with it, which is the
                   * same fault as drawing nothing behind it, arriving a moment
                   * later.
                   */
                  if (!next && route.view === 'search') replace(under.current)
                }}
              />
              {/*
        What is addressed to you, over the screen it was asked for from.

        The same bargain as the palette above and closed the same way: the
        address goes back to the screen underneath, so shutting the panel is
        not a navigation to somewhere nobody asked for. `replace` and not
        `push`, because back should leave the screen rather than walk through
        the inbox being opened and shut.
      */}
              <NotesPanel
                open={route.view === 'notifications'}
                notes={notes}
                newHere={newHere}
                onClose={() => replace(under.current)}
                onReadAll={async () => {
                  /* Asked for, so it goes now rather than when the panel shuts. */
                  setNewHere(new Set())
                  /* Read on the screen first; the shell is read again behind it.
                     A sign-in's note this window may not clear stays as it
                     is, and in the bell — `docs/specs/new-sign-in.md`. */
                  const kept = (notes ?? []).filter((n) => !n.read_at && !readable(n)).length
                  setNotes((had) =>
                    (had ?? []).map((n) =>
                      readable(n) ? { ...n, read_at: n.read_at ?? new Date().toISOString(), kept_unread: false } : n,
                    ),
                  )
                  setUnread({ mentioned: '0', assigned: '0', subscribed: '0', ...(kept > 0 ? { signed_in: String(kept) } : {}) })
                  /* `all`: what was put back to unread by hand too — the
                     panel's own opening passes over those. */
                  const r = await api<{ unread?: Unread }>('/inbox/read', { method: 'POST', body: JSON.stringify({ all: true }) }).catch(
                    () => null,
                  )
                  if (r?.unread) setUnread(r.unread)
                  void load()
                }}
                onToggleRead={(n) => {
                  /*
                   * One note read, or put back to unread — `docs/specs/inbox.md`,
                   * "Unread again". The row and the bell move at once; the
                   * server's count replaces the bell's, and a refusal puts
                   * both back. Taken out of what was new here, so the tint
                   * says what the press did. A sign-in's note this window may
                   * not clear is not touched (`readable`).
                   */
                  if (!readable(n)) return
                  const unreadNow = !n.read_at
                  const before = unread
                  setNewHere((had) => {
                    if (!had.has(n.id)) return had
                    const next = new Set(had)
                    next.delete(n.id)
                    return next
                  })
                  setNotes(
                    (had) =>
                      had &&
                      had.map((x) =>
                        x.id !== n.id
                          ? x
                          : unreadNow
                            ? { ...x, read_at: new Date().toISOString(), kept_unread: false }
                            : { ...x, read_at: null, kept_unread: true },
                      ),
                  )
                  setUnread((u) => bumped(u, n.reason, unreadNow ? -1 : 1))
                  void api<{ unread?: Unread }>(unreadNow ? '/inbox/read' : '/inbox/unread', {
                    method: 'POST',
                    body: JSON.stringify({ id: n.id }),
                  })
                    .then((r) => {
                      if (r?.unread) setUnread(r.unread)
                    })
                    .catch(() => {
                      setNotes(
                        (had) =>
                          had && had.map((x) => (x.id === n.id ? { ...x, read_at: n.read_at, kept_unread: n.kept_unread ?? false } : x)),
                      )
                      setUnread(before)
                    })
                }}
                onGo={(n) => {
                  /* Where it is about, as the address would say it; the panel goes
             because the screen it opens is the answer.

             In the inbox's place, not on top of it: pushed, Back
             from the task walked into the inbox again and opened the panel
             over the screen it had been left from. The inbox is a box over
             a screen, not a step anybody wants to go back through. */
                  setNotes(
                    (had) =>
                      had &&
                      had.map((x) =>
                        x.id === n.id && readable(x) ? { ...x, read_at: x.read_at ?? new Date().toISOString(), kept_unread: false } : x,
                      ),
                  )
                  /* One still unread here was put back by hand: opening the
                     panel passed over it, and opening it reads it. */
                  if (!n.read_at && n.kept_unread && readable(n)) {
                    setUnread((u) => bumped(u, n.reason, -1))
                    void api('/inbox/read', { method: 'POST', body: JSON.stringify({ id: n.id }) }).catch(() => null)
                  }
                  if (n.object_type === 'conversation') return replace({ view: 'chat', roomId: n.object_id })
                  /* A reminder on a message opens the room at it, in its
                     thread when it is a reply. */
                  if (n.object_type === 'message') {
                    if (!n.conversation_id) return replace(under.current)
                    const thread = n.said_thread && n.said_thread !== n.object_id ? n.said_thread : null
                    return replace({
                      view: 'chat',
                      roomId: n.conversation_id,
                      messageId: n.object_id,
                      ...(thread ? { threadId: thread } : {}),
                    })
                  }
                  /* A scheduled message that did not go waits on the Chat
                     page. */
                  if (n.reason === 'unsent') return replace({ view: 'chat' })
                  /* A sign-in on a new device opens Settings → Security, that
                     sign-in first in the device list — `docs/specs/new-sign-in.md`. */
                  if (n.reason === 'signed_in') {
                    lookAtNewSignIns()
                    return replace({ view: 'settings', section: 'security' })
                  }
                  /* A calendar link made or stopped opens where it is turned
                     off or made again. */
                  if (n.reason === 'calendar_link_made' || n.reason === 'calendar_link_stopped')
                    return replace({ view: 'settings', section: 'calendar' })
                  if (n.object_type === 'actor') {
                    if (canMembers) return replace({ view: 'members', actorId: n.object_id })
                    replace(under.current)
                    return setShownPerson(n.object_id)
                  }
                  /* A project's AI budget is read and raised in its Settings. */
                  if (n.object_type === 'project')
                    return replace(
                      keepLook({ view: 'projects', projectId: n.object_id, tool: n.kind?.startsWith('ai_budget') ? 'settings' : 'tasks' }),
                    )
                  if (!n.project_id) return replace(under.current)
                  /* An event opens over its project's calendar; a cancelled
                     one, the calendar it was on. */
                  if (n.object_type === 'event')
                    return replace(
                      n.kind === 'cancelled'
                        ? { view: 'projects', projectId: n.project_id, tool: 'calendar' }
                        : { view: 'projects', projectId: n.project_id, tool: 'events', objectId: n.object_id },
                    )
                  const tool = n.object_type === 'task' ? 'tasks' : n.object_type === 'post' ? 'posts' : 'files'
                  replace(keepLook({ view: 'projects', projectId: n.project_id, tool, objectId: n.object_id }))
                }}
              />
              {/*
        Three columns are a luxury of width. Below the breakpoint the sidebar
        leaves the layout and comes back over the work when it is asked for,
        so the work gets the screen — `docs/specs/narrow.md`.
      */}
              {!wide && !phone && drawer && (
                <div
                  data-drawer-scrim
                  className="fixed inset-0 z-40 bg-scrim"
                  style={{
                    backdropFilter: 'blur(var(--scrim-blur))',
                    WebkitBackdropFilter: 'blur(var(--scrim-blur))',
                  }}
                  onPointerDown={() => setDrawer(false)}
                />
              )}
              {sideColumn({
                me,
                projects,
                setProjects,
                people,
                channelDraft,
                setChannelDraft,
                navigate,
                view,
                rooms,
                setRooms,
                loaded,
                drawer,
                setDrawer,
                wide,
                column,
                setMaking,
                onProject,
                projectNear,
                roomNear,
                pressRoom,
                pressing,
                created,
                current,
                reading,
                reloadRooms,
                startDirect,
                roomBeside,
                besideRoom,
                listed,
                tabTitle,
              })}

              {/*
        Every screen that is not a project is a sheet too.
        
        An open project brings a second column, so it lays its own two
        sheets and this one stays a plain box around them — otherwise the
        tools column would sit inside the work's card rather than beside
        it. Every other screen, the list of all projects included, is one
        column and gets its sheet here.
      */}
              <main
                /* A sheet whose contents arrive — unless a project is open on a
           wide screen, where what is inside is two sheets of the project's
           own, and they carry the mark: faded from here, the sheets would
           fade with their contents. `docs/specs/arrival.md`. */
                data-panel={wide && (onProject || view === 'members' || view === 'settings') ? undefined : ''}
                className="flex min-w-0 flex-1 flex-col overflow-y-auto"
                style={
                  wide && !onProject && view !== 'members' && view !== 'settings'
                    ? {
                        background: 'var(--chrome)',
                        borderRadius: 'var(--r-lift)',
                      }
                    : undefined
                }
              >
                {view === 'admin' &&
                  (edition.admin?.may(me.can) ? (
                    <edition.admin.Screen {...(beneath.view === 'admin' && beneath.path ? { path: beneath.path } : {})} onGo={navigate} />
                  ) : (
                    /* Not somebody who runs the product, or nobody does: the
                       same nothing a wrong address gets. */
                    <div className="px-[var(--gutter)] py-6 text-ink-3">{W.nothingHere}</div>
                  ))}
                {view === 'instance' &&
                  (me.can.includes('instance') ? (
                    /* Your own server's. Drawn when its
               answer is in, so it opens whole. */
                    <div className="flex h-full flex-col pt-7 max-sm:pt-3">
                      <div className="mx-auto w-full max-w-[calc(800px+2*var(--gutter))] px-[var(--gutter)]">
                        <PageTitle>{INSTANCE.title}</PageTitle>
                      </div>
                      <div data-steady data-foot className="min-h-0 flex-1 overflow-y-auto px-[var(--gutter)] pt-5 pb-16">
                        <div className="mx-auto w-full max-w-[800px]">{instanceWhole && <Instance meId={me.actor.id} />}</div>
                      </div>
                    </div>
                  ) : (
                    /* Not an owner, or the service: the same nothing a wrong address gets. */
                    <div className="px-[var(--gutter)] py-6 text-ink-3">{W.nothingHere}</div>
                  ))}
                {view === 'more' && (
                  <MorePage
                    workspace={me.workspace}
                    canPeople={membersDoor(me.can)}
                    canReports={reportsDoor(me.can)}
                    stopped={Boolean(me.workspace.domain_stopped && me.can.includes('workspace.domain'))}
                    canMakeWorkspace={me.can.includes('workspace.create')}
                    runsIt={edition.admin?.may(me.can) === true}
                    instance={me.can.includes('instance')}
                    onGo={(v) => navigate({ view: v } as Route)}
                    onMake={me.can.includes('task.create') || projects.length > 0 ? () => setMaking(true) : undefined}
                  />
                )}
                {view === 'search' && phone && (
                  /* A phone's Search tab: the palette, laid out as the page. What is
             typed goes into the address, so coming back finds it asked. */
                  <Palette
                    page
                    open
                    onOpenChange={() => {}}
                    projects={projects}
                    people={people}
                    rooms={findable}
                    counts={waitingIn}
                    views={reachable}
                    away={away}
                    inProject={null}
                    canWrite={me.can.includes('content.create')}
                    onGo={(to) => void go(to)}
                    mayConnect={mayConnect}
                    startQ={route.view === 'search' ? (route.q ?? '') : ''}
                    onQuery={(q) => replace({ view: 'search', ...(q ? { q } : {}) })}
                  />
                )}
                {view === 'projects-all' && (
                  <Projects
                    projects={projects}
                    loaded={loaded}
                    canManage={me.can.includes('project.archive')}
                    meId={me.actor.id}
                    owner={me.can.includes('workspace.billing')}
                    onOpen={(id) => navigate({ view: 'projects', projectId: id })}
                    onCreate={created}
                    onChanged={load}
                  />
                )}

                {/* An empty workspace's home is its first project rather than three
            zeros and an empty year — for somebody who may start one. */}
                {view === 'my' && loaded && canCreate && projects.length === 0 && archivedProjects.length === 0 && (
                  <div className="flex h-full flex-col overflow-y-auto px-[var(--gutter)]">
                    <FirstProject
                      me={{ id: me.actor.id, name: me.actor.name }}
                      onMade={async (projectId) => {
                        await load()
                        navigate({ view: 'projects', projectId, tool: 'tasks' })
                      }}
                    />
                  </div>
                )}

                {view === 'my' && !(loaded && canCreate && projects.length === 0 && archivedProjects.length === 0) && (
                  <MyTasks
                    meId={me.actor.id}
                    tab={myTab(beneath.view === 'my' ? beneath.tab : undefined, me.can.includes('activity.read'))}
                    mode={beneath.view === 'my' && beneath.mode === 'calendar' ? 'calendar' : 'list'}
                    canActivity={me.can.includes('activity.read')}
                    onTab={(tab) => navigate({ view: 'my', tab, ...(beneath.view === 'my' && beneath.mode ? { mode: beneath.mode } : {}) })}
                    onMode={(mode) =>
                      navigate({
                        view: 'my',
                        ...(beneath.view === 'my' && beneath.tab ? { tab: beneath.tab } : {}),
                        ...(mode === 'calendar' ? { mode } : {}),
                      })
                    }
                    onOpen={(projectId, taskId) => navigate({ view: 'projects', projectId, tool: 'tasks', objectId: taskId })}
                  />
                )}

                {view === 'reports' &&
                  (reportsDoor(me.can) ? (
                    /* Everybody's work on one page, and the list a press opened.
                       Drawn when its answers are in, so it
                       opens whole. */
                    reportsWhole &&
                    beneath.view === 'reports' && (
                      <Reports
                        lens={beneath.lens}
                        who={beneath.who}
                        on={beneath.on}
                        person={beneath.person}
                        people={people}
                        projects={projects}
                        everywhere={me.role === 'owner'}
                        onLens={(lens, who, on) =>
                          navigate({ view: 'reports', ...(lens ? { lens } : {}), ...(who ? { who } : {}), ...(on ? { on } : {}) })
                        }
                        /* A row opened or closed is the same screen: `replace`, so
                           Back leaves Reports rather than walking the rows. */
                        onPersonOpen={(person) => replace({ view: 'reports', ...(person ? { person } : {}) })}
                        onPerson={(actorId) => navigate({ view: 'members', actorId })}
                        onTask={(projectId, taskId) => navigate({ view: 'projects', projectId, tool: 'tasks', objectId: taskId })}
                        onProject={(projectId) => navigate({ view: 'projects', projectId, tool: 'tasks' })}
                      />
                    )
                  ) : (
                    /* Without the Members screen's right: the same nothing a
                       wrong address gets, and no row to have come from. */
                    <div data-reports-closed className="px-[var(--gutter)] py-6 text-ink-3">
                      {W.nothingHere}
                    </div>
                  ))}

                {view === 'chat' &&
                  (room ? (
                    // A room needs the height to lay itself out: the feed scrolls and
                    // the composer sits at the bottom of it, not at the bottom of the
                    // page. Inside the project screen it inherits that from the tool
                    // panel; here there is nothing above it to inherit from.
                    <RoomBar>
                      <Chat
                        key={room}
                        conversationId={room}
                        all={rooms}
                        meId={me.actor.id}
                        /* What the room's project lets this person do, as inside the
                   project: a message became a task there and not here, the
                   same channel opened from the column. */
                        canMakeTask={(() => {
                          const at = rooms.find((r) => r.id === room)?.project_id
                          const project = at ? projects.find((p) => p.id === at) : null
                          return (project?.can ?? []).includes('task.create')
                        })()}
                        onRoomsChanged={reloadRooms}
                        onRoomGone={() => navigate({ view: 'chat' })}
                        onBack={phone ? () => navigate({ view: 'chat' }) : undefined}
                        at={
                          beneath.view === 'chat' && beneath.messageId
                            ? { id: beneath.messageId, thread: beneath.threadId ?? null }
                            : undefined
                        }
                        /* What was shared in it, beside it. */
                        shared={beneath.view === 'chat' ? beneath.shared : undefined}
                        onShared={(k) => navigate(k ? { view: 'chat', roomId: room, shared: k } : { view: 'chat', roomId: room })}
                      />
                    </RoomBar>
                  ) : (
                    /* Every room, and the ones with people who left at the
                       foot: the column's Chat heading opens it, and on a
                       phone it is the Chat tab — `docs/specs/sidebar.md`. */
                    <Chats
                      rooms={listed}
                      left={left}
                      loaded={loaded}
                      onOpen={pressRoom}
                      onNear={roomNear}
                      onNew={() => setChannelDraft(true)}
                    />
                  ))}

                {projectsScreen({
                  me,
                  projects,
                  navigate,
                  replace,
                  back: stepBack,
                  beneath,
                  view,
                  rooms,
                  loaded,
                  revision,
                  found,
                  notes,
                  load,
                  onProject,
                  look,
                  at,
                  key,
                  carriedAt,
                  project,
                  reloadRooms,
                  canCreate,
                })}

                {view === 'members' && !membersDoor(me.can) && (
                  /* Said plainly to somebody who followed a link here, as Settings
             says it: the screen is the owner's in this workspace. */
                  <div className="flex h-full flex-col px-[var(--gutter)] pt-7 max-sm:pt-3">
                    <div className="mx-auto w-full max-w-[800px]">
                      <PageTitle>{PLACES.members}</PageTitle>
                      <div data-members-closed className="pt-5">
                        <Empty>{W.ownerOnlyMembers}</Empty>
                      </div>
                    </div>
                  </div>
                )}

                {membersScreen({
                  me,
                  projects,
                  people,
                  navigate,
                  beneath,
                  view,
                  wide,
                  agents,
                  loadAgents,
                  membersWhole,
                  findPeople,
                  setFindPeople,
                  setAdding,
                  shutGroups,
                  foldGroup,
                  setInvites,
                  loadInvites,
                  load,
                  startDirect,
                  canMembers,
                  mayConnect,
                  mayInvite,
                  agentsHeld,
                  openedId,
                  agentOpen,
                  onAgents,
                  open_,
                })}

                {adding && (mayInvite || mayConnect) && (
                  <AddMembers
                    projects={projects}
                    owner={me.role === 'owner'}
                    mayInvite={mayInvite}
                    mayConnect={mayConnect}
                    /* What one person may is the owner's to say, on an
                       invitation as on their page — `docs/specs/member-rights.md`. */
                    sayAbout={me.can.includes('people.role') ? me.settings : null}
                    {...(agentsHeld ? { locked: agentsHeld } : {})}
                    start={adding}
                    onClose={() => setAdding(null)}
                    onInvited={() => void loadInvites()}
                    onAgentChanged={() => void loadAgents()}
                    onConnected={(agentId) => {
                      void load()
                      /* Onto its Settings, where how it is reached and the
                         steps to set it up are — what comes next after
                         connecting one. */
                      void loadAgents().then(() => navigate({ view: 'members', actorId: agentId, tab: 'settings' }))
                    }}
                  />
                )}

                {view === 'settings' && beneath.view === 'settings' && (
                  <SettingsScreen
                    me={me}
                    setMe={setMe}
                    load={load}
                    at={beneath}
                    navigate={navigate}
                    replace={replace}
                    wide={wide}
                    phone={phone}
                  />
                )}
              </main>
              {/* Not over the room it is: the same conversation twice on one
                  window is two lines to type in and nothing more. */}
              <Beside
                id={wide && besideId && reading !== besideId && rooms.some((r) => r.id === besideId) ? besideId : null}
                rooms={rooms}
                meId={me.actor.id}
                /* What the room's project lets this person do, as in the column. */
                canMakeTask={(() => {
                  const at = rooms.find((r) => r.id === besideId)?.project_id
                  return (projects.find((p) => p.id === at)?.can ?? []).includes('task.create')
                })()}
                onClose={() => setBeside(null)}
                onFull={(id) => {
                  setBeside(null)
                  navigate({ view: 'chat', roomId: id })
                }}
                onRoomsChanged={reloadRooms}
              />
            </div>
            {/* The way back from a delete whose screen has closed — an
                announcement's, a room's, a comment's. */}
            <UndoToast />
            {/* A sign-in on another device, said once here — `docs/specs/new-sign-in.md`. */}
            <SignInNotice
              notes={notes}
              onAnswer={(ids, notMe) => {
                const now = new Date().toISOString()
                setNotes((had) => had && had.map((x) => (ids.includes(x.id) ? { ...x, read_at: x.read_at ?? now, kept_unread: false } : x)))
                setUnread((u) => ids.reduce<Unread>((at) => bumped(at, 'signed_in', -1), u))
                for (const id of ids) {
                  void api<{ unread?: Unread }>('/inbox/read', { method: 'POST', body: JSON.stringify({ id }) })
                    .then((r) => {
                      if (r?.unread) setUnread(r.unread)
                    })
                    .catch(() => null)
                }
                if (notMe) {
                  lookAtNewSignIns()
                  navigate({ view: 'settings', section: 'security' })
                }
              }}
            />
            {tabs && (
              <PhoneTabs
                view={view}
                waiting={listed.reduce((n, r) => (r.hidden ? n : n + roomCount(r).count), 0)}
                here={me.workspace.id}
                onGo={goTab}
              />
            )}
          </div>
        </ProjectMarksContext.Provider>
      </AgentIdsContext.Provider>
    </PersonDoorsContext.Provider>
  )
}

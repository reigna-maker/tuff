import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { AGENTS as W } from '../words/agents.js'
import { APP } from '../words/app.js'
import { MORE, now, relative } from '../data/words.js'
import { api, Refused, stored } from '../data/api.js'
import { ahead, known } from '../data/ahead.js'
import { recall, remember } from '../data/memory.js'
import { pictureFor } from '../data/picture.js'
import { AGENT_PROMPT, CLIENTS, mcpSetup, pluginSetup, STEPS_ON, type AgentClient } from '../data/agentSetup.js'
import {
  AgentDoingOf,
  AgentFaceMark,
  Avatar,
  Button,
  Dialog,
  GroupLabel,
  Popover,
  quietLook,
  SecretInput,
  Switch,
  findField,
  notALogin,
  urlField,
  type Framed,
} from './kit.jsx'
import { readWorking, useWorkingOf } from '../data/working.js'
import { AGENT_FACES, OFFERED_FACES, OFFERED_TINTS, TINT_HUES, agentFaceOf, agentFaceWorn } from '../data/agentFaces.js'
import type { AgentAllow, AgentFace, AgentTint } from '@tracker/shared-schema'
import { AgentStage } from './AddStage.jsx'
import type { FaceMood } from './kit.jsx'
import { KIT } from '../words/kit.js'
import { Icon } from './glyphs.jsx'
import { ProjectMark, markOf } from './icons.jsx'
import { Stats, readPerson, type PersonRead } from './Stats.jsx'
import { TheirWork } from './TheirWork.jsx'
import { AgentWeek } from './AgentWeek.jsx'
import { ROUTINE_URL, keyFits } from './WebhookKey.jsx'
import { ReachEditor, ReachPicker, ReachShown, reachName, reachOfRow, type Reach } from './AgentReach.jsx'
import { WEBHOOK_KEY as K } from '../words/webhookKey.js'
import { RunnerWithToken, runnerAgainMs } from './AgentRunner.jsx'
import { AgentRuns } from './taskDetail/agentRuns.jsx'
import type { RunnerPresence } from '@tracker/shared-schema'
import {
  AgentTabs,
  Capabilities,
  ChosenPeople,
  Description,
  Instructions,
  Memory,
  Runtime,
  AgentAccess,
  chosenNames,
  tabShown,
  tabsOf,
  type AgentTab,
} from './AgentSettings.jsx'

type Agent_ = {
  actor_id: string
  name: string
  avatar_url?: string | null
  reach: string
  created_by: string
  created_by_name: string
  created_at: string
  project_ids: string[]
  /** Where the reader could put it. */
  offered_project_ids: string[]
  active_at: string | null
  /** `agent.remove`: disconnecting it, ending a connection made as it — the owner too. */
  can_disconnect: boolean
  /** `agent.manage`: its face, name, token and reach — whoever connected it alone. */
  can_manage: boolean
  /** Whom it takes work from. Absent from
      an answer kept from before it, and read as the team's then. */
  takes_work_from?: WorkFrom
  /** Whether the reader may give it work (`agent.give`). */
  may_give_work?: boolean
  /** To whoever manages one reached by webhook: whether it sends the
      receiver's own key, never the key. */
  authorization_set?: boolean
  /** `tuff` or `claude_routine`. */
  webhook_shape?: string
  /** To whoever manages it: where its webhook is sent — migration 268. */
  webhook_url?: string
  /** To whoever manages it: its webhook was turned off when the account
      that connected it changed hands; its reach set again starts it. */
  webhook_stopped?: boolean
  /** To whoever manages it: what Tuff's connector signed in as it. */
  connections?: { id: string; client: string; created_at: string; linked_by_name: string }[]
  /** Stopped because whoever connected it was put out of the account; a
      new token starts it again. */
  stopped?: boolean
  /** Reached by runner: what its last hello said. */
  runner?: RunnerPresence | null
  /** Present when it takes work from chosen people: who. */
  chosen_people?: { actor_id: string; name: string }[]
  /** What it is for. */
  description?: string | null
  instructions?: string | null
  /** How it runs, for a runner agent: the CLI, the model, thinking, how many at once. */
  cli?: string
  model?: string | null
  thinking?: string | null
  concurrency?: number
  /** Whether every token of it only reads. */
  read_only?: boolean
  /** Its memory on each of its projects the reader can read. */
  memory?: { project_id: string; id: string; number: number; name: string }[]
  /** Whether it pushes, merges and deletes branches without asking, and
      whether the reader may turn that on or off. */
  git_without_asking?: boolean
  can_git_without_asking?: boolean
  can_git_without_asking_off?: boolean
}
export type Agent = Agent_
type Listed = { agents: Agent[] }
type Project = {
  id: string
  name: string
  archived_at?: string | null
  icon_url?: string | null | undefined
  mark_icon?: string | null | undefined
  mark_tint?: number | null | undefined
  /** What the reader may do there — running it is `project.tools`. */
  can?: string[] | undefined
}

/** How long ago, as the people list says it. */
function since(at: string): string {
  const s = (Date.now() - new Date(at).getTime()) / 1000
  if (s < 3600) return relative(-Math.max(1, Math.round(s / 60)), 'minute')
  if (s < 86_400) return relative(-Math.round(s / 3600), 'hour')
  return relative(-Math.round(s / 86_400), 'day')
}

/**
 * The workspace's agents, for the Agents tab in Members.
 * Opened on the last answer, so the tab is there whole with the screen.
 */
export function useAgents(on: boolean): [Agent[] | null, () => Promise<void>] {
  const [listed, setListed] = useState<Listed | null>(() => known<Listed>('/agents'))
  const load = useCallback(async () => setListed(await ahead<Listed>('/agents')), [])
  useEffect(() => {
    if (on) void load().catch(() => {})
  }, [on, load])
  /* What was read ahead counts from the render it is known in, not from
     the effect after it: the state was taken once, when the shell first
     drew and nothing was known, so the column the read was waited for
     drew its people with the agents still null and the agents a render
     later — a group arriving under the others on the first opening. */
  return [(listed ?? known<Listed>('/agents'))?.agents ?? null, load]
}

/** A block to copy: a command, a config, the prompt. */
function Copyable({ label, text, testId }: { label: string; text: string; testId: string }) {
  const [copied, setCopied] = useState(false)
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new text is a new copy to make, so the tick goes
  useEffect(() => setCopied(false), [text])
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span className="text-ink-3">{label}</span>
        <button
          type="button"
          data-testid={`${testId}-copy`}
          onClick={() => {
            void navigator.clipboard
              .writeText(text)
              .then(() => setCopied(true))
              .catch(() => {})
          }}
          className="text-sm font-medium text-accent"
        >
          {copied ? W.copied : W.copy}
        </button>
      </div>
      <pre
        data-testid={testId}
        className="max-h-[240px] overflow-auto rounded-[var(--r-row)] p-3 text-xs leading-4 whitespace-pre-wrap bg-sunken text-ink"
      >
        {text}
      </pre>
    </div>
  )
}

/**
 * How their agent reaches Tuff from where it works:
 * the MCP server with its token, for the agent they run,
 * and what to tell it. Shown once with the token, and on the agent's page
 * after, with a placeholder where the token was.
 */
export function McpSteps({ token }: { token?: string }) {
  const [client, setClient] = useState<AgentClient>('claude')
  const plugin = pluginSetup(location.origin, client, token)
  return (
    <div data-agent-mcp-steps className="flex flex-col gap-3 text-sm">
      <div className="flex flex-wrap gap-2">
        {CLIENTS.map((c) => (
          <button
            type="button"
            key={c.client}
            data-agent-client={c.client}
            aria-pressed={client === c.client}
            onClick={() => setClient(c.client)}
            className="h-8 rounded-full px-4 text-sm font-medium"
            style={client === c.client ? { background: 'var(--accent)', color: 'var(--on-accent)' } : quietLook}
          >
            {c.client === 'other' ? W.otherClient : c.name}
          </button>
        ))}
      </div>
      <ol className="flex list-decimal flex-col gap-2 pl-5 leading-5 text-ink-2">
        <li>{token ? W.stepServer : W.stepServerLater}</li>
        <li>{W.stepPrompt}</li>
        <li>{client === 'claude' ? W.stepWakeClaude : W.stepWake}</li>
      </ol>
      <Copyable label={W.serverLabel} text={mcpSetup(location.origin, client, token)} testId="agent-mcp-setup" />
      <Copyable label={W.promptLabel} text={AGENT_PROMPT} testId="agent-prompt" />
      {plugin && (
        <>
          <div className="flex flex-col gap-2">
            <Copyable label={W.pluginLabel} text={plugin} testId="agent-plugin-setup" />
            <p className="leading-5 text-ink-2">{W.pluginLine}</p>
            <p data-testid="agent-plugin-alone" className="leading-5 text-ink-2">
              {W.pluginAlone}
            </p>
            {client === 'codex' && (
              <p data-testid="agent-plugin-env" className="leading-5 text-ink-2">
                {W.codexEnvLine}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <Copyable label={W.stepsLabel} text={STEPS_ON} testId="agent-steps-on" />
            <p className="leading-5 text-ink-2">{W.stepsLine}</p>
          </div>
        </>
      )}
    </div>
  )
}

/** Whom an agent takes work from, with
    Chosen people. */
type WorkFrom = 'connector' | 'project' | 'people'
const FROMS: readonly WorkFrom[] = ['connector', 'people', 'project']

/** Which of the three it is: the server says Chosen people as Only me, with its people beside it. */
const fromOf = (a: Agent): WorkFrom => (a.chosen_people ? 'people' : (a.takes_work_from ?? 'project'))

const FROM_ICON = { connector: 'lock', people: 'person', project: 'people' } as const

/** One of the three, as the reach picker draws one of its three: a glyph,
    a name, one line. Said with the connector's name to anybody else, and
    Chosen people with who: *Yuri, Sam and Ana*. */
function FromFace({
  from,
  on,
  connector,
  chosen,
}: {
  from: WorkFrom
  on: boolean
  connector: string | null
  /** Chosen people's line, once somebody is picked: who, its connector first. */
  chosen?: string | null
}) {
  const name =
    from === 'project'
      ? W.givesProject
      : from === 'people'
        ? connector && chosen
          ? chosen
          : W.givesChosen
        : connector
          ? W.givesOnly(connector)
          : W.givesMe
  const line =
    from === 'project'
      ? W.givesProjectLine
      : from === 'people'
        ? connector
          ? W.givesChosenOfLine
          : (chosen ?? W.givesChosenLine)
        : connector
          ? W.givesOnlyLine(connector)
          : W.givesMeLine
  return (
    <span className="flex min-w-px flex-col gap-1">
      <span className="flex min-w-px items-center gap-2">
        <span
          aria-hidden
          className="flex size-5 shrink-0 items-center justify-center transition-colors duration-150 ease-[var(--ease-out)]"
          style={{ color: on ? 'var(--accent)' : 'var(--ink-2)' }}
        >
          <Icon name={FROM_ICON[from]} size={16} />
        </span>
        <span className="truncate text-base leading-5 font-medium text-ink">{name}</span>
      </span>
      <span data-agent-work-from-line className="truncate text-sm leading-5 text-ink-3">
        {line}
      </span>
    </span>
  )
}

/**
 * Who can give it work, for whoever manages it: Only me, Chosen people or
 * Everyone on its projects, side by side in the reach picker's shape — one
 * height, so the choice moves nothing. Only me and Everyone are saved on
 * the press and put back if the server says no. Chosen people opens its
 * picker under the three and saves nothing until somebody is ticked: with
 * nobody but its connector it is Only me.
 */
function WorkFromPicker({ agent, onChanged }: { agent: Agent; onChanged: () => Promise<void> }) {
  const said = fromOf(agent)
  const [from, setFrom] = useState<WorkFrom>(said)
  /* Open on Chosen people by a press, it stays open while the list is
     emptied, which the server keeps as Only me. */
  const [picking, setPicking] = useState(false)
  useEffect(() => {
    if (!picking) setFrom(said)
  }, [said, picking])
  const saidIds = (agent.chosen_people ?? []).map((p) => p.actor_id).join(',')
  const [ids, setIds] = useState<string[]>(() => (saidIds ? saidIds.split(',') : []))
  useEffect(() => setIds(saidIds ? saidIds.split(',') : []), [saidIds])
  const [failed, setFailed] = useState(false)
  const [peopleFailed, setPeopleFailed] = useState(false)
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  async function choose(to: WorkFrom) {
    if (to === from) return
    setFailed(false)
    if (to === 'people') {
      /* Nothing saved yet: a list of nobody is Only me. */
      setPicking(true)
      setFrom('people')
      return
    }
    const was = from
    setPicking(false)
    setFrom(to)
    try {
      await api(`/agents/${agent.actor_id}`, { method: 'PATCH', body: JSON.stringify({ takes_work_from: to }) })
    } catch {
      setFrom(was)
      setFailed(true)
    }
    await onChanged()
  }
  /* Names of the people ticked here, until the list says them. */
  const names = useRef(new Map<string, string>())
  async function pick(next: string[], named: readonly { actor_id: string; name: string }[]) {
    for (const p of named) names.current.set(p.actor_id, p.name)
    const was = ids
    setIds(next)
    setPeopleFailed(false)
    setPicking(true)
    try {
      await api(`/agents/${agent.actor_id}`, {
        method: 'PATCH',
        body: JSON.stringify(next.length ? { takes_work_from: 'people', people: next } : { people: [] }),
      })
    } catch {
      setIds(was)
      setPeopleFailed(true)
    }
    await onChanged()
  }
  for (const p of agent.chosen_people ?? []) names.current.set(p.actor_id, p.name)
  /* One person's Antigravity subscription working for others: said where the hint is, so nothing moves. */
  const shared = agent.reach === 'runner' && agent.cli === 'agy' && from !== 'connector'
  const summary = ids.length
    ? W.chosenSummary(
        chosenNames(
          agent,
          ids.map((id) => ({ actor_id: id, name: names.current.get(id) ?? '' })),
        ),
      )
    : null
  return (
    <div className="flex flex-col gap-3">
      <div role="radiogroup" aria-label={W.givesHead} data-agent-work-from-picker className="grid grid-cols-3 gap-2 max-sm:grid-cols-1">
        {FROMS.map((f, i) => {
          const on = from === f
          return (
            <button
              type="button"
              role="radio"
              key={f}
              ref={(el) => {
                refs.current[i] = el
              }}
              data-agent-work-from={f}
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              onClick={() => void choose(f)}
              onKeyDown={(e) => {
                const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
                if (!step) return
                e.preventDefault()
                const next = (i + step + FROMS.length) % FROMS.length
                void choose(FROMS[next]!)
                refs.current[next]?.focus()
              }}
              className="flex min-w-px flex-col rounded-[var(--r-card)] bg-sunken px-3 py-3 text-left transition-[box-shadow,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.98] mouse:hover:bg-[var(--hover)]"
              style={{ boxShadow: on ? 'inset 0 0 0 2px var(--accent)' : 'none' }}
            >
              <FromFace from={f} on={on} connector={null} chosen={f === 'people' ? summary : null} />
            </button>
          )
        })}
      </div>
      {from === 'people' && <ChosenPeople agent={agent} ids={ids} onPick={(next, named) => void pick(next, named)} failed={peopleFailed} />}
      {failed ? (
        <p role="alert" className="text-sm leading-5 text-danger">
          {W.couldntChangeGives}
        </p>
      ) : shared ? (
        <p data-agent-work-from-agy className="text-sm leading-5 text-ink-3">
          {W.givesAgyShared}
        </p>
      ) : (
        <p className="text-sm leading-5 text-ink-3">{W.givesHint}</p>
      )}
    </div>
  )
}

/** How it is reached, in a word, for its row in the list. */
export const reachOf = (a: Agent) => reachName(reachOfRow(a))

/**
 * One agent, opened beside the list as a person is.
 *
 * The blocks a person's page has, each on its own ground: its numbers, how
 * it is reached, where it works (put on a project and taken off one here),
 * what is open on it, and how to set it up. Its face takes a picture from
 * whoever manages it.
 */
export function AgentPage({
  agent,
  projects,
  canStaff,
  onBack,
  onGone,
  onChanged,
  onAgain,
  onProject,
  onOpen,
  onOpenIn,
  onMessage,
  tab,
  onTab,
}: {
  agent: Agent
  /** The reader's projects: where they could take it off one. */
  projects: Project[]
  /** `project.member.add`, from `/api/me`. */
  canStaff: boolean
  onBack: () => void
  onGone: () => void
  /** Asks the list again, and stays here. */
  onChanged: () => Promise<void>
  /** Asks the agents again and nothing else — the runner's line, now and then. */
  onAgain?: () => Promise<void>
  onProject: (projectId: string) => void
  onOpen: (projectId: string, taskId: string) => void
  /** A line of its week opens what it happened to. */
  onOpenIn?: (projectId: string, tool: string, objectId: string) => void
  /** The conversation with it — beside this page where there is room, */
  onMessage?: (actorId: string) => void
  /** The tab its address asks for — `?tab=`; Overview when absent or not this reader's. */
  tab?: string | undefined
  /** A tab pressed: a new address, pushed. */
  onTab: (tab: AgentTab) => void
}) {
  const tabs = tabsOf(agent)
  const shown = tabShown(tab, tabs)
  const [leaving, setLeaving] = useState(false)
  const [rekeying, setRekeying] = useState(false)
  /* Its name as it is being typed, for whoever manages it; the list's
     answer puts it back where a rename did not take. */
  const [name, setName] = useState(agent.name)
  useEffect(() => setName(agent.name), [agent.name])
  async function rename(to: string) {
    const next = to.trim()
    if (!next || next === agent.name) return setName(agent.name)
    try {
      await api(`/agents/${agent.actor_id}`, { method: 'PATCH', body: JSON.stringify({ name: next }) })
    } catch {
      setName(agent.name)
      setSaid(W.couldntRename)
    }
    await onChanged()
  }
  /* Where it is, moved on the press and put back by the list's answer. */
  const [ids, setIds] = useState(agent.project_ids)
  useEffect(() => setIds(agent.project_ids), [agent.project_ids])
  const [said, setSaid] = useState<string | null>(null)
  const [face, setFace] = useState<'busy' | string | null>(null)
  /* What it wears until the list says so: a pick moves the face at once. */
  const [wearing, setWearing] = useState<string | null | undefined>(undefined)
  /* Picks sent one after another, in the order pressed — a face and then
     its glaze are two presses a moment apart, and two requests at once may
     land the wrong way round — and the list's word taken only once the
     last of them is in. */
  const picks = useRef<{ chain: Promise<unknown>; waiting: number }>({ chain: Promise.resolve(), waiting: 0 })
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new picture is a new chance to load, so what was lost is forgotten
  useEffect(() => {
    if (!picks.current.waiting) setWearing(undefined)
  }, [agent.avatar_url])
  const shownUrl = wearing === undefined ? (agent.avatar_url ?? null) : wearing
  /* Its numbers and its open work, as a person's are read — opened on what
     was read ahead under the pointer, so the page is there whole. */
  const [work, setWork] = useState<PersonRead | null>(() => recall<PersonRead>(`person:${agent.actor_id}`) ?? null)
  const reread = useCallback(async () => {
    const r = await readPerson(agent.actor_id, true).catch(() => null)
    setWork((had) => r ?? had ?? { projects: [], open: [], weeks: [], hours: [], days: [], email: null, timezone: null })
  }, [agent.actor_id])
  useEffect(() => {
    void reread()
  }, [reread])
  /* Whether its runner is there, asked again while the page shows it, so
     Connected turns to Not connected without a reload — a runner stopped
     says goodbye, and one that went quiet is off air ninety seconds after
     its last hello — and the moment the window
     is back in view. One quiet read of the agents: the line is one line
     whichever it says, so nothing moves. */
  const runnerShown = agent.reach === 'runner'
  useEffect(() => {
    if (!runnerShown || !onAgain) return
    const ask = () => {
      if (document.visibilityState === 'visible') void onAgain().catch(() => {})
    }
    const again = setInterval(ask, runnerAgainMs())
    document.addEventListener('visibilitychange', ask)
    return () => {
      clearInterval(again)
      document.removeEventListener('visibilitychange', ask)
    }
  }, [runnerShown, onAgain])
  /* What it says it is doing, asked again while the page is open: no
     project's socket is listening here. */
  useEffect(() => {
    void readWorking()
    const again = setInterval(() => void readWorking(), 30_000)
    return () => clearInterval(again)
  }, [])

  const where = ids.map((id) => projects.find((p) => p.id === id)).filter((p): p is Project => Boolean(p))
  const offered = canStaff
    ? agent.offered_project_ids
        .filter((id) => !ids.includes(id))
        .map((id) => projects.find((p) => p.id === id))
        .filter((p): p is Project => Boolean(p))
    : []
  const fileId = `agent-face-${agent.actor_id}`

  async function add(projectId: string) {
    setSaid(null)
    setIds((was) => [...was, projectId])
    try {
      await api(`/projects/${projectId}/members`, { method: 'POST', body: JSON.stringify({ actor_id: agent.actor_id }) })
    } catch {
      setIds((was) => was.filter((x) => x !== projectId))
      setSaid(W.couldntAdd)
    }
    await onChanged()
  }
  /* A connection ended goes at once, and comes back if the server refused. */
  const [ended, setEnded] = useState<string[]>([])
  const [endSaid, setEndSaid] = useState<string | null>(null)
  async function endConnection(id: string) {
    setEndSaid(null)
    setEnded((was) => [...was, id])
    try {
      await api(`/agents/${agent.actor_id}/connections/${id}`, { method: 'DELETE' })
    } catch {
      setEnded((was) => was.filter((x) => x !== id))
      setEndSaid(W.couldntEndConnection)
    }
    await onChanged()
  }
  const connections = (agent.connections ?? []).filter((o) => !ended.includes(o.id))
  async function remove(projectId: string) {
    setSaid(null)
    setIds((was) => was.filter((x) => x !== projectId))
    try {
      await api(`/projects/${projectId}/members/${agent.actor_id}`, { method: 'DELETE' })
    } catch {
      setIds((was) => (was.includes(projectId) ? was : [...was, projectId]))
      setSaid(W.couldntRemove)
    }
    await onChanged()
  }
  async function upload(chosen: File) {
    setFace('busy')
    /* Made fit first, as a person's own: `data/picture.ts`. */
    const picked = await pictureFor(chosen)
    if ('refused' in picked) return setFace(picked.refused)
    const form = new FormData()
    form.append('file', picked)
    // Not through api(): multipart sets its own content type.
    const r = await fetch(`/api/agents/${agent.actor_id}/avatar`, {
      method: 'POST',
      headers: { 'x-api-version': '1', 'x-tongue': now, authorization: `Bearer ${stored()?.access_token ?? ''}` },
      body: form,
    }).catch(() => null)
    if (!r?.ok) {
      const body = (await r?.json().catch(() => null)) as { error?: { message?: string } } | null
      return setFace(body?.error?.message ?? W.couldntUpload)
    }
    await onChanged()
    setFace(null)
  }
  async function dropFace() {
    setFace(null)
    setWearing(null)
    await api(`/agents/${agent.actor_id}/avatar`, { method: 'DELETE' }).catch(() => setFace(W.couldntUpload))
    await onChanged()
  }
  /* A premade face, worn on the press and put back if the server says no. */
  async function wear(id: AgentFace, tint: AgentTint | null) {
    setFace(null)
    const was = shownUrl
    const own = tint === AGENT_FACES[id].tint ? null : tint
    setWearing(own ? `/faces/${id}-${own}.png` : `/faces/${id}.png`)
    const p = picks.current
    p.waiting++
    const sent = p.chain.then(() =>
      api(`/agents/${agent.actor_id}/avatar`, { method: 'PUT', body: JSON.stringify({ preset: id, tint: own }) }),
    )
    p.chain = sent.catch(() => null)
    try {
      await sent
    } catch {
      setWearing(was)
      setFace(W.couldntChangeAvatar)
    } finally {
      p.waiting--
    }
    if (!p.waiting) await onChanged()
  }

  const { status: working } = useWorkingOf(agent.actor_id)
  /* The face, and for whoever manages it the way to change it: pressed
     with no picture, it asks for one; with one, change or remove. */
  const worn = !!agentFaceWorn(shownUrl)
  const mark = (
    <span className="group/face relative flex shrink-0">
      <Avatar
        id={agent.actor_id}
        name={agent.name}
        url={shownUrl}
        size={40}
        on="var(--surface)"
        live
        full
        mood={faceMood(agent, !!working)}
      />
      {/* The camera that says it can be changed. On a disc it sits on the
          rim, where a disc has room; a premade face has no rim, and there
          it bit a round piece out of the drawing (the author: it read as a
          circle cut over the face), so on one it shows only while the
          face is pointed at, focused or open. */}
      {agent.can_manage && (
        <span
          aria-hidden
          data-face-camera={worn ? 'hover' : 'rim'}
          className={`absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full bg-surface text-ink-2 ${
            worn
              ? 'opacity-0 transition-opacity duration-150 ease-[var(--ease-out)] group-hover/face:opacity-100 in-focus-visible:opacity-100 in-aria-expanded:opacity-100 motion-reduce:transition-none'
              : ''
          }`}
          style={{ boxShadow: '0 0 0 2px var(--chrome)' }}
        >
          <Icon name="camera" size={12} />
        </span>
      )}
    </span>
  )
  const pressable = 'flex rounded-full transition-transform duration-150 ease-[var(--ease-out)] active:scale-[0.97]'

  /* Drawn whole: until its numbers are in, nothing — rather than the name,
     then the numbers pushing everything under them down. As a person's. */
  if (!work) return <div className="min-w-px flex-1" />

  return (
    <div data-agent-open={agent.actor_id} className="min-w-px max-w-[640px] flex-1">
      <button
        data-testid="agent-back"
        onClick={onBack}
        className="mb-3 flex items-center gap-1 text-base font-medium sm:hidden text-accent"
      >
        <Icon name="chevL" size={16} />
        {W.head}
      </button>
      <div className="flex items-center gap-3">
        {!agent.can_manage ? (
          mark
        ) : (
          /* Pressed, the faces it can wear, and a picture of its own
             below them. */
          <Popover
            shape="bare"
            width={320}
            testId="agent-face"
            said={W.pictureOf(agent.name)}
            sheet={false}
            label={<span className={pressable}>{mark}</span>}
          >
            {(close) => (
              <div data-menu className="py-1">
                <div className="px-3 pt-2 pb-3">
                  {/* Worn on each press, and the menu stays: a face and then
                      its colour are two presses, and the face over it
                      shows them both as they are chosen. */}
                  <FacePicker
                    on={agentFaceWorn(shownUrl)?.id ?? null}
                    tint={agentFaceWorn(shownUrl)?.tint ?? null}
                    onPick={(id, tint) => void wear(id, tint)}
                  />
                </div>
                <button
                  data-row
                  data-testid="agent-change-avatar"
                  onClick={() => {
                    /* Asked while the press is still the person's own,
                       before the menu goes. */
                    document.getElementById(fileId)?.click()
                    close()
                  }}
                  className="flex w-full items-center gap-3 px-3 text-left text-base text-ink"
                  style={{ height: 'var(--row-h)' }}
                >
                  <Icon name="camera" size={16} />
                  {shownUrl && !agentFaceOf(shownUrl) ? W.changePicture : W.uploadPicture}
                </button>
                {/* A picture of its own can be taken off; a premade face is
                    changed for another, never for letters — a new agent
                    always has a face. */}
                {shownUrl && !agentFaceOf(shownUrl) && (
                  <button
                    data-row
                    data-testid="agent-drop-avatar"
                    onClick={() => {
                      close()
                      void dropFace()
                    }}
                    className="flex w-full items-center gap-3 px-3 text-left text-base text-ink"
                    style={{ height: 'var(--row-h)' }}
                  >
                    <Icon name="close" size={16} />
                    {W.removePicture}
                  </button>
                )}
              </div>
            )}
          </Popover>
        )}
        {agent.can_manage && (
          <input
            id={fileId}
            type="file"
            accept="image/*"
            data-testid="agent-avatar"
            className="hidden"
            onChange={(e) => {
              const chosen = e.target.files?.[0]
              e.target.value = ''
              if (chosen) void upload(chosen)
            }}
          />
        )}
        <div className="flex min-w-0 flex-col">
          {agent.can_manage ? (
            /* Its name is a field for whoever manages it — Enter or leaving
               keeps it, Escape puts it back. */
            <input
              {...notALogin}
              data-testid="agent-name"
              aria-label={W.nameLabel}
              value={name}
              maxLength={60}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur()
                if (e.key === 'Escape') {
                  setName(agent.name)
                  requestAnimationFrame(() => (document.activeElement as HTMLElement | null)?.blur())
                }
              }}
              onBlur={(e) => void rename(e.target.value)}
              className="-mx-1 min-w-px truncate rounded-[var(--r-row)] bg-transparent px-1 text-lg font-medium text-ink outline-none focus:bg-[var(--sunken)]"
            />
          ) : (
            <span className="truncate text-lg font-medium text-ink">{agent.name}</span>
          )}
          {/* What happened to its picture, in the line under its name, for
              as long as it matters; then who connected it again. */}
          {/* Or what it says it is doing now, in the same line while it
              lasts, pressed to open the task. */}
          <AgentDoingOf agentId={agent.actor_id}>
            {(status, doing) =>
              status && !face ? (
                <button
                  type="button"
                  data-agent-doing={agent.actor_id}
                  title={doing}
                  disabled={!status.task_id || !status.project_id}
                  onClick={() => status.task_id && status.project_id && onOpen(status.project_id, status.task_id)}
                  className="truncate text-left text-sm text-ink-3"
                >
                  {doing}
                </button>
              ) : (
                <span
                  data-agent-said={face ? '' : undefined}
                  className="truncate text-sm"
                  style={{ color: face && face !== 'busy' ? 'var(--danger)' : 'var(--ink-3)' }}
                >
                  {face === 'busy'
                    ? W.uploading
                    : (face ??
                      [
                        ...(agent.stopped ? [W.stopped] : []),
                        W.connectedBy(agent.created_by_name),
                        agent.active_at ? W.activeAgo(since(agent.active_at)) : W.neverActive,
                      ].join(' · '))}
                </span>
              )
            }
          </AgentDoingOf>
        </div>
        {/* At the head, on the name's line, as a person's page has it:
            Message, and the rarer acts behind ⋯ — a new token and, in red,
            disconnecting it. */}
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {onMessage && (
            <button
              data-testid="agent-message"
              onClick={() => onMessage(agent.actor_id)}
              className="rounded-full px-4 text-sm font-medium bg-hover text-ink"
              style={{ height: 'var(--control-h)' }}
            >
              {W.message}
            </button>
          )}
          {(agent.can_manage || agent.can_disconnect) && (
            <Popover
              shape="bare"
              width={240}
              align="right"
              testId="agent-menu"
              said={APP.more}
              sheet={false}
              label={
                <span data-control className="flex size-9 items-center justify-center rounded-full bg-hover text-ink-2">
                  <Icon name="ellipsis" size={16} />
                </span>
              }
            >
              {(close) => (
                <div data-menu className="py-1">
                  {agent.can_manage && (
                    <button
                      data-row
                      data-testid="agent-new-token"
                      onClick={() => {
                        close()
                        setRekeying(true)
                      }}
                      className="flex w-full items-center gap-3 whitespace-nowrap px-3 text-left text-base text-ink"
                      style={{ height: 'var(--row-h)' }}
                    >
                      <Icon name="lock" size={16} className="text-ink-2" />
                      <span className="min-w-0 truncate">{W.newToken}</span>
                    </button>
                  )}
                  {agent.can_disconnect && (
                    <button
                      data-row
                      data-testid="agent-disconnect"
                      onClick={() => {
                        close()
                        setLeaving(true)
                      }}
                      className="flex w-full items-center gap-3 whitespace-nowrap px-3 text-left text-base text-danger"
                      style={{ height: 'var(--row-h)' }}
                    >
                      <Icon name="trash" size={16} />
                      <span className="min-w-0 truncate">{W.disconnect}</span>
                    </button>
                  )}
                </div>
              )}
            </Popover>
          )}
        </div>
      </div>

      {/* Its page in tabs, each at its own address.
          Every tab stays drawn under the others, hidden, so going back to one
          shows what it showed, with nothing to read again. */}
      <AgentTabs tabs={tabs} value={shown} onPick={onTab} />

      <div data-agent-panel="overview" hidden={shown !== 'overview'}>
        <Description agent={agent} onChanged={onChanged} />

        {/* Its numbers, the person's block. No
            hours: an agent logs no time. */}
        {work && <Stats open={work.open} weeks={work.weeks} days={work.days} />}

        {/* What it did this week, and what that cost.
            Drawn only for whoever may read it; the server says who. */}
        <AgentWeek
          agentId={agent.actor_id}
          onOpenTask={onOpen}
          onOpenLine={(projectId, tool, objectId) =>
            tool === 'tasks' ? onOpen(projectId, objectId) : onOpenIn?.(projectId, tool, objectId)
          }
        />

        {work && <TheirWork open={work.open} onOpen={onOpen} />}

        {/* Its runs across what the reader can see, for whoever may read its
            work. Only an agent that has had one. */}
        <AgentRuns agentId={agent.actor_id} onOpen={onOpen} />
      </div>

      <div data-agent-panel="settings" hidden={shown !== 'settings'}>
        {/* How it works, sent with every task.
            First: what it does comes before who gives it work. */}
        <Instructions agent={agent} onChanged={onChanged} />

        {/* What it keeps between runs, a document in each project. */}
        <Memory agent={agent} projects={where} onOpen={(projectId, fileId) => onOpenIn?.(projectId, 'files', fileId)} />

        {/* Who can give it work. Chosen by
            whoever manages it; anybody else sees the one chosen, with its
            connector's name. */}
        <div className="mt-5">
          <GroupLabel>{W.givesHead}</GroupLabel>
          <div className="mt-2 px-4 py-4 bg-panel" data-agent-work-from-card style={{ borderRadius: 'var(--r-card)' }}>
            {agent.can_manage ? (
              <WorkFromPicker agent={agent} onChanged={onChanged} />
            ) : (
              <div className="flex" data-agent-work-from-shown={fromOf(agent)}>
                <FromFace
                  from={fromOf(agent)}
                  on={false}
                  connector={agent.created_by_name}
                  chosen={W.chosenSummary(chosenNames(agent, agent.chosen_people ?? []))}
                />
              </div>
            )}
          </div>
        </div>

        <div className="mt-5">
          <GroupLabel>{W.projects}</GroupLabel>
          {where.length === 0 ? (
            <p className="mt-2 px-3 text-sm text-ink-3">{W.noProjects}</p>
          ) : (
            /* A card each, as a person's: its mark, its name, and what of it
               is on the agent — and a cross to take it off, where the reader
               staffs that project. */
            <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3" data-agent-projects>
              {where.map((p) => {
                const theirs = work?.open.filter((t) => t.project_id === p.id) ?? []
                const late = theirs.filter((t) => t.overdue).length
                return (
                  <div
                    key={p.id}
                    data-agent-project-card={p.id}
                    className="group flex min-w-px items-center transition-colors mouse:hover:bg-[var(--hover)]"
                    style={{ background: 'var(--panel)', borderRadius: 'var(--r-card)' }}
                  >
                    <button onClick={() => onProject(p.id)} className="flex min-w-px flex-1 items-center gap-3 py-3 pr-2 pl-4 text-left">
                      <ProjectMark {...markOf(p)} size={32} />
                      <span className="flex min-w-px flex-1 flex-col gap-1">
                        <span className="truncate text-base font-medium text-ink">{p.name}</span>
                        <span className="truncate text-sm text-ink-3">
                          {theirs.length ? APP.nOpen(theirs.length) : APP.nothingOpen}
                          {late > 0 && <span className="text-due">{APP.nOverdue(late)}</span>}
                        </span>
                      </span>
                    </button>
                    {/* Taking somebody off is running the project, and the
                        server says where: `project.member.remove` on its can. */}
                    {Boolean(p.can?.includes('project.member.remove')) && (
                      /* Behind the pointer where there is one; a finger has
                         no hover, so there it stays. */
                      <button
                        data-testid="agent-remove-project"
                        aria-label={W.removeFrom(p.name)}
                        title={W.removeFrom(p.name)}
                        onClick={() => void remove(p.id)}
                        className="mr-2 flex size-8 shrink-0 items-center justify-center rounded-full transition-[opacity,transform] duration-150 ease-[var(--ease-out)] group-focus-within:opacity-100 active:scale-[0.97] mouse:opacity-0 mouse:on-group-hover:opacity-100 mouse:hover:bg-[var(--hover)] text-ink-3"
                      >
                        <Icon name="close" size={14} />
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}
          {offered.length > 0 && (
            /* The projects it would be taken on, and nothing it would be
               refused: no rights to choose, so a press on one is the add. */
            <div className="mt-2 flex">
              <Popover
                shape="bare"
                width={280}
                testId="agent-add-project"
                said={W.addToProject}
                label={
                  <span
                    className="flex h-9 items-center gap-2 rounded-[var(--r-row)] px-2 text-base transition-colors mouse:hover:bg-[var(--hover)] text-accent"
                    style={{ letterSpacing: 'var(--track-body)' }}
                  >
                    <Icon name="plusThin" size={14} />
                    {W.addToProject}
                  </span>
                }
              >
                {(close) => (
                  <div className="flex max-h-[320px] flex-col overflow-y-auto py-1" data-menu data-agent-offered>
                    {offered.map((p) => (
                      <button
                        key={p.id}
                        data-row
                        data-agent-offer={p.id}
                        onClick={() => {
                          close()
                          void add(p.id)
                        }}
                        className="flex w-full shrink-0 items-center gap-3 px-3 text-left text-base text-ink"
                        style={{ height: 'var(--row-h)' }}
                      >
                        <ProjectMark {...markOf(p)} size={20} />
                        <span className="min-w-px flex-1 truncate">{p.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </Popover>
            </div>
          )}
          {said && (
            <p role="alert" className="mt-2 px-3 text-sm text-danger">
              {said}
            </p>
          )}
        </div>

        {/* How it is reached, on a ground of its own, with the picker the
            window that connected it drew — changed here by whoever manages
            it, shown to anybody else. */}
        <div className="mt-5">
          <GroupLabel>{W.reachedHead}</GroupLabel>
          <div className="mt-2 px-4 py-4 bg-panel" data-agent-reach-card style={{ borderRadius: 'var(--r-card)' }}>
            {agent.can_manage && agent.webhook_stopped && (
              <p data-agent-reach-stopped className="mb-4 text-sm leading-5 text-ink-2">
                {W.reachStopped}
              </p>
            )}
            {agent.can_manage ? (
              <ReachEditor agent={agent} onChanged={onChanged} onNewToken={() => setRekeying(true)} />
            ) : (
              <ReachShown r={reachOfRow(agent)} runner={agent.runner} cli={agent.cli ?? 'claude'} />
            )}
          </div>
        </div>

        {/* Read only or full access. */}
        <div className="mt-5" data-agent-access-card>
          <GroupLabel>{W.accessHead}</GroupLabel>
          <div className="mt-2 px-4 py-4 bg-panel" style={{ borderRadius: 'var(--r-card)' }}>
            <AgentAccess agent={agent} onChanged={onChanged} />
          </div>
        </div>

        {/* What Tuff's connector signed in as it, for whoever may take it
            away — its connector, and the owner: seen, and ended one by one. */}
        {agent.can_disconnect && (connections.length > 0 || endSaid) && (
          <div className="mt-5" data-agent-connections>
            <GroupLabel>{W.signedInHead}</GroupLabel>
            <div className="mt-2 flex flex-col bg-panel" style={{ borderRadius: 'var(--r-card)' }}>
              {connections.map((o) => (
                <div key={o.id} data-agent-connection={o.id} className="flex items-center gap-3 py-3 pr-2 pl-4">
                  <span className="flex min-w-px flex-1 flex-col gap-1">
                    <span className="truncate text-base font-medium text-ink">{o.client}</span>
                    <span className="truncate text-sm text-ink-3">{W.signedInBy(o.linked_by_name, since(o.created_at))}</span>
                  </span>
                  <button
                    data-testid="agent-end-connection"
                    aria-label={W.endConnectionOf(o.client)}
                    onClick={() => void endConnection(o.id)}
                    className="shrink-0 rounded-full px-4 text-sm font-medium bg-hover text-ink"
                    style={{ height: 'var(--control-h)' }}
                  >
                    {W.endConnection}
                  </button>
                </div>
              ))}
            </div>
            {endSaid && (
              <p role="alert" className="mt-2 px-3 text-sm text-danger">
                {endSaid}
              </p>
            )}
          </div>
        )}

        {agent.reach === 'mcp' && agent.can_disconnect && (
          <div className="mt-5 flex flex-col">
            <GroupLabel>{W.setUp}</GroupLabel>
            <div className="mt-2 px-4 py-4 bg-panel" data-agent-setup style={{ borderRadius: 'var(--r-card)' }}>
              <McpSteps />
            </div>
          </div>
        )}

        {/* How it runs, for an agent reached by a runner. */}
        {agent.reach === 'runner' && (
          <div className="mt-5" data-agent-runtime-card>
            <GroupLabel>{W.runtimeHead}</GroupLabel>
            <div className="mt-2">
              <Runtime agent={agent} onChanged={onChanged} />
            </div>
          </div>
        )}

        {/* What it may do without asking, last on the page so nothing
            under it moves when its rows arrive. */}
        <Allows agent={agent} onChanged={onChanged} />
      </div>

      {tabs.includes('capabilities') && (
        <div data-agent-panel="capabilities" hidden={shown !== 'capabilities'}>
          <Capabilities agent={agent} />
        </div>
      )}

      {leaving && <Disconnect agent={agent} onClose={() => setLeaving(false)} onGone={onGone} />}
      {rekeying && <NewToken agent={agent} onClose={() => setRekeying(false)} onChanged={() => void onChanged()} />}
    </div>
  )
}

/** The tab with nobody on it yet: what an agent is, and the way to connect one. */
export function NoAgents({ canConnect, onConnect }: { canConnect: boolean; onConnect: () => void }) {
  return (
    <div data-agents-none className="flex max-w-[480px] flex-col items-start gap-3">
      <p className="text-base leading-5 text-ink-2">{W.about}</p>
      {canConnect && (
        <Button tone="primary" data-testid="agent-connect-open" onClick={onConnect}>
          {W.connect}
        </Button>
      )}
    </div>
  )
}

/** The premade faces offered — `OFFERED_FACES`. */
const OFFERED = OFFERED_FACES

/**
 * How its face is, on its page:
 * dozing while it is stopped or its runner is off, working while it
 * says what it is doing, and otherwise neither.
 */
function faceMood(agent: Agent, working: boolean): FaceMood {
  if (agent.stopped || (agent.runner && !agent.runner.on_air)) return 'asleep'
  return working ? 'working' : 'idle'
}

/** A glaze's name, as the swatch says it. */
const GLAZE_SAID: Record<AgentTint, string> = {
  porcelain: W.porcelain,
  graphite: W.graphite,
  red: KIT.red,
  orange: KIT.orange,
  yellow: KIT.yellow,
  green: KIT.green,
  mint: W.mint,
  teal: KIT.teal,
  blue: KIT.blue,
  indigo: KIT.indigo,
  purple: KIT.purple,
  pink: KIT.pink,
}

/**
 * The faces in rows of six, the one worn ringed, and under them the
 * twelve glazes in one row as wide as theirs.
 * Every face is
 * drawn in the glaze chosen, so the row is the preview; with none chosen,
 * each in its own. Picked, the face turns once. No letters among them: a
 * new agent always has a face, and one kept from before with letters or a
 * picture keeps it.
 */
function FacePicker({
  on,
  tint,
  onPick,
  wide = false,
}: {
  on: AgentFace | null
  /** The glaze chosen, or null for each face's own. */
  tint: AgentTint | null
  onPick: (id: AgentFace, tint: AgentTint | null) => void
  /** The add window: the grid's columns further apart, as the window is wider than the popover. */
  wide?: boolean
}) {
  const [turned, setTurned] = useState<{ id: AgentFace; at: number } | null>(null)
  const glaze = tint ?? (on ? AGENT_FACES[on].tint : null)
  /* 32 between columns across the add window, 16 on a phone's, 8 under
     the agent page's popover. */
  const COLUMNS = `grid w-fit grid-cols-[repeat(6,2.5rem)] ${wide ? 'gap-x-4 sm:gap-x-8' : 'gap-2'}`
  const tile = (key: string, pressed: boolean, label: string, child: ReactNode, pick: () => void) => (
    <button
      type="button"
      key={key}
      data-agent-face-pick={key}
      aria-pressed={pressed}
      aria-label={label}
      title={label}
      onClick={pick}
      className="flex size-10 items-center justify-center rounded-full transition-transform duration-150 ease-[var(--ease-out)] active:scale-[0.97]"
      /* Chosen: a faint disc behind it, a gap of the ground, and a ring in
         the ink — white in dark, near-black in light. Not the accent: that
         is the keyboard's focus ring, and the two must not merge. */
      style={
        pressed
          ? { background: 'var(--pick-fill)', boxShadow: '0 0 0 2px var(--picker-ground, var(--chrome)), 0 0 0 4px var(--pick-ring)' }
          : undefined
      }
    >
      {child}
    </button>
  )
  const glazes = (
    /* All twelve in one row, spread across the faces' width so it starts
       and ends with their columns: 24 across the add window, 20 on a
       phone's, 16 under the popover — the sizes at which twelve keep 8
       between them for the ring. Each is pressable a step past its edge. */
    <div role="radiogroup" aria-label={W.glaze} data-agent-glazes className="flex h-8 w-full items-center justify-between">
      {OFFERED_TINTS.map((t) => {
        const chosen = glaze === t
        return (
          <button
            type="button"
            role="radio"
            key={t}
            data-agent-glaze={t}
            aria-checked={chosen}
            aria-label={GLAZE_SAID[t]}
            title={GLAZE_SAID[t]}
            disabled={on === null}
            onClick={() => {
              /* A repaint, not a moment: no turn — only a new face turns. */
              if (on) onPick(on, t)
            }}
            className={`relative shrink-0 rounded-full transition-transform duration-150 ease-[var(--ease-out)] after:absolute after:-inset-x-1 after:-inset-y-2 after:content-[''] active:scale-[0.94] disabled:opacity-40 ${
              wide ? 'size-5 sm:size-6' : 'size-4'
            }`}
            /* Flat, the glaze's own colour — the one its face is made in —
               with a hairline so porcelain shows on white; chosen, the
               faces' ring past a gap of the ground. */
            style={{
              background: TINT_HUES[t],
              boxShadow: chosen
                ? 'inset 0 0 0 1px rgb(0 0 0 / 0.12), 0 0 0 2px var(--picker-ground, var(--chrome)), 0 0 0 4px var(--pick-ring)'
                : 'inset 0 0 0 1px rgb(0 0 0 / 0.12)',
            }}
          />
        )
      })}
    </div>
  )
  return (
    <div className={`flex w-fit flex-col ${wide ? 'gap-5' : 'gap-4'}`}>
      {/* The faces on a grid of six columns of 40, the same gap across, two
          rows of six; the glazes in one row under them, as wide as they are. */}
      <div className={`${COLUMNS} ${wide ? 'gap-y-2' : ''}`} role="group" aria-label={W.avatar}>
        {OFFERED.map((id, i) =>
          tile(
            id,
            on === id,
            W.robot(i + 1),
            <AgentFaceMark
              id={id}
              tint={tint}
              size={40}
              live
              at={i * 1.3}
              full={turned?.id === id}
              moment={turned?.id === id ? { name: 'turn', at: turned.at } : null}
            />,
            () => {
              setTurned({ id, at: Date.now() })
              onPick(id, tint)
            },
          ),
        )}
      </div>
      {/* The glazes: a radio group, each its colour, in the faces' columns.
          Across the add window under a head of their own, as the faces are
          under theirs; the agent page's popover has no heads. */}
      {wide ? <Part title={W.glaze}>{glazes}</Part> : glazes}
    </div>
  )
}

type ConnectProps = {
  projects: Project[]
  onClose: () => void
  onMade: (agentId: string) => void
  /** Something about the agent just made changed from the window — its CLI, picked on this Mac. */
  onChanged?: (() => void) | undefined
}

/** The window that connects one, and then shows, once, what it holds. */
export function ConnectAgent(props: ConnectProps) {
  const f = useConnect(props)
  return (
    <Dialog title={f.title} testId={f.testId} onClose={props.onClose} footer={f.footer} stage={f.stage}>
      {f.body}
    </Dialog>
  )
}

/** What the window holds, apart from the window — also the plus's second tab. */
export function useConnect({ projects, onClose, onMade, onChanged }: ConnectProps): Framed & { made: boolean } {
  /* How it is reached comes first: from where it works, through MCP, or
     called at an address. Named as what it is until they name it —
     several agents may be connected. */
  /* A routine is a webhook of Claude Code's shape. */
  const [reach, setReach] = useState<Reach>('mcp')
  /* The receiver's own key: optional for a webhook, a routine's token. */
  const [key, setKey] = useState('')
  const [name, setName] = useState<string>(W.defaultName)
  const [chosen, setChosen] = useState<string[]>(() => (projects.length === 1 ? [projects[0]!.id] : []))
  const [url, setUrl] = useState('')
  const [find, setFind] = useState('')
  /* Read only or full access. */
  const [readOnly, setReadOnly] = useState(false)
  const [busy, setBusy] = useState(false)
  const [said, setSaid] = useState<string | null>(null)
  const [made, setMade] = useState<{ agent_id: string; token: string; secret?: string; routine?: boolean; runner?: boolean } | null>(null)
  /* A robot to start from, dealt at random so two agents connected one
     after the other are not twins, and the stage is never empty. */
  const [face, setFace] = useState<AgentFace>(() => OFFERED[Math.floor(Math.random() * OFFERED.length)]!)
  const [tint, setTint] = useState<AgentTint | null>(null)
  /* Two steps — how it is reached, then its face and its projects — with
     the agent itself on the stage beside both. */
  const [step, setStep] = useState<'start' | 'face'>('start')
  /* Played once on the stage when it is made. */
  const [moment, setMoment] = useState<{ name: 'spin'; at: number } | null>(null)
  const reached =
    reach === 'mcp' ||
    reach === 'runner' ||
    (reach === 'webhook' && /^https:\/\/\S+$/.test(url.trim()) && (!key.trim() || keyFits(key))) ||
    (reach === 'routine' && ROUTINE_URL.test(url.trim()) && keyFits(key))
  const ready = name.trim().length > 0 && chosen.length > 0 && reached

  async function go() {
    if (!ready || busy) return
    setBusy(true)
    setSaid(null)
    try {
      const r = await api<{ agent_id: string; token: string; secret?: string }>('/agents', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          project_ids: chosen,
          reach: reach === 'mcp' || reach === 'runner' ? reach : 'webhook',
          ...(reach === 'mcp' || reach === 'runner' ? {} : { url: url.trim() }),
          ...(reach === 'routine' ? { shape: 'claude_routine' } : {}),
          ...((reach === 'webhook' || reach === 'routine') && key.trim() ? { authorization: key.trim() } : {}),
          ...(readOnly ? { read_only: true } : {}),
        }),
      })
      /* Its face, once it is there to wear one. A face that does not
         take leaves it its initials, the one case it has letters. */
      const own = tint === AGENT_FACES[face].tint ? null : tint
      await api(`/agents/${r.agent_id}/avatar`, { method: 'PUT', body: JSON.stringify({ preset: face, tint: own }) }).catch(() => null)
      setMoment({ name: 'spin', at: Date.now() })
      setKey('')
      setMade({ ...r, routine: reach === 'routine', runner: reach === 'runner' })
      onMade(r.agent_id)
    } catch (e) {
      setSaid(e instanceof Refused && e.status !== 500 ? e.message : W.couldntConnect)
    } finally {
      setBusy(false)
    }
  }

  const ground = { background: 'var(--sunken)', color: 'var(--ink)' }
  const stage = (
    <AgentStage face={face} tint={tint} name={name} setName={setName} cluster={!made && step === 'start'} moment={moment} locked={!!made} />
  )
  if (made) {
    return {
      made: true,
      title: W.ready(name.trim()),
      testId: 'agent-made',
      stage,
      footer: (
        <div className="flex flex-1 justify-end">
          <Button tone="primary" onClick={onClose}>
            {W.done}
          </Button>
        </div>
      ),
      body: (
        <div className="flex flex-col gap-3 px-4 pt-2 pb-4 text-sm">
          <p className="leading-5 text-ink-3">
            {made.routine ? K.routineMade : made.runner ? W.runnerCopyToken : made.secret ? W.copyBoth : W.copyToken}
          </p>
          {(
            [
              [W.token, made.token, 'agent-token'],
              ...(made.secret && !made.routine ? ([[W.secret, made.secret, 'agent-secret']] as const) : []),
            ] as const
          ).map(([label, value, id]) => (
            <div key={id} className="flex flex-col gap-1">
              <span className="text-ink-3">{label}</span>
              <code data-testid={id} className="block break-all select-all rounded-[var(--r-row)] p-3" style={ground}>
                {value}
              </code>
            </div>
          ))}
          {/* Through MCP: what to give the agent they run, with its token. */}
          {!made.secret && !made.routine && !made.runner && <McpSteps token={made.token} />}
          {/* By a runner: the command that starts it, with its token. */}
          {made.runner && (
            <RunnerWithToken agentId={made.agent_id} name={name.trim()} token={made.token} cli="claude" onCliChanged={onChanged} />
          )}
        </div>
      ),
    }
  }
  const q = find.trim().toLowerCase()
  const shown = projects.filter((p) => chosen.includes(p.id) || !q || p.name.toLowerCase().includes(q))
  const reachNeeds = (
    /* What the chosen way needs, with the other three drawn unseen in the
       same cell: the cell is as tall as the tallest, so choosing one never
       changes the step's height. */
    <div className="grid">
      {(['mcp', 'webhook', 'routine', 'runner'] as const).map((r) => (
        <div
          key={r}
          className="col-start-1 row-start-1 flex flex-col gap-3"
          style={r === reach ? undefined : { visibility: 'hidden' }}
          aria-hidden={r === reach ? undefined : true}
          inert={r === reach ? undefined : true}
        >
          <ReachNeeds r={r} live={r === reach} url={url} setUrl={setUrl} keyValue={key} setKey={setKey} />
        </div>
      ))}
    </div>
  )
  /* Both steps are drawn, the one not shown out of sight and out of reach:
     what was typed on one stays while the other is looked at. */
  const layer = (s: 'start' | 'face', node: React.ReactNode) => (
    <div
      data-connect-step={s}
      className="[grid-area:1/1] flex min-w-0 flex-col gap-5"
      {...(s === step ? {} : { inert: true, 'aria-hidden': true, style: { visibility: 'hidden' as const } })}
    >
      {node}
    </div>
  )
  return {
    made: false,
    title: W.connect,
    testId: 'agent-connect',
    stage,
    footer:
      step === 'start' ? (
        <div className="flex flex-1 items-center justify-between gap-2">
          <button onClick={onClose} className="h-8 px-3 text-base font-medium text-ink-2">
            {MORE.cancel}
          </button>
          <Button tone="primary" data-testid="agent-connect-next" disabled={!reached} onClick={() => setStep('face')}>
            {W.next}
          </Button>
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-between gap-2">
          <button data-testid="agent-connect-back" onClick={() => setStep('start')} className="h-8 px-3 text-base font-medium text-ink-2">
            {W.back}
          </button>
          <Button tone="primary" data-testid="agent-connect-go" disabled={!ready || busy} onClick={() => void go()}>
            {busy ? W.connecting : W.connectShort}
          </Button>
        </div>
      ),
    body: (
      <form
        className="grid px-4 pt-2 pb-4"
        onSubmit={(e) => {
          e.preventDefault()
          if (step === 'start') {
            if (reached) setStep('face')
          } else void go()
        }}
      >
        {layer(
          'start',
          <>
            {/* No step header: the step's question is its first part's,
                as "Avatar" is the second's, and Back and Continue say
                where in the two it is. */}
            <Part title={W.reachedHead} hint={W.stepStartLine}>
              <ReachPicker
                row
                value={reach}
                onChange={(r) => {
                  setReach(r)
                  setUrl('')
                  setKey('')
                }}
              />
            </Part>
            {reachNeeds}
          </>,
        )}
        {layer(
          'face',
          <>
            <Part title={W.avatar}>
              <FacePicker
                wide
                on={face}
                tint={tint}
                onPick={(id, t) => {
                  setFace(id)
                  setTint(t)
                }}
              />
            </Part>

            <Part title={W.projects}>
              {/* As the invitation lists them: each with its mark, in a box
                  that scrolls, narrowed by a field when there are many. */}
              {projects.length > 8 && (
                <input
                  {...findField}
                  aria-label={W.findProject}
                  placeholder={W.findProject}
                  value={find}
                  onChange={(e) => setFind(e.target.value)}
                  className="h-8 rounded-full px-3 text-base outline-none placeholder:text-[var(--ink-3)]"
                  style={ground}
                />
              )}
              <div className="flex max-h-[240px] flex-col overflow-y-auto rounded-[var(--r-row)] bg-sunken">
                {shown.map((p) => {
                  const on = chosen.includes(p.id)
                  return (
                    <button
                      type="button"
                      key={p.id}
                      data-agent-project={p.id}
                      aria-pressed={on}
                      onClick={() => setChosen((was) => (on ? was.filter((x) => x !== p.id) : [...was, p.id]))}
                      className="flex h-10 shrink-0 items-center gap-3 px-3 text-left text-base mouse:hover:bg-[var(--hover)] text-ink"
                    >
                      <ProjectMark {...markOf(p)} size={20} />
                      <span className="min-w-px flex-1 truncate">{p.name}</span>
                      <span
                        className="flex size-5 shrink-0 items-center justify-center rounded-full"
                        style={
                          on ? { background: 'var(--accent)', color: 'var(--on-accent)' } : { boxShadow: 'inset 0 0 0 1px var(--ink-3)' }
                        }
                      >
                        {on && <Icon name="check" size={12} />}
                      </span>
                    </button>
                  )
                })}
              </div>
            </Part>

            {/* Access as a settings row: "Full access" and what it means,
                and a switch — on, it may change things; off, it only reads.
                The a choice over two segments; the request
                is the same `read_only` either way. The whole row is the
                label, so pressing the words turns it too. */}
            <label
              data-agent-connect-access={readOnly ? 'read' : 'full'}
              className="flex cursor-pointer items-center gap-4 rounded-[var(--r-card)] bg-sunken py-3 pr-4 pl-3"
            >
              <span className="flex min-w-px flex-1 flex-col gap-1">
                <span className="text-sm text-ink">{W.fullAccess}</span>
                <span className="text-sm leading-5 text-ink-3">{W.fullAccessLine}</span>
              </span>
              <Switch on={!readOnly} onChange={(on) => setReadOnly(!on)} testId="agent-connect-access" said={W.fullAccess} />
            </label>
          </>,
        )}
        {said && (
          <p role="alert" data-testid="agent-said" className="mt-4 text-sm text-danger">
            {said}
          </p>
        )}
        <button type="submit" hidden />
      </form>
    ),
  }
}

/**
 * What one way of reaching it asks for in the connect window. Drawn for
 * all three, the two not chosen unseen and without their test ids, so the
 * window keeps one height.
 */
function ReachNeeds({
  r,
  live,
  url,
  setUrl,
  keyValue,
  setKey,
}: {
  r: Reach
  live: boolean
  url: string
  setUrl: (v: string) => void
  keyValue: string
  setKey: (v: string) => void
}) {
  const input = 'h-10 rounded-[var(--r-row)] px-3 text-base outline-none placeholder:text-[var(--ink-3)] bg-sunken text-ink'
  const id = (name: string) => (live ? name : undefined)
  if (r === 'mcp' || r === 'runner') {
    /* What happens after Connect, in a box that ends at its last step
       (the author: no empty box under it). The slot the other ways'
       fields take is still kept below it, so the window keeps its
       height; the step's body takes the slack, not the box. A runner's
       the same, with its own steps. */
    const runner = r === 'runner'
    return (
      <div
        data-agent-mcp-how={live && !runner ? '' : undefined}
        data-agent-runner-how={live && runner ? '' : undefined}
        className="flex flex-col gap-4 rounded-[var(--r-card)] bg-sunken p-4"
      >
        {/* What it works with, beside what this is: the three clients the
            setup after Connect is written for. */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-ink-2">{runner ? W.runnerHow : W.mcpHow}</span>
          <span className="flex items-center gap-2">
            {CLIENTS.filter((c) => c.client !== 'other' && (!runner || c.client !== 'cursor')).map((c) => (
              <span
                key={c.client}
                className="flex h-6 items-center rounded-full px-2 text-sm text-ink-2"
                style={{ background: 'var(--track)' }}
              >
                {c.name}
              </span>
            ))}
          </span>
        </div>
        <ol className="flex flex-col gap-3">
          {(
            (runner
              ? [
                  [W.runnerStepConnect, W.runnerStepToken],
                  [W.runnerStepRunHead, W.runnerStepRun],
                  [W.runnerStepGiveHead, W.runnerStepGive],
                ]
              : [
                  [W.mcpStepConnect, W.mcpStepToken],
                  [W.mcpStepServerHead, W.mcpStepServer],
                  [W.mcpStepRunHead, W.mcpStepRun],
                ]) as readonly (readonly [string, string])[]
          ).map(([head, line], i) => (
            <li key={head} className="flex items-start gap-3">
              <span
                aria-hidden
                className="flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-medium"
                style={{ background: 'var(--track)', color: 'var(--ink-2)' }}
              >
                {i + 1}
              </span>
              <span className="flex min-w-px flex-col">
                <span className="text-sm leading-5 font-medium text-ink">{head}</span>
                <span className="text-sm leading-5 text-ink-3">{line}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    )
  }
  return (
    <>
      <Part title={r === 'routine' ? K.routineUrl : W.webhook} hint={r === 'routine' ? K.routineUrlHint : W.webhookHint}>
        <input
          data-testid={id('agent-url')}
          {...urlField}
          aria-label={r === 'routine' ? K.routineUrl : W.webhook}
          placeholder={r === 'routine' ? 'https://api.anthropic.com/v1/claude_code/routines/…/fire' : 'https://'}
          value={live ? url : ''}
          onChange={(e) => setUrl(e.target.value)}
          className={input}
        />
      </Part>
      {/* The receiver's own key — a routine's token, or what a receiver
          like n8n or a bot's gateway asks for. Never shown again. */}
      <Part title={r === 'routine' ? K.routineToken : K.head} hint={r === 'routine' ? K.routineTokenHint : K.hint}>
        <SecretInput
          data-testid={id('agent-key-value')}
          maxLength={1024}
          aria-label={r === 'routine' ? K.routineToken : K.head}
          placeholder={K.placeholder}
          value={live ? keyValue : ''}
          onChange={(e) => setKey(e.target.value)}
          className={input}
        />
      </Part>
      {r === 'routine' && (
        /* Whose rights it works with, said where it is chosen. */
        <p data-testid={id('agent-routine-rights')} className="text-sm leading-5 text-ink-2">
          {K.routineRights}
        </p>
      )}
    </>
  )
}

/** A part of the window: what it asks, and a line on it — as the invitation's. */
function Part({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-1">
        <span className="text-sm font-medium text-ink-2">{title}</span>
        {hint && <span className="text-sm leading-5 text-ink-3">{hint}</span>}
      </div>
      {children}
    </div>
  )
}

/** Asked first: it comes off its work at once. */
function Disconnect({ agent, onClose, onGone }: { agent: Agent; onClose: () => void; onGone: () => void }) {
  const [said, setSaid] = useState<string | null>(null)
  return (
    <Dialog
      title={W.disconnectName(agent.name)}
      testId="agent-disconnect-dialog"
      onClose={onClose}
      footer={
        <div className="flex flex-1 items-center justify-end gap-2">
          <button onClick={onClose} className="h-8 px-3 text-base font-medium text-ink-2">
            {MORE.cancel}
          </button>
          <Button
            tone="danger"
            data-testid="agent-disconnect-go"
            onClick={async () => {
              try {
                await api(`/agents/${agent.actor_id}`, { method: 'DELETE' })
                onGone()
                onClose()
              } catch {
                setSaid(W.couldntDisconnect)
              }
            }}
          >
            {W.disconnect}
          </Button>
        </div>
      }
    >
      <p className="px-4 pt-2 pb-4 text-base leading-5" style={{ color: said ? 'var(--danger)' : 'var(--ink-2)' }}>
        {said ?? W.disconnectSays}
      </p>
    </Dialog>
  )
}

/**
 * A new token, asked first: the agent stops working with the old one at
 * once. Then shown once, as connecting shows it.
 */
function NewToken({ agent, onClose, onChanged }: { agent: Agent; onClose: () => void; onChanged: () => void }) {
  const [said, setSaid] = useState<string | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  return (
    <Dialog
      title={token ? W.newTokenFor(agent.name) : W.newTokenAsk(agent.name)}
      testId="agent-new-token-dialog"
      onClose={onClose}
      footer={
        <div className="flex flex-1 items-center justify-end gap-2">
          {token ? (
            <Button tone="primary" onClick={onClose}>
              {W.done}
            </Button>
          ) : (
            <>
              <button onClick={onClose} className="h-8 px-3 text-base font-medium text-ink-2">
                {MORE.cancel}
              </button>
              <Button
                tone="primary"
                data-testid="agent-new-token-go"
                disabled={busy}
                onClick={async () => {
                  setBusy(true)
                  try {
                    setToken((await api<{ token: string }>(`/agents/${agent.actor_id}/token`, { method: 'POST' })).token)
                  } catch {
                    setSaid(W.couldntNewToken)
                  } finally {
                    setBusy(false)
                  }
                }}
              >
                {W.newTokenGo}
              </Button>
            </>
          )}
        </div>
      }
    >
      {token ? (
        <div className="flex flex-col gap-3 px-4 pt-2 pb-4 text-sm">
          <p className="leading-5 text-ink-3">{W.copyToken}</p>
          <code
            data-testid="agent-token"
            className="block break-all select-all rounded-[var(--r-row)] p-3"
            style={{ background: 'var(--sunken)', color: 'var(--ink)' }}
          >
            {token}
          </code>
          {agent.reach === 'mcp' && <McpSteps token={token} />}
          {/* A runner's new token: the commands with it, and on a Mac in the app, the press that runs it there. */}
          {agent.reach === 'runner' && (
            <RunnerWithToken
              agentId={agent.actor_id}
              name={agent.name}
              token={token}
              cli={agent.cli ?? 'claude'}
              onCliChanged={onChanged}
            />
          )}
        </div>
      ) : (
        <p className="px-4 pt-2 pb-4 text-base leading-5" style={{ color: said ? 'var(--danger)' : 'var(--ink-2)' }}>
          {said ?? W.newTokenSays}
        </p>
      )}
    </Dialog>
  )
}

/**
 * Allowed without asking. The standing
 * approvals the reader may take back (the server reads no others), each
 * with Take back; and in one line what Tuff holds: the runner refuses the
 * irreversible kinds until approved, and any other agent's own setup is
 * what obeys an approval. Opened on the last answer, so the rows are there
 * when the page is.
 */
/**
 * Its switch to push, merge and delete branches without asking — the first
 * row of Allowed without asking, for an agent reached by runner.
 * Everybody who reads the page sees which way
 * it is; the switch moves for whoever the server says may move it. On
 * asks first, in a window that says what it allows; off is one press.
 * Either moves at once and goes back if the server refuses.
 */
function GitWithoutAsking({
  agent,
  on,
  setOn,
  onChanged,
}: {
  agent: Agent_
  on: boolean
  setOn: (on: boolean) => void
  onChanged: () => Promise<void>
}) {
  const [failed, setFailed] = useState(false)
  const [asking, setAsking] = useState(false)
  const may = on ? agent.can_git_without_asking_off === true : agent.can_git_without_asking === true
  async function flip(to: boolean) {
    if (to === on) return
    setFailed(false)
    setOn(to)
    try {
      await api(`/agents/${agent.actor_id}/git-without-asking`, { method: 'PUT', body: JSON.stringify({ on: to }) })
    } catch {
      setOn(!to)
      setFailed(true)
    }
    await onChanged()
  }
  return (
    <div className="flex flex-col gap-1 py-3 pr-4 pl-4" data-agent-git-without-asking={on ? 'on' : 'off'}>
      <div className="flex min-h-8 items-center gap-3">
        <span className="min-w-px flex-1 text-base text-ink">{W.gitWithoutAsking}</span>
        <Switch
          on={on}
          onChange={(to) => (to ? setAsking(true) : void flip(false))}
          testId="agent-git-without-asking"
          said={W.gitWithoutAsking}
          disabled={!may}
        />
      </div>
      <p className="text-sm leading-5 text-ink-3">
        {W.gitWithoutAskingHint}
        {!may && ` ${W.gitWithoutAskingWho(agent.created_by_name)}`}
      </p>
      {failed && (
        <p role="alert" className="text-sm text-danger">
          {W.gitWithoutAskingFailed}
        </p>
      )}
      {asking && (
        <Dialog
          title={W.gitWithoutAskingAsk(agent.name)}
          testId="agent-git-without-asking-dialog"
          onClose={() => setAsking(false)}
          footer={
            <div className="flex flex-1 items-center justify-end gap-2">
              <button onClick={() => setAsking(false)} className="h-8 px-3 text-base font-medium text-ink-2">
                {MORE.cancel}
              </button>
              <Button
                tone="primary"
                data-testid="agent-git-without-asking-go"
                onClick={() => {
                  setAsking(false)
                  void flip(true)
                }}
              >
                {W.gitWithoutAskingGo}
              </Button>
            </div>
          }
        >
          <p className="px-4 pt-2 pb-4 text-base leading-5 text-ink-2">{W.gitWithoutAskingSays}</p>
        </Dialog>
      )}
    </div>
  )
}

function Allows({ agent, onChanged }: { agent: Agent_; onChanged: () => Promise<void> }) {
  const agentId = agent.actor_id
  const runner = agent.reach === 'runner'
  /* The switch's own state, here so the line under the card follows it at once. */
  const saved = agent.git_without_asking === true
  const [unheld, setUnheld] = useState(saved)
  useEffect(() => setUnheld(saved), [saved])
  const key = `allows:${agentId}`
  const [rows, setRows] = useState<AgentAllow[] | null>(() => recall<AgentAllow[]>(key))
  const [gone, setGone] = useState<string[]>([])
  const [said, setSaid] = useState<string | null>(null)
  useEffect(() => {
    let live = true
    api<{ allows: AgentAllow[] }>(`/agents/${agentId}/allows`)
      .then((r) => {
        if (live) setRows(remember(key, r.allows))
      })
      .catch(() => {
        if (live) setRows((had) => had ?? [])
      })
    return () => {
      live = false
    }
  }, [agentId, key])
  async function takeBack(id: string) {
    setSaid(null)
    setGone((was) => [...was, id])
    try {
      await api(`/agents/${agentId}/allows/${id}`, { method: 'DELETE' })
      setRows((had) =>
        remember(
          key,
          (had ?? []).filter((r) => r.id !== id),
        ),
      )
    } catch {
      setGone((was) => was.filter((x) => x !== id))
      setSaid(W.couldntTakeBack)
    }
  }
  /* Drawn once it has its rows — last on the page, so nothing under it
     moves when it comes — and whole: never a frame that fills. */
  if (rows === null) return null
  const shown = rows.filter((r) => !gone.includes(r.id))
  return (
    <div className="mt-5" data-agent-allows>
      <GroupLabel>{W.allowsHead}</GroupLabel>
      <div className="mt-2 flex flex-col bg-panel" style={{ borderRadius: 'var(--r-card)' }}>
        {runner && <GitWithoutAsking agent={agent} on={unheld} setOn={setUnheld} onChanged={onChanged} />}
        {shown.map((r) => (
          <div key={r.id} data-agent-allow={r.id} className="flex items-center gap-3 py-3 pr-2 pl-4">
            <span className="flex min-w-px flex-1 flex-col gap-1">
              <code className="truncate text-base text-ink">{r.kind}</code>
              <span className="truncate text-sm text-ink-3">{W.allowsBy(r.project_name, r.made_by_name ?? '—', since(r.made_at))}</span>
            </span>
            <button
              type="button"
              data-testid="agent-allow-take-back"
              aria-label={W.allowsTakeBackOf(r.kind)}
              onClick={() => void takeBack(r.id)}
              className="shrink-0 rounded-full px-4 text-sm font-medium bg-hover text-ink"
              style={{ height: 'var(--control-h)' }}
            >
              {W.allowsTakeBack}
            </button>
          </div>
        ))}
        <p className="px-4 py-3 text-sm leading-5 text-ink-3">
          {shown.length === 0 && <span className={runner && unheld ? 'block' : 'block pb-1'}>{W.allowsNone}</span>}
          {/* With the switch on its runner refuses none of the three: that line would not be true. */}
          {runner ? (unheld ? null : W.holdsRunner) : W.holdsNot}
        </p>
      </div>
      {said && (
        <p role="alert" className="mt-2 px-3 text-sm text-danger">
          {said}
        </p>
      )}
    </div>
  )
}

import { useCallback, useEffect, useRef, useState } from 'react'
import { AGENT_CONCURRENCY_MOST, AGENT_INSTRUCTIONS_MOST, AGENT_MODEL, type RunnerPresence } from '@tracker/shared-schema'
import { ahead, known } from '../data/ahead.js'
import { AGENTS as W } from '../words/agents.js'
import { api } from '../data/api.js'
import { cliName } from '../data/clis.js'
import { edition } from '../edition.jsx'
import { Avatar, GroupLabel, Hairline, Panel, Segments, Select, findField, notALogin } from './kit.jsx'
import { Line } from './account/line.jsx'
import { Icon } from './glyphs.jsx'
import { ProjectMark, markOf } from './icons.jsx'
import { INSTALL, cliOffers, installHelp, reinstall } from './agentCli.js'

/**
 * An agent's settings: its page
 * in tabs, the people it takes work from when it takes it from chosen
 * people, what it is for, how it runs, and what its CLIs have on the
 * machine. Everything here reads the agents' list the page already holds,
 * so a tab opens whole, with nothing to wait for.
 */

/** The tabs of an agent's page, in order; `overview` is the address without one. */
export const AGENT_TABS = ['overview', 'settings', 'capabilities'] as const
export type AgentTab = (typeof AGENT_TABS)[number]

/** What the page's settings read of an agent. */
export type AgentSettingsRow = {
  actor_id: string
  reach: string
  can_manage: boolean
  created_by: string
  created_by_name: string
  chosen_people?: { actor_id: string; name: string }[]
  description?: string | null
  instructions?: string | null
  cli?: string
  model?: string | null
  thinking?: string | null
  concurrency?: number
  runner?: RunnerPresence | null
  /** `agent.remove`: the owner too — may make it read only. */
  can_disconnect?: boolean
  /** Whether every token of it only reads. */
  read_only?: boolean
  /** Its memory on each of its projects the reader can read. */
  memory?: { project_id: string; id: string; number: number; name: string }[]
}

/** The tabs this reader sees: Capabilities only for a runner agent its manager opens. */
export function tabsOf(agent: Pick<AgentSettingsRow, 'reach' | 'can_manage'>): AgentTab[] {
  return agent.reach === 'runner' && agent.can_manage ? ['overview', 'settings', 'capabilities'] : ['overview', 'settings']
}

/** The tab an address asks for, or Overview where it names one this reader does not have. */
export const tabShown = (asked: string | undefined, tabs: readonly AgentTab[]): AgentTab =>
  (tabs as readonly string[]).includes(asked ?? '') ? (asked as AgentTab) : 'overview'

/** The tabs, under the head: a segmented control, one height whichever is open. */
export function AgentTabs({ tabs, value, onPick }: { tabs: readonly AgentTab[]; value: AgentTab; onPick: (t: AgentTab) => void }) {
  const label = { overview: W.tabOverview, settings: W.tabSettings, capabilities: W.tabCapabilities }
  return (
    <nav aria-label={W.tabs} className="mt-5 flex" data-agent-tabs>
      <Segments
        items={tabs.map((t) => ({ key: t, label: label[t], testId: `agent-tab-${t}`, attrs: { 'data-agent-tab': t } }))}
        value={value}
        onPick={onPick}
      />
    </nav>
  )
}

/* ----------------------------------------------------------------- access */

/**
 * Read only or full access. Whoever
 * connected it switches either way; the owner may make it read only and
 * not give full access back (taking away hands nothing over); anybody else
 * reads which it is. Moved before the server answers, and put back if it
 * refuses. One height whichever is shown.
 */
export function AgentAccess({ agent, onChanged }: { agent: AgentSettingsRow; onChanged: () => Promise<void> }) {
  const said = agent.read_only === true
  const [reads, setReads] = useState(said)
  const [failed, setFailed] = useState(false)
  useEffect(() => setReads(said), [said])
  async function choose(to: boolean) {
    if (to === reads) return
    setFailed(false)
    setReads(to)
    try {
      await api(`/agents/${agent.actor_id}/access`, { method: 'PUT', body: JSON.stringify({ read_only: to }) })
    } catch {
      setReads(!to)
      setFailed(true)
    }
    await onChanged()
  }
  const key = reads ? 'read' : 'full'
  return (
    <div className="flex flex-col gap-3" data-agent-access={key}>
      {agent.can_manage ? (
        <div className="flex">
          <Segments
            items={[
              { key: 'full', label: W.fullAccess, testId: 'agent-access-full' },
              { key: 'read', label: W.readOnly, testId: 'agent-access-read' },
            ]}
            value={key}
            onPick={(k) => void choose(k === 'read')}
          />
        </div>
      ) : (
        <div className="flex min-h-8 items-center justify-between gap-3">
          <span className="text-base font-medium text-ink" data-testid="agent-access-shown">
            {reads ? W.readOnly : W.fullAccess}
          </span>
          {agent.can_disconnect && !reads && (
            <button
              type="button"
              data-testid="agent-make-read-only"
              onClick={() => void choose(true)}
              className="h-8 shrink-0 rounded-full px-4 text-sm font-medium bg-hover text-ink transition-transform active:scale-[0.97]"
            >
              {W.makeReadOnly}
            </button>
          )}
        </div>
      )}
      <p className="text-sm leading-5 text-ink-3">
        {reads ? W.readOnlyHint : W.fullAccessHint}
        {!agent.can_manage && agent.can_disconnect && reads && ` ${W.onlyConnectorWidens(agent.created_by_name)}`}
      </p>
      {failed && (
        <p role="alert" className="text-sm text-danger">
          {W.accessFailed}
        </p>
      )}
    </div>
  )
}

/* ------------------------------------------------------------ description */

/**
 * What it is for, under the head on Overview: a field for whoever manages
 * it, kept on leaving it or Enter; a line for anybody else, and nothing
 * when there is none. One height either way, so saving moves nothing.
 */
export function Description({ agent, onChanged }: { agent: AgentSettingsRow; onChanged: () => Promise<void> }) {
  const said = agent.description ?? ''
  const [text, setText] = useState(said)
  useEffect(() => setText(said), [said])
  const [failed, setFailed] = useState(false)
  if (!agent.can_manage) {
    return said ? (
      <p data-agent-description className="mt-4 text-base leading-6 text-ink-2">
        {said}
      </p>
    ) : null
  }
  async function save(to: string) {
    const next = to.trim()
    if (next === said) return setText(said)
    setFailed(false)
    try {
      await api(`/agents/${agent.actor_id}`, { method: 'PATCH', body: JSON.stringify({ description: next || null }) })
    } catch {
      setText(said)
      setFailed(true)
    }
    await onChanged()
  }
  return (
    <div className="mt-4 flex flex-col gap-1">
      <input
        {...notALogin}
        data-testid="agent-description"
        aria-label={W.descriptionLabel}
        placeholder={W.descriptionPlaceholder}
        value={text}
        maxLength={255}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
          if (e.key === 'Escape') {
            setText(said)
            requestAnimationFrame(() => (document.activeElement as HTMLElement | null)?.blur())
          }
        }}
        onBlur={(e) => void save(e.target.value)}
        className="h-8 rounded-[var(--r-row)] bg-transparent px-2 text-base text-ink-2 outline-none placeholder:text-[var(--ink-3)] focus:bg-[var(--sunken)] mouse:hover:bg-[var(--hover)]"
      />
      {failed && (
        <p role="alert" className="text-sm leading-5 text-danger">
          {W.couldntSaveDescription}
        </p>
      )}
    </div>
  )
}

/* ----------------------------------------------------------- instructions */

/**
 * How it works, the first block of Settings.
 * A field of eight lines for whoever manages it, which
 * scrolls inside itself rather than growing, kept when it is left; Escape
 * puts back what was there. Anybody else reads them as they were written.
 */
export function Instructions({ agent, onChanged }: { agent: AgentSettingsRow; onChanged: () => Promise<void> }) {
  const said = agent.instructions ?? ''
  const [text, setText] = useState(said)
  useEffect(() => setText(said), [said])
  const [failed, setFailed] = useState(false)
  async function save(to: string) {
    const next = to.trim()
    if (next === said) return
    setFailed(false)
    try {
      await api(`/agents/${agent.actor_id}`, { method: 'PATCH', body: JSON.stringify({ instructions: next || null }) })
    } catch {
      setText(said)
      setFailed(true)
    }
    await onChanged()
  }
  return (
    <div className="mt-5" data-agent-instructions>
      <GroupLabel>{W.instructionsHead}</GroupLabel>
      <div className="mt-2 px-4 py-4 bg-panel" style={{ borderRadius: 'var(--r-card)' }}>
        {agent.can_manage ? (
          <textarea
            {...notALogin}
            data-testid="agent-instructions"
            aria-label={W.instructionsHead}
            placeholder={W.instructionsPlaceholder}
            value={text}
            maxLength={AGENT_INSTRUCTIONS_MOST}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setText(said)
                requestAnimationFrame(() => (document.activeElement as HTMLElement | null)?.blur())
              }
            }}
            onBlur={(e) => void save(e.target.value)}
            className="block h-52 w-full resize-none rounded-[var(--r-row)] bg-[var(--sunken)] px-3 py-2 text-base leading-6 text-ink outline-none placeholder:text-[var(--ink-3)]"
          />
        ) : said ? (
          <p data-agent-instructions-shown className="whitespace-pre-wrap text-base leading-6 text-ink-2">
            {said}
          </p>
        ) : (
          <p className="text-base leading-6 text-ink-3">{W.noInstructions}</p>
        )}
        {agent.can_manage && <p className="mt-2 text-sm leading-5 text-ink-3">{W.instructionsHint}</p>}
        {failed && (
          <p role="alert" className="mt-2 text-sm leading-5 text-danger">
            {W.couldntSaveInstructions}
          </p>
        )}
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------- memory */

/** A project as the memory block draws it: its mark and its name. */
type MemoryProject = Parameters<typeof markOf>[0] & { id: string; name: string }

/**
 * Its memory, under Instructions. A row for
 * each of its projects the reader is on: the project, and its memory there
 * to open, or None yet. Read from the agents' list the page already holds,
 * so it opens whole; the agent writes the documents, nobody here does.
 */
export function Memory({
  agent,
  projects,
  onOpen,
}: {
  agent: AgentSettingsRow
  projects: MemoryProject[]
  onOpen: (projectId: string, fileId: string) => void
}) {
  const kept = agent.memory ?? []
  return (
    <div className="mt-5" data-agent-memory>
      <GroupLabel>{W.memoryHead}</GroupLabel>
      <div className="mt-2 px-4 py-4 bg-panel" style={{ borderRadius: 'var(--r-card)' }}>
        {projects.length === 0 ? (
          <p className="text-base leading-6 text-ink-3">{W.memoryNoProjects}</p>
        ) : (
          <div className="flex flex-col gap-1">
            {projects.map((p) => {
              const doc = kept.find((m) => m.project_id === p.id)
              return (
                <div key={p.id} className="flex h-9 min-w-px items-center gap-3" data-agent-memory-row={p.id}>
                  <ProjectMark {...markOf(p)} size={20} />
                  <span className="min-w-px flex-1 truncate text-base text-ink">{p.name}</span>
                  {doc ? (
                    <button
                      data-agent-memory-doc={doc.id}
                      aria-label={W.memoryOpen(doc.name)}
                      title={doc.name}
                      onClick={() => onOpen(p.id, doc.id)}
                      className="flex h-8 min-w-0 max-w-[60%] shrink items-center gap-2 rounded-[var(--r-row)] px-2 text-base text-accent transition-colors mouse:hover:bg-[var(--hover)]"
                    >
                      <Icon name="doc" size={16} />
                      <span className="min-w-0 truncate">{doc.name}</span>
                    </button>
                  ) : (
                    <span className="shrink-0 px-2 text-base text-ink-3" data-agent-memory-none>
                      {W.memoryNone}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        )}
        <p className="mt-2 text-sm leading-5 text-ink-3">{W.memoryHint}</p>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------- chosen people */

type Member = { actor_id: string; name: string; avatar_url?: string | null; agent?: boolean }

/** Who it takes work from, by name, its connector first — the card's line: *Yuri, Sam and Ana*. */
export function chosenNames(
  agent: Pick<AgentSettingsRow, 'created_by' | 'created_by_name'>,
  picked: readonly { actor_id: string; name: string }[],
) {
  return [agent.created_by_name, ...picked.filter((p) => p.actor_id !== agent.created_by).map((p) => p.name)]
}

/**
 * The people on the agent's projects, read from each project's members and
 * kept from the last time: the picker opens on them, and the answer
 * replaces them in place. People only — an agent picked would be a door
 * for whoever may give it work.
 */
function useOnItsProjects(agent: AgentSettingsRow & { project_ids: string[] }): Member[] {
  const read = useCallback(
    () => agent.project_ids.flatMap((id) => known<{ members: Member[] }>(`/projects/${id}/members`)?.members ?? []),
    [agent.project_ids],
  )
  const [members, setMembers] = useState<Member[]>(read)
  useEffect(() => {
    let on = true
    void Promise.all(agent.project_ids.map((id) => ahead<{ members: Member[] }>(`/projects/${id}/members`).catch(() => null))).then(() => {
      if (on) setMembers(read())
    })
    return () => {
      on = false
    }
  }, [agent.project_ids, read])
  const seen = new Set<string>()
  return members
    .filter((m) => !m.agent && m.actor_id !== agent.actor_id && m.actor_id !== agent.created_by)
    .filter((m) => (seen.has(m.actor_id) ? false : (seen.add(m.actor_id), true)))
    .sort((a, b) => a.name.localeCompare(b.name))
}

/**
 * The picker under Chosen people, for whoever manages it, in the shape of
 * a document's chosen people: find, tick. Its connector is first, ticked,
 * and cannot be unticked — it never stops taking work from them. A tick
 * moves at once; `onPick` says the whole list.
 */
export function ChosenPeople({
  agent,
  ids,
  onPick,
  failed,
}: {
  agent: AgentSettingsRow & { project_ids: string[] }
  ids: readonly string[]
  /** The whole list after a tick, and the names of the people it could hold. */
  onPick: (next: string[], named: readonly Member[]) => void
  failed: boolean
}) {
  const [find, setFind] = useState('')
  const members = useOnItsProjects(agent)
  /* Somebody picked who is no longer on its projects is not offered, and
     not counted: the server reads the rows each time. */
  const q = find.trim().toLowerCase()
  const found = members.filter((m) => m.name.toLowerCase().includes(q))
  const showConnector = agent.created_by_name.toLowerCase().includes(q)
  const row = 'flex h-10 w-full items-center gap-3 px-3 text-left'
  return (
    <div className="flex flex-col gap-2" data-agent-chosen>
      <input
        {...findField}
        data-testid="agent-chosen-find"
        aria-label={W.chosenFind}
        placeholder={W.chosenFind}
        value={find}
        onChange={(e) => setFind(e.target.value)}
        className="h-8 w-full rounded-[var(--r-tile)] bg-[var(--surface)] px-2 text-sm text-ink outline-none placeholder:text-[var(--ink-3)]"
      />
      <div className="flex max-h-[240px] flex-col overflow-y-auto rounded-[var(--r-tile)] bg-[var(--surface)] py-1">
        {showConnector && (
          <div className={row} data-agent-chosen-person={agent.created_by} data-always>
            <Avatar id={agent.created_by} name={agent.created_by_name} size={20} />
            <span className="min-w-px flex-1 truncate text-base text-ink">{agent.created_by_name}</span>
            <span className="shrink-0 text-sm text-ink-3">{W.chosenAlways}</span>
            <Tick on disabled />
          </div>
        )}
        {found.map((m) => {
          const on = ids.includes(m.actor_id)
          return (
            <button
              key={m.actor_id}
              type="button"
              role="checkbox"
              aria-checked={on}
              aria-label={W.chosenTick(m.name)}
              data-row
              data-agent-chosen-person={m.actor_id}
              onClick={() => onPick(on ? ids.filter((x) => x !== m.actor_id) : [...ids, m.actor_id], members)}
              className={row}
            >
              <Avatar id={m.actor_id} name={m.name} url={m.avatar_url ?? null} size={20} />
              <span data-agent-chosen-name className="min-w-px flex-1 truncate text-base text-ink">
                {m.name}
              </span>
              <Tick on={on} />
            </button>
          )
        })}
        {found.length === 0 && !showConnector && <p className="px-3 py-2 text-sm text-ink-3">{W.chosenNoneFound}</p>}
      </div>
      {failed && (
        <p role="alert" className="text-sm leading-5 text-danger">
          {W.couldntChangePeople}
        </p>
      )}
    </div>
  )
}

/** A tick in a box, the same size on or off. */
function Tick({ on, disabled = false }: { on: boolean; disabled?: boolean }) {
  return (
    <span
      aria-hidden
      className="flex size-5 shrink-0 items-center justify-center rounded-[var(--r-tile)] transition-colors duration-150 ease-[var(--ease-out)]"
      style={{
        background: on ? (disabled ? 'var(--ink-3)' : 'var(--accent)') : 'transparent',
        boxShadow: on ? 'none' : 'inset 0 0 0 1px var(--line-strong)',
        color: 'var(--surface)',
      }}
    >
      {on && <Icon name="check" size={12} />}
    </span>
  )
}

/* ---------------------------------------------------------------- runtime */

const THINKING = ['', 'low', 'medium', 'high', 'max'] as const
type Thinking = (typeof THINKING)[number]
const THINKING_SAID: Record<Thinking, string> = {
  '': W.thinkingDefault,
  low: W.thinkingLow,
  medium: W.thinkingMedium,
  high: W.thinkingHigh,
  max: W.thinkingMax,
}

/**
 * How it runs, for an agent reached by a runner: which CLI, the model, how
 * hard it thinks, how many at once — and, in the Mac app, its folders on
 * this Mac. Changed on the press by whoever manages it and put back if the
 * server says no; read by anybody else. The CLIs offered are the ones its
 * runner last said it found, each with its version, and the one chosen
 * even when the runner did not find it, said so.
 */
/* Whether the agent runs commands without asking on this Mac; null where nobody can say (a browser, your own server). */
const noTrust = (_agentId: string): boolean | null => null
const useTrusted = edition.desktop?.useTrusted ?? noTrust

export function Runtime({ agent, onChanged }: { agent: AgentSettingsRow; onChanged: () => Promise<void> }) {
  const said = {
    cli: agent.cli ?? 'claude',
    model: agent.model ?? '',
    thinking: (agent.thinking ?? '') as Thinking,
    concurrency: agent.concurrency ?? AGENT_CONCURRENCY_MOST,
  }
  const [cli, setCli] = useState(said.cli)
  const [model, setModel] = useState(said.model)
  const [thinking, setThinking] = useState<Thinking>(said.thinking)
  const [concurrency, setConcurrency] = useState(said.concurrency)
  useEffect(() => setCli(said.cli), [said.cli])
  /* Open while a model is typed by hand under Other… (below); the agents'
     list read again meanwhile does not write over what is being typed. */
  const [other, setOther] = useState(false)
  const typing = useRef(false)
  typing.current = other
  useEffect(() => {
    if (!typing.current) setModel(said.model)
  }, [said.model])
  useEffect(() => setThinking(said.thinking), [said.thinking])
  useEffect(() => setConcurrency(said.concurrency), [said.concurrency])
  const [failed, setFailed] = useState<string | null>(null)

  async function save(change: Record<string, unknown>, undo: () => void) {
    setFailed(null)
    try {
      await api(`/agents/${agent.actor_id}`, { method: 'PATCH', body: JSON.stringify(change) })
    } catch {
      undo()
      setFailed(W.couldntSaveRuntime)
    }
    await onChanged()
  }

  /*
   * The CLIs offered (`cliOffers`, which the Mac app's card shares): one
   * its runner found with its version, one it did not greyed with where
   * it is missing, and all of them pickable before it has said anything.
   */
  const heard = Boolean(agent.runner)
  const machine = agent.runner?.machine ?? null
  const offers = cliOffers({ cli, clis: agent.runner?.clis ?? [], heard })
  const offered = offers.map((o) => {
    if (o.found) return { id: o.id, label: [o.name, o.version].filter(Boolean).join(' ') }
    if (!heard) return { id: o.id, label: o.name }
    if (o.broken && machine) return { id: o.id, label: `${o.name} — ${W.cliWontStart(machine)}`, disabled: o.disabled }
    return { id: o.id, label: `${o.name} — ${machine ? W.cliNotThere(machine) : W.cliNotSeen}`, disabled: o.disabled }
  })
  const chosen = offers.find((o) => o.id === cli)
  const missing = heard && !chosen?.found
  /* There and not starting: the fix, not the install line, which would do nothing. */
  const broken = heard && Boolean(chosen?.broken)
  const Folders = edition.desktop?.here() ? edition.desktop.Folders : null
  /* Grok Build runs only with “Run commands without asking” on: said under the CLI
     while it is chosen — in the Mac app only while this Mac's switch is off, in a browser always, since it cannot know. */
  const trustedHere = useTrusted(agent.actor_id)
  const needsTrusted = cli === 'grok' && trustedHere !== true

  /*
   * The models the chosen CLI offers on its machine, as its runner read
   * them. With a list the Model line is a picker of them — its default
   * first, the saved one kept when it is not among them, and Other… for an
   * id typed by hand; without one, from an older runner or a CLI not
   * found, it is the text field it always was.
   */
  const modelsOf = (name: string) => agent.runner?.clis.find((c) => c.name === name)?.models ?? []
  const list = modelsOf(cli)
  const otherField = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (other) otherField.current?.focus()
  }, [other])

  if (!agent.can_manage) {
    return (
      <Panel>
        <div data-agent-runtime-shown className="flex flex-col">
          <Line label={W.cliLabel}>
            <span className="text-sm text-ink-2">{cliName(said.cli)}</span>
          </Line>
          <Hairline inset={16} />
          <Line label={W.modelLabel}>
            <span data-agent-model-shown className="text-sm text-ink-2">
              {said.model ? (modelsOf(said.cli).find((m) => m.id === said.model)?.name ?? said.model) : W.modelDefault(cliName(said.cli))}
            </span>
          </Line>
          <Hairline inset={16} />
          <Line label={W.thinkingLabel}>
            <span className="text-sm text-ink-2">{THINKING_SAID[said.thinking]}</span>
          </Line>
          <Hairline inset={16} />
          <Line label={W.atOnceLabel}>
            <span className="text-sm text-ink-2 tabular-nums">{said.concurrency}</span>
          </Line>
        </div>
      </Panel>
    )
  }

  const modelBad = model.trim() !== '' && !AGENT_MODEL.test(model.trim())
  /* The saved one, when the list does not have it — typed by hand, or the
     last CLI's: kept, and shown by its id, so it is never hidden. */
  const kept = (other ? said.model : model.trim()) || ''
  const unlisted = Boolean(kept) && !list.some((m) => m.id === kept)
  const picks = [
    { id: DEFAULT, label: W.modelDefault(cliName(cli)) },
    ...list.map((m) => ({ id: m.id, label: m.name })),
    ...(unlisted ? [{ id: kept, label: kept }] : []),
    { id: OTHER, label: W.modelOther },
  ]
  const modelSaid = other
    ? modelBad
      ? W.modelBad
      : W.modelOtherHint
    : unlisted
      ? W.modelNotInList(cliName(cli))
      : W.modelFromList(cliName(cli), machine ?? '')

  /* The model typed by hand: the whole line without a list, the row under
     Other… with one. Saved on Enter or leaving it; Escape puts it back. */
  function modelField(byHand: boolean) {
    return (
      <input
        {...notALogin}
        ref={byHand ? otherField : undefined}
        data-testid="agent-model"
        aria-label={W.modelLabel}
        aria-invalid={modelBad || undefined}
        placeholder={byHand ? W.modelIdPlaceholder : W.modelDefault(cliName(cli))}
        value={model}
        maxLength={100}
        spellCheck={false}
        onChange={(e) => setModel(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
          if (e.key === 'Escape') {
            setModel(said.model)
            if (byHand) setOther(false)
            requestAnimationFrame(() => (document.activeElement as HTMLElement | null)?.blur())
          }
        }}
        onBlur={() => {
          const next = model.trim()
          /* Nothing typed under Other… is not the default — that is the
             picker's first line — so the row closes and nothing changes. */
          if (byHand && next === '') {
            setModel(said.model)
            setOther(false)
            return
          }
          if (next === said.model) return
          if (next !== '' && !AGENT_MODEL.test(next)) return
          const was = said.model
          void save({ model: next || null }, () => setModel(was))
        }}
        className="h-8 w-[200px] rounded-[var(--r-tile)] bg-sunken px-2 text-sm text-ink outline-none placeholder:text-[var(--ink-3)] max-sm:w-full"
        style={modelBad ? { boxShadow: 'inset 0 0 0 1px var(--danger)' } : undefined}
      />
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <Panel>
        <div data-agent-runtime className="flex flex-col">
          <Line
            label={W.cliLabel}
            hint={
              broken ? (
                <span data-agent-cli-broken>
                  {W.cliBroken(cliName(cli), reinstall(cli, chosen?.path))}
                  {edition.help && (
                    <>
                      {' '}
                      <a href={installHelp(cli)} target="_blank" rel="noreferrer" className="underline underline-offset-4">
                        {W.cliFixHelp}
                      </a>
                    </>
                  )}
                </span>
              ) : missing ? (
                <span data-agent-cli-missing>
                  {W.cliInstall(cliName(cli), INSTALL[cli] ?? '')}
                  {/* Help is the service's: on your own server there is none to link to. */}
                  {edition.help && (
                    <>
                      {' '}
                      <a
                        href={installHelp(cli)}
                        target="_blank"
                        rel="noreferrer"
                        data-agent-cli-install-help
                        className="underline underline-offset-4"
                      >
                        {W.cliInstallHelp}
                      </a>
                    </>
                  )}
                </span>
              ) : needsTrusted ? (
                <span data-agent-cli-needs-trusted>{W.cliNeedsTrusted}</span>
              ) : heard ? (
                W.cliHint
              ) : (
                W.cliNotHeard
              )
            }
          >
            <Select
              label={W.cliLabel}
              testId="agent-cli"
              value={cli}
              options={offered}
              onPick={(to) => {
                const was = cli
                setCli(to)
                void save({ cli: to }, () => setCli(was))
              }}
            />
          </Line>
          <Hairline inset={16} />
          {list.length ? (
            <>
              <Line label={W.modelLabel} hint={modelSaid}>
                <Select
                  label={W.modelLabel}
                  testId="agent-model-pick"
                  value={other ? OTHER : model.trim() || DEFAULT}
                  options={picks}
                  onPick={(to) => {
                    if (to === OTHER) {
                      /* An id from the list is not a start for one typed
                         by hand; one already typed by hand is. */
                      if (list.some((m) => m.id === model)) setModel('')
                      setOther(true)
                      return
                    }
                    setOther(false)
                    const was = said.model
                    setModel(to)
                    if (to !== said.model) void save({ model: to || null }, () => setModel(was))
                  }}
                />
              </Line>
              {/* Its own row under the line, so opening it moves nothing
                  but what is below. */}
              {other && (
                <div data-agent-model-other className="flex justify-end px-4 pb-3">
                  {modelField(true)}
                </div>
              )}
            </>
          ) : (
            <Line label={W.modelLabel} hint={modelBad ? W.modelBad : W.modelHint}>
              {modelField(false)}
            </Line>
          )}
          <Hairline inset={16} />
          <Line label={W.thinkingLabel} hint={W.thinkingHint} wrap>
            <Segments
              items={THINKING.map((t) => ({ key: t || 'default', label: THINKING_SAID[t], testId: `agent-thinking-${t || 'default'}` }))}
              value={thinking || 'default'}
              onPick={(key) => {
                const to = (key === 'default' ? '' : key) as Thinking
                const was = thinking
                setThinking(to)
                void save({ thinking: to || null }, () => setThinking(was))
              }}
            />
          </Line>
          <Hairline inset={16} />
          <Line label={W.atOnceLabel} hint={W.atOnceHint}>
            <Stepper
              value={concurrency}
              min={1}
              max={AGENT_CONCURRENCY_MOST}
              onStep={(to) => {
                const was = concurrency
                setConcurrency(to)
                void save({ concurrency: to }, () => setConcurrency(was))
              }}
            />
          </Line>
        </div>
      </Panel>
      {failed && (
        <p role="alert" className="px-3 text-sm leading-5 text-danger">
          {failed}
        </p>
      )}
      {/* Its folders, which are this Mac's and never the server's — in the
          Mac app alone. */}
      {Folders && (
        <div className="mt-3 flex flex-col" data-agent-on-this-mac>
          <GroupLabel>{W.onThisMac}</GroupLabel>
          <div className="mt-2">
            <Folders agentId={agent.actor_id} />
          </div>
        </div>
      )}
    </div>
  )
}

/** A number with a press either side, one width whatever it says. */
function Stepper({ value, min, max, onStep }: { value: number; min: number; max: number; onStep: (to: number) => void }) {
  const step =
    'flex size-8 items-center justify-center rounded-full text-ink transition-transform duration-150 ease-[var(--ease-out)] active:scale-[0.97] disabled:text-ink-3 disabled:active:scale-100 mouse:hover:bg-[var(--hover)]'
  return (
    <div data-testid="agent-concurrency" className="flex items-center gap-1 rounded-full bg-sunken p-0">
      <button
        type="button"
        data-testid="agent-concurrency-fewer"
        aria-label={W.atOnceFewer}
        disabled={value <= min}
        onClick={() => onStep(Math.max(min, value - 1))}
        className={step}
      >
        <Icon name="minus" size={14} />
      </button>
      <span data-agent-concurrency-value className="w-4 text-center text-sm font-medium text-ink tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        data-testid="agent-concurrency-more"
        aria-label={W.atOnceMore}
        disabled={value >= max}
        onClick={() => onStep(Math.min(max, value + 1))}
        className={step}
      >
        <Icon name="plusThin" size={14} />
      </button>
    </div>
  )
}

/* The Model picker's own lines: the CLI's default, saved as none, and
   Other…, which opens a field. Neither can be a model's id — an id has no
   space and is never empty. */
const DEFAULT = ''
const OTHER = ' other'

/* ----------------------------------------------------------- capabilities */

/**
 * What its CLIs have on the machine it runs on, as its runner last said:
 * the skills and MCP servers of each, by name and where they come from,
 * read only. A server that reaches this Compound is turned off for every run,
 * and says so.
 */
export function Capabilities({ agent }: { agent: AgentSettingsRow }) {
  const runner = agent.runner
  if (!runner) return <p className="mt-5 px-1 text-sm leading-5 text-ink-3">{W.capsNotYet}</p>
  const skills = runner.skills ?? {}
  const mcp = runner.mcp ?? {}
  /* The CLI this agent runs, and only that one: the other CLIs on the
     machine have skills of their own that this agent never sees, and
     listing them under it read as if it had them. */
  const clis = [agent.cli ?? 'claude']
  return (
    <div className="mt-5 flex flex-col gap-5" data-agent-capabilities>
      <p className="px-1 text-sm leading-5 text-ink-3">{W.capsHint}</p>
      {clis.map((name) => (
        <div key={name} className="flex flex-col gap-2" data-agent-capabilities-cli={name}>
          <GroupLabel>{cliName(name)}</GroupLabel>
          <Panel>
            <div className="px-4 pt-3 pb-1 text-sm font-medium text-ink-2">{W.skillsHead}</div>
            {(skills[name] ?? []).length === 0 ? (
              <p className="px-4 pb-3 text-sm text-ink-3">{W.capsNone}</p>
            ) : (
              (skills[name] ?? []).map((s) => (
                <div key={`${s.source}:${s.name}`} data-agent-skill={s.name} className="flex h-10 items-center gap-3 px-4">
                  <span className="min-w-px flex-1 truncate text-base text-ink">{s.name}</span>
                  <span className="shrink-0 text-sm text-ink-3">{s.source}</span>
                </div>
              ))
            )}
            <Hairline inset={16} />
            <div className="px-4 pt-3 pb-1 text-sm font-medium text-ink-2">{W.mcpHead}</div>
            {(mcp[name] ?? []).length === 0 ? (
              <p className="px-4 pb-3 text-sm text-ink-3">{W.capsNone}</p>
            ) : (
              (mcp[name] ?? []).map((m) => (
                <div key={`${m.source}:${m.name}`} data-agent-mcp={m.name} className="flex min-h-10 items-center gap-3 px-4 py-2">
                  <span className="flex min-w-px flex-1 flex-col">
                    <span className="truncate text-base text-ink">{m.name}</span>
                    {m.ours && (
                      <span data-agent-mcp-ours className="truncate text-sm text-ink-3">
                        {W.mcpOurs}
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 text-sm text-ink-3">{[m.transport, m.source].join(' · ')}</span>
                </div>
              ))
            )}
          </Panel>
        </div>
      ))}
    </div>
  )
}

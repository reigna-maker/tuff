import { useEffect, useRef, useState } from 'react'
import { RUNS as R } from '../../words/runs.js'
import { SCHEDULE } from '../../words/schedule.js'
import { dayTimeRange, relative } from '../../data/words.js'
import { Refused, api } from '../../data/api.js'
import { recall, remember } from '../../data/memory.js'
import { asDollars, asTokens } from '../../data/spend.js'
import {
  type Folded,
  type Run,
  type Said,
  type Step,
  asLine,
  cursorOf,
  foldQuiet,
  isLive,
  onRunHeard,
  quietRun,
  readRun,
  readRuns,
} from '../../data/runs.js'
import { Avatar, Button, Hairline, Panel } from '../kit.jsx'
import { Icon } from '../glyphs.jsx'
import { cliName, resumeOf } from '../../data/clis.js'
import { put } from '../code.jsx'
/* A run's window over the task. */
import { openRun } from '../../data/route.js'
import { readAhead } from '../../data/runWindow.js'
import { RUN_WINDOW } from '../../words/runWindow.js'
import { RunWindowAt } from './runWindow.jsx'
import { STEPS_ON } from '../../data/agentSetup.js'

/**
 * An agent's runs on a task.
 *
 * Under the description: a block for each run going — the agent, what it
 * is doing and for how long, the step it is on, its steps each opening to
 * its detail, and Stop while it runs — and below them the task's runs, a
 * finished one pressed to put it in a block of its own. Drawn from the task's own read, so it opens whole
 * with the task; read again when the project's socket says `agent.run`
 * about this task, and the steps open only on a press.
 */

/** How long, as a person says it: seconds, minutes, hours and minutes. */
export function took(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000))
  if (s < 60) return R.seconds(s)
  const m = Math.floor(s / 60)
  return m < 60 ? R.minutes(m) : R.hours(Math.floor(m / 60), m % 60)
}

/** When, as the people list says it: a minute ago, three hours ago. */
export function ago(at: string, now = Date.now()): string {
  const s = (now - Date.parse(at)) / 1000
  if (s < 60) return relative(0, 'minute')
  if (s < 3600) return relative(-Math.round(s / 60), 'minute')
  if (s < 86_400) return relative(-Math.round(s / 3600), 'hour')
  return relative(-Math.round(s / 86_400), 'day')
}

/** Why it failed, in words, where Tuff knows; the runner's own code otherwise. */
export function failedSaid(r: Run): string | null {
  const code = r.error_code
  if (!code) return null
  if (code === 'runner_lost') return R.runnerLost
  /* A scheduled run nobody's runner took in time. */
  if (code === 'missed') return SCHEDULE.missed
  /* A hooked run ends so when its agent comes to be reached by runner. */
  if (code === 'reach_changed') return r.via === 'hooks' ? R.nowRunner : R.reachChanged
  if (code === 'disconnected') return R.disconnected
  if (code === 'cli_missing') return R.cliMissing(cliName(r.cli ?? 'claude'), r.machine ?? null)
  if (code === 'cli_broken') return R.cliBroken(cliName(r.cli ?? 'claude'), r.machine ?? null)
  if (code === 'claude_code_version_too_old' || code === 'cli_too_old') return R.tooOld
  if (code === 'acp_tuff_server' || code === 'agy_tuff_server') return R.yourTuffServer
  if (code === 'acp_unasked_mcp' || code === 'acp_unasked') return R.unaskedTool
  if (code === 'acp_other_mcp') return R.otherMcp
  if (code === 'acp_needs_trusted') return R.needsTrusted
  if (code === 'acp_auto_allowed') return R.autoAllowed
  if (code === 'acp_escape' || code === 'agy_config_changed') return R.escapedRun
  if (code === 'cli_not_signed_in') return R.notSignedIn
  if (code === 'folder_held') return R.folderHeld
  if (code === 'push_unlocked') return R.pushUnlocked
  if (code === 'git_too_old') return R.gitTooOld
  /* A trial. */
  if (code === 'trial_gave_way') return SCHEDULE.trialGaveWay
  if (code === 'trial_unsupported') return SCHEDULE.trialUnsupported
  if (code === 'trial_no_token') return SCHEDULE.trialNoToken
  return code
}

/** What the run is doing, or how it ended — the line under the agent's name. */
export function stateSaid(r: Run, now: number): string {
  /* Paused: a stopped run with a pause beside it. */
  if (r.paused) return R.paused
  switch (r.state) {
    case 'queued':
      /* Held by its project's AI budget, said rather than left to look
         stuck. */
      return r.held === 'budget' ? R.heldBudget : R.queued
    case 'running':
      return r.stop_asked ? R.stopping : R.running(took(now - Date.parse(r.started_at ?? r.queued_at)))
    case 'done':
      return R.done(took(Date.parse(r.finished_at ?? r.queued_at) - Date.parse(r.started_at ?? r.queued_at)))
    case 'failed':
      if (r.error_code === 'missed') return SCHEDULE.missed
      return [R.failed, failedSaid(r)].filter(Boolean).join(' · ')
    default:
      /* A trial a real run took the place of. */
      if (r.error_code === 'trial_gave_way') return SCHEDULE.trialGaveWay
      return r.stopped_by_name ? R.stoppedBy(r.stopped_by_name) : R.stopped
  }
}

const OUTCOME = {
  queued: () => R.outcomeQueued,
  running: () => R.outcomeRunning,
  done: () => R.outcomeDone,
  failed: () => R.outcomeFailed,
  stopped: () => R.outcomeStopped,
} as const

/** The outcome and what it cost, on one line: Done · 6 min · 1.2K tokens · $0.12. */
export function outcomeSaid(r: Run, now: number): string {
  const end = r.finished_at ? Date.parse(r.finished_at) : now
  const parts = [r.paused ? R.outcomePaused : r.state === 'failed' && r.error_code === 'missed' ? SCHEDULE.skipped : OUTCOME[r.state]()]
  if (r.started_at) parts.push(took(end - Date.parse(r.started_at)))
  const t = r.tokens ? r.tokens.input + r.tokens.output + (r.tokens.cache_read ?? 0) + (r.tokens.cache_write ?? 0) : 0
  if (t > 0) parts.push(R.tokens(asTokens(t)))
  if (r.cost_usd != null && r.cost_usd > 0) parts.push(asDollars(r.cost_usd))
  return parts.join(' · ')
}

/** Who woke it and why. */
export function reasonSaid(r: Run): string {
  /* Started in a terminal, its work said by its CLI's hooks. */
  if (r.via === 'hooks') return r.machine ? R.inTerminalOn(r.machine) : R.inTerminal
  const by = r.by_name ?? '—'
  /* Woken by the task's time, or by somebody's Run now. */
  /* A trial, which changes nothing. */
  if (r.trial) return SCHEDULE.tryRunBy(by)
  if (r.run_now) return SCHEDULE.runNowBy(by)
  if (r.scheduled_for) return SCHEDULE.scheduledBy(by)
  /* Queued by Continue after a pause. */
  if (r.why === 'continue') return R.continuedBy(by)
  return r.reason === 'assigned' ? R.assigned(by) : r.reason === 'answered' ? R.answered(by) : R.mentioned(by)
}

/** Whether the reader may pause it now: a runner's run at work on a task, not being stopped. */
export const pausable = (r: Run) =>
  /* A trial is stopped, never paused. */
  !r.trial && r.can_stop === true && r.via !== 'hooks' && r.object_type === 'task' && r.state === 'running' && !r.stop_asked && !r.paused

/** A paused run, and the reader may let it continue or stop it. */
export const continuable = (r: Run) => Boolean(r.paused) && r.can_stop === true && !r.trial

/** What a block can press: Pause, Continue, Stop — each false when the server would not. */
export type RunActs = {
  stop: (r: Run) => Promise<boolean>
  pause: (r: Run) => Promise<boolean>
  /** `'capped'` when the agent has too much waiting: it stays paused. */
  go: (r: Run) => Promise<boolean | 'capped'>
}

/** A step's glyph: a thought, a tool, words, an error. */
const GLYPH = { thought: 'spark', tool: 'prompt', text: 'bubble', error: 'flag' } as const

/** A clock that moves while something is going, and stands still otherwise. */
export function useNow(going: boolean): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!going) return
    setNow(Date.now())
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [going])
  return now
}

/**
 * Which runs have a block: every one that is going, in the order they were
 * woken, so a second agent at work on the task is drawn as the first is;
 * one that had a block keeps it once it ends, while the task is
 * open, so a block does not go from under the reader — until a newer run of
 * the same agent takes its place; and a finished one pressed in the list,
 * last. With nothing going and nothing pressed, the newest.
 */
export function blocksOf(runs: Run[], kept: ReadonlySet<string>, chosen: string | null): Run[] {
  const newer = new Map<string, string>()
  for (const r of runs) if (!newer.has(r.agent_id)) newer.set(r.agent_id, r.id)
  /* A paused run stands as one going: it is waiting for a press. */
  const going = runs
    .filter((r) => isLive(r) || (r.paused && newer.get(r.agent_id) === r.id) || (kept.has(r.id) && newer.get(r.agent_id) === r.id))
    .filter((r) => r.id !== chosen || isLive(r) || r.paused)
    .reverse()
  const picked = chosen ? runs.find((r) => r.id === chosen && !going.includes(r)) : undefined
  const out = picked ? [...going, picked] : going
  return out.length ? out : runs.slice(0, 1)
}

export function RunBlock({
  taskId,
  runs,
  onRuns,
  meName = null,
  said = [],
  saidFrom = null,
}: {
  taskId: string
  runs: Run[]
  onRuns: (next: Run[]) => void
  /** Who is reading — said as who paused, before the server says it. */
  meName?: string | null
  /** Who commented on the task and when, for telling a quiet run. */
  said?: Said
  /** The moment before which the task's comments may not be on the screen; null when they all are. */
  saidFrom?: number | null
}) {
  /* The quiet lines opened, by their newest run, while the task is open. */
  const [opened, setOpened] = useState<ReadonlySet<string>>(() => new Set())
  const [chosen, setChosen] = useState<string | null>(null)
  /* The runs that have had a block while this task is open. */
  const [kept, setKept] = useState<ReadonlySet<string>>(() => new Set())
  /* Whether there are older runs than the ones here: unknown until a page
     says, and a full first page says there may be. */
  const [more, setMore] = useState<boolean | null>(null)
  const older = more ?? runs.length >= 5
  const now = useNow(runs.some((r) => r.state === 'running'))
  const runsRef = useRef(runs)
  runsRef.current = runs
  const blocks = blocksOf(runs, kept, chosen)
  const fresh = blocks.filter((r) => (isLive(r) || r.paused) && !kept.has(r.id))
  if (fresh.length) setKept(new Set([...kept, ...fresh.map((r) => r.id)]))

  /* Another task, another block: nothing chosen, nothing kept. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: a different task starts the block again
  useEffect(() => {
    setChosen(null)
    setKept(new Set())
    setMore(null)
    setOpened(new Set())
  }, [taskId])

  /* What the project's socket says about this task's runs: the first page
     read again, the older ones kept. Each block reads its own open steps
     when its run's count of them moves. A clock reads again too while a
     run is going and nothing is heard — a task opened where no project's
     socket listens. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: onRuns is the screen's setter
  useEffect(() => {
    let alive = true
    const again = async () => {
      const page = await readRuns(taskId).catch(() => null)
      if (!alive || !page) return
      const fresh = new Set(page.runs.map((r) => r.id))
      const last = page.runs[page.runs.length - 1]
      const older = runsRef.current.filter((r) => !fresh.has(r.id) && (!last || r.queued_at < last.queued_at))
      onRuns([...page.runs, ...older])
    }
    const off = onRunHeard((t) => {
      if (t === taskId) void again()
    })
    const tick = setInterval(() => {
      if (runsRef.current.some(isLive)) void again()
    }, 15_000)
    return () => {
      alive = false
      off()
      clearInterval(tick)
    }
  }, [taskId])

  if (blocks.length === 0) return null

  /** The task's first page of runs as an answer gives it, the older ones kept. */
  const settle = (page: Run[]) => {
    const fresh = new Set(page.map((r) => r.id))
    const last = page[page.length - 1]
    const older = runsRef.current.filter((r) => !fresh.has(r.id) && !r.id.startsWith('~') && (!last || r.queued_at < last.queued_at))
    onRuns([...page, ...older])
  }

  /** Stops one; false if the server would not. */
  async function stop(r: Run): Promise<boolean> {
    const was = runsRef.current
    /* At once: a queued run ends here, a running one says it is stopping,
       a paused one is stopped and no longer paused. */
    onRuns(
      was.map((x) =>
        x.id === r.id
          ? {
              ...x,
              can_stop: false,
              ...(x.paused ? { paused: null } : x.state === 'queued' ? { state: 'stopped' as const } : { stop_asked: true }),
            }
          : x,
      ),
    )
    try {
      await api(`/runs/${r.id}/stop`, { method: 'POST' })
      return true
    } catch {
      onRuns(was)
      return false
    }
  }

  /** Pauses one. Said at once; false if the server would not. */
  async function pause(r: Run): Promise<boolean> {
    const was = runsRef.current
    const at = new Date().toISOString()
    onRuns(was.map((x) => (x.id === r.id ? { ...x, stop_asked: true, paused: { by_name: meName, at } } : x)))
    try {
      const done = await api<{ runs: Run[] }>(`/runs/${r.id}/pause`, { method: 'POST' })
      settle(done.runs)
      return true
    } catch {
      onRuns(was)
      return false
    }
  }

  /** Lets a paused one continue: a run queued at once in its place, the server's when it answers. */
  async function go(r: Run): Promise<boolean | 'capped'> {
    const was = runsRef.current
    const now = new Date().toISOString()
    const next: Run = {
      ...r,
      id: `~${r.id}`,
      state: 'queued',
      reason: 'assigned',
      why: 'continue',
      by_name: meName,
      queued_at: now,
      started_at: null,
      finished_at: null,
      stop_asked: false,
      stopped_by_name: null,
      paused: null,
      can_stop: false,
      step: null,
      steps_count: 0,
      tokens: null,
      cost_usd: null,
      error_code: null,
      session_id: null,
      place: null,
    }
    onRuns([next, ...was.map((x) => (x.id === r.id ? { ...x, paused: null, can_stop: false } : x))])
    try {
      const done = await api<{ runs: Run[] }>(`/runs/${r.id}/continue`, { method: 'POST' })
      settle(done.runs)
      return true
    } catch (e) {
      onRuns(was)
      return e instanceof Refused && e.status === 429 ? 'capped' : false
    }
  }
  const acts: RunActs = { stop, pause, go }

  const shown = new Set(blocks.map((r) => r.id))
  return (
    <section data-task-runs className="flex shrink-0 flex-col gap-2">
      <RunWindowAt taskId={taskId} runs={runs} acts={acts} />
      {blocks.map((r) => (
        <RunPanel key={r.id} run={r} acts={acts} />
      ))}
      {runs.length > 1 && (
        <Panel>
          {foldQuiet(runs, (r) => quietRun(r, said, saidFrom))
            .flatMap((f): Folded[] => ('run' in f || !opened.has(f.quiet[0]!.id) ? [f] : f.quiet.map((run) => ({ run }))))
            .map((f, i) => (
              <div key={'run' in f ? f.run.id : `quiet:${f.quiet[0]!.id}`} className="contents">
                {i > 0 && <Hairline inset={16} />}
                {'run' in f ? (
                  <RunLine
                    run={f.run}
                    now={now}
                    on={shown.has(f.run.id)}
                    onPress={() => setChosen(isLive(f.run) || f.run.paused ? null : f.run.id)}
                  />
                ) : (
                  <QuietLine runs={f.quiet} onPress={() => setOpened(new Set([...opened, f.quiet[0]!.id]))} />
                )}
              </div>
            ))}
          {older && (
            <>
              <Hairline inset={16} />
              <button
                type="button"
                data-row
                data-testid="runs-more"
                onClick={async () => {
                  const last = runs[runs.length - 1]
                  if (!last) return
                  const page = await readRuns(taskId, cursorOf(last)).catch(() => null)
                  if (!page) return
                  onRuns([...runs, ...page.runs.filter((x) => !runs.some((y) => y.id === x.id))])
                  setMore(Boolean(page.next_cursor))
                }}
                className="flex h-10 items-center px-4 text-left text-sm text-accent"
              >
                {R.showMore}
              </button>
            </>
          )}
        </Panel>
      )}
    </section>
  )
}

/**
 * One run's block: the agent, what it is doing and for how long, the step
 * it is on, its steps opening on a press, and Stop while it runs. Its own
 * steps, read when they are opened — or, read ahead on the pointer, already
 * there — and read on from the last one whenever the run says it has more.
 */
function RunPanel({ run, acts }: { run: Run; acts: RunActs }) {
  const [open, setOpen] = useState(false)
  const [steps, setSteps] = useState<Step[] | null>(null)
  const [said, setSaid] = useState<string | null>(null)
  const now = useNow(run.state === 'running' || Boolean(run.paused))
  const openRef = useRef({ open, last: -1 })
  openRef.current = { open, last: steps?.length ? steps[steps.length - 1]!.seq : -1 }

  /* The run Continue queued, drawn before the server named it: there is
     nothing of it to read yet, and its window opens once it has an id. */
  const drawnAhead = run.id.startsWith('~')
  const readSteps = async (after?: number) => {
    const key = `run-steps:${run.id}`
    if (drawnAhead) return run
    const r = await readRun(run.id, after)
    const had = after !== undefined ? (recall<Step[]>(key) ?? []) : []
    const all = [...had.filter((s) => !r.steps.some((n) => n.seq === s.seq)), ...r.steps].sort((a, b) => a.seq - b.seq)
    remember(key, all)
    if (openRef.current.open) setSteps(all)
    return r.run
  }

  const count = Number(run.steps_count ?? 0)
  /* More steps than were read, or the run changed state: read on from the last one. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: readSteps closes over refs
  useEffect(() => {
    const o = openRef.current
    if (o.open) void readSteps(o.last).catch(() => {})
  }, [count, run.state])

  const toggle = () => {
    const next = !open
    setOpen(next)
    openRef.current.open = next
    if (next) {
      setSteps(recall<Step[]>(`run-steps:${run.id}`) ?? null)
      void readSteps().catch(() => {})
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Panel>
        <div data-run-block={run.id} data-run-state={run.state} className="flex items-center gap-3 px-4 py-3">
          {/* The head opens the run's window, read ahead on the pointer and the press. */}
          <button
            type="button"
            data-testid="run-open"
            aria-haspopup="dialog"
            title={RUN_WINDOW.open(run.agent_name)}
            onPointerEnter={() => !drawnAhead && readAhead(run.id)}
            onPointerDown={() => !drawnAhead && readAhead(run.id)}
            onClick={() => !drawnAhead && openRun(run.id)}
            className="flex min-w-px flex-1 items-center gap-3 text-left"
          >
            <Avatar id={run.agent_id} name={run.agent_name} url={run.agent_avatar_url} size={24} on="var(--panel)" />
            <span className="flex min-w-px flex-1 flex-col">
              <span className="flex min-w-px items-center gap-1">
                <span className="truncate text-base font-medium text-ink">{run.agent_name}</span>
                <span aria-hidden className="shrink-0 text-ink-3">
                  <Icon name="chevR" size={12} />
                </span>
              </span>
              <span data-run-said className="truncate text-sm text-ink-3 tabular-nums" title={reasonSaid(run)}>
                {stateSaid(run, now)}
              </span>
            </span>
          </button>
          <HoldButtons run={run} acts={acts} onSaid={setSaid} />
          {!isLive(run) && !run.paused && <ResumeCopy run={run} />}
        </div>
        {run.paused ? (
          <>
            <Hairline inset={16} />
            <div className="flex items-center gap-3 px-4 py-3">
              <span className="flex size-5 shrink-0 items-center justify-center text-ink-3" aria-hidden>
                <Icon name="wait" size={14} />
              </span>
              <span data-run-paused className="min-w-px flex-1 truncate text-base text-ink-2 tabular-nums">
                {R.pausedBy(run.paused.by_name ?? '—', took(now - Date.parse(run.paused.at)))}
              </span>
            </div>
          </>
        ) : (
          run.step && (
            <>
              <Hairline inset={16} />
              <div className="flex items-center gap-3 px-4 py-3" title={asLine(run.step.title)}>
                <span className="flex size-5 shrink-0 items-center justify-center text-ink-3" aria-hidden>
                  <Icon name={GLYPH[run.step.kind]} size={14} />
                </span>
                <span data-run-step className="min-w-px flex-1 truncate text-base text-ink-2">
                  {asLine(run.step.title)}
                </span>
              </div>
            </>
          )
        )}
        {run.trial && run.answer && <WouldDo answer={run.answer} />}
        <Hairline inset={16} />
        <button
          type="button"
          data-row
          data-testid="run-steps-toggle"
          aria-expanded={open}
          onPointerEnter={() => {
            if (!open && recall(`run-steps:${run.id}`) === null) void readSteps().catch(() => {})
          }}
          onClick={toggle}
          className="flex h-10 shrink-0 items-center justify-between gap-3 px-4 text-left text-sm text-ink-2"
        >
          <span className="flex items-center gap-2">
            <span
              className="transition-transform duration-150 ease-[var(--ease-out)]"
              style={{ transform: open ? 'rotate(90deg)' : 'none' }}
            >
              <Icon name="chevR" size={12} />
            </span>
            {open ? R.hideSteps : R.showSteps}
          </span>
          <span className="tabular-nums text-ink-3">{R.steps(count)}</span>
        </button>
        {open && <StepList key={run.id} steps={steps} hooked={run.via === 'hooks'} />}
      </Panel>
      {said && (
        <p role="alert" className="px-1 text-sm text-danger">
          {said}
        </p>
      )}
    </div>
  )
}

/**
 * A trial's last message: what the agent would have done.
 * The model's own words, so text and nothing
 * else — never Markdown, a link or a mention drawn from it — in a well that
 * scrolls past twenty lines rather than pushing the task down.
 */
export function WouldDo({ answer }: { answer: string }) {
  return (
    <>
      <Hairline inset={16} />
      <div data-run-would-do className="flex flex-col gap-1 px-4 py-3">
        <span className="text-sm font-medium text-ink-3">{SCHEDULE.wouldDo}</span>
        <p data-run-answer className="max-h-80 overflow-y-auto whitespace-pre-wrap break-words text-base text-ink-2">
          {answer}
        </p>
        <span className="text-xs text-ink-3">{SCHEDULE.wouldDoSeen}</span>
      </div>
    </>
  )
}

/**
 * What a run's head can press — the block's and the run window's alike:
 * Pause and Stop while a runner's run works on
 * the task, Continue and Stop while it is paused, Stop alone for any other
 * run going. Pause and Continue are one button whose words are laid on one
 * another, the wider setting its width, so the change between them moves
 * nothing beside it.
 */
export function HoldButtons({ run, acts, onSaid }: { run: Run; acts: RunActs; onSaid: (said: string | null) => void }) {
  const paused = continuable(run)
  const holds = paused || pausable(run)
  if (!holds && !run.can_stop) return null
  return (
    <>
      {holds && (
        <Button
          data-testid={paused ? 'run-continue' : 'run-pause'}
          aria-label={paused ? R.continueOf(run.agent_name) : R.pauseOf(run.agent_name)}
          onClick={async () => {
            onSaid(null)
            if (paused) {
              const done = await acts.go(run)
              if (done === 'capped') onSaid(R.tooMuchWaiting)
              else if (!done) onSaid(R.couldntContinue)
            } else if (!(await acts.pause(run))) onSaid(R.couldntPause)
          }}
        >
          <span className="grid">
            <span style={{ gridArea: '1 / 1', visibility: paused ? 'hidden' : 'visible' }} aria-hidden={paused}>
              {R.pause}
            </span>
            <span style={{ gridArea: '1 / 1', visibility: paused ? 'visible' : 'hidden' }} aria-hidden={!paused}>
              {R.continue}
            </span>
          </span>
        </Button>
      )}
      <Button
        data-testid="run-stop"
        aria-label={R.stopOf(run.agent_name)}
        onClick={async () => {
          onSaid(null)
          if (!(await acts.stop(run))) onSaid(R.couldntStop)
        }}
      >
        {R.stop}
      </Button>
    </>
  )
}

/**
 * A finished run's session, to continue on the machine that ran it: the
 * CLI's own command to open it again, or its id where the CLI has none,
 * copied on a press.
 * A button where Stop stood that says what it is for, the exact text it
 * copies on the pointer; its words never change, only its glyph, so a press
 * does not resize it.
 */
function ResumeCopy({ run }: { run: Run }) {
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!done) return
    const t = setTimeout(() => setDone(false), 1500)
    return () => clearTimeout(t)
  }, [done])
  const resume = resumeOf(run.cli, run.session_id)
  if (!resume) return null
  const machine = run.machine ?? null
  const said = done ? R.copied : resume.command ? R.resume(resume.text, machine) : R.resumeId(machine)
  return (
    <Button data-testid="run-resume" aria-label={said} title={said} onClick={() => void put(resume.text).then((ok) => ok && setDone(true))}>
      <Icon name={done ? 'check' : 'copy'} size={14} />
      {resume.command ? R.resumeButton : R.resumeIdButton}
    </Button>
  )
}

/**
 * A run's steps in order, each opening to its detail — the task's run
 * block draws them under its toggle, and a room's run line in its popover
 * (`ui/chat/roomRuns.tsx`). `null` while they are being read: nothing,
 * rather than a frame that fills.
 */
/**
 * A run with no steps. One started in a terminal that sends steps sends
 * at least the call that bound it, so none there means that computer has
 * them off — said, with the line that turns them on, rather than a
 * "Nothing yet" that waits for steps which will never come.
 */
export function NoSteps({ hooked }: { hooked: boolean }) {
  if (!hooked) return <p className="px-4 py-2 text-sm text-ink-3">{R.noSteps}</p>
  return (
    <div data-testid="run-steps-off" className="flex flex-col gap-2 px-4 py-2">
      <p className="text-sm text-ink-3">{R.stepsOff}</p>
      <pre className="overflow-auto rounded-[var(--r-row)] p-3 text-xs leading-4 whitespace-pre-wrap bg-sunken text-ink select-all">
        {STEPS_ON}
      </pre>
    </div>
  )
}

export function StepList({ steps, hooked = false }: { steps: Step[] | null; hooked?: boolean }) {
  const [detail, setDetail] = useState<Set<number>>(() => new Set())
  return (
    <div data-run-steps className="flex flex-col pb-2">
      {steps === null ? null : steps.length === 0 ? (
        <NoSteps hooked={hooked} />
      ) : (
        steps.map((s) => {
          const shown = detail.has(s.seq)
          return (
            <div key={s.seq} className="flex flex-col">
              <button
                type="button"
                data-row
                data-run-step-row={s.seq}
                aria-expanded={s.detail ? shown : undefined}
                disabled={!s.detail}
                onClick={() =>
                  setDetail((had) => {
                    const next = new Set(had)
                    if (next.has(s.seq)) next.delete(s.seq)
                    else next.add(s.seq)
                    return next
                  })
                }
                className="flex min-h-8 items-center gap-3 px-4 py-1 text-left text-sm"
                style={{ color: s.kind === 'error' ? 'var(--danger)' : 'var(--ink-2)' }}
              >
                <span className="flex size-5 shrink-0 items-center justify-center text-ink-3" aria-hidden>
                  <Icon name={GLYPH[s.kind]} size={12} />
                </span>
                <span className="min-w-px flex-1 truncate">{asLine(s.title)}</span>
              </button>
              {shown && s.detail && (
                <pre
                  data-run-step-detail={s.seq}
                  className="mr-4 mb-2 ml-12 max-h-[240px] overflow-auto overscroll-contain rounded-[var(--r-row)] p-3 font-mono text-xs leading-4 break-words whitespace-pre-wrap bg-sunken text-ink-2"
                >
                  {s.detail}
                </pre>
              )}
            </div>
          )
        })
      )}
      <p className="px-4 pt-2 text-xs text-ink-3">{R.stepsKept}</p>
    </div>
  )
}

/** One run in a list: who woke it and when, how it ended and what it cost. */
/**
 * Quiet runs in a row as one line: how many,
 * and from when to when. Pressed, the runs it stands for take its place.
 * The height of a run's line, so nothing under it moves until it is pressed.
 */
function QuietLine({ runs, onPress }: { runs: readonly Run[]; onPress: () => void }) {
  const times = runs.map((r) => Date.parse(r.started_at ?? r.queued_at))
  const span = dayTimeRange(Math.min(...times), Math.max(...times))
  return (
    <button
      type="button"
      data-row
      data-run-quiet={runs.length}
      aria-expanded={false}
      onClick={onPress}
      className="flex min-w-px items-center gap-3 px-4 py-2 text-left"
    >
      <span className="flex min-w-px flex-1 flex-col">
        <span className="truncate text-base text-ink">{R.quietRuns(runs.length)}</span>
        <span className="truncate text-sm text-ink-3 tabular-nums">{span}</span>
      </span>
      <Icon name="chevR" size={12} className="shrink-0 rotate-90 text-ink-3" />
    </button>
  )
}

export function RunLine({
  run,
  now,
  on = false,
  onPress,
  where,
}: {
  run: Run
  now: number
  on?: boolean
  onPress: () => void
  /** On the agent's page, which task it was on. */
  where?: string | null
}) {
  return (
    <button
      type="button"
      data-row
      data-run-row={run.id}
      aria-pressed={on}
      onClick={onPress}
      className="flex min-w-px items-center gap-3 px-4 py-2 text-left"
      style={on ? { background: 'var(--hover)' } : undefined}
    >
      <span className="flex min-w-px flex-1 flex-col">
        <span className="truncate text-base text-ink">{where ? `${reasonSaid(run)} ${where}` : reasonSaid(run)}</span>
        <span className="truncate text-sm text-ink-3 tabular-nums">{outcomeSaid(run, now)}</span>
      </span>
      <span className="shrink-0 text-sm text-ink-3">{ago(run.queued_at, now)}</span>
    </button>
  )
}

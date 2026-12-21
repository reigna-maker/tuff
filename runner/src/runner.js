/**
 * The runner: say hello every 30 seconds (every 5 while a run is going),
 * take work with a long poll, and start a run for each piece, up to `max`
 * at once. It does nothing the server asks but start the configured CLI,
 * in the configured folder, on a run.
 */
import { hostname } from 'node:os'
import { AuthError, client } from './api.js'
import { gitTooOld, gitVersionOf } from './approvals.js'
import { capabilities } from './capabilities.js'
import { forHello, LOOKED_FOR, NAMES, pathFor, probe, shellCache } from './cli.js'
import { isUuid, TRIAL_CLIS } from './fields.js'
import { modelLists } from './models.js'
import { chooseCli, startRun, sweepStale } from './run.js'
import { TOO_OLD } from './stream.js'

export const TIMINGS = {
  helloIdle: 30000,
  helloBusy: 5000,
  flush: 1000,
  killAfter: 5000,
  /* After a turn of Claude Code's ends, how long its input stays open for
     a message handed to it before the process is let end. */
  inputIdle: 3000,
  backoffBase: 1000,
  backoffMax: 60000,
  claimTimeout: 40000,
  /* A server that answers "nothing" at once rather than holding the poll
     is not asked again more than once a second. */
  claimGap: 1000,
  probeEvery: 10 * 60 * 1000,
  /* While a CLI the page offers is missing or too old, it is looked for
     again this often — `--version` of the ones here and a look in a few
     folders — and the hello goes again only when what was found changed.
     Never while all of them are here. */
  recheckEvery: 60 * 1000,
  /* A search asked for from outside (`recheck`, the Mac app's window
     coming back) at most this often: a window clicked in and out of
     does not start a login shell each time. */
  recheckGap: 5000,
  /* What the CLIs have on the machine — skills and MCP servers, by name —
     is read again at most this often, and never while a hello waits. */
  capabilitiesEvery: 5 * 60 * 1000,
  /* The models each CLI offers — Antigravity's asked of the network — are
     read again at most this often, in the background too. The first hello
     waits for the first read at most `modelsWait`, and goes without
     whatever has not landed by then; the next hello carries it. */
  modelsEvery: 10 * 60 * 1000,
  modelsWait: 2000,
  /* The goodbye on the way out is best effort: never more than this
     between the last run settling and the exit. */
  byeTimeout: 3000,
}

export const PRODUCT = {
  claude: 'Claude Code',
  codex: 'Codex',
  agy: 'Antigravity',
  grok: 'Grok Build',
  cursor: 'Cursor',
  opencode: 'OpenCode',
}
const UPDATE = {
  claude: 'claude update',
  codex: 'npm install -g @openai/codex@latest',
  agy: 'agy update',
  grok: 'grok update',
  cursor: 'agent update',
  opencode: 'opencode upgrade',
}

/* The CLIs a server older than runner 0.4.0 knows: one that refuses a
   hello naming another is said hello to with these alone. */
const OLDER_CLIS = ['claude', 'codex', 'agy']

/* The CLIs a server from before does not know: one that refuses a
   hello naming them is said hello to without them, and from then on —
   before falling back to `OLDER_CLIS`, which would drop Grok Build too. */
const NEWER_CLIS = ['opencode']

export const machineName = () => hostname().split('.')[0] || 'this machine'

/**
 * Build a runner on checked settings. `start()` resolves with the exit code
 * when it ends — 0 after `shutdown()`, 78 when Tuff refuses the token.
 */
export function createRunner(settings, deps = {}) {
  const {
    version = '0.0.0',
    log = (line) => console.log(line),
    env = process.env,
    fetch = globalThis.fetch,
    timings: t = {},
    shell = shellCache(),
    versionOf,
    tmpRoot,
    home,
    /* Told after every search for the CLIs, with what was found — the Mac
       app's card draws from it (`desktop/src/runner-entry.js`). */
    onProbe = () => {},
  } = deps
  const timings = { ...TIMINGS, ...t }
  const call = client({ server: settings.server, token: settings.token, version, fetch })
  const machine = deps.machine ?? machineName()
  const runs = new Map()
  const claims = new Set()
  const timers = new Set()
  let found = {}
  /* Whether the first search for the CLIs has finished: before it, an
     empty `found` means not looked yet, never none here. */
  let probed = false
  let closing = false
  /* `drain()`: no more work is claimed, and the runs in hand finish as they would. */
  let draining = false
  let drained
  const drainedSignal = new Promise((r) => {
    drained = r
  })
  const loops = []
  let exitCode = 0
  let finish
  const ended = new Promise((r) => {
    finish = r
  })
  let wake = () => {}

  const later = (ms, fn) => {
    const h = setTimeout(() => {
      timers.delete(h)
      fn()
    }, ms)
    timers.add(h)
    return h
  }
  const sleep = (ms) => new Promise((r) => later(ms, r))
  /* A claim loop's wait, cut short by a drain: with nothing in hand it has nothing to wait for. */
  const nap = (ms) => Promise.race([sleep(ms), drainedSignal])

  const taken = () => found[settings.cli]
  const ready = (c) => Boolean(c && !c.missing && !c.outdated)
  /* Work is taken once any CLI here can start: which one a run uses is the
     agent's setting, sent with the claim, and the settings file's `cli`
     only when the server sends none. */
  const usable = () => NAMES.some((n) => ready(found[n]))
  const lists = capabilities({ dir: settings.dir, server: settings.server, env, home, everyMs: timings.capabilitiesEvery })
  const models = modelLists({ env, home, everyMs: timings.modelsEvery })

  function describe(c, name) {
    if (!c) {
      log(`${PRODUCT[name]} is not on this machine. Install it, or set ${name}_path in ${settings.file}.`)
      return
    }
    if (c.open) {
      log(
        `${c.path}, the path in the settings, or its folder can be changed by any user on this machine, so it is not started. Move it somewhere only you can write to.`,
      )
      return
    }
    if (c.notCursor) {
      log(`${c.path}, the path in the settings, is not Cursor's CLI.`)
      return
    }
    if (c.missing) {
      log(`${PRODUCT[name]} is not at ${c.path}, the path in the settings.`)
      return
    }
    log(`${PRODUCT[name]} ${c.version ?? '(version unknown)'} at ${c.path}`)
    for (const o of c.copies?.filter((x) => x.path !== c.path) ?? []) {
      log(
        `  also found ${o.path} (${o.broken ? 'does not start' : `${o.version ?? 'version unknown'}${o.outdated ? ', too old' : ''}`}) — not used`,
      )
    }
    if (c.broken) log(`  It is installed but does not start. Move it aside and install it again.`)
    else if (c.outdated) log(`  It is older than the oldest that works. Update it: ${UPDATE[name]}`)
  }

  async function reprobe(say = false) {
    const before = taken()
    found = await probe({ env, settings, shell, version: versionOf })
    probed = true
    try {
      onProbe(found)
    } catch {}
    const now = taken()
    if (say || before?.path !== now?.path || before?.version !== now?.version || before?.outdated !== now?.outdated) {
      describe(now, settings.cli)
    }
    /* The other CLI too, once, when it is here: an agent's setting may
       choose it for a run. */
    if (say) for (const n of NAMES) if (n !== settings.cli && found[n]) describe(found[n], n)
    if (usable()) {
      const w = wake
      wake = () => {}
      w()
    }
  }

  /* What a hello says of the CLIs, models aside: a change in it is worth a hello of its own. */
  const seen = () => JSON.stringify(forHello(found))
  const lacking = () => LOOKED_FOR.some((n) => !ready(found[n]))

  /*
   * Look for the CLIs again, and say hello at once when what was found
   * changed — a CLI installed, updated or taken away — so the agent's page
   * offers it without waiting for the next hello, nor for a restart. With
   * `fresh`, the login shell is asked again too. One at a time.
   */
  let checking = null
  let checkedAt = 0
  function check({ fresh = false } = {}) {
    if (closing) return Promise.resolve(false)
    if (checking) return checking
    checking = (async () => {
      const before = found
      const said = seen()
      if (fresh) shell?.clear?.()
      await reprobe().catch(() => {})
      checkedAt = Date.now()
      if (closing || seen() === said) return false
      for (const n of NAMES) if (n !== settings.cli && found[n] && !found[n].missing && !before[n]) describe(found[n], n)
      lists.refresh()
      models.refresh(found)
      await models.settled(timings.modelsWait)
      await hello()
      return true
    })().finally(() => {
      checking = null
    })
    return checking
  }

  /** A search asked for from outside, at most once a `recheckGap`: resolves whether anything changed. */
  function recheck() {
    if (checking) return checking
    if (Date.now() - checkedAt < timings.recheckGap) return Promise.resolve(false)
    return check({ fresh: true })
  }

  function recheckLoop() {
    if (closing) return
    later(timings.recheckEvery, async () => {
      if (lacking()) await check().catch(() => {})
      recheckLoop()
    })
  }

  function fatal(e) {
    if (closing) return
    log(e.message)
    exitCode = 78
    shutdown()
  }

  let helloFailing = false
  let older = false
  let newerUnknown = false
  let onAir = false
  /* The hellos on their way, so the goodbye is sent after them: a hello
     landing after it would put the agent back on air. */
  const helloing = new Set()
  async function hello() {
    if (closing) return
    if (!usable()) await reprobe().catch(() => {})
    if (closing) return
    const has = lists.get(NAMES.filter((n) => found[n] && !found[n].missing))
    if (!models.read) await models.settled(timings.modelsWait)
    if (closing) return
    const offers = models.get(found)
    /* A server that does not know Grok Build or Cursor yet refuses the
       whole hello: it is said again with the CLIs it knows, and from then on
       — first without OpenCode alone (`NEWER_CLIS`), then with the oldest. */
    const knows = (c) => (older ? OLDER_CLIS.includes(c) : !(newerUnknown && NEWER_CLIS.includes(c)))
    const known = (list) => list.filter((c) => knows(c.name))
    const knownLists = (v) =>
      (older || newerUnknown) && v
        ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, Object.fromEntries(Object.entries(x).filter(([c]) => knows(c)))]))
        : v
    /* Which runs take a message now, and the messages their CLIs took
       since the last hello Tuff answered — "A message while it works". A
       server from before them is said hello to without (`older`). */
    const took = [...runs.values()].flatMap((r) => r.took?.() ?? []).slice(0, 50)
    const body = () => ({
      machine,
      version,
      clis: known(forHello(found, offers)),
      running: [...runs.keys()],
      ...(older
        ? {}
        : {
            listening: [...runs.values()].filter((r) => r.listening).map((r) => r.id),
            took,
          }),
      ...(knownLists(has) ?? {}),
    })
    let asking = call('/api/runner/hello', body())
    helloing.add(asking)
    asking.catch(() => {}).finally(() => helloing.delete(asking))
    try {
      let res = await asking
      const namesNewer = () => known(forHello(found, offers)).some((c) => NEWER_CLIS.includes(c.name))
      if (res.status === 400 && !older && !newerUnknown && namesNewer()) {
        newerUnknown = true
        asking = call('/api/runner/hello', body())
        helloing.add(asking)
        asking.catch(() => {}).finally(() => helloing.delete(asking))
        res = await asking
      }
      if (res.status === 400 && !older) {
        older = true
        asking = call('/api/runner/hello', body())
        helloing.add(asking)
        asking.catch(() => {}).finally(() => helloing.delete(asking))
        res = await asking
      }
      if (res.status >= 400) throw new Error(`Tuff answered ${res.status}`)
      if (helloFailing) log('Back on air.')
      helloFailing = false
      if (!onAir) {
        onAir = true
        log(
          usable()
            ? 'On air. Waiting for work.'
            : 'On air, but not taking work until Claude Code, Codex, Grok Build, Cursor or OpenCode is ready.',
        )
      }
      if (!older) for (const r of runs.values()) r.told?.(took)
      for (const id of Array.isArray(res.body?.stop) ? res.body.stop : []) {
        const r = runs.get(id)
        if (r) {
          log('Asked to stop a run')
          r.stop('stopped')
        }
      }
      /* The agent's switch, as Tuff has it now: turned off, a run going without asking is held again (`holdAgain`). */
      if (res.body?.git_without_asking === false) for (const r of runs.values()) r.holdAgain?.()
      /* Messages handed to a run that takes them: each written to its CLI
         once (`give`), as data; one for a run not here, or one it can no
         longer take, is left — Tuff queues it when the run finishes. */
      for (const m of Array.isArray(res.body?.messages) ? res.body.messages.slice(0, 20) : []) {
        if (!m || typeof m !== 'object' || !isUuid(m.run_id)) continue
        runs.get(m.run_id)?.give?.(m)
      }
    } catch (e) {
      if (e instanceof AuthError) return fatal(e)
      if (!helloFailing) log(`Cannot reach ${settings.server} (${e.message ?? e}). Trying again.`)
      helloFailing = true
    }
  }

  function helloLoop() {
    if (closing) return
    later(runs.size ? timings.helloBusy : timings.helloIdle, async () => {
      await hello()
      helloLoop()
    })
  }

  function probeLoop() {
    if (closing) return
    later(timings.probeEvery, async () => {
      await reprobe().catch(() => {})
      probeLoop()
    })
  }

  const backoff = (n) => {
    const d = Math.min(timings.backoffMax, timings.backoffBase * 2 ** n)
    return Math.round(d / 2 + (Math.random() * d) / 2)
  }

  let crowded = false
  async function claimLoop() {
    let failures = 0
    while (!closing && !draining) {
      if (!usable()) {
        await new Promise((r) => {
          const prev = wake
          wake = () => {
            prev()
            r()
          }
          later(timings.helloIdle, r)
        })
        continue
      }
      const asked = Date.now()
      const c = new AbortController()
      claims.add(c)
      let res
      try {
        const cli = taken()
        res = await call(
          '/api/runner/claim',
          (older && !OLDER_CLIS.includes(settings.cli)) || (newerUnknown && NEWER_CLIS.includes(settings.cli))
            ? { machine, cli_version: cli?.version ?? null }:
            /* `trial`: the CLIs it starts a trial in — a server hands a trial only to a claim that names its CLI. */
              { machine, cli: settings.cli, cli_version: cli?.version ?? null, trial: TRIAL_CLIS },
          { signal: c.signal, timeoutMs: timings.claimTimeout },
        )
      } catch (e) {
        claims.delete(c)
        if (closing || draining) return
        if (e instanceof AuthError) return fatal(e)
        const wait = backoff(failures++)
        log(`Cannot reach ${settings.server} (${e.message ?? e}). Trying again in ${Math.ceil(wait / 1000)} s.`)
        await nap(wait)
        continue
      }
      claims.delete(c)
      if (closing) return
      // Tuff holds at most eight claims open for one agent: a ninth is
      // told to wait. That is another runner on the same token, not a
      // fault — said once, and waited out at Tuff's pace.
      if (res.status === 429) {
        if (!crowded) log("Another runner is already taking this agent's work. Run one runner per agent.")
        crowded = true
        const wait = Math.max((res.retryAfter ?? 5) * 1000, backoff(0))
        await nap(wait)
        continue
      }
      crowded = false
      if (res.status !== 200 && res.status !== 204) {
        const wait = backoff(failures++)
        log(`Tuff answered ${res.status}. Trying again in ${Math.ceil(wait / 1000)} s.`)
        await nap(wait)
        continue
      }
      failures = 0
      const run = res.status === 200 ? res.body?.run : null
      if (!run) {
        const quick = timings.claimGap - (Date.now() - asked)
        if (quick > 0) await nap(quick)
        continue
      }
      if (!isUuid(run.id)) {
        log('Tuff sent a run without a proper id; it was left alone.')
        continue
      }
      if (runs.has(run.id)) continue
      const pick = chooseCli(run, settings, found)
      /* The CLI's own folder and the login shell's PATH on the PATH it runs with (`pathFor`). */
      const shellPath = pick.cli && typeof shell === 'function' ? ((await Promise.resolve(shell(env)).catch(() => null))?.path ?? '') : ''
      const runEnv = pick.cli ? { ...env, PATH: pathFor(pick.cli.path ?? pick.cli, env, shellPath) } : env
      const r = startRun({
        run,
        settings,
        cli: pick.cli,
        cliName: pick.name,
        agent: pick.agent,
        missing: pick.cli ? null : { why: pick.why, said: pick.said },
        call,
        log,
        timings,
        env: runEnv,
        onAuth: fatal,
      })
      runs.set(run.id, r)
      /* Say hello now, so the stop list is read every five seconds from
         the first. */
      hello()
      const body = await r.done
      runs.delete(run.id)
      if (body?.error_code === TOO_OLD) {
        /* Claude Code said it is too old. Its version is asked again and
           held to CLAUDE_MIN, rather than the copy being marked too old
           for good: a flag nothing but a probe clears is a runner that one
           odd answer stops until somebody restarts it. */
        log(`${PRODUCT[pick.name] ?? pick.name} said it is too old for the current models. Checking its version again.`)
        await reprobe(true).catch(() => {})
        hello()
      }
    }
  }

  /** A second Ctrl-C: every run's processes killed now, synchronously, before the runner exits. */
  function kill() {
    for (const r of runs.values()) r.kill()
  }

  /*
   * Tuff told the runner is gone, so the agent's page reads Not connected
   * and its dot goes grey now rather than in ninety seconds and five
   * minutes. Once, after the hellos on their way, and never holding the
   * exit longer than `byeTimeout`; nothing it answers matters. Not for a
   * token Tuff refused — it would be refused again.
   */
  async function bye() {
    if (exitCode !== 0) return
    let timer
    const limit = new Promise((r) => {
      timer = setTimeout(r, timings.byeTimeout)
    })
    const said = (async () => {
      await Promise.allSettled([...helloing])
      await call('/api/runner/bye', {}, { timeoutMs: timings.byeTimeout }).catch(() => {})
    })()
    await Promise.race([said, limit])
    clearTimeout(timer)
  }

  /**
   * Stop the runs, finish them as stopped, say goodbye and exit. `step`, if
   * given, is said on each run before its finish — why it was stopped
   * (`SETTINGS_CHANGED`, from the Mac app).
   */
  function shutdown(step) {
    if (closing) return ended
    closing = true
    for (const c of claims) c.abort(new Error('shutting down'))
    for (const r of runs.values()) r.stop('stopped', step)
    Promise.allSettled([...runs.values()].map((r) => r.done)).then(async () => {
      for (const h of timers) clearTimeout(h)
      timers.clear()
      await bye()
      finish(exitCode)
    })
    return ended
  }

  /**
   * The way out that waits: no more work is claimed, the runs in hand
   * finish as they would — the hellos go on meanwhile, so Stop and
   * messages still reach them — and then the goodbye and the exit, as
   * `shutdown`. The Mac app's, when a setting the runner cannot be told
   * changes.
   */
  function drain() {
    if (closing || draining) return ended
    draining = true
    drained()
    log(runs.size ? 'Taking no more work: stopping once the run in hand is finished.' : 'Taking no more work.')
    for (const c of claims) c.abort(new Error('draining'))
    const w = wake
    wake = () => {}
    w()
    /* Each claim loop ends once the run it holds is finished — one claimed
       as the drain began is run too, rather than left taken. */
    Promise.allSettled(loops).then(() => shutdown())
    return ended
  }

  async function start() {
    log(`Tuff runner ${version} · ${machine} · ${settings.server}`)
    log(
      `Working in ${settings.dir} · ${settings.preset}${settings.send_output ? ' · sending tool output' : ''}${settings.max > 1 ? ` · up to ${settings.max} at once` : ''}`,
    )
    /* Said once as it starts: a git older than 2.38 starts no run (`GIT_TOO_OLD`). */
    const git = gitVersionOf(env)
    if (gitTooOld(git)) log(`  Git ${git.said} is older than 2.38, so no run will start here until git is updated.`)
    sweepStale(tmpRoot ? { root: tmpRoot } : {})
    lists.refresh()
    await reprobe(true)
    models.refresh(found)
    await hello()
    if (!closing) {
      helloLoop()
      probeLoop()
      recheckLoop()
      for (let i = 0; i < settings.max; i++) loops.push(claimLoop())
    }
    return ended
  }

  return {
    start,
    shutdown,
    drain,
    kill,
    recheck,
    runs,
    get found() {
      return found
    },
    get probed() {
      return probed
    },
  }
}

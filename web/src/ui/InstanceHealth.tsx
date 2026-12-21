import { useCallback, useEffect, useRef, useState } from 'react'
import type { InstanceHealth } from '@tracker/shared-schema'
import { api, Refused } from '../data/api.js'
import { know, known } from '../data/ahead.js'
import { reaches } from '../data/socket.js'
import { relative } from '../data/words.js'
import { INSTANCE as W } from '../words/instance.js'
import { Button, Hairline, Panel, SectionHead } from './kit.jsx'
import { Line } from './WorkspaceSettings.jsx'

/**
 * Whether your own server is working.
 * Five rows, each green or red, and a red one says what to do.
 * Four are the server's answer; whether a socket reaches is this page's to
 * find out. Read on load and on "Check again", never ahead on hover: the
 * storage probe writes, and is counted.
 *
 * Drawn whole from the start — every row there, saying "Checking…" until
 * its answer — and a second visit opens on the last answer, replaced in
 * place.
 */

type State = 'ok' | 'bad' | 'checking'
type Asked = 'checking' | 'done' | 'failed' | 'many'

const KEY = '/instance/health'

/** When, as the people list says it: a minute ago, three hours ago. */
function ago(at: string): string {
  const s = (Date.now() - Date.parse(at)) / 1000
  if (s < 60) return relative(0, 'minute')
  if (s < 3600) return relative(-Math.round(s / 60), 'minute')
  if (s < 86_400) return relative(-Math.round(s / 3600), 'hour')
  return relative(-Math.round(s / 86_400), 'day')
}

export function Health() {
  const [h, setH] = useState<InstanceHealth | null>(() => known<InstanceHealth>(KEY))
  const [asked, setAsked] = useState<Asked>('checking')
  /* The socket's last answer, kept while it is asked again. */
  const [socket, setSocket] = useState<boolean | null>(null)
  const [probing, setProbing] = useState(true)
  const live = useRef(true)

  const run = useCallback(() => {
    setAsked('checking')
    setProbing(true)
    void api<InstanceHealth>(`${KEY}?origin=${encodeURIComponent(location.origin)}`)
      .then((r) => {
        if (!live.current) return
        setH(know(KEY, r))
        setAsked('done')
      })
      .catch((err) => {
        if (live.current) setAsked(err instanceof Refused && err.status === 429 ? 'many' : 'failed')
      })
    void reaches('/ws/me').then((yes) => {
      if (!live.current) return
      setSocket(yes)
      setProbing(false)
    })
  }, [])

  useEffect(() => {
    live.current = true
    run()
    return () => {
      live.current = false
    }
  }, [run])

  /* A row the server answers: its last answer, kept while a new one is
     asked; "Checking…" before the first; and the failure, grey, when the
     asking failed — an old answer then would say more than is known. */
  const served = (row: (x: InstanceHealth) => { state: State; hint: string }): { state: State; hint: string } => {
    if (asked === 'many') return { state: 'checking', hint: W.tooMany }
    if (asked === 'failed') return { state: 'checking', hint: W.couldntCheck }
    return h ? row(h) : { state: 'checking', hint: W.checking }
  }

  const here = location.origin
  const worker = served((x) => {
    const w = x.worker
    if (w.alive && w.clearing) return { state: 'ok', hint: W.workerOk(w.seen_at ? ago(w.seen_at) : relative(0, 'minute')) }
    if (w.alive) return { state: 'bad', hint: W.workerLate }
    return { state: 'bad', hint: w.seen_at ? `${W.workerDown} ${W.workerLastSeen(ago(w.seen_at))}` : W.workerDown }
  })
  const storage = served((x) =>
    x.storage.failed === null
      ? { state: 'ok', hint: W.storageOk }
      : {
          state: 'bad',
          hint: x.storage.failed === 'write' ? W.storageWrite : x.storage.failed === 'read' ? W.storageRead : W.storageRemove,
        },
  )
  const address = served((x) =>
    x.app_url === 'same'
      ? { state: 'ok', hint: W.addressOk }
      : { state: 'bad', hint: x.app_url === 'unset' ? W.addressUnset(here) : W.addressOther(here) },
  )
  const database = served((x) => (x.database.current ? { state: 'ok', hint: W.databaseOk } : { state: 'bad', hint: W.databaseBehind }))
  const sock: { state: State; hint: string } =
    socket === null
      ? { state: 'checking', hint: W.checking }
      : socket
        ? { state: 'ok', hint: W.socketOk }
        : { state: 'bad', hint: W.socketDown }

  const rows: [string, string, { state: State; hint: string }][] = [
    ['worker', W.worker, worker],
    ['storage', W.storage, storage],
    ['socket', W.socket, sock],
    ['address', W.address, address],
    ['database', W.database, database],
  ]

  return (
    <section className="mt-9 flex flex-col gap-3" data-testid="instance-health">
      <div className="flex items-center justify-between gap-4">
        <SectionHead>{W.health}</SectionHead>
        <Button data-testid="instance-health-again" disabled={asked === 'checking' || probing} onClick={run}>
          {W.checkAgain}
        </Button>
      </div>
      <Panel>
        {rows.map(([id, label, { state, hint }], i) => (
          <div key={id} className="contents">
            {i > 0 && <Hairline inset={16} />}
            <div data-testid={`instance-health-${id}`} data-state={state}>
              <Line
                label={
                  <span className="inline-flex items-center gap-2">
                    <Light state={state} />
                    {label}
                  </span>
                }
                hint={hint}
              />
            </div>
          </div>
        ))}
      </Panel>
    </section>
  )
}

/** Green, red, or grey while it is asked. Eight pixels, said in words to a screen reader. */
function Light({ state }: { state: State }) {
  return (
    <span
      role="img"
      aria-label={state === 'ok' ? W.working : state === 'bad' ? W.needsAttention : W.checking}
      className="inline-block size-2 shrink-0 rounded-full"
      style={{ background: state === 'ok' ? 'var(--tint-3)' : state === 'bad' ? 'var(--danger)' : 'var(--ink-3)' }}
    />
  )
}

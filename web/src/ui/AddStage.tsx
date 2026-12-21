import { type AgentFace, type AgentTint } from '@tracker/shared-schema'
import { AGENTS as W } from '../words/agents.js'
import { INVITE_DIALOG as I } from '../words/inviteDialog.js'
import { AgentFaceMark, Avatar, notALogin, usePhone, type FaceMoment } from './kit.jsx'
import { faceLight, pixelHeartSvg } from '../data/agentFaces.js'
import { Icon } from './glyphs.jsx'
import { useEffect, useRef, useState } from 'react'

/*
 * The stage of the window that brings somebody in.
 * One composition on one axis, in a band across the window's top: the
 * picture centred — the agent's face as it is chosen, alive, or a few faces
 * leaning on each other before; or the person being invited, as their
 * initials — then the name centred under it, in a field as wide as what is
 * typed in it. Nothing under the name: a line saying how it is reached, or
 * "Member · On 2 projects", repeated what the step below already shows,
 * and we took it off. The same on a phone, smaller.
 */

/**
 * A few faces in one pile, before its own is chosen: a hero in the
 * middle, the others tucked against and behind it, each tossed a few
 * degrees its own way, each a glaze of its own. Drawn back to front, so
 * the order of the list is the order in depth; every piece throws a soft
 * shadow on what is behind it (`[data-face-cluster] .af-piece`). We asked for a pile, not faces floating apart.
 */
const CLUSTER: readonly { id: AgentFace; tint: AgentTint; x: number; y: number; size: number; tilt: number }[] = [
  { id: 'geo-2', tint: 'yellow', x: 50, y: -26, size: 56, tilt: 14 },
  { id: 'bot-2', tint: 'orange', x: -56, y: -16, size: 64, tilt: -12 },
  { id: 'bot-1', tint: 'blue', x: 0, y: 2, size: 104, tilt: -3 },
  { id: 'bot-5', tint: 'purple', x: -46, y: 30, size: 52, tilt: 9 },
  { id: 'bot-3', tint: 'mint', x: 50, y: 28, size: 56, tilt: -8 },
]

/** The picture's cell: one height on every step, so the name under it never moves. */
const cell = (phone: boolean) => (phone ? { w: 64, h: 64, face: 64 } : { w: 240, h: 112, face: 112 })

/** The band's own layout, the same for both stages: picture and name, on one centred axis. */
const BAND = 'flex w-full min-w-0 flex-col items-center px-4 pt-2 pb-4 text-center sm:px-8 sm:py-5'

function Cluster({ alive }: { alive: boolean }) {
  return (
    <>
      {CLUSTER.map((c) => (
        /* The tilt is the piece's, outside the face: a turn moves the
           drawing's layers inside it and the tilt stays. */
        <span
          key={c.id}
          className="af-piece absolute"
          style={{ left: '50%', top: '50%', transform: `translate(${c.x - c.size / 2}px, ${c.y - c.size / 2}px) rotate(${c.tilt}deg)` }}
        >
          <AgentFaceMark id={c.id} tint={c.tint} size={c.size} full={alive} />
        </span>
      ))}
    </>
  )
}

/*
 * The stage's easter egg: the face pressed five times within two
 * seconds has hearts for eyes for a moment and a few hearts float up from
 * it, with a hop. Once a streak: pressing on does nothing more until the
 * presses stop for two seconds. Nothing is sent, nothing drawn again.
 */
const LOVE_PRESSES = 5
const LOVE_WITHIN = 2000
const LOVE_FOR = 1500
/** Where each floating heart starts and ends, around the face's middle. */
/* Upright, as a screen's pixels are; sizes in whole cells of eight. */
const FLOAT: readonly { x0: number; x1: number; y1: number; delay: number; size: number }[] = [
  { x0: -8, x1: -36, y1: -64, delay: 0, size: 16 },
  { x0: 6, x1: 30, y1: -76, delay: 90, size: 24 },
  { x0: -2, x1: -6, y1: -84, delay: 180, size: 12 },
  { x0: 10, x1: 52, y1: -56, delay: 260, size: 12 },
  { x0: -12, x1: -56, y1: -48, delay: 340, size: 16 },
]

function useLove() {
  const [love, setLove] = useState<number | null>(null)
  const presses = useRef<number[]>([])
  const spent = useRef(false)
  useEffect(() => {
    if (love === null) return
    const t = setTimeout(() => setLove(null), LOVE_FOR)
    return () => clearTimeout(t)
  }, [love])
  const press = () => {
    const now = performance.now()
    const last = presses.current.at(-1)
    if (last !== undefined && now - last > LOVE_WITHIN) {
      presses.current = []
      spent.current = false
    }
    presses.current = [...presses.current.filter((t) => now - t <= LOVE_WITHIN), now]
    if (!spent.current && presses.current.length >= LOVE_PRESSES) {
      spent.current = true
      setLove(now)
    }
  }
  return { love, press }
}

/* On a phone the stage is a short band with the face near its top, so the
   hearts go out to the sides more than up, and stay in the band. */
function Hearts({ at, low, face, tint }: { at: number; low: boolean; face: AgentFace; tint: AgentTint | null }) {
  const { light, dot } = faceLight(face, tint)
  return (
    <span
      data-love-at={at}
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{ ['--eye' as string]: light, ['--eye-dot' as string]: dot }}
    >
      {FLOAT.map((h) => (
        <span
          key={`${h.x0}${h.x1}`}
          data-love-heart
          style={{
            width: h.size,
            height: h.size,
            marginLeft: -h.size / 2,
            marginTop: -h.size / 2,
            animationDelay: `${h.delay}ms`,
            ['--x0' as string]: `${h.x0}px`,
            ['--x1' as string]: `${low ? h.x1 * 1.6 : h.x1}px`,
            ['--y1' as string]: `${low ? Math.round(h.y1 * 0.3) : h.y1}px`,
          }}
          dangerouslySetInnerHTML={{ __html: pixelHeartSvg(h.size) }}
        />
      ))}
    </span>
  )
}

export function AgentStage({
  face,
  tint,
  name,
  setName,
  cluster,
  moment,
  locked,
}: {
  face: AgentFace
  tint: AgentTint | null
  name: string
  setName: (name: string) => void
  /** The first step: a few faces, before its own is chosen. */
  cluster: boolean
  moment?: FaceMoment | null | undefined
  /** Made: the name is said, not typed. */
  locked?: boolean
}) {
  const phone = usePhone()
  const box = cell(phone)
  /* A phone has no room for the faces leaning on each other: its own face,
     dealt when the window opened, from the first step. */
  const crowd = cluster && !phone
  const { love, press } = useLove()
  /* The hearts are for the face being chosen: the second step only — not
     the first step's faces, a phone's single one there, or the face made. */
  const picking = !cluster && !locked
  /* The moment the face plays: the window's own (a spin when made), or
     the hop under the hearts — held here, so the hearts ending never
     plays the window's moment again. */
  const [played, setPlayed] = useState(moment ?? null)
  useEffect(() => setPlayed(moment ?? null), [moment])
  useEffect(() => {
    if (love !== null) setPlayed({ name: 'hop', at: love })
  }, [love])
  return (
    <div data-agent-stage className={BAND}>
      {/* Both drawn in one cell, the one not shown faded out: the step
          changing never changes the stage's height. */}
      <div data-stage-picture className="grid shrink-0 place-items-center" style={{ width: box.w, height: box.h }}>
        {!phone && (
          <div
            data-face-cluster
            aria-hidden={!crowd || undefined}
            className="relative [grid-area:1/1] size-full transition-[opacity,transform] duration-200 ease-[var(--ease-out)]"
            style={{ opacity: crowd ? 1 : 0, transform: crowd ? 'none' : 'scale(0.96)' }}
          >
            <Cluster alive={crowd} />
          </div>
        )}
        <div
          data-stage-face
          data-loving={love !== null || undefined}
          onClick={picking ? press : undefined}
          className="relative [grid-area:1/1] select-none transition-[opacity,transform] duration-200 ease-[var(--ease-out)] [-webkit-tap-highlight-color:transparent]"
          style={{ opacity: crowd ? 0 : 1, transform: crowd ? 'scale(0.96)' : 'none' }}
        >
          <AgentFaceMark id={face} tint={tint} size={box.face} full={!crowd} moment={played} love={love !== null} />
          {love !== null && <Hearts at={love} low={phone} face={face} tint={tint ?? null} />}
        </div>
      </div>
      <div className="mt-3 flex h-10 max-w-full items-center justify-center">
        {locked ? (
          <span className="truncate text-lg font-semibold text-ink">{name.trim()}</span>
        ) : (
          /* As wide as what is in it, between a short name and the band's
             measure: a hidden copy of the words sizes the cell the field
             fills, so it grows from its middle as it is typed. */
          <span className="inline-grid h-10 max-w-full min-w-48 sm:max-w-96">
            <span aria-hidden className="invisible [grid-area:1/1] overflow-hidden px-4 text-lg leading-10 font-semibold whitespace-pre">
              {name || W.namePlaceholder}
            </span>
            <input
              {...notALogin}
              data-testid="agent-name"
              aria-label={W.name}
              /* No width of its own: the copy of its words above sizes it. */
              size={1}
              value={name}
              maxLength={60}
              placeholder={W.namePlaceholder}
              onChange={(e) => setName(e.target.value)}
              data-stage-name
              className="[grid-area:1/1] h-10 w-full min-w-0 rounded-[var(--r-tile)] px-4 text-center text-lg font-semibold text-ink placeholder:font-normal placeholder:text-[var(--ink-3)]"
            />
          </span>
        )}
      </div>
    </div>
  )
}

/** Only the faces, where there is nothing to name yet — agents held back by the edition. */
export function ClusterStage() {
  const phone = usePhone()
  if (phone) return null
  const box = cell(false)
  return (
    <div className={BAND}>
      <div data-face-cluster className="relative" style={{ width: box.w, height: box.h }}>
        <Cluster alive />
      </div>
    </div>
  )
}

/** The person being invited: their initials as they will be drawn, and what they will be. */
export function InviteStage({ emails }: { emails: string[] }) {
  const phone = usePhone()
  const box = cell(phone)
  const big = phone ? 64 : 96
  const shown = emails.slice(0, 3)
  const said = emails.length === 0 ? I.stageNobody : emails.length === 1 ? emails[0]! : I.stageMany(emails.length)
  return (
    <div data-invite-stage className={BAND}>
      <div data-stage-picture className="grid shrink-0 place-items-center" style={{ width: box.w, height: box.h }}>
        {shown.length === 0 ? (
          /* Nobody yet: the disc a first address's initials will fill, the
             same size, in the quiet fill — on the stage's white the surface
             was the stage itself, and the glyph floated on nothing. */
          <span
            data-invite-nobody
            className="flex items-center justify-center rounded-full bg-track text-ink-3"
            style={{ width: big, height: big }}
          >
            <Icon name="person" size={phone ? 24 : 40} />
          </span>
        ) : (
          <span className="flex items-center">
            {shown.map((e, i) => (
              <span
                key={e}
                className="af-stack flex rounded-full transition-transform duration-200 ease-[var(--ease-out)]"
                style={{
                  marginLeft: i ? -big / 4 : 0,
                  boxShadow: i ? '0 0 0 4px var(--staged-group)' : undefined,
                  ['--af-ground' as string]: 'var(--staged-group)',
                }}
              >
                <Avatar id={e} name={e} size={shown.length > 1 ? Math.round((big * 0.72) / 4) * 4 : big} on="var(--staged-group)" />
              </span>
            ))}
          </span>
        )}
      </div>
      <div className="mt-3 flex h-10 max-w-full items-center justify-center">
        <span data-invite-stage-who className={`truncate text-lg font-semibold ${emails.length ? 'text-ink' : 'text-ink-3'}`}>
          {said}
        </span>
      </div>
    </div>
  )
}

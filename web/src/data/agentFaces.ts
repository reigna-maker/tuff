import type { AgentFace, AgentTint } from '@tracker/shared-schema'

/**
 * The premade faces an agent can wear.
 *
 * Eighteen, in three sets: ten robots, four one-eyed shapes and four soft
 * blobs. Each is a glazed toy with no disc behind it: the head's own
 * silhouette is the avatar, on nothing, with its soft shadow under it. The
 * glaze is the face's tint, lit from the upper left, with a hard catch of
 * light on it; the fittings (ears, stalks, a stand) are white porcelain;
 * the eyes sit behind smoked glass of the glaze's own hue and are lit in a
 * pale tint of it. Porcelain and graphite are two of the tints, and their
 * eyes are lit amber.
 *
 * Every colour in a face is mixed from its one tint (`tone`), so any face
 * draws in any of the twelve `AGENT_TINTS`, the names the server keeps
 * (`AgentTint`). The parts that move carry a class (`af-eyes`, `af-glow`,
 * `af-look`, `af-orbit`, `af-sway`) and `theme.css` says when they move.
 *
 * **Gradients, and their ids.** The depth is gradients, and a gradient is
 * found by an id. Twenty faces inline on one screen would share those ids,
 * and the first one in the document — perhaps inside a hidden panel, where
 * a gradient does not paint — would paint them all. So the art names its
 * paints (`url(#shell)`) and `agentFaceSvg` writes them out under ids of
 * that one drawing's own (`uid`): each face carries its own `<defs>` and
 * needs nothing else on the page. The paints are a small fixed vocabulary
 * — linear and radial gradients in the shape's own box, stops of a colour
 * and an opacity — which is what the Apple apps' `sync-faces.mjs` has to
 * read.
 *
 * The same strings are written out as the static `/faces/<id>.svg` and
 * `/faces/<id>.png`, and a PNG of each face in each tint as
 * `/faces/<id>-<tint>.png`, which the API hands back as `avatar_url`
 * (`web/scripts/agent-faces.ts`).
 */

/* ------------------------------------------------------------- colour */

type Rgb = [number, number, number]

function rgb(hex: string): Rgb {
  const v = Number.parseInt(hex.slice(1), 16)
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255]
}

function hex(c: Rgb): string {
  return `#${c
    .map((v) =>
      Math.round(Math.max(0, Math.min(255, v)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`
}

/** `a` moved `t` of the way to `b`. */
function mix(a: string, b: string, t: number): string {
  const x = rgb(a)
  const y = rgb(b)
  return hex([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t])
}

/** How light a colour reads, 0 to 1. */
function lightness(c: string): number {
  const [r, g, b] = rgb(c)
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255
}

const WHITE = '#ffffff'
const BLACK = '#000000'
const INK = '#16171c'
const AMBER = '#ffc861'

/**
 * The twelve tints a face is glazed in, by the names the server keeps
 * (`AgentTint`): the product's own hues (`--tint-*`), mint, and the two
 * neutrals of a toy shelf, white porcelain and graphite.
 */
export const TINT_HUES: Record<AgentTint, string> = {
  porcelain: '#f4f5f8',
  graphite: '#56565d',
  red: '#ff3b30',
  orange: '#ff9500',
  yellow: '#ffcc00',
  green: '#34c759',
  mint: '#00c7be',
  teal: '#30b0c7',
  blue: '#0a7fff',
  indigo: '#5856d6',
  purple: '#b35be0',
  pink: '#ff2d55',
}

export const AGENT_TINTS = Object.keys(TINT_HUES) as AgentTint[]

/**
 * The glazes offered when a face is chosen, in the picker's order. The
 * author's frame had ten in one row, purple and pink left out so it fit;
 * then he asked for the faces and the glazes on one grid of six columns,
 * and in two rows of six all twelve fit again. The offer is
 * its own list so that a glaze can leave it without leaving the product:
 * one kept still draws, and the server takes all twelve.
 */
export const OFFERED_TINTS: readonly AgentTint[] = AGENT_TINTS

/** Everything a face mixes from its one tint. */
type Tone = {
  t: string
  /** The glaze: where it faces the light, its middle, where it turns away. */
  top: string
  mid: string
  low: string
  /** The hairline round the silhouette, so a pale face holds on a pale page. */
  edge: string
  /** A recess pressed into the glaze: shaded above, lit below. */
  pressTop: string
  pressLow: string
  /** Smoked glass of the glaze's hue, top and bottom. */
  smoke: string
  smokeDeep: string
  /** What glows behind the glass. */
  light: string
  /** A thing printed on the glaze: ink on a light one, white on a dark one. */
  print: string
  /** The lamp on top: warm, or coral where the tint is warm already. */
  lamp: string
}

function warm(t: string): boolean {
  const [r, , b] = rgb(t)
  return r > 200 && b < 110 && r - b > 120
}

function tone(tint: AgentTint): Tone {
  const t = TINT_HUES[tint]
  const lamp = warm(t) ? '#ff5f57' : '#ffb21e'
  if (tint === 'porcelain') {
    return {
      t,
      top: WHITE,
      mid: '#f2f3f6',
      low: '#d4d7de',
      edge: '#8d929e',
      pressTop: '#a9adb8',
      pressLow: '#f5f6f8',
      smoke: '#30323a',
      smokeDeep: '#121317',
      light: AMBER,
      print: INK,
      lamp,
    }
  }
  if (tint === 'graphite') {
    return {
      t,
      top: '#8d8d95',
      mid: t,
      low: '#2e2e33',
      edge: '#1c1c20',
      pressTop: '#1f1f23',
      pressLow: '#7a7a82',
      smoke: '#1d1d22',
      smokeDeep: '#09090b',
      light: AMBER,
      print: WHITE,
      lamp,
    }
  }
  const low = mix(t, BLACK, 0.24)
  return {
    t,
    top: mix(t, WHITE, 0.42),
    mid: t,
    low,
    edge: mix(t, BLACK, 0.5),
    pressTop: mix(t, BLACK, 0.48),
    pressLow: mix(t, WHITE, 0.45),
    smoke: mix(t, INK, 0.78),
    smokeDeep: mix(t, INK, 0.93),
    light: mix(t, WHITE, 0.72),
    print: lightness(t) > 0.62 ? INK : WHITE,
    lamp,
  }
}

/* -------------------------------------------------------------- paint */

type Stop = readonly [offset: number, colour: string, opacity?: number]

/**
 * A gradient in the box of the shape it fills (`objectBoundingBox`): the
 * whole of what the faces paint with besides flat colour.
 */
export type Paint =
  | { kind: 'linear'; x1: number; y1: number; x2: number; y2: number; stops: readonly Stop[] }
  | { kind: 'radial'; cx: number; cy: number; r: number; fx?: number; fy?: number; stops: readonly Stop[] }
  /* A grid of lit cells in the drawing's own units — an LED's pixels. */
  | { kind: 'dots'; size: number; r: number; colour: string; stops: readonly Stop[] }

const down = (stops: readonly Stop[]): Paint => ({ kind: 'linear', x1: 0, y1: 0, x2: 0, y2: 1, stops })
const round = (stops: readonly Stop[], cx = 0.5, cy = 0.5, r = 0.5): Paint => ({ kind: 'radial', cx, cy, r, stops })

/** An LED's pitch and its lit cell's radius, in the drawing's units. */
const CELL = 0.9
const DOT = 0.34

/** The material: every paint a face may name, mixed from its tone. */
function paints(k: Tone): Record<string, Paint> {
  return {
    /* The glaze, lit from above. */
    shell: down([
      [0, k.top],
      [0.48, k.mid],
      [1, k.low],
    ]),
    /* White porcelain fittings: ears, stalks, a stand, a brim. */
    fitting: down([
      [0, WHITE],
      [0.55, '#eef0f3'],
      [1, '#c6cad3'],
    ]),
    recess: down([
      [0, k.pressTop],
      [1, k.pressLow],
    ]),
    /* Smoked glass: a little lighter where the eyes are, darker at its
       edges, as thick glass is; a faint band of the window across it. */
    smoke: round(
      [
        [0, mix(k.smoke, k.light, 0.1)],
        [0.62, k.smoke],
        [1, k.smokeDeep],
      ],
      0.5,
      0.46,
      0.72,
    ),
    sheen: down([
      [0, WHITE, 0.2],
      [1, WHITE, 0],
    ]),
    /* The recess's own shadow, falling on the top of the glass. */
    inset: down([
      [0, BLACK, 0.5],
      [1, BLACK, 0],
    ]),
    /* What is lit behind the glass, and the little light it spills on it. */
    halo: round([
      [0, k.light, 0.5],
      [0.45, k.light, 0.16],
      [1, k.light, 0],
    ]),
    /* An LED's cells, lit; the eye's own shape is filled with them. */
    led: { kind: 'dots', size: CELL, r: DOT, colour: mix(k.light, WHITE, 0.35), stops: [] },
    /* The light on the glaze, soft, along the head's own shape — the shell
       filled again, brightest high on the side the window is. */
    gloss: round(
      [
        [0, WHITE, 0.55],
        [0.5, WHITE, 0.16],
        [1, WHITE, 0],
      ],
      0.3,
      0.14,
      0.62,
    ),
    /* Where two parts meet, a little light is kept out. */
    occlude: round([
      [0, BLACK, 0.3],
      [1, BLACK, 0],
    ]),
    /* The tight dark shadow right where the head stands. */
    contact: round([
      [0, BLACK, 0.42],
      [0.6, BLACK, 0.14],
      [1, BLACK, 0],
    ]),
    /* A glass bead, lit from inside, catching the window at its top. */
    bead: round(
      [
        [0, WHITE],
        [0.32, mix(k.lamp, WHITE, 0.35)],
        [1, mix(k.lamp, BLACK, 0.22)],
      ],
      0.36,
      0.3,
      0.75,
    ),
    /* The head's shadow on whatever it stands on. */
    cast: round([
      [0, BLACK, 0.16],
      [1, BLACK, 0],
    ]),
    /* Printed ink, for an eye on the glaze. */
    ink: down([
      [0, '#45474f'],
      [1, '#121317'],
    ]),
    /* A lens's iris, lit from behind. */
    iris: round(
      [
        [0, mix(k.light, WHITE, 0.5)],
        [0.6, k.light],
        [1, mix(k.light, k.smoke, 0.35)],
      ],
      0.42,
      0.38,
      0.62,
    ),
    /* Frosted glass, a little of the glaze in it. */
    frost: down([
      [0, mix(k.mid, WHITE, 0.85), 0.75],
      [1, mix(k.mid, WHITE, 0.5), 0.55],
    ]),
  }
}

/* ------------------------------------------------------------- shapes */

const P = (name: string) => `url(#${name})`
const n = (v: number) => String(Math.round(v * 100) / 100)

type Shape = (fill: string, extra?: string) => string

const rect =
  (x: number, y: number, w: number, h: number, r: number): Shape =>
  (fill, extra = '') =>
    `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(r)}" fill="${fill}"${extra}/>`
const circle =
  (cx: number, cy: number, r: number): Shape =>
  (fill, extra = '') =>
    `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}"${extra}/>`
const ellipse =
  (cx: number, cy: number, rx: number, ry: number): Shape =>
  (fill, extra = '') =>
    `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${extra}/>`
const path =
  (d: string): Shape =>
  (fill, extra = '') =>
    `<path d="${d}" fill="${fill}"${extra}/>`

/** A polygon with its corners rounded by `r`, as a path of lines and quadratics. */
function rounded(points: readonly [number, number][], r: number): string {
  const at = (i: number) => points[(i + points.length) % points.length]!
  const toward = (a: [number, number], b: [number, number]): [number, number] => {
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const len = Math.hypot(dx, dy)
    return [a[0] + (dx / len) * r, a[1] + (dy / len) * r]
  }
  let d = ''
  for (let i = 0; i < points.length; i++) {
    const p = at(i)
    const a = toward(p, at(i - 1))
    const b = toward(p, at(i + 1))
    d += `${i ? 'L' : 'M'}${n(a[0])} ${n(a[1])} Q${n(p[0])} ${n(p[1])} ${n(b[0])} ${n(b[1])} `
  }
  return `${d}Z`
}

/** The head: its glaze, and a hairline round it so a pale one holds on a pale page. */
const shell = (s: Shape, k: Tone) => s(P('shell')) + s(P('gloss')) + s('none', ` stroke="${k.edge}" stroke-width="0.7" opacity="0.4"`)

/** A soft shadow where a part meets the head: under a bead, beside an ear, under a rim. */
const occlusion = (cx: number, cy: number, rx: number, ry: number) => ellipse(cx, cy, rx, ry)(P('occlude'))

/** A porcelain fitting, with the same hairline. */
const fitting = (s: Shape) => s(P('fitting')) + s('none', ' stroke="#8d929e" stroke-width="0.6" opacity="0.35"')

/** A hard catch of light on the glaze. */
const glint = (cx: number, cy: number, rx: number, ry: number, turn: number, opacity = 0.9) =>
  `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" transform="rotate(${turn} ${n(cx)} ${n(cy)})" fill="${WHITE}" opacity="${opacity}"/>`

/** The head's soft shadow, under where it stands. */
/* A wide soft shadow on whatever it stands on, and a tight dark one right under it. */
const shadow = (cx: number, cy: number, rx: number, ry: number) =>
  ellipse(cx, cy, rx * 1.15, ry * 1.2)(P('cast')) + ellipse(cx, cy - ry * 0.25, rx * 0.62, ry * 0.42)(P('contact'))

/** A window of smoked glass set into the glaze, its rim pressed in. */
/* A screen with depth: its bevelled rim and the shadow under it, the
   smoked glass, the rim's shadow falling on its top, and a faint band of
   the window across it. */
function visor(x: number, y: number, w: number, h: number, r: number): string {
  return (
    occlusion(x + w / 2, y + h + 1.4, w * 0.5, 1.1) +
    rect(x - 1.2, y - 1.2, w + 2.4, h + 2.4, r + 1.2)(P('recess')) +
    rect(x, y, w, h, r)(P('smoke')) +
    rect(x, y, w, Math.max(h * 0.34, 1.6), r)(P('inset')) +
    rect(x + w * 0.1, y + h * 0.12, w * 0.8, Math.max(h * 0.1, 0.6), Math.max(h * 0.05, 0.3))(P('sheen'))
  )
}

/**
 * An eye lit in LEDs: the shape dimly lit, and its cells over it. Under 64
 * pixels the cells are smaller than a pixel and would only shimmer, so the
 * shape is lit whole there instead (`.af[data-small]` in the theme).
 */
const led = (s: Shape, k: Tone) => s(k.light, ' class="af-led-base" opacity="0.5"') + s(P('led'), ' class="af-led"')

/** A lit dot behind the glass, with the light it spills. */
function litDot(cx: number, cy: number, r: number, k: Tone): string {
  return circle(cx, cy, r * 2)(P('halo')) + led(circle(cx, cy, r), k)
}

/** A lit bar (or pill) behind the glass. */
function litBar(cx: number, cy: number, w: number, h: number, k: Tone): string {
  const r = Math.min(w, h) / 2
  return ellipse(cx, cy, w * 0.9, h * 0.9)(P('halo')) + led(rect(cx - w / 2, cy - h / 2, w, h, r), k)
}

/*
 * A heart lit on an LED screen — the stage's easter egg: the
 * same cells as an eye, on the same grid, in the eye's own light, with the
 * same dim base under them and glow round them. Two sizes, so a heart is
 * never finer than the screen's own cells.
 */
const HEART_ROWS = {
  tiny: ['.#.#.', '#####', '.###.', '..#..'],
  small: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'],
  large: ['.###.###.', '#########', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'],
} as const

/** The light a face's eyes are lit in, and its cells' colour. */
export function faceLight(id: AgentFace, tint?: AgentTint | null): { light: string; dot: string } {
  const k = tone(tint ?? RECIPES[id].tint)
  return { light: k.light, dot: mix(k.light, WHITE, 0.35) }
}

/**
 * One heart where an eye is, centred on (cx, cy), the big one where the
 * eye is wider than seven units and the tiny one where it is narrower than
 * five, so it stays inside a small window. Its rows are groups (`af-love-row`, with
 * `--on` and `--off` their turn), so the screen can redraw it a row at a
 * time; `uid` keeps its glow's gradient its own.
 */
export function ledHeart(id: AgentFace, tint: AgentTint | null | undefined, cx: number, cy: number, size: number, uid: string): string {
  const { light, dot } = faceLight(id, tint)
  const rows = size > 7 ? HEART_ROWS.large : size < 5 ? HEART_ROWS.tiny : HEART_ROWS.small
  const w = rows[0].length
  const h = rows.length
  /* On the screen's own grid: the eye's cells and the heart's line up. */
  const x0 = Math.round((cx - (w * CELL) / 2) / CELL) * CELL
  const y0 = Math.round((cy - (h * CELL) / 2) / CELL) * CELL
  const glow = `${uid}-glow`
  const step = 150 / h
  const lines = rows
    .map((row, j) => {
      let base = ''
      let cells = ''
      for (let i = 0; i < w; i++) {
        if (row[i] !== '#') continue
        const x = x0 + i * CELL
        const y = y0 + j * CELL
        base += `M${n(x)} ${n(y)}h${CELL}v${CELL}h-${CELL}z`
        cells += circle(x + CELL / 2, y + CELL / 2, DOT)(dot)
      }
      return `<g class="af-love-row" style="--on:${Math.round(j * step)}ms;--off:${Math.round(j * step)}ms"><path d="${base}" fill="${light}" class="af-led-base" opacity="0.5"/><g class="af-led">${cells}</g></g>`
    })
    .join('')
  const mx = x0 + (w * CELL) / 2
  const my = y0 + (h * CELL) / 2
  return (
    `<defs><radialGradient id="${glow}"><stop offset="0" stop-color="${light}" stop-opacity="0.5"/><stop offset="0.45" stop-color="${light}" stop-opacity="0.16"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient></defs>` +
    `<g class="af-love-glow">${ellipse(mx, my, w * CELL * 0.85, h * CELL * 0.85)(`url(#${glow})`)}</g>` +
    lines
  )
}

/**
 * The small heart that floats up from the face: the same heart in the same
 * cells, a square of eight cells round it, its light given by the one who
 * draws it (`--eye`, `--eye-dot`).
 */
export function pixelHeartSvg(px: number): string {
  let base = ''
  let cells = ''
  HEART_ROWS.small.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] !== '#') continue
      base += `M${i + 0.5} ${j + 1}h1v1h-1z`
      cells += `<circle cx="${i + 1}" cy="${j + 1.5}" r="0.4"/>`
    }
  })
  return `<svg viewBox="0 0 8 8" width="${px}" height="${px}" aria-hidden="true"><path d="${base}" fill="var(--eye)" opacity="0.55"/><g fill="var(--eye-dot)">${cells}</g></svg>`
}

/** An eye printed on the glaze in ink, with the window caught in it. */
function inkEye(cx: number, cy: number, rx: number, ry: number): string {
  return ellipse(cx, cy, rx, ry)(P('ink')) + circle(cx + rx * 0.32, cy - ry * 0.36, Math.min(rx, ry) * 0.36)(WHITE)
}

/** A glass bead, lit — the antenna's lamp. */
const bead = (cx: number, cy: number, r: number) =>
  `${occlusion(cx, cy + r * 0.95, r * 0.75, r * 0.32)}<g class="af-glow">${circle(cx, cy, r)(P('bead'))}${circle(cx - r * 0.32, cy - r * 0.36, r * 0.3)(WHITE, ' opacity="0.9"')}</g>`

/** A stalk: a thin rod, grey enough to hold on a white page and a dark one. */
const stalk = (x1: number, y1: number, x2: number, y2: number, width = 2) =>
  `${occlusion(x1, y1 + 0.3, width * 0.9, width * 0.4)}<path d="M${n(x1)} ${n(y1)} L${n(x2)} ${n(y2)}" stroke="#b9bdc7" stroke-width="${width}" stroke-linecap="round" fill="none"/>`

/** A line printed on the glaze — a mouth, a smile. */
const printed = (d: string, k: Tone, width = 1.6) =>
  `<path d="${d}" stroke="${k.print}" stroke-width="${width}" stroke-linecap="round" fill="none"/>`

/**
 * A camera's lens: a pressed rim, smoked glass, and a lit iris that looks
 * about. The whole lens blinks.
 */
function lens(cx: number, cy: number, r: number, k: Tone): string {
  return `<g class="af-eyes">${circle(cx, cy, r + 1)(P('recess'))}${circle(cx, cy, r)(P('smoke'))}<g class="af-look">${circle(cx, cy, r * 0.78)(P('halo'))}${circle(cx, cy, r * 0.5)(P('iris'))}${circle(cx, cy, r * 0.2)(k.smokeDeep)}${circle(cx - r * 0.2, cy - r * 0.22, r * 0.12)(WHITE)}</g>${ellipse(cx, cy - r * 0.5, r * 0.62, r * 0.3)(P('sheen'))}</g>`
}

/** A four-pointed glint of light, as a lamp is drawn on the shapes. */
function sparkle(cx: number, cy: number, s: number, k: Tone): string {
  const d = `M${n(cx)} ${n(cy - s)} Q${n(cx + s * 0.18)} ${n(cy - s * 0.18)} ${n(cx + s)} ${n(cy)} Q${n(cx + s * 0.18)} ${n(cy + s * 0.18)} ${n(cx)} ${n(cy + s)} Q${n(cx - s * 0.18)} ${n(cy + s * 0.18)} ${n(cx - s)} ${n(cy)} Q${n(cx - s * 0.18)} ${n(cy - s * 0.18)} ${n(cx)} ${n(cy - s)} Z`
  return `<g class="af-glow">${path(d)(k.lamp)}</g>`
}

/* --------------------------------------------------------------- art */

/**
 * A face in its layers, so it can turn: what lies under it and stays (its shadow); what stands
 * on top and at its sides, which swing round the head's axis; the glazed
 * shell, which narrows a little as it turns; the light on the glaze, which
 * stays where the window is; and the front — the glass, the eyes, a mouth
 * — which slides across the head and foreshortens.
 */
type Drawn = {
  under: string
  top?: string
  sides?: string
  shell: string
  light?: string
  front: string
  /** The head's middle, and how far its front stands from it, in face units. */
  axis?: readonly [cx: number, cy: number, depth: number]
}

type Recipe = { set: 'bot' | 'blob' | 'geo'; tint: AgentTint; draw: (k: Tone) => Drawn }

const RECIPES: Record<AgentFace, Recipe> = {
  /* ---------------------------------------------------------- robots */

  /* A box with ear pods and one antenna; tall pill eyes. */
  'bot-1': {
    set: 'bot',
    tint: 'blue',
    draw: (k) => ({
      under: shadow(24, 40.4, 12, 2.4),
      top: stalk(24, 15, 24, 10.5) + bead(24, 8.6, 2.9),
      sides: fitting(rect(8, 21, 4.6, 10, 2.3)) + fitting(rect(35.4, 21, 4.6, 10, 2.3)),
      shell: shell(rect(11, 14, 26, 24.4, 8), k) + occlusion(11.6, 26, 1, 4.4) + occlusion(36.4, 26, 1, 4.4),
      front: visor(14, 20, 20, 12.4, 6) + `<g class="af-eyes">${litBar(19.6, 26.2, 4, 6.4, k)}${litBar(28.4, 26.2, 4, 6.4, k)}</g>`,
    }),
  },

  /* An old television: two antennas, a screen with a smile, a stand. */
  'bot-2': {
    set: 'bot',
    tint: 'orange',
    draw: (k) => ({
      under: shadow(24, 40.6, 12.5, 2.2),
      top: stalk(19, 14.6, 15.6, 9.4) + stalk(29, 14.6, 32.4, 9.4) + bead(15.1, 8.6, 2.3) + bead(32.9, 8.6, 2.3),
      shell: fitting(rect(18, 35, 12, 4, 1.6)) + occlusion(24, 37.4, 5.6, 1) + shell(rect(9.4, 14, 29.2, 23, 6), k),
      front:
        visor(12.6, 17.2, 22.8, 15.2, 4.4) +
        `<g class="af-eyes">${litDot(19.4, 23.2, 2.5, k)}${litDot(28.6, 23.2, 2.5, k)}</g>` +
        `<path d="M21 28 Q24 30.6 27 28" stroke="${k.light}" stroke-width="1.6" stroke-linecap="round" fill="none"/>`,
      axis: [24, 25.5, 11],
    }),
  },

  /* A dome with a lamp on top; a scanner that sweeps the visor. */
  'bot-3': {
    set: 'bot',
    tint: 'teal',
    draw: (k) => ({
      under: shadow(24, 40.4, 12.5, 2.4),
      top: fitting(rect(22.4, 10.6, 3.2, 3.6, 1.2)) + bead(24, 9.8, 2.5),
      shell: shell(path('M11 35 V25 A13 13 0 0 1 37 25 V35 A3 3 0 0 1 34 38 H14 A3 3 0 0 1 11 35 Z'), k),
      front:
        visor(13.2, 21.8, 21.6, 9.2, 4.6) +
        `<g class="af-eyes"><g class="af-look">${litBar(24, 26.4, 9, 3.8, k)}</g></g>` +
        [16.4, 20.8, 25.2, 29.6].map((x) => rect(x, 33.6, 2, 2, 1)(P('recess'))).join(''),
    }),
  },

  /* A capsule with a printed face: smiling eyes and cheeks. */
  'bot-4': {
    set: 'bot',
    tint: 'indigo',
    draw: (k) => ({
      under: shadow(24, 40.4, 11, 2.4),
      top: stalk(24, 13.5, 24, 10) + bead(24, 8.3, 2.7),
      shell: shell(rect(12, 13, 24, 25.4, 10), k),
      front:
        circle(16.4, 30.4, 2.4)(k.lamp, ' opacity="0.35"') +
        circle(31.6, 30.4, 2.4)(k.lamp, ' opacity="0.35"') +
        `<g class="af-eyes">${printed('M16.8 26 Q19.4 22 22 26 M26 26 Q28.6 22 31.2 26', k, 2.4)}</g>` +
        printed('M22 31 Q24 32.6 26 31', k),
    }),
  },

  /* A ball with two goggles and ear discs. */
  'bot-5': {
    set: 'bot',
    tint: 'green',
    draw: (k) => ({
      under: shadow(24, 40.6, 11, 2.2),
      top:
        stalk(16.4, 15.4, 13.6, 10.8) + stalk(31.6, 15.4, 34.4, 10.8) + fitting(circle(13.4, 10.4, 1.7)) + fitting(circle(34.6, 10.4, 1.7)),
      sides: fitting(circle(10.6, 26, 3)) + fitting(circle(37.4, 26, 3)),
      shell: shell(circle(24, 26, 13), k) + occlusion(11.8, 26, 1, 2.6) + occlusion(36.2, 26, 1, 2.6),
      front:
        `<g class="af-eyes">${circle(19, 25, 5.6)(P('recess'))}${circle(29, 25, 5.6)(P('recess'))}${circle(19, 25, 4.6)(P('smoke'))}${circle(29, 25, 4.6)(P('smoke'))}<g class="af-look">${litDot(19, 25.2, 1.8, k)}${litDot(29, 25.2, 1.8, k)}</g>${ellipse(19, 22.8, 2.8, 1.3)(P('sheen'))}${ellipse(29, 22.8, 2.8, 1.3)(P('sheen'))}</g>` +
        printed('M21.4 33 H26.6', k),
      axis: [24, 26, 12],
    }),
  },

  /* Wide and low, a lamp on top like a beacon; dashes for eyes. */
  'bot-6': {
    set: 'bot',
    tint: 'red',
    draw: (k) => ({
      under: shadow(24, 39.6, 14, 2.2),
      top:
        fitting(rect(17.6, 14.6, 12.8, 2.8, 1.4)) +
        `<g class="af-glow">${rect(19, 9.8, 10, 6, 3)(P('bead'))}${glint(21.6, 11.4, 1.6, 0.7, 0, 0.9)}</g>`,
      shell: shell(rect(8, 16.4, 32, 20, 7), k) + fitting(rect(20, 36, 8, 2.8, 1.4)),
      front: visor(11, 21.4, 26, 9, 4.5) + `<g class="af-eyes">${litBar(18.2, 25.9, 5.6, 2.6, k)}${litBar(29.8, 25.9, 5.6, 2.6, k)}</g>`,
      axis: [24, 26.4, 10],
    }),
  },

  /* A tall capsule with one camera lens and an antenna to the side. */
  'bot-7': {
    set: 'bot',
    tint: 'pink',
    draw: (k) => ({
      under: shadow(24, 40.8, 9.5, 2.2),
      top: stalk(33, 18, 37.2, 13.8) + bead(37.9, 13, 2.4),
      shell: shell(rect(14, 11, 20, 28.4, 10), k),
      front: lens(24, 23.4, 6.2, k) + rect(19, 32.6, 10, 2.6, 1.3)(P('recess')),
      axis: [24, 25, 9],
    }),
  },

  /* An octagon with a mask of smoked glass, square eyes lit in it. */
  'bot-8': {
    set: 'bot',
    tint: 'graphite',
    draw: (k) => {
      const oct = path(
        rounded(
          [
            [17, 12.4],
            [31, 12.4],
            [37.6, 19.2],
            [37.6, 31.6],
            [31, 38.4],
            [17, 38.4],
            [10.4, 31.6],
            [10.4, 19.2],
          ],
          2.2,
        ),
      )
      const mask = path(
        rounded(
          [
            [18.4, 16.6],
            [29.6, 16.6],
            [34, 21],
            [34, 30],
            [29.6, 34.4],
            [18.4, 34.4],
            [14, 30],
            [14, 21],
          ],
          2,
        ),
      )
      const reflection = path(
        rounded(
          [
            [19, 17.4],
            [29, 17.4],
            [33, 21.4],
            [33, 24],
            [15, 24],
            [15, 21.4],
          ],
          1.6,
        ),
      )
      return {
        under: shadow(24, 40.6, 12, 2.2),
        top: stalk(24, 12.6, 24, 9.4, 2.2) + bead(24, 8.2, 2.6),
        shell: shell(oct, k),
        front:
          mask(P('smoke')) +
          reflection(P('sheen')) +
          `<g class="af-eyes">${rect(15.6, 19.8, 7.2, 7.2, 2)(P('halo'))}${rect(25.2, 19.8, 7.2, 7.2, 2)(P('halo'))}${led(rect(16.8, 21, 4.8, 4.8, 1.4), k)}${led(rect(26.4, 21, 4.8, 4.8, 1.4), k)}</g>` +
          `<path d="M20.4 30 Q24 32.4 27.6 30" stroke="${k.light}" stroke-width="1.8" stroke-linecap="round" fill="none"/>`,
        axis: [24, 25.4, 12],
      }
    },
  },

  /* A square head with two small screens and a grille. */
  'bot-9': {
    set: 'bot',
    tint: 'porcelain',
    draw: (k) => ({
      under: shadow(24, 40.4, 13, 2.2),
      top:
        `<path d="M24 14.4 V10.4 L21.4 7.8 M24 10.4 L26.6 7.8" stroke="#b9bdc7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` +
        `<g class="af-glow">${circle(21.2, 7.6, 1.3)(P('bead'))}${circle(26.8, 7.6, 1.3)(P('bead'))}</g>`,
      shell: shell(rect(10, 14, 28, 24.4, 4.4), k),
      front:
        `<path d="M11.4 18.4 H36.6" stroke="${k.pressTop}" stroke-width="0.7" opacity="0.6" fill="none"/>` +
        visor(14.6, 20.2, 7.6, 7.6, 1.8) +
        visor(25.8, 20.2, 7.6, 7.6, 1.8) +
        `<g class="af-eyes">${rect(15.8, 21.4, 5.2, 5.2, 1)(P('halo'))}${rect(27, 21.4, 5.2, 5.2, 1)(P('halo'))}${led(rect(16.8, 22.4, 3.2, 3.2, 0.8), k)}${led(rect(28, 22.4, 3.2, 3.2, 0.8), k)}</g>` +
        rect(16, 30.4, 16, 5.2, 1.6)(P('smoke')) +
        `<path d="M20 30.4 V35.6 M24 30.4 V35.6 M28 30.4 V35.6" stroke="${k.pressLow}" stroke-width="1.2" fill="none"/>`,
      axis: [24, 26, 12],
    }),
  },

  /* A frosted glass dome over two lights, a brim, dot-matrix eyes. */
  'bot-10': {
    set: 'bot',
    tint: 'purple',
    draw: (k) => ({
      under: shadow(24, 40.4, 12.5, 2.2),
      top:
        `<g class="af-glow">${circle(20.4, 19.6, 3.2)(P('bead'))}${circle(27.4, 20.4, 2.2)('#ff5f57')}</g>` +
        path('M12.6 24.6 A11.4 11.4 0 0 1 35.4 24.6 Z')(P('frost')) +
        path('M12.6 24.6 A11.4 11.4 0 0 1 35.4 24.6 Z')('none', ' stroke="#8d929e" stroke-width="0.6" opacity="0.4"') +
        path('M15.4 21.4 A9 9 0 0 1 22 14.6')('none', ` stroke="${WHITE}" stroke-width="1.6" stroke-linecap="round" opacity="0.85"`),
      shell: shell(rect(11, 24, 26, 14.4, 5), k) + occlusion(24, 26.8, 12, 1.1) + fitting(rect(9, 22.4, 30, 3.8, 1.9)),
      front:
        visor(14.2, 27.6, 19.6, 8, 3.4) +
        `<g class="af-eyes">${ellipse(19.5, 31.6, 3.6, 3.2)(P('halo'))}${ellipse(28.5, 31.6, 3.6, 3.2)(P('halo'))}<g fill="${k.light}">${[
          [18, 30.1],
          [21, 30.1],
          [18, 33.1],
          [21, 33.1],
          [27, 30.1],
          [30, 30.1],
          [27, 33.1],
          [30, 33.1],
        ]
          .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1"/>`)
          .join('')}</g></g>`,
      axis: [24, 30, 12],
    }),
  },

  /* ------------------------------------------------ one-eyed shapes */

  'geo-1': {
    set: 'geo',
    tint: 'mint',
    draw: (k) => ({
      under: shadow(24, 38.2, 13, 2.2),
      top: sparkle(37.4, 10.6, 3.2, k),
      shell: shell(
        path(
          rounded(
            [
              [24, 9.6],
              [38.4, 34.6],
              [9.6, 34.6],
            ],
            3.6,
          ),
        ),
        k,
      ),
      front: lens(24, 27, 4.8, k),
      axis: [24, 26, 9],
    }),
  },
  'geo-2': {
    set: 'geo',
    tint: 'yellow',
    draw: (k) => ({
      under: shadow(24, 40.6, 11.5, 2.2),
      top: sparkle(10.8, 9.6, 2.6, k),
      shell: shell(
        path(
          rounded(
            [
              [24, 9.4],
              [36.6, 16.7],
              [36.6, 31.3],
              [24, 38.6],
              [11.4, 31.3],
              [11.4, 16.7],
            ],
            2.8,
          ),
        ),
        k,
      ),
      front: lens(24, 24.4, 6.2, k),
      axis: [24, 24, 11],
    }),
  },
  'geo-3': {
    set: 'geo',
    tint: 'indigo',
    draw: (k) => ({
      under: shadow(24, 41, 9, 2),
      top: sparkle(37.6, 35.4, 2.8, k),
      shell: shell(
        path(
          rounded(
            [
              [24, 8.8],
              [39.2, 24],
              [24, 39.2],
              [8.8, 24],
            ],
            4,
          ),
        ),
        k,
      ),
      front: lens(24, 24, 5.6, k),
      axis: [24, 24, 10],
    }),
  },
  'geo-4': {
    set: 'geo',
    tint: 'orange',
    draw: (k) => ({
      under: shadow(24, 38.6, 10, 2),
      top: `<g class="af-orbit">${circle(24, 8.4, 2.6)(P('bead'))}${circle(23.2, 7.6, 0.8)(WHITE, ' opacity="0.9"')}</g>`,
      shell: shell(circle(24, 24, 12.4), k),
      front: lens(24, 24.4, 7.2, k),
      axis: [24, 24, 11],
    }),
  },

  /* ------------------------------------------------------- soft blobs */

  'blob-1': {
    set: 'blob',
    tint: 'yellow',
    draw: (k) => ({
      under: shadow(24, 40, 11, 2),
      shell: shell(path('M24 12 C32.5 12 38 18 38 25.5 S32 38 24 38 S10 33 10 25.5 S15.5 12 24 12 Z'), k),
      front: `<g class="af-eyes">${inkEye(20, 24.6, 2.2, 3)}${inkEye(28, 24.6, 2.2, 3)}</g>${smile(30, k)}`,
      axis: [24, 25, 11],
    }),
  },
  'blob-2': {
    set: 'blob',
    tint: 'green',
    draw: (k) => ({
      under: shadow(24, 40.2, 11, 2),
      shell: shell(path('M24 9 C29 16 37 21 37 28.5 A13 10.5 0 0 1 11 28.5 C11 21 19 16 24 9 Z'), k),
      front: `<g class="af-eyes">${inkEye(20, 28, 2.2, 3)}${inkEye(28, 28, 2.2, 3)}</g>${smile(33, k)}`,
      axis: [24, 28, 11],
    }),
  },
  'blob-3': {
    set: 'blob',
    tint: 'pink',
    draw: (k) => {
      /* Three puffs and a flat foot, one path: the subpaths turn the same way, so they fill as one. */
      const puff = (cx: number, cy: number, r: number) =>
        `M${cx - r} ${cy} A${r} ${r} 0 1 1 ${cx + r} ${cy} A${r} ${r} 0 1 1 ${cx - r} ${cy} Z `
      const cloud = path(
        `${puff(17.5, 27, 8)}${puff(30.5, 27, 8)}${puff(24, 20.5, 9.5)}M9.5 27 H38.5 V31.5 A4.5 4.5 0 0 1 34 36 H14 A4.5 4.5 0 0 1 9.5 31.5 Z`,
      )
      return {
        under: shadow(24, 39.4, 13, 2),
        shell: shell(cloud, k),
        front:
          circle(15.4, 30.4, 2)(WHITE, ' opacity="0.35"') +
          circle(32.6, 30.4, 2)(WHITE, ' opacity="0.35"') +
          `<g class="af-eyes">${inkEye(20, 25, 2.2, 3)}${inkEye(28, 25, 2.2, 3)}</g>`,
        axis: [24, 26, 11],
      }
    },
  },
  'blob-4': {
    set: 'blob',
    tint: 'blue',
    draw: (k) => ({
      under: shadow(24, 40.6, 11, 2),
      top:
        `<path d="M24 17 V12" stroke="#2fbf55" stroke-width="2" stroke-linecap="round" fill="none"/>` +
        `<g class="af-sway"><ellipse cx="27.5" cy="10.5" rx="4" ry="2.2" transform="rotate(-24 27.5 10.5)" fill="#34c759"/>${glint(26.6, 9.8, 1.6, 0.6, -24, 0.6)}</g>`,
      shell: shell(rect(11, 16, 26, 23, 11.5), k),
      front:
        `<g class="af-eyes">${ellipse(20, 26.5, 2.2, 3)(WHITE)}${ellipse(28, 26.5, 2.2, 3)(WHITE)}${circle(20.7, 25.5, 0.8)(INK)}${circle(28.7, 25.5, 0.8)(INK)}</g>` +
        `<path d="M22 32 Q24 33.6 26 32" stroke="${WHITE}" stroke-width="1.5" stroke-linecap="round" fill="none"/>`,
      axis: [24, 27.5, 11],
    }),
  },
}

function smile(y: number, k: Tone): string {
  return printed(`M22 ${y} Q24 ${y + 1.8} 26 ${y}`, k, 1.5)
}

/* ------------------------------------------------------------ export */

/**
 * The part of the 48-unit square a face is shown in: with no disc round
 * it, the head fills the avatar's box the way a person's picture fills
 * theirs, and its middle stays the square's (24, 24), which the moon's
 * orbit turns about.
 */
export const AGENT_FACE_BOX = [5, 5, 38, 38] as const

/** A face as drawn: what lies under it, the face in its layers, the paints both name, and its axis. */
export type Art = {
  set: 'bot' | 'blob' | 'geo'
  tint: AgentTint
  under: string
  body: string
  axis: readonly [number, number, number]
  paints: Record<string, Paint>
}

/** One face, in its own tint or in another. */
export function agentFaceArt(id: AgentFace, tint?: AgentTint | null): Art {
  const recipe = RECIPES[id]
  const name = tint ?? recipe.tint
  const k = tone(name)
  const d = recipe.draw(k)
  /* The layers that turn, in the order they are drawn: what stands on top
     and at the sides, behind the shell; the light on the glaze over it; the
     front over that. One group lifts them all when it hops. */
  const layer = (cls: string, inner?: string) => (inner ? `<g class="${cls}">${inner}</g>` : '')
  const body = `<g class="af-lift">${layer('af-top', d.top)}${layer('af-side', d.sides)}${layer('af-shell', d.shell)}${layer('af-light', d.light)}${layer('af-front', d.front)}</g>`
  return {
    set: recipe.set,
    tint: name,
    under: `<g class="af-under">${d.under}</g>`,
    body,
    axis: d.axis ?? [24, 26, 11],
    paints: paints(k),
  }
}

export const AGENT_FACES = Object.fromEntries((Object.keys(RECIPES) as AgentFace[]).map((id) => [id, agentFaceArt(id)])) as Record<
  AgentFace,
  Art
>

export const AGENT_FACE_IDS = Object.keys(AGENT_FACES) as AgentFace[]

/**
 * The premade faces offered, in the picker's order: twelve, as the author
 * drew the window — eight robots and the four one-eyed shapes.
 * bot-4 and bot-10 were taken out of the offer and the soft blobs never
 * were in it; all of them are still drawn, and the server still takes
 * them, so an agent already wearing one keeps it.
 */
export const OFFERED_FACES: readonly AgentFace[] = [
  'bot-1',
  'bot-2',
  'bot-3',
  'bot-5',
  'bot-6',
  'bot-7',
  'bot-8',
  'bot-9',
  'geo-1',
  'geo-2',
  'geo-3',
  'geo-4',
]

function paintXml(id: string, p: Paint): string {
  if (p.kind === 'dots') {
    const c = n(p.size / 2)
    return `<pattern id="${id}" width="${p.size}" height="${p.size}" patternUnits="userSpaceOnUse"><circle cx="${c}" cy="${c}" r="${p.r}" fill="${p.colour}"/></pattern>`
  }
  const stops = p.stops
    .map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined || a === 1 ? '' : ` stop-opacity="${a}"`}/>`)
    .join('')
  if (p.kind === 'linear') return `<linearGradient id="${id}" x1="${p.x1}" y1="${p.y1}" x2="${p.x2}" y2="${p.y2}">${stops}</linearGradient>`
  const focus = p.fx === undefined ? '' : ` fx="${p.fx}" fy="${p.fy ?? p.cy}"`
  return `<radialGradient id="${id}" cx="${p.cx}" cy="${p.cy}" r="${p.r}"${focus}>${stops}</radialGradient>`
}

/**
 * The whole picture, as a standalone SVG on nothing — the static file, and
 * inline. `uid` keeps this drawing's gradients its own: give each face on
 * a page a different one (`AgentFaceMark` uses React's `useId`).
 */
export function agentFaceSvg(id: AgentFace, attrs = '', uid = 'f', tint?: AgentTint | null): string {
  const art = tint ? agentFaceArt(id, tint) : AGENT_FACES[id]
  const ns = `af${uid.replace(/[^a-zA-Z0-9]/g, '')}-${id}`
  const used = new Set<string>()
  const own = (s: string) =>
    s.replace(/url\(#([a-z]+)\)/g, (_, name: string) => {
      used.add(name)
      return `url(#${ns}-${name})`
    })
  const under = own(art.under)
  const body = own(art.body)
  const defs = [...used].map((name) => paintXml(`${ns}-${name}`, art.paints[name]!)).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${AGENT_FACE_BOX.join(' ')}" data-axis="${art.axis.join(' ')}" ${attrs}><defs>${defs}</defs>${under}<g class="af-body">${body}</g></svg>`
}

/** A face and its tint, as an address says them. */
export type FaceWorn = { id: AgentFace; tint: AgentTint | null }

/**
 * Which preset a picture's address is, and in which tint, or null for an
 * uploaded one. The server answers `/faces/<id>.png`, or
 * `/faces/<id>-<tint>.png` for a face in a tint of its own choosing
 * (`storage.ts`, `faceLink`); a client that knows the art draws it live.
 */
export function agentFaceWorn(url: string | null | undefined): FaceWorn | null {
  const m = url ? /^\/faces\/([a-z]+-\d+)(?:-([a-z]+))?\.(?:png|svg)(?:$|\?)/.exec(url) : null
  const id = m?.[1]
  if (!id || !(id in AGENT_FACES)) return null
  const tint = m?.[2]
  return { id: id as AgentFace, tint: tint && tint in TINT_HUES ? (tint as AgentTint) : null }
}

/** Which preset a picture's address is, whatever its tint. */
export function agentFaceOf(url: string | null | undefined): AgentFace | null {
  return agentFaceWorn(url)?.id ?? null
}

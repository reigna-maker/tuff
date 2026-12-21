import type { AgentFace, AgentTint } from '@tracker/shared-schema'
import { ledHeart } from '../../data/agentFaces.js'

/**
 * A premade face comes alive.
 * The art is drawn in layers (`data/agentFaces.ts`): what stands on
 * top and at the sides, the glazed shell, the light on the glaze, and the
 * front. A turn about the head's upright axis is those layers moved apart,
 * each by how far it stands from the axis: the front slides across the
 * head and foreshortens, the fittings swing in, the shell narrows a little,
 * and the light stays where the window is while the head turns under it.
 * A flip is the same about the level axis. It is SVG, transform and
 * opacity on six groups, set from one clock while something moves and not
 * at all while nothing does.
 *
 * Still at rest. A face in a list does only one thing: under a mouse, it
 * turns toward it. A face that is the thing looked at (`full`) also glances
 * about now and then, hops while it works, dozes while it is paused, and
 * plays a moment it is asked for — a spin when it is made, a turn when it
 * is picked. Nothing for anybody who asked for less motion.
 */

export type Mood = 'idle' | 'working' | 'asleep'
export type Moment = 'spin' | 'flip' | 'turn' | 'look' | 'hop'

type Pose = { yaw: number; pitch: number; lift: number; settle: number }
const REST: Pose = { yaw: 0, pitch: 0, lift: 0, settle: 0 }

/** A strong ease-out, and its mirror for coming down. */
const out = (t: number) => 1 - (1 - t) ** 4
const soft = (t: number) => 1 - (1 - t) ** 3
const inOut = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2)

type Step = { to: Partial<Pose>; ms: number; ease?: (t: number) => number }

/** Each moment as steps from rest, 150 to 650 ms all told unless it holds. */
const MOMENTS: Record<Moment, Step[]> = {
  /* A whole turn on a softer ease-out: on the strong one the head is three
     quarters round in the first tenth of a second, which reads as a jump. */
  spin: [{ to: { yaw: 360, lift: 0 }, ms: 600, ease: soft }],
  flip: [{ to: { pitch: -360 }, ms: 600, ease: soft }],
  turn: [
    { to: { yaw: -34 }, ms: 180 },
    { to: { yaw: 0 }, ms: 360 },
  ],
  look: [
    { to: { yaw: 26, pitch: -4 }, ms: 320 },
    { to: {}, ms: 520 },
    { to: { yaw: -20, pitch: 2 }, ms: 380 },
    { to: {}, ms: 420 },
    { to: { yaw: 0, pitch: 0 }, ms: 320 },
  ],
  hop: [
    { to: { lift: 2.6 }, ms: 170 },
    { to: { lift: 0 }, ms: 250, ease: inOut },
  ],
}
/** Moments that carry a hop under them: a spin and a flip leave the ground. */
const HOP: Partial<Record<Moment, number>> = { spin: 3.2, flip: 4.4, turn: 1.4 }

/* When any face last glanced about of its own accord: faces side by side
   — the pile on the add window's first step — take turns, one at a time,
   rather than two looking about at once. */
let glancedAt = -Infinity

const deg = Math.PI / 180
/** A scale that keeps its sign but never quite reaches nothing — a stalk seen edge on is still a stalk. */
const thin = (c: number) => Math.sign(c || 1) * Math.max(Math.abs(c), 0.2)
/** How wide the shell reads, turned: a little narrower side on than face on. */
const wide = (a: number) => 0.86 + 0.14 * Math.abs(Math.cos(a))

type G = SVGGElement | undefined
type Parts = { svg: SVGSVGElement; under: G; lift: G; top: G; side: G; shell: G; front: G; axis: [number, number, number] }

function partsOf(root: HTMLElement): Parts | null {
  const svg = root.querySelector('svg')
  if (!svg) return null
  const g = (cls: string) => svg.querySelector<SVGGElement>(`.${cls}`) ?? undefined
  const axis = (svg.getAttribute('data-axis') ?? '24 26 11').split(' ').map(Number) as [number, number, number]
  return {
    svg,
    under: g('af-under'),
    lift: g('af-lift'),
    top: g('af-top'),
    side: g('af-side'),
    shell: g('af-shell'),
    front: g('af-front'),
    axis,
  }
}

const about = (cx: number, cy: number, sx: number, sy: number) =>
  `translate(${cx} ${cy}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${-cx} ${-cy})`

/** One pose on the drawing: every layer where that turn puts it. */
function draw(p: Parts, pose: Pose) {
  const [cx, cy, depth] = p.axis
  const yaw = pose.yaw * deg
  const pitch = pose.pitch * deg
  const c = Math.cos(yaw)
  const cp = Math.cos(pitch)
  const set = (el: G, t: string) => {
    if (!el) return
    if (t) el.setAttribute('transform', t)
    else el.removeAttribute('transform')
  }
  const still = pose.yaw === 0 && pose.pitch === 0
  set(p.shell, still ? '' : about(cx, cy, wide(yaw), wide(pitch)))
  set(p.top, still ? '' : about(cx, cy, thin(c), thin(cp)))
  /* The ears keep to the shell's edges as it narrows. Drawn in from the
     middle by the turn's cosine they went in faster than the shell did and
     slid under it, gone by a third of a turn (the author: the ears were
     cut off while it moved). Edge on from above, they still thin. */
  set(p.side, still ? '' : about(cx, cy, wide(yaw), thin(cp)))
  if (p.front) {
    const tx = depth * Math.sin(yaw)
    const ty = -depth * Math.sin(pitch)
    set(p.front, still ? '' : `translate(${tx.toFixed(3)} ${ty.toFixed(3)}) ${about(cx, cy, Math.max(c, 0.001), Math.max(cp, 0.001))}`)
    /* Round the back of the head, the front is out of sight. */
    const seen = Math.min(c, cp)
    p.front.style.opacity = seen >= 0.25 ? '' : String(Math.max(0, seen / 0.25))
  }
  const bottom = cy + 12
  set(
    p.lift,
    pose.lift || pose.settle
      ? `translate(0 ${(-pose.lift + pose.settle * 1.2).toFixed(3)}) rotate(${(-6 * pose.settle).toFixed(3)} ${cx} ${bottom})`
      : '',
  )
  /* The shadow stays on the ground: narrower with the shell, smaller as the head leaves it. */
  set(p.under, still && !pose.lift ? '' : about(cx, bottom + 2, wide(yaw) * (1 - pose.lift * 0.05), 1))
}

const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
const fine = () => typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches

/**
 * Brings the face drawn inside `root` alive. `full` for one face that is
 * looked at; otherwise only the turn toward a mouse. Returns what plays a
 * moment, sets its mood, and lets it go.
 */
export function bringToLife(root: HTMLElement, full: boolean) {
  const parts = partsOf(root)
  const none = { play: (_m: Moment) => {}, mood: (_m: Mood) => {}, stop: () => {} }
  if (!parts || reduced()) return none
  /* Where the pointer would have it look, and the moment playing on top. */
  const aim = { yaw: 0, pitch: 0 }
  const base = { yaw: 0, pitch: 0 }
  let moment: Pose = { ...REST }
  let queue: { from: Pose; step: Step; start: number }[] = []
  let hopTo = 0
  let hopStart = 0
  let hopMs = 0
  let settle = 0
  let settleTo = 0
  let raf = 0
  let last = 0
  let mood: Mood = 'idle'
  let idle = 0

  const frame = (now: number) => {
    raf = 0
    const dt = last ? Math.min(64, now - last) : 16
    last = now
    /* Toward the pointer, critically damped: it arrives, it does not bounce. */
    const k = 1 - Math.exp(-dt / 90)
    base.yaw += (aim.yaw - base.yaw) * k
    base.pitch += (aim.pitch - base.pitch) * k
    settle += (settleTo - settle) * (1 - Math.exp(-dt / 140))
    let busy = Math.abs(aim.yaw - base.yaw) > 0.05 || Math.abs(aim.pitch - base.pitch) > 0.05 || Math.abs(settleTo - settle) > 0.002
    const head = queue[0]
    if (head) {
      const t = Math.min(1, (now - head.start) / head.step.ms)
      const e = (head.step.ease ?? out)(t)
      const to = { ...head.from, ...head.step.to }
      moment = {
        yaw: head.from.yaw + (to.yaw - head.from.yaw) * e,
        pitch: head.from.pitch + (to.pitch - head.from.pitch) * e,
        lift: head.from.lift + (to.lift - head.from.lift) * e,
        settle: 0,
      }
      if (t >= 1) {
        queue.shift()
        const next = queue[0]
        if (next) {
          next.from = { ...moment }
          next.start = now
        } else {
          /* A whole turn ends where it began. */
          moment = { yaw: moment.yaw % 360, pitch: moment.pitch % 360, lift: moment.lift, settle: 0 }
        }
      }
      busy = true
    }
    let hop = 0
    if (hopMs) {
      const t = (now - hopStart) / hopMs
      if (t >= 1) hopMs = 0
      else {
        hop = hopTo * (t < 0.4 ? out(t / 0.4) : 1 - inOut((t - 0.4) / 0.6))
        busy = true
      }
    }
    draw(parts, { yaw: base.yaw + moment.yaw, pitch: base.pitch + moment.pitch, lift: moment.lift + hop, settle })
    if (busy) raf = requestAnimationFrame(frame)
    else last = 0
  }
  const wake = () => {
    if (!raf) raf = requestAnimationFrame(frame)
  }

  const play = (m: Moment) => {
    const now = performance.now()
    queue = MOMENTS[m].map((step, i) => ({ from: i ? { ...REST } : { ...moment }, step, start: now }))
    const lift = HOP[m]
    if (lift) {
      hopTo = lift
      hopStart = now
      hopMs = MOMENTS[m].reduce((a, s) => a + s.ms, 0)
    }
    wake()
  }

  /* Under a mouse, it turns toward it: a still face only while hovered, a
     big one wherever the pointer is near. */
  const box = () => root.getBoundingClientRect()
  const toward = (x: number, y: number) => {
    const r = box()
    const reach = full ? Math.max(r.width * 3, 240) : r.width
    const dx = Math.max(-1, Math.min(1, (x - (r.left + r.width / 2)) / reach))
    const dy = Math.max(-1, Math.min(1, (y - (r.top + r.height / 2)) / reach))
    aim.yaw = dx * 34
    aim.pitch = -dy * 16
    wake()
  }
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && mood !== 'asleep') toward(e.clientX, e.clientY)
  }
  const home = () => {
    aim.yaw = 0
    aim.pitch = 0
    wake()
  }
  const target: EventTarget = full ? window : root
  if (fine()) {
    target.addEventListener('pointermove', onMove as EventListener, { passive: true })
    if (!full) root.addEventListener('pointerleave', home)
    else document.addEventListener('pointerleave', home)
  }

  /* Now and then, at random so two faces are never in step: a glance about
     while idle, a hop while it works. Never while it dozes. */
  const tick = () => {
    if (!full) return
    const wait = mood === 'working' ? 2600 + Math.random() * 1800 : 7000 + Math.random() * 9000
    idle = window.setTimeout(() => {
      if (document.visibilityState === 'visible' && !queue.length) {
        if (mood === 'working') play('hop')
        else if (mood === 'idle' && performance.now() - glancedAt > 3000) {
          glancedAt = performance.now()
          play(Math.random() < 0.85 ? 'look' : 'flip')
        }
      }
      tick()
    }, wait)
  }
  tick()

  return {
    play,
    mood: (m: Mood) => {
      mood = m
      settleTo = m === 'asleep' ? 1 : 0
      if (m === 'asleep') home()
      root.toggleAttribute('data-asleep', m === 'asleep')
      window.clearTimeout(idle)
      tick()
      wake()
    },
    stop: () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(idle)
      target.removeEventListener('pointermove', onMove as EventListener)
      root.removeEventListener('pointerleave', home)
      document.removeEventListener('pointerleave', home)
    },
  }
}

/**
 * The eyes lit brighter than white, on a display that can show it.
 * A WebGPU canvas
 * configured for extended tone mapping is the one way a page paints light
 * past SDR white in a browser that ships today without an image made for
 * it (Chrome and Edge; a 2D canvas's float16 is still SDR there, and its
 * HDR switch is behind a flag). Safari and Firefox paint nothing past white
 * from a page's own drawing and are left the drawing as it is. One canvas,
 * inside the face's front so it turns with it, drawn once and never again:
 * a soft bloom over each eye, added to what is under it. Only on the one
 * big face a screen is about. `force` draws it on any screen, to see where
 * it lands.
 */
export function hdrGlow(root: HTMLElement, force = false): () => void {
  const none = () => {}
  type Gpu = {
    requestAdapter(): Promise<{ requestDevice(): Promise<GpuDevice> } | null>
    getPreferredCanvasFormat(): string
  }
  type GpuDevice = {
    createShaderModule(d: { code: string }): unknown
    createRenderPipeline(d: unknown): unknown
    createBuffer(d: { size: number; usage: number }): unknown
    createBindGroup(d: unknown): unknown
    createCommandEncoder(): {
      beginRenderPass(d: unknown): {
        setPipeline(p: unknown): void
        setBindGroup(i: number, g: unknown): void
        draw(n: number): void
        end(): void
      }
      finish(): unknown
    }
    queue: { writeBuffer(b: unknown, o: number, d: Float32Array): void; submit(c: unknown[]): void }
    destroy(): void
  }
  const gpu = (navigator as unknown as { gpu?: Gpu }).gpu
  if (!gpu) return none
  if (!force && !(typeof matchMedia === 'function' && matchMedia('(dynamic-range: high)').matches)) return none
  const svg = root.querySelector('svg')
  const front = svg?.querySelector('.af-front')
  const eyes = svg ? [...svg.querySelectorAll<SVGGraphicsElement>('.af-led-base')].slice(0, 4) : []
  if (!svg || !front || eyes.length === 0) return none
  let gone = false
  let device: GpuDevice | null = null
  const fo = document.createElementNS('http://www.w3.org/2000/svg', 'foreignObject')
  void (async () => {
    const adapter = await gpu.requestAdapter().catch(() => null)
    if (!adapter || gone) return
    device = await adapter.requestDevice()
    if (gone) return device.destroy()
    const boxes = eyes.map((e) => e.getBBox())
    const pad = 2.4
    const x0 = Math.min(...boxes.map((b) => b.x)) - pad
    const y0 = Math.min(...boxes.map((b) => b.y)) - pad
    const x1 = Math.max(...boxes.map((b) => b.x + b.width)) + pad
    const y1 = Math.max(...boxes.map((b) => b.y + b.height)) + pad
    const scale = (root.clientWidth / 38) * (window.devicePixelRatio || 1)
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.ceil((x1 - x0) * scale))
    canvas.height = Math.max(1, Math.ceil((y1 - y0) * scale))
    Object.assign(canvas.style, { width: '100%', height: '100%', display: 'block', mixBlendMode: 'plus-lighter', pointerEvents: 'none' })
    const ctx = canvas.getContext('webgpu') as unknown as {
      configure(c: unknown): void
      getConfiguration?(): { toneMapping?: { mode?: string } } | null
      getCurrentTexture(): { createView(): unknown }
    } | null
    if (!ctx) return device.destroy()
    ctx.configure({ device, format: 'rgba16float', alphaMode: 'premultiplied', toneMapping: { mode: 'extended' } })
    if (!force && ctx.getConfiguration?.()?.toneMapping?.mode !== 'extended') return device.destroy()
    /* The eye's own colour, in linear light. */
    const hex = eyes[0]!.getAttribute('fill') ?? '#ffffff'
    const lin = [1, 3, 5].map((i) => {
      const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    const data = new Float32Array(4 + 4 + 16)
    data.set([canvas.width, canvas.height, boxes.length, 0], 0)
    data.set([...lin, 2.4], 4)
    boxes.forEach((b, i) => {
      data.set(
        [(b.x + b.width / 2 - x0) * scale, (b.y + b.height / 2 - y0) * scale, (b.width / 2 + 1.2) * scale, (b.height / 2 + 1.2) * scale],
        8 + i * 4,
      )
    })
    const code = `
      struct U { size: vec4f, colour: vec4f, eyes: array<vec4f, 4> }
      @group(0) @binding(0) var<uniform> u: U;
      @vertex fn v(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
        let p = array(vec2f(-1, -1), vec2f(3, -1), vec2f(-1, 3));
        return vec4f(p[i], 0, 1);
      }
      @fragment fn f(@builtin(position) at: vec4f) -> @location(0) vec4f {
        var a = 0.0;
        for (var i = 0u; i < u32(u.size.z); i++) {
          let e = u.eyes[i];
          let d = length((at.xy - e.xy) / e.zw);
          let g = 1.0 - smoothstep(0.0, 1.0, d);
          a += g * g * 0.5;
        }
        a = min(a, 1.0);
        return vec4f(u.colour.rgb * u.colour.a * a, a);
      }`
    const module = device.createShaderModule({ code })
    const pipeline = device.createRenderPipeline({
      layout: 'auto',
      vertex: { module, entryPoint: 'v' },
      fragment: { module, entryPoint: 'f', targets: [{ format: 'rgba16float' }] },
      primitive: { topology: 'triangle-list' },
    }) as { getBindGroupLayout(i: number): unknown }
    /* UNIFORM | COPY_DST */
    const buffer = device.createBuffer({ size: data.byteLength, usage: 0x40 | 0x8 })
    device.queue.writeBuffer(buffer, 0, data)
    const group = device.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer } }] })
    const encoder = device.createCommandEncoder()
    const pass = encoder.beginRenderPass({
      colorAttachments: [
        { view: ctx.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store', clearValue: { r: 0, g: 0, b: 0, a: 0 } },
      ],
    })
    pass.setPipeline(pipeline)
    pass.setBindGroup(0, group)
    pass.draw(3)
    pass.end()
    device.queue.submit([encoder.finish()])
    for (const [k, v] of Object.entries({ x: x0, y: y0, width: x1 - x0, height: y1 - y0 })) fo.setAttribute(k, String(v))
    fo.setAttribute('class', 'af-hdr')
    fo.append(canvas)
    front.append(fo)
  })()
  return () => {
    gone = true
    fo.remove()
    device?.destroy()
  }
}

/*
 * Where a face's eyes are, in its drawing's units, for the hearts that
 * stand in for them a moment — the stage's easter egg. Faces
 * with two eyes are listed; a face with one, or one not listed, gets one
 * heart where its eyes are.
 */
const EYES: Partial<Record<AgentFace, readonly (readonly [x: number, y: number, size: number])[]>> = {
  'bot-1': [
    [19.6, 26.2, 5.6],
    [28.4, 26.2, 5.6],
  ],
  'bot-2': [
    [19.4, 23.2, 5.2],
    [28.6, 23.2, 5.2],
  ],
  'bot-4': [
    [19.4, 24.6, 5],
    [28.6, 24.6, 5],
  ],
  'bot-5': [
    [19, 25, 6],
    [29, 25, 6],
  ],
  'bot-6': [
    [18.2, 25.9, 5],
    [29.8, 25.9, 5],
  ],
  'bot-8': [
    [19.2, 23.4, 6],
    [28.8, 23.4, 6],
  ],
  'bot-9': [
    [18.4, 24, 4.4],
    [29.6, 24, 4.4],
  ],
  'bot-10': [
    [19.5, 31.6, 5],
    [28.5, 31.6, 5],
  ],
}
const SVGNS = 'http://www.w3.org/2000/svg'
let hearts = 0

/**
 * Hearts lit where the eyes are, on the face's own screen (`ledHeart`),
 * beside the eyes in the same layer so they turn with the face. The screen
 * redraws: the eyes go and the hearts come a row at a time, in about 150
 * ms, and the returned function draws the eyes back the same way.
 */
export function heartEyes(root: HTMLElement, id: AgentFace, tint?: AgentTint | null): () => void {
  const glass = root.querySelector<SVGGraphicsElement>('.af-eyes')
  if (!glass?.parentNode) return () => {}
  /* What is lit behind a lens goes, and its glass stays: the heart is lit
     in the lens, not in place of it. */
  const eyes = glass.querySelector<SVGGraphicsElement>('.af-look') ?? glass
  let at = EYES[id]
  if (!at) {
    const b = eyes.getBBox()
    at = [[b.x + b.width / 2, b.y + b.height / 2, Math.min(b.width, b.height) * 0.9]]
  }
  const g = document.createElementNS(SVGNS, 'g')
  g.setAttribute('class', 'af-love')
  const uid = `afh${++hearts}`
  g.innerHTML = at.map(([x, y, size], i) => ledHeart(id, tint, x, y, size, `${uid}-${i}`)).join('')
  /* Last in the layer, so a glaze repainted meanwhile walks what it drew. */
  glass.parentNode.appendChild(g)
  eyes.classList.remove('af-eyes-back')
  eyes.classList.add('af-eyes-off')
  return () => {
    eyes.classList.replace('af-eyes-off', 'af-eyes-back')
    g.classList.add('af-love-off')
    setTimeout(() => {
      g.remove()
      eyes.classList.remove('af-eyes-back')
    }, 180)
  }
}

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { AgentFace } from '@tracker/shared-schema'
import {
  AGENT_FACES,
  AGENT_FACE_IDS,
  AGENT_TINTS,
  OFFERED_FACES,
  OFFERED_TINTS,
  agentFaceArt,
  agentFaceOf,
  agentFaceSvg,
  agentFaceWorn,
} from '../src/data/agentFaces.js'

/* The premade faces. */

const ids = (svg: string) => [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!)
const refs = (svg: string) => [...svg.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]!)

test('every face the server takes is drawn, and only those', () => {
  assert.deepEqual([...AGENT_FACE_IDS].sort(), [...AgentFace.options].sort())
  for (const id of AGENT_FACE_IDS) {
    const svg = agentFaceSvg(id)
    assert.match(svg, /class="af-eyes"/, `${id} blinks`)
    assert.match(svg, /class="af-body"/, `${id} breathes`)
  }
  assert.equal(agentFaceOf('/faces/bot-3.png'), 'bot-3')
  assert.equal(agentFaceOf('/faces/geo-4.svg'), 'geo-4')
  assert.equal(agentFaceOf('/faces/bot-99.png'), null)
  assert.equal(agentFaceOf('/api/blob/w%2Fsam?token=1'), null)
  // A glaze is said in the address; one this build does not know yet is drawn in the face's own.
  assert.deepEqual(agentFaceWorn('/faces/bot-3-mint.png'), { id: 'bot-3', tint: 'mint' })
  assert.deepEqual(agentFaceWorn('/faces/geo-1.png'), { id: 'geo-1', tint: null })
  assert.deepEqual(agentFaceWorn('/faces/bot-3-chartreuse.png'), { id: 'bot-3', tint: null })
  assert.equal(agentFaceOf('/faces/bot-3-teal.png'), 'bot-3')
})

test('a face is its own silhouette, with no disc behind it, in layers that can turn', () => {
  for (const id of AGENT_FACE_IDS) {
    const svg = agentFaceSvg(id, '', 'u')
    for (const part of ['af-under', 'af-lift', 'af-shell', 'af-front']) assert.match(svg, new RegExp(`class="${part}"`), `${id}: ${part}`)
    assert.match(svg, /data-axis="[\d.]+ [\d.]+ [\d.]+"/)
    assert.doesNotMatch(svg, /<circle cx="24" cy="24" r="24"/, `${id} sits on no disc`)
  }
})

test('each drawing carries its own gradients, under ids no other drawing has', () => {
  for (const id of AGENT_FACE_IDS) {
    const a = agentFaceSvg(id, '', 'r1')
    const b = agentFaceSvg(id, '', '«r2»')
    const mine = ids(a)
    assert.equal(new Set(mine).size, mine.length, `${id}: an id twice in one drawing`)
    for (const ref of refs(a)) assert.ok(mine.includes(ref), `${id}: url(#${ref}) has no gradient`)
    for (const ref of refs(b)) assert.ok(ids(b).includes(ref), `${id}: url(#${ref}) has no gradient`)
    assert.equal(
      ids(b).filter((x) => mine.includes(x)).length,
      0,
      `${id}: two drawings share a gradient's id, and the first would paint both`,
    )
    assert.doesNotMatch(b, /[«»]/, 'an id is letters and digits only')
  }
})

/*
 * What the Apple apps' a script of the hosted service reads: these tags, a
 * rotation as the one transform, opacity on a shape and never a group,
 * colours as six hex digits or a named paint, and the five moving parts.
 */
test('the art stays inside what the native apps can draw', () => {
  const tags = new Set(['g', 'circle', 'ellipse', 'rect', 'path', 'line'])
  const classes = new Set([
    'af-eyes',
    'af-glow',
    'af-look',
    'af-orbit',
    'af-sway',
    'af-under',
    'af-lift',
    'af-top',
    'af-side',
    'af-shell',
    'af-light',
    'af-front',
    'af-led',
    'af-led-base',
  ])
  for (const id of AGENT_FACE_IDS) {
    for (const tint of [undefined, ...AGENT_TINTS]) {
      const art = agentFaceArt(id, tint)
      for (const part of [art.under, art.body]) {
        for (const m of part.matchAll(/<([a-zA-Z]+)([^>]*)>/g)) {
          const [, tag, attrs] = m as unknown as [string, string, string]
          assert.ok(tags.has(tag), `${id}: <${tag}>`)
          for (const a of attrs.matchAll(/([a-z-]+)="([^"]*)"/g)) {
            const [, k, v] = a as unknown as [string, string, string]
            if (k === 'fill' || k === 'stroke') {
              assert.match(v, /^(#[0-9a-f]{6}|none|url\(#[a-z]+\))$/, `${id}: ${k}="${v}"`)
              const named = /^url\(#([a-z]+)\)$/.exec(v)?.[1]
              if (named) assert.ok(art.paints[named], `${id}: no paint ${named}`)
            }
            if (k === 'transform') assert.match(v, /^rotate\(-?[\d.]+ [\d.]+ [\d.]+\)$/, `${id}: ${v}`)
            if (k === 'class') assert.ok(classes.has(v), `${id}: class ${v}`)
            if (k === 'opacity') assert.notEqual(tag, 'g', `${id}: opacity on a group`)
          }
        }
      }
      for (const p of Object.values(art.paints)) {
        for (const [o, c, a] of p.stops) {
          assert.ok(o >= 0 && o <= 1)
          assert.match(c, /^#[0-9a-f]{6}$/)
          assert.ok(a === undefined || (a >= 0 && a <= 1))
        }
      }
    }
  }
})

test('a face in another tint is the same face, recoloured', () => {
  const own = AGENT_FACES['bot-7']
  const teal = agentFaceArt('bot-7', 'teal')
  assert.equal(own.tint, 'pink')
  assert.equal(teal.tint, 'teal')
  assert.notEqual(teal.body, own.body)
  const shapes = (s: string) => s.replace(/"#[0-9a-f]{6}"/g, '""')
  assert.equal(shapes(teal.body), shapes(own.body), 'the drawing is the tint’s, the shapes are the face’s')
})

/* What the pickers offer: twelve faces, as the author drew the
   window, and the twelve glazes, two rows of six on the faces' grid. */
test('the pickers offer twelve faces and twelve glazes, and the faces left out are still drawn', () => {
  assert.equal(OFFERED_FACES.length, 12)
  assert.equal(OFFERED_TINTS.length, 12)
  for (const id of OFFERED_FACES) assert.ok(AGENT_FACE_IDS.includes(id), id)
  for (const t of OFFERED_TINTS) assert.ok(AGENT_TINTS.includes(t), t)
  assert.deepEqual(
    AGENT_FACE_IDS.filter((id) => !OFFERED_FACES.includes(id) && AGENT_FACES[id].set !== 'blob'),
    ['bot-4', 'bot-10'],
  )
  assert.deepEqual([...OFFERED_TINTS], AGENT_TINTS)
  // Left out of the offer, not out of the product: still drawn, and read from its address.
  assert.match(agentFaceSvg('bot-10', '', 'u', 'pink'), /class="af-eyes"/)
  assert.deepEqual(agentFaceWorn('/faces/bot-4-purple.png'), { id: 'bot-4', tint: 'purple' })
})

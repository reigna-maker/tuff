/**
 * Writes the premade agent faces out as the stills the API points at.
 * `web/public/faces/<id>.svg`, and a PNG of
 * each at 192 pixels for the apps, which draw an `avatar_url` with an image
 * decoder that does not read SVG; then `<id>-<tint>.png`, each face in each
 * of the twelve glazes, which is what an agent wearing one is pointed at.
 * Baked here rather than drawn by the server: a still file is cached like
 * any other, and drawing a PNG on the server wants a rasteriser the stack
 * does not have. Run after changing `data/agentFaces.ts`:
 *
 *   node --import tsx web/scripts/agent-faces.ts
 *
 * The outputs are committed, so a build needs no browser.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { AGENT_FACE_IDS, AGENT_TINTS, agentFaceSvg } from '../src/data/agentFaces.ts'

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'faces')
mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 192, height: 192 } })
const still = async (svg: string, name: string) => {
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`)
  await page.locator('svg').screenshot({ path: join(OUT, name), omitBackground: true })
}
for (const id of AGENT_FACE_IDS) {
  const svg = agentFaceSvg(id, 'width="192" height="192"')
  writeFileSync(join(OUT, `${id}.svg`), svg + '\n')
  await still(svg, `${id}.png`)
  for (const tint of AGENT_TINTS) await still(agentFaceSvg(id, 'width="192" height="192"', 'f', tint), `${id}-${tint}.png`)
}
await browser.close()
console.log(`${AGENT_FACE_IDS.length} faces in ${AGENT_TINTS.length} glazes written to ${OUT}`)

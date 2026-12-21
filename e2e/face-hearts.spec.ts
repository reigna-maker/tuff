import { expect, test } from '@playwright/test'
import { login } from './helpers'

/*
 * The stage's easter egg. The face
 * pressed five times within two seconds has hearts for eyes a moment and a
 * few hearts float up from it; nothing is sent and nothing drawn again.
 */
async function toStage(page: import('@playwright/test').Page) {
  await login(page)
  await page.getByTestId('nav-members').click()
  await page.getByTestId('members-add').click()
  await page.getByTestId('add-tab-agents').click()
  const asked = page.getByTestId('agent-connect')
  await asked.getByTestId('agent-name').fill(`Hearts ${Date.now()}`)
  await asked.getByTestId('agent-connect-next').click()
  await expect(page.locator('[data-stage-face] .af svg')).toBeVisible()
  return page.locator('[data-stage-face]')
}

test('five presses on the stage face give it hearts for eyes, once, and nothing else', async ({ page }) => {
  const face = await toStage(page)
  const svg = await face.locator('.af svg').elementHandle()
  const sent: string[] = []
  page.on('request', (r) => {
    if (r.url().includes('/api/') && r.method() !== 'GET') sent.push(r.url())
  })
  // Four are not enough.
  for (let i = 0; i < 4; i++) await face.click({ delay: 10 })
  await expect(face.locator('.af[data-love]')).toHaveCount(0)
  await face.click({ delay: 10 })
  await expect(face.locator('.af[data-love]')).toHaveCount(1)
  // A heart on the LED screen for each eye, in its cells, the eyes gone.
  await expect(face.locator('.af-love .af-love-glow').first()).toBeAttached()
  await expect(face.locator('.af-love .af-led circle').first()).toBeAttached()
  await expect(face.locator('.af-eyes-off')).toHaveCount(1)
  await expect(face.locator('[data-love-heart]')).toHaveCount(5)
  // Pressing on in the same streak plays nothing more.
  const at = await face.locator('[data-love-at]').getAttribute('data-love-at')
  await face.click({ delay: 10 })
  await expect(face.locator('[data-love-at]')).toHaveAttribute('data-love-at', at!)
  // Then back, on the same drawing, with nothing sent.
  await expect(face.locator('.af[data-love]')).toHaveCount(0, { timeout: 4000 })
  await expect(face.locator('.af-love, [data-love-heart], .af-eyes-off, .af-eyes-back')).toHaveCount(0)
  expect(await face.locator('.af svg').evaluate((el, old) => el === old, svg)).toBe(true)
  expect(sent).toEqual([])
})

test('on the first step five presses do nothing: the hearts are for the face being chosen', async ({ page }) => {
  await login(page)
  await page.getByTestId('nav-members').click()
  await page.getByTestId('members-add').click()
  await page.getByTestId('add-tab-agents').click()
  const stage = page.locator('[data-agent-stage]')
  await expect(stage).toBeVisible()
  // The first step's faces, and their middle one, pressed five times.
  for (let i = 0; i < 5; i++) await stage.click({ delay: 10 })
  const big = page.locator('[data-face-cluster] .af').nth(2)
  for (let i = 0; i < 5; i++) await big.click({ delay: 10, force: true })
  await page.waitForTimeout(300)
  await expect(page.locator('.af[data-love], .af-love, [data-love-heart]')).toHaveCount(0)
})

test('with less motion asked for, the eyes still swap and nothing floats', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const face = await toStage(page)
  for (let i = 0; i < 5; i++) await face.click({ delay: 10 })
  await expect(face.locator('.af-love-row').first()).toBeVisible()
  await expect(face.locator('[data-love-heart]').first()).toBeHidden()
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  test('the face shown on the first step takes no hearts; the second step’s does', async ({ page }) => {
    await login(page)
    await page.goto(`/${new URL(page.url()).pathname.split('/')[1]}/members`)
    const add = page.getByTestId('members-add')
    await expect(add.or(page.getByTestId('person-back')).first()).toBeVisible()
    if (!(await add.isVisible())) await page.getByTestId('person-back').click()
    await add.click()
    await page.getByTestId('add-tab-agents').click()
    const face = page.locator('[data-stage-face]')
    await expect(face.locator('.af svg')).toBeVisible()
    for (let i = 0; i < 5; i++) await face.tap()
    await page.waitForTimeout(300)
    await expect(face.locator('.af[data-love]')).toHaveCount(0)
    const asked = page.getByTestId('agent-connect')
    await asked.getByTestId('agent-name').fill(`Hearts ${Date.now()}`)
    await asked.getByTestId('agent-connect-next').click()
    await expect(asked.locator('[data-agent-face-pick]').first()).toBeAttached()
    for (let i = 0; i < 5; i++) await face.tap()
    await expect(face.locator('.af[data-love]')).toHaveCount(1)
  })
})

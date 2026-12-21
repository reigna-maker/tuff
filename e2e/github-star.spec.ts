import { test, expect, type Page } from '@playwright/test'
import { existsSync } from 'node:fs'
import { login } from './helpers.js'

/*
 * The ask for a star on GitHub.
 *
 * Which edition the browser is running is a question of the tree: the
 * community edition is the one without `web/src/cloud`, the same question
 * `vite.config.ts` asks of the build. The service's check proves the card
 * is never drawn there; the community edition's check, run from its own
 * tree, proves the card itself. The owner's line runs in both, on the
 * owner's screen given what a server of one's own answers its owner.
 */
const community = !existsSync(new URL('../web/src/cloud', import.meta.url))

const DAY = 24 * 60 * 60 * 1000

/** This browser first opened the app `days` ago — before every page of the test. */
async function firstSeen(page: Page, days: number) {
  await page.addInitScript((at) => {
    try {
      localStorage.setItem('star-seen', at)
    } catch {
      // A frame with no storage draws no sidebar.
    }
  }, new Date(Date.now() - days * DAY).toISOString())
}

/** Nothing on the page asks GitHub anything: the only way there is a link. */
function noGithub(page: Page) {
  const asked: string[] = []
  page.on('request', (r) => {
    const host = new URL(r.url()).hostname
    if (host === 'github.com' || host.endsWith('.github.com') || host.endsWith('githubusercontent.com')) asked.push(r.url())
  })
  return asked
}

test('the community edition asks once, a week after this browser first opened the server, and stays put away', async ({ page }) => {
  test.skip(!community, 'the community edition’s own tree runs this; the service never draws the card (next test)')
  const asked = noGithub(page)
  await firstSeen(page, 8)
  await login(page)

  const card = page.getByTestId('star-card')
  await expect(card).toBeVisible()
  await expect(card).toContainText('Tuff is open source. A star on GitHub helps others find it.')
  const link = page.getByTestId('star-card-star')
  await expect(link).toHaveAttribute('href', 'https://github.com/usetuff/tuff')
  await expect(link).toHaveAttribute('target', '_blank')

  /* Below the list, not in it: closing it moves nothing in the column. */
  const row = page.getByTestId('nav-my')
  const before = await row.boundingBox()
  await page.getByTestId('star-card-close').click()
  await expect(card).toHaveCount(0)
  expect(await row.boundingBox()).toEqual(before)

  /* For good on this browser. */
  expect(await page.evaluate(() => localStorage.getItem('star-asked'))).not.toBeNull()
  await page.reload()
  await expect(row).toBeVisible({ timeout: 20_000 })
  await expect(page.getByTestId('star-card')).toHaveCount(0)
  expect(asked).toEqual([])
})

test('the community edition: pressing the button puts the card away too, and the first week asks nothing', async ({ page, context }) => {
  test.skip(!community, 'the community edition’s own tree runs this; the service never draws the card (next test)')
  await firstSeen(page, 8)
  await login(page)
  const card = page.getByTestId('star-card')
  await expect(card).toBeVisible()
  /* The repository opens in a tab of its own; it is not waited for. */
  const opened = context.waitForEvent('page')
  await page.getByTestId('star-card-star').click()
  const tab = await opened
  expect(tab.url()).toMatch(/^(about:blank|https:\/\/github\.com\/usetuff\/tuff)/)
  await tab.close()
  await expect(card).toHaveCount(0)
  await page.reload()
  await expect(page.getByTestId('nav-my')).toBeVisible({ timeout: 20_000 })
  await expect(page.getByTestId('star-card')).toHaveCount(0)

  /* A browser on its first day: the first sight is written down, and no card. */
  const fresh = await context.browser()!.newPage()
  await login(fresh)
  await expect(fresh.getByTestId('nav-my')).toBeVisible()
  await expect(fresh.getByTestId('star-card')).toHaveCount(0)
  expect(await fresh.evaluate(() => localStorage.getItem('star-seen'))).not.toBeNull()
  await fresh.close()
})

test('the service never asks for a star, however long this browser has used it', async ({ page }) => {
  test.skip(community, 'the service’s check runs this')
  const asked = noGithub(page)
  await login(page)
  /* The service counts no week: nothing is written down. */
  expect(await page.evaluate(() => localStorage.getItem('star-seen'))).toBeNull()
  await expect(page.getByTestId('star-card')).toHaveCount(0)
  /* And a browser that has had a month of it on a server of one's own is
     still not asked here. The card is decided as the column is drawn. */
  await page.evaluate((at) => localStorage.setItem('star-seen', at), new Date(Date.now() - 30 * DAY).toISOString())
  await page.reload()
  await expect(page.getByTestId('nav-my')).toBeVisible({ timeout: 20_000 })
  await expect(page.getByTestId('star-card')).toHaveCount(0)
  expect(asked).toEqual([])
})

test('the owner’s screen ends with the line and the link, and asks GitHub nothing', async ({ page }) => {
  const asked = noGithub(page)
  /* What a server of one's own answers its owner — as `update-notice.spec.ts`
     gives it; on the service nobody is an owner and the screen is not there. */
  await page.route(
    (u) => u.pathname === '/api/me',
    async (r) => {
      if (r.request().method() !== 'GET') return r.continue()
      const res = await r.fetch()
      const body = (await res.json()) as { can: string[] }
      await r.fulfill({
        response: res,
        json: { ...body, can: [...body.can, 'instance'], server: { current: '1.2.0', commit: 'abc1234', check: true, latest: null } },
      })
    },
  )
  await page.route(
    (u) => u.pathname === '/api/instance',
    (r) =>
      r.fulfill({
        json: {
          sign_up_open: false,
          owners: [
            {
              actor_id: '00000000-0000-0000-0000-000000000001',
              name: 'Owner',
              email: 'owner@example.com',
              added_at: '2026-11-01T00:00:00Z',
            },
          ],
          mail: true,
          version: { current: '1.2.0', commit: 'abc1234', check: true, latest: null },
        },
      }),
  )
  await login(page)
  /* Server settings is behind the owner's own face in the bar. */
  await page.getByTestId('my-presence').click()
  await page.getByTestId('nav-instance').click()
  await expect(page.getByTestId('instance-version')).toBeVisible({ timeout: 15_000 })
  const line = page.getByTestId('instance-star')
  await expect(line).toContainText('Tuff is open source. A star on GitHub helps others find it.')
  const link = page.getByTestId('instance-star-link')
  await expect(link).toHaveText('Star on GitHub')
  await expect(link).toHaveAttribute('href', 'https://github.com/usetuff/tuff')
  await expect(link).toHaveAttribute('target', '_blank')
  /* The last thing on the screen, under the version. */
  const [version, star] = await Promise.all([page.getByTestId('instance-version').boundingBox(), line.boundingBox()])
  expect(star!.y).toBeGreaterThan(version!.y + version!.height)
  expect(asked).toEqual([])
})

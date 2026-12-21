import { test, expect, type Page } from '@playwright/test'
import { PASSWORD, account, drawnWhole, login, openSettings } from './helpers.js'

/*
 * Settings › Calendar. Getting the link,
 * copying it, the calendar reading it, a new one ending the old, and
 * turning it off: the path a person walks to put their Tuff on a phone's
 * calendar.
 */

const pathOf = (url: string) => new URL(url).pathname

async function feedStatus(page: Page, url: string): Promise<number> {
  return (await page.request.get(pathOf(url))).status()
}

test('a calendar link: got, copied, read, replaced and turned off', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await login(page)
  const ws = new URL(page.url()).pathname.split('/')[1]!

  /* Opened from the gear, drawn whole: the section waits for its read. */
  await page.getByTestId('nav-settings').click()
  const heights = await drawnWhole(page, '[data-section="calendar"]', () => page.getByTestId('settings-section-calendar').click())
  expect(heights).toHaveLength(1)
  await expect.poll(() => new URL(page.url()).pathname).toBe(`/${ws}/settings/calendar`)
  const section = page.locator('[data-section="calendar"]')

  /* A link left by an earlier run of this test is turned off first. */
  if (await page.getByTestId('calendar-link-off').isVisible()) {
    await page.getByTestId('calendar-link-off').click()
  }
  await expect(page.getByTestId('calendar-link-get')).toBeVisible()
  await expect(section).toContainText('Google Calendar')

  /* Got: shown once, with Copy and the device's own calendar. */
  await page.getByTestId('calendar-link-get').click()
  const url = page.getByTestId('calendar-link-url')
  await expect(url).toHaveText(/\/api\/public\/calendar\/[A-Za-z0-9_-]{43}\.ics$/)
  const first = (await url.textContent())!
  await expect(page.getByTestId('calendar-link-open')).toHaveAttribute('href', first.replace(/^https?:/, 'webcal:'))
  await expect(page.getByTestId('calendar-link-on')).toContainText('not read by a calendar yet')

  /* Copy: the address on the clipboard, and a button that does not change size. */
  const copy = page.getByTestId('calendar-link-copy')
  const before = await copy.boundingBox()
  await copy.click()
  await expect(copy).toContainText('Copied')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(first)
  expect((await copy.boundingBox())!.width).toBe(before!.width)

  /* A calendar reads it. */
  const read = await page.request.get(pathOf(first))
  expect(read.status()).toBe(200)
  expect(read.headers()['content-type']).toContain('text/calendar')
  expect(await read.text()).toContain('BEGIN:VCALENDAR')

  /* Come back later: the address is not shown again, when it was made is. */
  await page.reload()
  await expect(page.getByTestId('calendar-link-on')).toBeVisible({ timeout: 15_000 })
  await expect(page.getByTestId('calendar-link-url')).toHaveCount(0)
  await expect(section).not.toContainText(pathOf(first))

  /* A new link: the old one stops at once. */
  await page.getByTestId('calendar-link-new').click()
  await expect(page.getByTestId('calendar-link-url')).not.toHaveText(first)
  await expect(page.getByTestId('calendar-link-fresh')).toContainText('The old link no longer works.')
  const second = (await page.getByTestId('calendar-link-url').textContent())!
  expect(await feedStatus(page, first)).toBe(404)
  expect(await feedStatus(page, second)).toBe(200)

  /* Turned off: gone, and so is the address. */
  await page.getByTestId('calendar-link-off').click()
  await expect(page.getByTestId('calendar-link-get')).toBeVisible()
  await expect(page.getByTestId('calendar-link-url')).toHaveCount(0)
  expect(await feedStatus(page, second)).toBe(404)

  /* And the owner's audit log says each. */
  await openSettings(page, 'audit')
  await expect(page.locator('[data-audit-log]')).toContainText('turned on a calendar link', { timeout: 15_000 })
  await expect(page.locator('[data-audit-log]')).toContainText('turned off a calendar link')
})

test('Security says a calendar link is on, turns it off, and signing out of other devices asks first', async ({ page, playwright }) => {
  await login(page)
  /* Another device signing in: a browser of its own, so this page keeps its session. */
  const signInElsewhere = async (device: string) => {
    const other = await playwright.request.newContext({ baseURL: new URL(page.url()).origin })
    const r = await other.post('/auth/login', { data: { email: account(), password: PASSWORD }, headers: { 'x-device': device } })
    expect(r.status()).toBe(200)
    await other.dispose()
    await readSignIns()
  }
  /* What the other devices' sign-ins said here, read: this test is not about
     them, and their notice stands over the page — `docs/specs/new-sign-in.md`. */
  const readSignIns = () =>
    page.evaluate(async () => {
      const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
      const h = { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
      const got = (await (await fetch('/api/inbox', { headers: h })).json()) as {
        notifications: { id: string; reason: string; read_at: string | null }[]
      }
      for (const n of got.notifications.filter((n) => n.reason === 'signed_in' && !n.read_at)) {
        await fetch('/api/inbox/read', { method: 'POST', headers: h, body: JSON.stringify({ id: n.id }) })
      }
    })
  await readSignIns()
  await page.reload()
  const ws = new URL(page.url()).pathname.split('/')[1]!
  const security = page.getByTestId('calendar-link-security')

  /* Off: Security says nothing about it. */
  await openSettings(page, 'calendar')
  if (await page.getByTestId('calendar-link-off').isVisible()) await page.getByTestId('calendar-link-off').click()
  await expect(page.getByTestId('calendar-link-get')).toBeVisible()
  await page.getByTestId('settings-section-security').click()
  await expect(page.locator('[data-sessions]')).toBeVisible({ timeout: 15_000 })
  await expect(security).toHaveCount(0)

  /* On: one line beside the devices, with a way to the Calendar section. */
  await page.getByTestId('settings-section-calendar').click()
  await page.getByTestId('calendar-link-get').click()
  await expect(page.getByTestId('calendar-link-url')).toBeVisible()
  const heights = await drawnWhole(page, '[data-section="security"]', () => page.getByTestId('settings-section-security').click())
  expect(heights).toHaveLength(1)
  await expect(security).toContainText('Calendar link is on')
  await expect(security).toContainText('not read by a calendar yet')
  await page.getByTestId('calendar-link-security-open').click()
  await expect.poll(() => new URL(page.url()).pathname).toBe(`/${ws}/settings/calendar`)
  await expect(page.getByTestId('calendar-link-on')).toBeVisible()

  /* Turned off from Security: gone there and in the Calendar section. */
  await page.getByTestId('settings-section-security').click()
  await page.getByTestId('calendar-link-security-off').click()
  await expect(security).toHaveCount(0)
  await page.getByTestId('settings-section-calendar').click()
  await expect(page.getByTestId('calendar-link-get')).toBeVisible()

  /* Signing the other devices out, with a link on: asked first, and says so. */
  await page.getByTestId('calendar-link-get').click()
  const url = (await page.getByTestId('calendar-link-url').textContent())!
  await signInElsewhere(`elsewhere-${Date.now()}`)
  await page.getByTestId('settings-section-security').click()
  await expect(security).toBeVisible({ timeout: 15_000 })
  await page.reload()
  await expect(page.getByTestId('end-other-sessions')).toBeVisible({ timeout: 15_000 })
  await page.getByTestId('end-other-sessions').click()
  const ask = page.getByTestId('end-sessions-ask')
  await expect(ask).toContainText('Signing out of other devices also turns off your calendar link.')
  /* Cancel keeps both. */
  await page.getByTestId('end-sessions-cancel').click()
  await expect(ask).toHaveCount(0)
  await expect(security).toBeVisible()
  expect((await page.request.get(new URL(url).pathname)).status()).toBe(200)
  /* Confirmed: the others signed out, the link off, its address dead. */
  await page.getByTestId('end-other-sessions').click()
  await page.getByTestId('end-sessions-confirm').click()
  await expect(security).toHaveCount(0)
  await expect(page.getByTestId('end-other-sessions')).toHaveCount(0)
  expect((await page.request.get(new URL(url).pathname)).status()).toBe(404)

  /* With no link anywhere, the same press asks nothing. */
  await signInElsewhere(`again-${Date.now()}`)
  await page.reload()
  await expect(page.getByTestId('end-other-sessions')).toBeVisible({ timeout: 15_000 })
  /* Refused by the server: nothing ended, and the screen says so rather
     than looking done. */
  await page.route('**/api/sessions', (route) =>
    route.request().method() === 'DELETE' ? route.fulfill({ status: 500, body: '{}' }) : route.fallback(),
  )
  await page.getByTestId('end-other-sessions').click()
  await expect(page.getByTestId('end-sessions-ask')).toHaveCount(0)
  await expect(page.getByTestId('end-sessions-failed')).toContainText('Couldn’t sign out the other devices')
  await expect(page.getByTestId('end-other-sessions')).toBeVisible()
  await page.unroute('**/api/sessions')
  await page.getByTestId('end-other-sessions').click()
  await expect(page.getByTestId('end-sessions-failed')).toHaveCount(0)
  await expect(page.getByTestId('end-other-sessions')).toHaveCount(0)

  /* A link in another workspace only — this one has none, the list says
     one is there — is asked about all the same: the press ends it too. */
  await signInElsewhere(`elsewhere-again-${Date.now()}`)
  await page.route('**/api/sessions', async (route) => {
    if (route.request().method() !== 'GET') return route.fallback()
    const got = await route.fetch()
    await route.fulfill({ response: got, json: { ...(await got.json()), calendar_links: 1 } })
  })
  await page.reload()
  await expect(page.getByTestId('end-other-sessions')).toBeVisible({ timeout: 15_000 })
  await expect(security).toHaveCount(0)
  await page.getByTestId('end-other-sessions').click()
  await expect(page.getByTestId('end-sessions-ask')).toContainText('also turns off your calendar link')
  await page.getByTestId('end-sessions-cancel').click()
  await page.unroute('**/api/sessions')
})

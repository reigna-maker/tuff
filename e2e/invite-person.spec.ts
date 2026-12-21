import { test, expect, type Locator } from '@playwright/test'
import { drawnWhole, login } from './helpers.js'

/*
 * What the owner says about one person, said on the invitation —
 * `docs/specs/member-rights.md`, "Said on the invitation". The window
 * draws the person's page's rows, and what was chosen there is what the
 * person's page shows once they have joined.
 */
test('the owner says on an invitation what the person may, and their page says it once they join', async ({ page, browser }) => {
  test.setTimeout(90_000)
  await login(page)
  await page.goto('/')
  const stamp = Date.now()
  /* A workspace of its own, so nothing here changes the studio the rest
     of the suite is in. */
  const made = await page.evaluate(async (n) => {
    const s = JSON.parse(localStorage.getItem('session') ?? 'null') as { access_token: string }
    const ask = (path: string, token: string, body?: unknown) =>
      fetch(path, {
        method: body === undefined ? 'GET' : 'POST',
        headers: { authorization: `Bearer ${token}`, 'x-api-version': '1', 'content-type': 'application/json' },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      }).then((r) => r.json())
    const ws = await ask('/api/workspaces', s.access_token, { name: `Said ${n}` })
    const me = await ask('/api/me', ws.access_token)
    return { session: ws, slug: me.workspace.slug as string }
  }, stamp)
  await page.evaluate((s) => localStorage.setItem('session', JSON.stringify(s)), made.session)
  await page.goto(`/${made.slug}/members`)
  await expect(page.getByTestId('members-add')).toBeVisible({ timeout: 20_000 })

  // Opened whole, the owner's groups in it from its first frame.
  const heights = await drawnWhole(page, '[data-dialog-panel]', () => page.getByTestId('members-add').click())
  expect(heights.length, `the window's heights: ${heights.join(', ')}`).toBe(1)
  const window = page.getByTestId('invite')
  await expect(window.locator('[data-invite-person]')).toBeVisible()
  for (const id of [
    'invite-may-create-projects',
    'invite-may-create-channels',
    'invite-may-see-members',
    'invite-may-see-reports',
    'invite-may-invite-people',
    'invite-may-connect-agents',
  ]) {
    await expect(window.getByTestId(id), id).toHaveAttribute('role', 'switch')
  }

  /* Whatever the workspace starts them on, the window is set to: People &
     Agents yes, Reports no, inviting yes. */
  const setTo = async (sw: Locator, on: boolean) => {
    if ((await sw.getAttribute('aria-checked')) !== String(on)) await sw.click()
    await expect(sw).toHaveAttribute('aria-checked', String(on))
  }
  await setTo(window.getByTestId('invite-may-see-members'), true)
  await setTo(window.getByTestId('invite-may-see-reports'), false)
  await setTo(window.getByTestId('invite-may-invite-people'), true)
  // The line under a switch says what it means now.
  await expect(window.locator('[data-invite-person]')).toContainText('Can’t open Reports.')

  await page.getByTestId('invite-link').click()
  const link = (await window.getByTestId('invite-made-link').locator('.font-mono').textContent({ timeout: 15_000 }))!.trim()
  expect(link).toContain('/invite/')

  const them = await (await browser.newContext()).newPage()
  await them.goto(link)
  await them.getByTestId('join-name').fill(`Lee ${stamp}`)
  await them.getByTestId('join-email').fill(`lee-said${stamp}@example.com`)
  await them.getByTestId('join-password').fill('correct-horse-battery-staple')
  await them.getByTestId('join').click()
  await expect(them.getByTestId('nav-my')).toBeVisible({ timeout: 20_000 })
  await them.context().close()

  // Their page says what the invitation said.
  await page.keyboard.press('Escape')
  await page.goto(`/${made.slug}/members`)
  await page
    .locator('[data-person]')
    .filter({ hasText: `Lee ${stamp}` })
    .first()
    .click()
  await expect(page.locator('[data-person-open]')).toContainText(`Lee ${stamp}`, { timeout: 15_000 })
  await expect(page.getByTestId('may-see-members')).toHaveAttribute('aria-pressed', 'true', { timeout: 15_000 })
  await expect(page.getByTestId('may-see-reports')).toHaveAttribute('aria-pressed', 'false')
  await expect(page.getByTestId('may-invite-people')).toHaveAttribute('aria-pressed', 'true')
})

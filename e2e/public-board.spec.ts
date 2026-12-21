import { expect, test } from '@playwright/test'
import { drawnWhole, login, make, openProject } from './helpers.js'

/*
 * A project's board anybody can see by its link,
 * Turned on with a password in the project's settings, opened by
 * somebody with no session, who is asked the password, reads the board as
 * the app's own Tasks screen draws it — List, Board and Timeline, the View
 * panel — with nothing on it that writes, and opens a card; turned off, the
 * link is dead. What the board leaves out — comments, Triage, another project's
 * work — is the server tests' (`server/test/public-board.test.ts`).
 */
test('a board is shared to the web with a password, read by somebody with no account, and turned off', async ({ page, browser }) => {
  test.setTimeout(60_000)
  await login(page)
  /* Never in `ours`, our kept workspace: the fixture is the studio. */
  if (/^\/ours(\/|-|$)/.test(new URL(page.url()).pathname)) await page.goto('/studio')
  await openProject(page, 'Website')
  /* The fixture's projects start empty: one card for the stranger to open. */
  await make(page, page.getByTestId('create-new-task'), `Shown to a client ${Date.now()}`)
  const heights = await drawnWhole(page, '[data-testid="board-sharing"]', () => page.getByTestId('tool-settings').click())
  expect(heights.length, `the section drew at ${heights.join(', ')} px`).toBe(1)

  const on = page.getByTestId('board-sharing-switch')
  if (await on.isChecked()) {
    // Left on by an earlier run: off first, so this run's link is a new one.
    await on.click()
    await expect(on).not.toBeChecked()
  }
  await on.click()
  await expect(on).toBeChecked()
  await expect(page.getByTestId('board-sharing-globe')).toBeVisible()
  const link = page.getByTestId('board-sharing-link')
  await expect(link).toContainText('/s/', { timeout: 15_000 })
  const path = new URL(`http://${(await link.textContent())!.trim()}`).pathname
  expect(path).toMatch(/^\/s\/[A-Za-z0-9_-]{24}$/)

  await page.getByTestId('board-sharing-set').click()
  await page.getByTestId('board-sharing-password').fill('open sesame')
  await page.getByTestId('board-sharing-save').click()
  await expect(page.getByTestId('board-sharing-change')).toBeVisible({ timeout: 15_000 })

  /* Somebody else, in a browser with no session at all. */
  const stranger = await browser.newContext()
  const reads = await stranger.newPage()
  await reads.goto(path)
  await expect(reads.getByRole('heading', { name: 'Enter the password' })).toBeVisible({ timeout: 15_000 })
  // Nothing of the project before the password.
  await expect(reads.getByText('Website')).toHaveCount(0)
  await reads.getByTestId('public-board-password').fill('not it')
  await reads.getByTestId('public-board-unlock').click()
  await expect(reads.getByTestId('public-board-said')).toHaveText('Wrong password.')
  await reads.getByTestId('public-board-password').fill('open sesame')
  await reads.getByTestId('public-board-unlock').click()
  await expect(reads.getByRole('heading', { name: 'Website' })).toBeVisible({ timeout: 15_000 })
  await expect(reads.getByText('View only')).toBeVisible()

  /* The app's own screen: its head, its columns, its cards with their handles. */
  await expect(reads.getByTestId('view-board')).toBeVisible()
  await expect(reads.getByTestId('view-list-mode')).toBeVisible()
  await expect(reads.getByTestId('view-timeline')).toBeVisible()
  const columns = reads.locator('[data-board] [data-column]')
  await expect(columns.first()).toBeVisible()
  const card = reads.locator('[data-card]').filter({ hasText: 'Shown to a client' }).first()
  await expect(card).toBeVisible()
  await expect(card.locator('[data-id]')).toHaveText(/^[A-Z]+\d*-\d+$/)

  /* Read-only: no field, no +, no menu, nothing to drag, nothing to take. */
  await expect(reads.locator('[data-public-board] input, [data-public-board] textarea, [contenteditable="true"]')).toHaveCount(0)
  await expect(reads.locator('[draggable="true"]')).toHaveCount(0)
  await expect(reads.locator('[data-testid^="add-in-column-"], [data-testid="create-new-task"]')).toHaveCount(0)
  await expect(reads.locator('[data-moves]')).toHaveCount(0)
  await card.click({ button: 'right' })
  await expect(reads.locator('[role="menu"]')).toHaveCount(0)
  await card.click({ modifiers: ['Meta'] })
  await expect(reads.locator('[data-taken]')).toHaveCount(0)
  // Carried across the board, it stays in its column. Where it is drawn may
  // change — a press and a drag pans the board sideways, as it does inside —
  // so the column holding it is what is compared, not its box.
  const home = columns.filter({ has: card })
  const homeKey = await home.getAttribute('data-column')
  const from = await card.boundingBox()
  const to = await columns.last().boundingBox()
  await reads.mouse.move(from!.x + 20, from!.y + 20)
  await reads.mouse.down()
  await reads.mouse.move(to!.x + 40, to!.y + 80, { steps: 8 })
  await reads.mouse.up()
  await expect(reads.locator('[data-in-flight]')).toHaveCount(0)
  await expect(columns.filter({ has: card })).toHaveAttribute('data-column', homeKey ?? '')

  /* A card's window opens whole, read-only. */
  const title = (await card.locator('[data-open-task]').textContent())!.trim()
  const drawn = await drawnWhole(reads, '[data-testid="public-board-task"]', () => card.locator('[data-open-task]').click())
  expect(drawn.length, `the window drew at ${drawn.join(', ')} px`).toBe(1)
  const opened = reads.getByTestId('public-board-task')
  await expect(opened).toContainText(title)
  // Read as an open task is inside: its title, then the facts — Status with
  // its list, Assigned, Labels, Priority, Start and Due — each read-only.
  await expect(opened.getByRole('heading', { name: title })).toBeVisible()
  const facts = opened.locator('[data-task-facts]')
  await expect(facts).toBeVisible()
  for (const fact of ['Status', 'Assigned', 'Labels', 'Priority', 'Start', 'Due']) {
    await expect(facts.locator('[data-fact-label]').filter({ hasText: fact })).toHaveCount(1)
  }
  await expect(opened.locator('[data-public-task-list]')).not.toBeEmpty()
  await expect(facts.locator('button:not([disabled])')).toHaveCount(0)
  await expect(opened.locator('input, textarea, [contenteditable="true"]')).toHaveCount(0)
  // No Close at its foot: the ×, Escape and the scrim shut it.
  await expect(opened.getByRole('button', { name: 'Close', exact: true })).toHaveCount(1)
  await expect(opened.getByTestId('dialog-close')).toHaveCount(1)
  await reads.keyboard.press('Escape')
  await expect(opened).toHaveCount(0)

  /* List, Timeline and back, in the address and drawn at once: the switch is
     the visitor's and never the server's. */
  await reads.getByTestId('view-list-mode').click()
  await expect(reads).toHaveURL(/[?&]view=list/)
  await expect(reads.locator('[data-task-row]').filter({ hasText: title })).toBeVisible()
  await expect(reads.locator('[data-task-row] input, [data-task-row] [contenteditable="true"]')).toHaveCount(0)
  await reads.getByTestId('view-timeline').click()
  await expect(reads).toHaveURL(/[?&]view=timeline/)
  await expect(reads.locator('[data-timeline]')).toBeVisible()
  await reads.getByTestId('view-board').click()
  await expect(reads).not.toHaveURL(/view=/)
  await expect(card).toBeVisible()

  /* The View panel: whose and which labels, by name — and nobody is "Mine". */
  await reads.getByTestId('view-menu').click()
  const panel = reads.getByTestId('view-panel')
  await expect(panel).toBeVisible()
  await expect(panel.getByTestId('view-columns')).toBeVisible()
  await panel.getByTestId('view-who').click()
  await expect(reads.getByText('Mine', { exact: true })).toHaveCount(0)
  await reads.keyboard.press('Escape')
  await reads.getByTestId('view-menu').click()

  /* The grant outlives a reload: the password is not asked again in this browser. */
  await reads.reload()
  await expect(reads.getByRole('heading', { name: 'Website' })).toBeVisible({ timeout: 15_000 })

  /* Off, and the link is dead — for the reader who had the password too. */
  await on.click()
  await expect(on).not.toBeChecked()
  await expect(page.getByTestId('board-sharing-link')).toHaveCount(0)
  await reads.reload()
  await expect(reads.getByRole('heading', { name: 'This board isn’t shared.' })).toBeVisible({ timeout: 15_000 })
  await stranger.close()
})

/* A reader who had the board open when a password was set is asked for it on
   their next read, and the password opens the board again; so does the owner,
   signed in, in their own browser. Both once opened on nothing — the author's
   report of 18 December 2026. */
test('a password set while the board is open is asked for, and opens it, for a stranger and for the owner signed in', async ({
  page,
  browser,
}) => {
  test.setTimeout(90_000)
  await login(page)
  if (/^\/ours(\/|-|$)/.test(new URL(page.url()).pathname)) await page.goto('/studio')
  await openProject(page, 'Website')
  await make(page, page.getByTestId('create-new-task'), `Behind a password ${Date.now()}`)
  await page.getByTestId('tool-settings').click()
  const on = page.getByTestId('board-sharing-switch')
  if (await on.isChecked()) {
    await on.click()
    await expect(on).not.toBeChecked()
  }
  await on.click()
  const link = page.getByTestId('board-sharing-link')
  await expect(link).toContainText('/s/', { timeout: 15_000 })
  const path = new URL(`http://${(await link.textContent())!.trim()}`).pathname

  const stranger = await browser.newContext()
  const reads = await stranger.newPage()
  await reads.goto(path)
  await expect(reads.getByRole('heading', { name: 'Website' })).toBeVisible({ timeout: 15_000 })

  await page.getByTestId('board-sharing-set').click()
  await page.getByTestId('board-sharing-password').fill('open sesame')
  await page.getByTestId('board-sharing-save').click()
  await expect(page.getByTestId('board-sharing-change')).toBeVisible({ timeout: 15_000 })

  // The stranger reads again.
  await reads.reload()
  await expect(reads.getByRole('heading', { name: 'Enter the password' })).toBeVisible({ timeout: 15_000 })
  await reads.getByTestId('public-board-password').fill('open sesame')
  await reads.getByTestId('public-board-unlock').click()
  await expect(reads.getByRole('heading', { name: 'Website' })).toBeVisible({ timeout: 15_000 })
  await expect(reads.locator('[data-card]').first()).toBeVisible({ timeout: 15_000 })

  // The owner, signed in, opens the link in their own browser.
  const own = await page.context().newPage()
  await own.goto(path)
  await expect(own.getByRole('heading', { name: 'Enter the password' })).toBeVisible({ timeout: 15_000 })
  await own.getByTestId('public-board-password').fill('open sesame')
  await own.getByTestId('public-board-unlock').click()
  await expect(own.getByRole('heading', { name: 'Website' })).toBeVisible({ timeout: 15_000 })
  await expect(own.locator('[data-card]').first()).toBeVisible({ timeout: 15_000 })
  await stranger.close()
})

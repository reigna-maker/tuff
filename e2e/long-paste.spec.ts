import { test, expect, type Page } from '@playwright/test'
import { drawnWhole, login, openProject } from './helpers.js'

/**
 * A long paste becomes a file. It is
 * a tile in the line the moment it lands, drawn whole; Paste as text puts
 * the words back where the paste would have; nothing is uploaded until the
 * line is sent; and sent, its card shows its start and opens in full.
 */

/* A log of 120 lines: well past forty. */
const LOG = Array.from({ length: 120 }, (_, i) => `2026-12-12 10:00:${String(i % 60).padStart(2, '0')} INFO line ${i} of the log`).join(
  '\n',
)

/** Text pasted into the focused field, as the clipboard hands it over. */
async function paste(page: Page, text: string) {
  await page.evaluate((text) => {
    const data = new DataTransfer()
    data.setData('text/plain', text)
    document.activeElement!.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }))
  }, text)
}

async function as(page: Page, path: string, init?: { method?: string; body?: unknown }) {
  return page.evaluate(
    async ([p, m, b]) => {
      const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
      const r = await fetch(`/api${p}`, {
        method: m,
        headers: { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' },
        ...(b === undefined ? {} : { body: JSON.stringify(b) }),
      })
      return { status: r.status, body: (await r.json().catch(() => ({}))) as Record<string, unknown> }
    },
    [path, init?.method ?? 'GET', init?.body] as const,
  )
}

/* Every upload the page sends, counted: a paste goes up only on send. */
function countUploads(page: Page) {
  const seen = { n: 0 }
  page.on('request', (r) => {
    if (r.method() === 'POST' && /\/uploads(\?|$)/.test(r.url())) seen.n++
  })
  return seen
}

test('a long paste in a comment is a text file: drawn whole, put back by Paste as text, sent with its start, opened in full', async ({
  page,
}) => {
  test.setTimeout(60_000)
  await login(page)
  const stamp = Date.now()
  const projects = (await as(page, '/projects')).body.projects as { id: string; name: string }[]
  const project = projects.find((p) => p.name === 'Website')!
  const made = await as(page, `/projects/${project.id}/tasks`, { method: 'POST', body: { title: `Pasted log ${stamp}` } })
  expect(made.status).toBe(201)
  await openProject(page, 'Website')
  await page
    .locator('[data-open-task]')
    .filter({ hasText: `Pasted log ${stamp}` })
    .first()
    .click()
  const field = page.getByTestId('new-comment')
  await expect(field).toBeVisible({ timeout: 15_000 })
  const uploads = countUploads(page)

  await field.fill('See: ')
  await field.focus()
  /* The tile is there whole from its first frame. */
  const heights = await drawnWhole(page, '[data-pasted]', () => paste(page, LOG), 600)
  expect(heights).toHaveLength(1)
  const tile = page.locator('[data-pasted]')
  await expect(tile).toContainText('Pasted text')
  await expect(tile).toHaveAttribute('title', /^pasted-\d{4}-\d{2}-\d{2}-\d{4}\.log$/)
  await expect(tile).toContainText('120 lines')
  await expect(field).toHaveValue('See: ')

  /* Paste as text: the tile goes and the words are in the field, its line
     breaks as spaces, with nothing uploaded. */
  await tile.locator('[data-paste-as-text]').click()
  await expect(tile).toHaveCount(0)
  await expect(field).toHaveValue(/^See: 2026-12-12 10:00:00 INFO line 0 of the log 2026-12-12 10:00:01 INFO line 1/)
  await expect(field).toBeFocused()
  expect(uploads.n).toBe(0)

  /* Again, and sent: it goes up now, and the comment carries it. */
  await field.fill(`The log ${stamp}`)
  await paste(page, LOG)
  await expect(tile).toBeVisible()
  expect(uploads.n).toBe(0)
  await field.press('Enter')
  const comment = page.locator('[data-comment]').filter({ hasText: `The log ${stamp}` })
  const card = comment.locator('[data-file-card]')
  await expect(card).toBeVisible({ timeout: 15_000 })
  await expect(card).toContainText(/pasted-\d{4}-\d{2}-\d{2}-\d{4}\.log/)
  expect(uploads.n).toBe(1)
  await expect(page.locator('[data-pasted]')).toHaveCount(0)
  /* Its start, from the body itself. */
  await expect(card.locator('[data-file-head]')).toContainText('INFO line 0 of the log')
  await expect(card.locator('[data-file-head]')).toContainText('INFO line 5 of the log')
  await expect(card.locator('[data-file-head]')).not.toContainText('INFO line 6 of the log')

  /* And the whole of it, in the window over the page. */
  const view = page.locator('[data-file-view="text"] [data-preview-text]')
  /* Pressed again if the comment drawn at send was swapped for the
     server's under the press, taking the window with it. */
  await expect(async () => {
    await card.locator('a').first().click()
    await expect(view).toBeVisible({ timeout: 2_000 })
  }).toPass({ timeout: 15_000 })
  await expect(view).toContainText('INFO line 119 of the log')
  await page.keyboard.press('Escape')
  await expect(page.locator('[data-file-view]')).toHaveCount(0)
})

test('a long paste in a room’s line is a tile, and Paste as text pastes it into the message', async ({ page }) => {
  test.setTimeout(60_000)
  await login(page)
  const projects = (await as(page, '/projects')).body.projects as { id: string; name: string }[]
  const project = projects.find((p) => p.name === 'Website')!
  const all = (await as(page, '/conversations')).body.conversations as { id: string; project_id: string | null }[]
  const room = all.find((c) => c.project_id === project.id)!.id
  const ws = new URL(page.url()).pathname.split('/')[1]!
  await page.goto(`/${ws}/chat/${room}`)
  const line = page.locator('[data-chat-composer] [data-message-field]')
  await expect(line).toBeVisible({ timeout: 15_000 })
  await line.click()
  const uploads = countUploads(page)

  const before = await page.locator('[data-chat-composer]').boundingBox()
  const heights = await drawnWhole(page, '[data-pasted]', () => paste(page, LOG), 600)
  expect(heights).toHaveLength(1)
  const tile = page.locator('[data-chat-composer] [data-pasted]')
  await expect(tile).toContainText('120 lines')
  await expect(line).not.toContainText('INFO line 0')
  /* The line grows upwards by the row of tiles; its foot stays put. */
  const after = await page.locator('[data-chat-composer]').boundingBox()
  expect(Math.round(after!.y + after!.height)).toBe(Math.round(before!.y + before!.height))

  await tile.locator('[data-paste-as-text]').click()
  await expect(tile).toHaveCount(0)
  await expect(line).toContainText('INFO line 0 of the log')
  await expect(line).toContainText('INFO line 119 of the log')
  expect(uploads.n).toBe(0)
})

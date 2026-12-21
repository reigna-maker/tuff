import { test, expect, type Page } from '@playwright/test'
import { drawnWhole, login, openProject, settleThenReload } from './helpers.js'

/*
 * An emoji on a task. Who may and what is
 * kept is asked of the server in `server/test/task-reactions.test.ts`; this
 * is the press: the face after Add a blocker opens the picker, drawn whole,
 * the pill lands in that row and says who, the 👍 is the vote the API
 * counts, both come back after a reload, and a pill pressed takes it back.
 */

async function asMe<T>(page: Page, method: string, path: string, body?: unknown): Promise<T> {
  return page.evaluate(
    async ([m, p, b]) => {
      const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
      const r = await fetch(`/api${p}`, {
        method: m,
        headers: { 'content-type': 'application/json', 'x-api-version': '1', authorization: `Bearer ${s.access_token}` },
        ...(b !== undefined ? { body: JSON.stringify(b) } : {}),
      })
      return (await r.json()) as unknown
    },
    [method, path, body] as const,
  ) as Promise<T>
}

test('a task takes any emoji from the face after Add a blocker, and its 👍 is the vote', async ({ page }) => {
  test.setTimeout(90_000)
  await page.setViewportSize({ width: 1400, height: 900 })
  await login(page)
  await page.goto('/')
  const stamp = Date.now()
  const title = `Ship the export ${stamp}`
  const { projects } = await asMe<{ projects: { id: string; name: string }[] }>(page, 'GET', '/projects')
  const onboarding = projects.find((p) => p.name === 'Onboarding')!
  const made = await asMe<{ id: string }>(page, 'POST', `/projects/${onboarding.id}/tasks`, { title })

  await openProject(page, 'Onboarding')
  await page.locator('[data-open-task]').filter({ hasText: title }).first().click()
  await expect(page.getByTestId('task-title')).toHaveValue(title, { timeout: 15_000 })

  /* The Votes fact is gone; the face stands after Add a blocker, on its line. */
  await expect(page.getByTestId('task-votes')).toHaveCount(0)
  const blocker = await page.getByTestId('add-blocker').boundingBox()
  const face = page.getByTestId('task-add-reaction')
  const faceBox = await face.boundingBox()
  expect(faceBox!.x).toBeGreaterThan(blocker!.x + blocker!.width)
  expect(Math.abs(faceBox!.y + faceBox!.height / 2 - (blocker!.y + blocker!.height / 2))).toBeLessThanOrEqual(2)

  /* The picker opens at its own size and stays it. */
  const heights = await drawnWhole(page, '[data-emoji-picker]', () => face.click())
  expect(heights).toHaveLength(1)
  const picker = page.locator('[data-emoji-picker]')
  await picker.getByTestId('emoji-search').fill('party')
  await picker.locator('[data-emoji="🎉"]').first().click()
  const row = page.locator('[data-task-actions]').first()
  const party = row.locator('[data-reaction="🎉"]')
  await expect(party).toHaveText(/1/)
  await expect(party).toHaveAttribute('aria-pressed', 'true')
  /* Who, under the pointer, as a sentence. */
  await party.hover()
  await expect(row.locator('[data-reaction-who]').first()).toContainText('You reacted')

  /* The 👍 from the small face at the end of the pills: a vote. */
  await row.getByTestId('task-add-reaction-more').click()
  await picker.getByTestId('emoji-search').fill('thumbs up')
  await picker.locator('[data-emoji="👍"]').first().click()
  const thumbs = row.locator('[data-reaction="👍"]')
  await expect(thumbs).toHaveText(/1/)
  await expect.poll(async () => (await asMe<{ task: { votes?: number } }>(page, 'GET', `/tasks/${made.id}`)).task.votes).toBe(1)

  /* The server's, not only the screen's — in the order they arrived. */
  await settleThenReload(page, '/tasks/')
  const again = page.locator('[data-task-actions]').first()
  await expect(again.locator('[data-reaction="🎉"]')).toHaveText(/1/, { timeout: 15_000 })
  await expect(again.locator('[data-reaction]')).toHaveCount(2)
  expect(await again.locator('[data-reaction]').evaluateAll((els) => els.map((e) => e.getAttribute('data-reaction')))).toEqual(['🎉', '👍'])

  /* How the row looks, in both themes, for whoever reviews it. */
  await page.mouse.move(4, 4)
  const box = (await again.boundingBox())!
  const clip = { x: Math.max(0, box.x - 32), y: Math.max(0, box.y - 200), width: 760, height: box.height + 260 }
  await page.emulateMedia({ colorScheme: 'light' })
  await page.screenshot({ path: 'test-results/task-reactions-light.png', clip })
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.screenshot({ path: 'test-results/task-reactions-dark.png', clip })
  await page.emulateMedia({ colorScheme: 'light' })

  /* Pressed, a pill takes it back — the 👍 the vote with it. */
  await again.locator('[data-reaction="👍"]').click()
  await expect(again.locator('[data-reaction="👍"]')).toHaveCount(0)
  await expect.poll(async () => (await asMe<{ task: { votes?: number } }>(page, 'GET', `/tasks/${made.id}`)).task.votes).toBe(0)
  await again.locator('[data-reaction="🎉"]').click()
  await expect(again.locator('[data-reaction]')).toHaveCount(0)
  /* With none left, the face is the large one again. */
  await expect(page.getByTestId('task-add-reaction')).toBeVisible()
})

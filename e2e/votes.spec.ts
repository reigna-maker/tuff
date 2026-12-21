import { test, expect, type Page } from '@playwright/test'
import { add, login, make, openProject, viewAnswers } from './helpers.js'

/*
 * 👍 on a task. Ordered by votes, a vote
 * from the list counts at once and the row stays under the pointer that
 * pressed it; the order settles when the pointer leaves. The board's card
 * and the API say the same count, and pressing again takes it back.
 */

async function headers(page: Page) {
  const token = await page.evaluate(() => JSON.parse(localStorage.getItem('session')!).access_token as string)
  return { authorization: `Bearer ${token}`, 'x-api-version': '1', 'content-type': 'application/json' }
}

test('a vote from the list counts at once, holds its row under the pointer, and orders the list when it leaves', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 })
  await login(page)
  const stamp = Date.now()
  const name = `Votes ${stamp}`
  const t = (s: string) => `${s} ${stamp}`
  await add(page, 'new-project', name)
  await openProject(page, name)
  await page.getByTestId('tool-tasks').click()
  await make(page, page.getByTestId('create-new-task'), t('Apple'), t('Banana'), t('Cherry'))
  await expect(page.locator('[data-task]')).toHaveCount(3, { timeout: 15_000 })

  const rows = async () => (await page.locator('[data-task] [data-open-task]').allTextContents()).filter((x) => x.endsWith(String(stamp)))
  const row = (title: string) => page.locator('[data-task]').filter({ hasText: title })

  // No votes yet: no column of thumbs.
  await expect(page.locator('[data-task] [data-vote]')).toHaveCount(0)

  await viewAnswers(page, true)
  await page.getByTestId('view-sort').selectOption('votes')
  await expect(page).toHaveURL(/sort=votes/)
  // Nobody voted: newest first, and a quiet thumb on every row.
  await expect.poll(rows).toEqual([t('Cherry'), t('Banana'), t('Apple')])
  await expect(page.locator('[data-task] [data-vote]')).toHaveCount(3)

  // Voted on the last row: counted at once, and the row stays where it was.
  await row(t('Apple')).hover()
  const thumb = row(t('Apple')).locator('[data-vote]')
  await thumb.click()
  await expect(thumb).toHaveAttribute('aria-pressed', 'true')
  await expect(thumb).toHaveAttribute('data-votes', '1')
  expect(await rows()).toEqual([t('Cherry'), t('Banana'), t('Apple')])

  // The pointer leaves the list: it settles, most votes first.
  await page.mouse.move(700, 4)
  await expect.poll(rows).toEqual([t('Apple'), t('Cherry'), t('Banana')])

  // The same count in the API.
  const h = await headers(page)
  const id = await page.evaluate(
    async ([hh, wanted, title]) => {
      const projects = (await (await fetch('/api/projects', { headers: hh })).json()) as { projects: { id: string; name: string }[] }
      const p = projects.projects.find((x) => x.name === wanted)!
      const read = (await (await fetch(`/api/projects/${p.id}/tasks`, { headers: hh })).json()) as {
        tasks: { id: string; title: string }[]
      }
      return read.tasks.find((x) => x.title === title)!.id
    },
    [h, name, t('Apple')] as const,
  )
  const read = await page.request.get(`/api/tasks/${id}`, { headers: h })
  expect(read.ok()).toBe(true)
  const task = ((await read.json()) as { task: { votes?: number } }).task
  expect(task.votes).toBe(1)

  // And on the board's card.
  await page.goto(page.url().replace(/\/tasks(\?.*)?$/, '/tasks?view=board'))
  const card = page.locator('[data-card]').filter({ hasText: t('Apple') })
  await expect(card.locator('[data-vote]')).toHaveAttribute('data-votes', '1', { timeout: 15_000 })

  // Pressed again, it is taken back.
  await card.locator('[data-vote]').click()
  await expect(card.locator('[data-vote]')).toHaveCount(0)
  await expect
    .poll(
      async () => ((await (await page.request.get(`/api/tasks/${id}`, { headers: h })).json()) as { task: { votes?: number } }).task.votes,
    )
    .toBe(0)
})

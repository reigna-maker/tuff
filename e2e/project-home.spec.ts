import { test, expect } from '@playwright/test'
import { drawnWhole, login, openProject } from './helpers.js'

/*
 * A project's home.
 *
 * Off for a new project, which opens on its first tool. Turned on in the
 * project's Settings, the project's row opens a page of cards, one per
 * tool, drawn whole, with the project's tools put away; a card is one
 * press, anywhere on it, to its tool, with nothing inside it to press on
 * its own; the tools come back on the tool; `0` comes back to the home.
 * Turned off, the row opens the first tool again.
 */
test('turned on in Settings, the project opens on its cards with its tools put away; a card opens its tool; off, it opens the first tool', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await login(page)
  const stamp = Date.now()
  const name = `Home ${stamp}`
  const task = `Ship the site ${stamp}`
  const post = `We launch Monday ${stamp}`
  const made = await page.evaluate(
    async ({ name, task, post }) => {
      const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
      const h = { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
      const send = async (path: string, body: unknown) => {
        const r = await fetch(path, { method: 'POST', headers: h, body: JSON.stringify(body) })
        if (!r.ok) throw new Error(`${path} ${r.status}`)
        return (await r.json()) as { id: string }
      }
      const p = await send('/api/projects', { name })
      const lists = (await (await fetch(`/api/projects/${p.id}/lists`, { headers: h })).json()) as { lists: { id: string }[] }
      const list = lists.lists[0] ?? (await send(`/api/projects/${p.id}/lists`, { name: 'To do' }))
      await send(`/api/projects/${p.id}/tasks`, { title: task, list_id: list.id })
      const doc = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'See you there.' }] }] }
      await send(`/api/projects/${p.id}/posts`, { title: post, body: doc })
      return { id: p.id }
    },
    { name, task, post },
  )
  await page.reload()

  /* Off: the project opens on its first tool, as it always has. */
  await openProject(page, name)
  await expect(page).toHaveURL(/\/tasks(\?|$)/)
  await expect(page.getByTestId('project-home')).toHaveCount(0)

  /* Turned on in its Settings. */
  await page.getByTestId('tool-settings').click()
  const toggle = page.getByTestId('project-home-switch')
  await expect(toggle).toBeVisible({ timeout: 15_000 })
  await expect(toggle).not.toBeChecked()
  const saved = page.waitForResponse((r) => r.request().method() === 'PATCH' && r.url().includes(`/api/projects/${made.id}`) && r.ok())
  await toggle.click()
  await expect(toggle).toBeChecked()
  await saved
  /* Enabled again once the app has read its projects back, so the
     project's row knows its home is on. */
  await expect(toggle).toBeEnabled({ timeout: 15_000 })

  /* The project's row opens the home, drawn whole: the cards' height never
     changes after it first appears. */
  const row = page.locator('aside [data-project]').filter({ hasText: name }).first()
  const heights = await drawnWhole(page, '[data-testid="project-home"] [data-testid="home-card-tasks"]', async () => {
    await row.hover()
    await row.click()
  })
  expect(heights.length, `the card's heights: ${heights.join(', ')}`).toBe(1)
  await expect(page).toHaveURL(/\/home(\?|$)/)
  const home = page.getByTestId('project-home')
  for (const tool of ['tasks', 'messages', 'calendar', 'files', 'posts']) await expect(home.getByTestId(`home-card-${tool}`)).toBeVisible()
  await expect(home.getByTestId('home-card-tasks')).toContainText(task, { timeout: 15_000 })
  await expect(home.getByTestId('home-card-posts')).toContainText(post)

  /* The project's tools are put away on the home: the cards are the way
     into them. */
  const column = page.locator('[data-tools-column]')
  await expect(column).toHaveAttribute('data-resting', '')
  await expect(page.getByTestId('tool-tasks')).toBeHidden()
  await expect(page.getByTestId('tools-fold')).toBeHidden()
  await expect(page.getByTestId('home-settings')).toBeVisible()

  /* Each card is one press: nothing inside it is a button, a link or a
     stop for Tab of its own. */
  for (const tool of ['tasks', 'messages', 'calendar', 'files', 'posts']) {
    const card = home.getByTestId(`home-card-${tool}`)
    await expect(card).toHaveJSProperty('tagName', 'BUTTON')
    await expect(card.locator('button, a, input, [tabindex], [role="button"]')).toHaveCount(0)
  }

  /* A card opens its tool — the column back as it was, at its width. */
  await home.getByTestId('home-card-posts').click()
  await expect(page).toHaveURL(/\/posts(\?|$)/)
  await expect(page.getByTestId('project-home')).toHaveCount(0)
  await expect(column).not.toHaveAttribute('data-resting', '')
  await expect(page.getByTestId('tool-posts')).toBeVisible()

  /* `0` comes back to the home, and the column goes again. */
  await page.keyboard.press('0')
  await expect(page).toHaveURL(/\/home(\?|$)/)
  await expect(page.getByTestId('tool-tasks')).toBeHidden()

  /* A task named on the card is not a door of its own: pressed on, it is
     the card that answers, with the Tasks tab, not the task. */
  await page.getByTestId('home-card-tasks').getByText(task).click()
  await expect(page).toHaveURL(/\/tasks(\?|$)/)
  await expect(page.getByTestId('tool-tasks')).toBeVisible()

  /* Folded into the side column, the tools under the project's row close
     on the home and open again on the tool; the choice is kept. */
  await page.locator('aside [data-project]').filter({ hasText: name }).first().hover()
  await page.getByTestId('tools-fold').click()
  await expect(column).toHaveAttribute('data-folded', '')
  await expect(page.getByTestId('side-tool-tasks')).toBeVisible()
  await page.keyboard.press('0')
  await expect(page).toHaveURL(/\/home(\?|$)/)
  await expect(page.getByTestId('side-tool-tasks')).toBeHidden()
  await expect(page.locator('aside [data-project][data-selected]')).toContainText(name)
  /* Enter on a focused card opens it, as a press does. */
  await page.getByTestId('home-card-files').focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/files(\?|$)/)
  await expect(page.getByTestId('side-tool-files')).toBeVisible()
  await expect(column).toHaveAttribute('data-folded', '')
  /* Unfolded again, for the steps after. */
  await page.locator('aside [data-project]').filter({ hasText: name }).first().hover()
  await page.getByTestId('tools-fold').click()
  await expect(page.getByTestId('tool-settings')).toBeVisible()

  /* Turned off: the home's address settles on the first tool. */
  await page.getByTestId('tool-settings').click()
  await expect(toggle).toBeChecked({ timeout: 15_000 })
  const off = page.waitForResponse((r) => r.request().method() === 'PATCH' && r.url().includes(`/api/projects/${made.id}`) && r.ok())
  await toggle.click()
  await expect(toggle).not.toBeChecked()
  await off
  const base = page.url().replace(/\/settings.*$/, '')
  await page.goto(`${base}/home`)
  await expect(page).toHaveURL(/\/tasks(\?|$)/, { timeout: 15_000 })
  await expect(page.getByTestId('project-home')).toHaveCount(0)
})

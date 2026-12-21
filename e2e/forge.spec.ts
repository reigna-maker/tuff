import { randomUUID } from 'node:crypto'
import { createRequire } from 'node:module'
import { test, expect, type Page } from '@playwright/test'
import { add, login, openProject } from './helpers.js'

/*
 * GitLab and Gitea in a project's settings.
 *
 * Nothing talks to a GitLab here. The form says what connecting does before
 * the press, a private address is refused with words a person can act on,
 * and a connected repository — written straight in, as the tables' owner —
 * is drawn with who connected it and what a task shows of it.
 */
const require = createRequire(new URL('../server/package.json', import.meta.url))
const postgres = require('postgres') as typeof import('postgres').default

/* Pictures, light and dark, when asked for: `SHOTS_DIR=…`. */
const shot = async (page: Page, testId: string, name: string) => {
  if (!process.env.SHOTS_DIR) return
  const it = page.getByTestId(testId)
  await it.screenshot({ path: `${process.env.SHOTS_DIR}/${name}-light.png` })
  await page.emulateMedia({ colorScheme: 'dark' })
  await it.screenshot({ path: `${process.env.SHOTS_DIR}/${name}-dark.png` })
  await page.emulateMedia({ colorScheme: 'light' })
}

test('connecting GitLab says what it does, and a private address is refused before anything is asked', async ({ page }) => {
  await login(page)
  await openProject(page, 'Website')
  await page.getByTestId('tool-settings').first().click()
  const section = page.getByTestId('project-forge')
  await section.scrollIntoViewIfNeeded()
  await expect(section).toContainText('GitLab and Gitea')
  await expect(section).toContainText('adds a webhook')
  await expect(section).toContainText('Maintainer role')
  // Gitea's token is a different one, and the form says so.
  await page.getByTestId('forge-host').selectOption('gitea')
  await expect(section).toContainText('write:repository')
  await page.getByTestId('forge-host').selectOption('gitlab')

  const press = page.getByTestId('forge-connect-button')
  await expect(press).toBeDisabled()
  await page.getByTestId('forge-url').fill('https://10.0.0.7/acme/web')
  await page.getByTestId('forge-token').fill('glpat-not-a-real-token-000')
  await expect(press).toBeEnabled()
  /* The token is not a password: no browser offers to keep it. */
  await expect(page.getByTestId('forge-token')).toHaveAttribute('type', 'text')
  await expect(page.getByTestId('forge-token')).toHaveAttribute('data-secret', '')

  const answer = page.waitForResponse((r) => r.url().endsWith('/forge') && r.request().method() === 'PUT')
  await press.click()
  const r = await answer
  expect(r.status()).toBe(400)
  expect(await r.text()).not.toContain('glpat-not-a-real-token-000')
  await expect(page.getByTestId('forge-trouble')).toContainText('private network')
  await shot(page, 'project-forge', 'forge-refused')
  // Nothing was made.
  await expect(page.getByTestId('forge-repo')).toHaveCount(0)
})

test('a connected repository says who connected it, and a task shows its merge requests', async ({ page }) => {
  await login(page)
  await openProject(page, 'Website')
  const title = `Changes ${Date.now()}`
  await add(page, 'new-task', title)

  const sql = postgres(process.env.DATABASE_URL!, { max: 1, onnotice: () => {} })
  const linkId = randomUUID()
  try {
    const [task] = await sql<{ id: string; workspace_id: string; project_id: string; author_id: string }[]>`
      select id, workspace_id, project_id, author_id from task where title = ${title} and deleted_at is null`
    expect(task).toBeTruthy()
    const t = task!
    await sql`
      insert into forge_link (id, workspace_id, project_id, host, base_url, repo_id, repo_name, web_url, private, linked_by, secret_enc)
      values (${linkId}, ${t.workspace_id}, ${t.project_id}, 'gitlab', 'https://gitlab.example.com',
              ${900_000_000 + Math.floor(Math.random() * 99_999_999)}, 'studio/website',
              'https://gitlab.example.com/studio/website', true, ${t.author_id}, 'sealed')`
    const change = randomUUID()
    await sql`
      insert into forge_change (id, workspace_id, project_id, link_id, number, title, url, author_login, head_ref, state, draft, review, checks)
      values (${change}, ${t.workspace_id}, ${t.project_id}, ${linkId}, 7, 'Sign-in errors',
              'https://gitlab.example.com/studio/website/-/merge_requests/7', 'root', 'sign-in', 'open', false, 'approved', 'success')`
    await sql`insert into forge_change_task (workspace_id, project_id, change_id, task_id, closes)
              values (${t.workspace_id}, ${t.project_id}, ${change}, ${t.id}, true)`

    await page.locator('[data-open-task]').filter({ hasText: title }).click()
    await expect(page.getByTestId('task-title')).toHaveValue(title, { timeout: 15_000 })
    await page.reload()
    const changes = page.getByTestId('task-changes')
    await expect(changes).toBeVisible({ timeout: 15_000 })
    await expect(changes).toContainText('On GitLab')
    const row = changes.locator('a[data-change="7"]')
    await expect(row).toContainText('!7')
    await expect(row.locator('[data-pull-state]')).toHaveText('Open')
    await expect(row).toContainText('Approved')
    await expect(row.getByRole('img', { name: 'Checks passed' })).toBeVisible()
    await expect(row).toHaveAttribute('href', 'https://gitlab.example.com/studio/website/-/merge_requests/7')
    await shot(page, 'task-changes', 'forge-task')

    await page.keyboard.press('Escape')
    await page.getByTestId('tool-settings').first().click()
    const section = page.getByTestId('project-forge')
    await section.scrollIntoViewIfNeeded()
    await expect(page.getByTestId('forge-repo')).toContainText('GitLab · studio/website')
    await expect(section).toContainText('Connected by')
    await expect(page.getByTestId('forge-connect')).toHaveCount(0)
    await expect(page.getByTestId('forge-disconnect')).toBeVisible()
    await shot(page, 'project-forge', 'forge-linked')
  } finally {
    await sql`delete from forge_link where id = ${linkId}`
    await sql.end()
  }
})

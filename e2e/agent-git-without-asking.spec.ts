import { test, expect } from '@playwright/test'
import { drawnWhole, login, openProject } from './helpers.js'

/**
 * An agent's switch to push, merge and delete branches without asking.
 * On the agent's page, first in Allowed without
 * asking, for an agent reached by runner: on only through a window that
 * says what it allows, off at once, kept over a reload, the line that the
 * runner refuses those gone while it is on, and still for a reader the
 * server says may not move it. Who may, and every door round it, are the
 * server's tests (`git-without-asking.test.ts`); what the runner opens is
 * the runner's (`runner/test/approvals.test.js`).
 */
test('the switch to push, merge and delete branches asks before on, turns off at once, survives a reload, and stays still for who may not move it', async ({
  page,
}) => {
  await login(page)
  await openProject(page, 'Website')
  const stamp = Date.now()

  /* An agent of mine on the project, reached by a runner. */
  const made = await page.evaluate(async (n) => {
    const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    const h = { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
    const projects = (await (await fetch('/api/projects', { headers: h })).json()) as { projects: { id: string; name: string }[] }
    const p = projects.projects.find((x) => x.name === 'Website')!
    const agent = await fetch('/api/agents', {
      method: 'POST',
      headers: h,
      body: JSON.stringify({ name: `Pusher ${String(n).slice(-5)}`, project_ids: [p.id], reach: 'runner' }),
    })
    if (!agent.ok) return { error: `agents ${agent.status}` }
    const { agent_id } = (await agent.json()) as { agent_id: string }
    return { agentId: agent_id, ws: location.pathname.split('/')[1] ?? '' }
  }, stamp)
  if ('error' in made) throw new Error(made.error)

  const settings = async () => {
    await page.goto(`/${made.ws}/members/${made.agentId}`)
    const open = page.locator('[data-agent-open]')
    await expect(open.getByTestId('agent-tab-overview')).toHaveAttribute('data-on', 'true', { timeout: 30_000 })
    /* The block is drawn whole, the switch in it: never a row that arrives after. */
    const block = await drawnWhole(page, '[data-agent-allows]', () => open.getByTestId('agent-tab-settings').click())
    expect(block).toHaveLength(1)
    return page.locator('[data-agent-allows] [data-agent-git-without-asking]')
  }

  /* Off by default, with what it allows said under it, and the runner's line under the card. */
  const holds = 'Its runner refuses pushing, merging and deleting branches until someone approves.'
  let row = await settings()
  const sw = row.getByTestId('agent-git-without-asking')
  await expect(row).toHaveAttribute('data-agent-git-without-asking', 'off')
  await expect(sw).not.toBeChecked()
  await expect(sw).toBeEnabled()
  await expect(row).toContainText('Push, merge and delete branches without asking')
  await expect(row).toContainText('Its runner pushes, merges pull requests and deletes branches in every project without asking anyone.')
  await expect(page.locator('[data-agent-allows]')).toContainText(holds)

  /* On asks first, saying what it allows; Cancel leaves it off and sends nothing. */
  let puts = 0
  page.on('request', (r) => {
    if (r.url().includes('/git-without-asking') && r.method() === 'PUT') puts++
  })
  await sw.click()
  const ask = page.getByTestId('agent-git-without-asking-dialog')
  await expect(ask).toBeVisible()
  await expect(ask).toContainText('nobody will be asked first')
  await ask.getByRole('button', { name: 'Cancel' }).click()
  await expect(ask).toBeHidden()
  await expect(sw).not.toBeChecked()
  expect(puts).toBe(0)

  /* Allowed in the window: on at once, the server has it, and the runner's line goes. */
  await sw.click()
  await Promise.all([
    page.waitForResponse((r) => r.url().includes('/git-without-asking') && r.request().method() === 'PUT' && r.ok()),
    page.getByTestId('agent-git-without-asking-go').click(),
  ])
  await expect(sw).toBeChecked()
  await expect(row).toHaveAttribute('data-agent-git-without-asking', 'on')
  await expect(page.locator('[data-agent-allows]')).not.toContainText(holds)

  /* Kept over a reload. */
  await page.reload()
  row = await settings()
  await expect(row.getByTestId('agent-git-without-asking')).toBeChecked()

  await expect(page.locator('[data-agent-allows]')).not.toContainText(holds)

  /* Off again with one press and no question, and kept off. */
  await Promise.all([
    page.waitForResponse((r) => r.url().includes('/git-without-asking') && r.request().method() === 'PUT' && r.ok()),
    row.getByTestId('agent-git-without-asking').click(),
  ])
  await expect(page.getByTestId('agent-git-without-asking-dialog')).toHaveCount(0)
  await expect(row.getByTestId('agent-git-without-asking')).not.toBeChecked()
  await expect(page.locator('[data-agent-allows]')).toContainText(holds)
  await page.reload()
  row = await settings()
  await expect(row.getByTestId('agent-git-without-asking')).not.toBeChecked()

  /* A reader the server says may not move it — as a member who did not
     connect it reads the list — sees which way it is, still, and who may. */
  await page.route('**/api/agents', async (route) => {
    if (route.request().method() !== 'GET') return route.fallback()
    const r = await route.fetch()
    const body = (await r.json()) as { agents: Record<string, unknown>[] }
    for (const a of body.agents)
      if (a.actor_id === made.agentId)
        Object.assign(a, { git_without_asking: true, can_git_without_asking: false, can_git_without_asking_off: false })
    await route.fulfill({ response: r, json: body })
  })
  await page.reload()
  row = await settings()
  await expect(row.getByTestId('agent-git-without-asking')).toBeChecked()
  await expect(row.getByTestId('agent-git-without-asking')).toBeDisabled()
  await expect(row).toContainText('or the workspace owner can change this.')
})

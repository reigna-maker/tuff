import { test, expect, type Page } from '@playwright/test'
import { drawnWhole, login, openProject } from './helpers.js'

/**
 * The runner, seen from the task and the agent's page.
 *
 * The runner itself is a program on somebody's computer; here its calls
 * are made with the agent's token from the page, as it would make them. Who
 * may call them, read the runs and press Stop is the server's tests
 * (`server/test/runner.test.ts`).
 */

/** As the runner would: its own token, the agent's. */
async function asRunner(
  page: Page,
  token: string,
  path: string,
  body: unknown,
): Promise<{ status: number; body: Record<string, unknown> }> {
  return page.evaluate(
    async ([t, p, b]) => {
      const r = await fetch(`/api${p}`, {
        method: 'POST',
        headers: { authorization: `Bearer ${t}`, 'x-api-version': '1', 'content-type': 'application/json' },
        body: JSON.stringify(b),
      })
      return { status: r.status, body: (await r.json().catch(() => ({}))) as Record<string, unknown> }
    },
    [token, path, body] as const,
  )
}

const HELLO = {
  machine: 'MacBook-Pro',
  version: '0.1.0',
  clis: [{ name: 'claude', version: '2.1.332', path: '/usr/local/bin/claude', outdated: false, others: [] }],
  running: [] as string[],
}

test('a runner’s run is drawn on the task whole: its steps open to their detail, a new step arrives live, and Stop ends it', async ({
  page,
}) => {
  await login(page)
  await openProject(page, 'Website')
  const stamp = Date.now()

  /* An agent reached by runner, connected by me and given a task by me. */
  const made = await page.evaluate(async (n) => {
    const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    const h = { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
    const projects = (await (await fetch('/api/projects', { headers: h })).json()) as { projects: { id: string; name: string }[] }
    const p = projects.projects.find((x) => x.name === 'Website')!
    const agent = await fetch('/api/agents', {
      method: 'POST',
      headers: h,
      body: JSON.stringify({ name: `Runner ${String(n).slice(-5)}`, project_ids: [p.id], reach: 'runner' }),
    })
    if (!agent.ok) return { error: `agents ${agent.status}` }
    const { agent_id, token } = (await agent.json()) as { agent_id: string; token: string }
    const t = await fetch(`/api/projects/${p.id}/tasks`, {
      method: 'POST',
      headers: h,
      body: JSON.stringify({ title: `Run me ${n}`, assignee_ids: [agent_id] }),
    })
    if (!t.ok) return { error: `task ${t.status}` }
    return { agentId: agent_id, token, ws: location.pathname.split('/')[1] ?? '' }
  }, stamp)
  if ('error' in made) throw new Error(made.error)
  const { token, agentId, ws } = made

  /* The runner says hello, takes the run and says two steps. */
  expect((await asRunner(page, token, '/runner/hello', HELLO)).status).toBe(200)
  const claimed = await asRunner(page, token, '/runner/claim', { machine: 'MacBook-Pro', cli: 'claude', cli_version: '2.1.332' })
  expect(claimed.status).toBe(200)
  const runId = (claimed.body.run as { id: string }).id
  expect(
    (
      await asRunner(page, token, `/runner/runs/${runId}/steps`, {
        steps: [
          { seq: 0, kind: 'thought', title: 'Reading the task' },
          /* A command's output, as full steps send it: long enough to scroll. */
          {
            seq: 1,
            kind: 'tool',
            title: 'Bash — Run the tests',
            detail: `pnpm test\n42 passed\n${Array.from({ length: 200 }, (_, i) => `ok ${i}`).join('\n')}`,
          },
        ],
      })
    ).status,
  ).toBe(200)

  /* The task opens with its run block drawn whole. */
  await page.reload()
  await expect(page.getByTestId('tool-tasks')).toBeVisible({ timeout: 30_000 })
  const row = page.locator('[data-open-task]').filter({ hasText: `Run me ${stamp}` })
  await expect(row.first()).toBeVisible({ timeout: 15_000 })
  const heights = await drawnWhole(page, '[data-task-runs]', () => row.first().click())
  expect(heights, `the run block changed height: ${heights.join(' → ')}`).toHaveLength(1)
  const block = page.locator('[data-task-runs]')
  await expect(block.locator('[data-run-said]')).toHaveText(/^Working · /)
  await expect(block.locator('[data-run-step]')).toHaveText('Bash — Run the tests')

  /* Its steps, each opening to its detail. */
  await block.getByTestId('run-steps-toggle').click()
  await expect(block.locator('[data-run-step-row]')).toHaveCount(2)
  await expect(block.locator('[data-run-step-detail]'), 'a detail is closed until pressed').toHaveCount(0)
  await block.locator('[data-run-step-row="1"]').click()
  const detail = block.locator('[data-run-step-detail="1"]')
  await expect(detail).toContainText('42 passed')
  /* A long one scrolls in its own monospace box rather than pushing the task down. */
  const box = await detail.evaluate((el) => ({
    height: el.getBoundingClientRect().height,
    scrolls: el.scrollHeight > el.clientHeight,
    font: getComputedStyle(el).fontFamily,
  }))
  expect(box.height).toBeLessThanOrEqual(240)
  expect(box.scrolls).toBe(true)
  expect(box.font).toMatch(/mono/i)

  /* A step said now arrives on the open task without a reload. */
  await asRunner(page, token, `/runner/runs/${runId}/steps`, { steps: [{ seq: 2, kind: 'text', title: 'Opening a pull request' }] })
  await expect(block.locator('[data-run-step]')).toHaveText('Opening a pull request', { timeout: 15_000 })
  await expect(block.locator('[data-run-step-row]')).toHaveCount(3, { timeout: 15_000 })

  /* Stop: said at once, heard by the runner, ended as stopped. */
  await block.getByTestId('run-stop').click()
  await expect(block.locator('[data-run-said]')).toHaveText('Stopping…')
  await expect(block.getByTestId('run-stop')).toHaveCount(0)
  await expect
    .poll(async () => (await asRunner(page, token, '/runner/hello', { ...HELLO, running: [runId] })).body.stop, { timeout: 10_000 })
    .toEqual([runId])
  /* A run stopped part-way sends the session it had, as the runner does. */
  const session = '0b7f0b5e-2a4c-4d1e-9a51-7a1c2d3e4f50'
  expect((await asRunner(page, token, `/runner/runs/${runId}/finish`, { outcome: 'stopped', session_id: session })).status).toBe(200)
  await expect(block.locator('[data-run-said]')).toHaveText(/^Stopped by /, { timeout: 15_000 })

  /* Ended, its session is a press away from a terminal: the CLI's own command, its exact text said on the pointer. */
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  const resume = block.getByTestId('run-resume')
  await expect(resume).toHaveText('Continue in terminal', { timeout: 15_000 })
  await expect(resume).toHaveAttribute('title', `Copies claude --resume ${session} to run in a terminal on MacBook-Pro`)
  await resume.click()
  await expect(resume).toHaveAttribute('aria-label', 'Copied')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`claude --resume ${session}`)

  /* Its page says its runner is on air, and lists the run. */
  await page.goto(`/${ws}/members/${agentId}`)
  await expect(page.locator('[data-agent-runs] [data-run-row]')).toHaveCount(1, { timeout: 15_000 })
  await page.getByTestId('agent-tab-settings').click()
  await expect(page.locator('[data-runner-status="on"]')).toContainText('Connected · MacBook-Pro · Claude Code 2.1.332', {
    timeout: 15_000,
  })
})

/*
 * Two agents given one task each get a run and work at once, neither seeing
 * the other's — so each has its own block on the task, the card names both,
 * and the assignee menu says so before the second is picked.
 */
test('two agents at work on one task: a block each with its own Stop, both named on the card, and the menu says so', async ({ page }) => {
  await login(page)
  const stamp = Date.now()
  const project = `Pairs ${stamp}`
  /* A project of its own that lets a task have several people on it;
     the seed's keep a task to one. */
  const made = await page.evaluate(
    async ({ n, project }) => {
      const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
      const h = { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
      const p = (await (await fetch('/api/projects', { method: 'POST', headers: h, body: JSON.stringify({ name: project }) })).json()) as {
        id: string
      }
      const several = await fetch(`/api/projects/${p.id}`, {
        method: 'PATCH',
        headers: h,
        body: JSON.stringify({ several_assignees: true }),
      })
      if (!several.ok) return { error: `several ${several.status}` }
      const agents: { id: string; token: string; name: string }[] = []
      for (const k of ['A', 'B']) {
        const name = `Pair${k} ${String(n).slice(-5)}`
        const r = await fetch('/api/agents', {
          method: 'POST',
          headers: h,
          body: JSON.stringify({ name, project_ids: [p.id], reach: 'runner' }),
        })
        if (!r.ok) return { error: `agents ${r.status}` }
        const { agent_id, token } = (await r.json()) as { agent_id: string; token: string }
        agents.push({ id: agent_id, token, name })
      }
      const t = await fetch(`/api/projects/${p.id}/tasks`, {
        method: 'POST',
        headers: h,
        body: JSON.stringify({ title: `Pair me ${n}`, assignee_ids: agents.map((a) => a.id) }),
      })
      if (!t.ok) return { error: `task ${t.status}` }
      return { agents }
    },
    { n: stamp, project },
  )
  if ('error' in made) throw new Error(made.error)
  const [a, b] = made.agents as [{ id: string; token: string; name: string }, { id: string; token: string; name: string }]

  /* Both runners take their run; each says a step. */
  const runs: string[] = []
  for (const x of [a, b]) {
    expect((await asRunner(page, x.token, '/runner/hello', HELLO)).status).toBe(200)
    const claimed = await asRunner(page, x.token, '/runner/claim', { machine: 'MacBook-Pro', cli: 'claude', cli_version: '2.1.332' })
    expect(claimed.status).toBe(200)
    const id = (claimed.body.run as { id: string }).id
    runs.push(id)
    await asRunner(page, x.token, `/runner/runs/${id}/steps`, { steps: [{ seq: 0, kind: 'thought', title: `${x.name} thinking` }] })
  }

  /* The row names both, with no one step under two names. */
  await page.reload()
  await openProject(page, project)
  const row = page
    .locator('[data-task]')
    .filter({ hasText: `Pair me ${stamp}` })
    .first()
  await expect(row.locator('[data-run-line-said]')).toHaveText(new RegExp(`^(${a.name} \\+ ${b.name}|${b.name} \\+ ${a.name}) · `), {
    timeout: 15_000,
  })
  await expect(row.locator('[data-run-line-said]')).not.toContainText('thinking')

  /* The menu: each agent's row says the other is on it too. */
  await row.locator(`[data-who="${a.id},${b.id}"]`).click()
  await expect(page.locator(`[data-who-menu] [data-who-pick="${a.id}"] [data-who-also]`)).toHaveText(`${b.name} is on it too`)
  await expect(page.locator(`[data-who-menu] [data-who-pick="${b.id}"] [data-who-also]`)).toHaveText(`${a.name} is on it too`)
  await page.keyboard.press('Escape')

  /* The task: a block each, each with its step and Stop. */
  await row.locator('[data-open-task]').first().click()
  const blocks = page.locator('[data-task-runs] [data-run-block]')
  await expect(blocks).toHaveCount(2, { timeout: 15_000 })
  await expect(page.locator('[data-task-runs] [data-run-step]')).toContainText([`thinking`, `thinking`])
  const first = page.locator(`[data-run-block="${runs[0]}"]`)
  const second = page.locator(`[data-run-block="${runs[1]}"]`)
  await expect(first.getByTestId('run-stop')).toHaveCount(1)
  await expect(second.getByTestId('run-stop')).toHaveCount(1)
  const order = await blocks.evaluateAll((els) => els.map((e) => e.getAttribute('data-run-block')))

  /* Stopping one leaves the other at work, and both blocks where they were. */
  await first.getByTestId('run-stop').click()
  await expect(first.locator('[data-run-said]')).toHaveText('Stopping…')
  await expect(second.locator('[data-run-said]')).toHaveText(/^Working · /)
  /* The runner hears the stop before it finishes the run as stopped, as it would. */
  await expect
    .poll(async () => (await asRunner(page, a.token, '/runner/hello', { ...HELLO, running: [runs[0]] })).body.stop, { timeout: 10_000 })
    .toEqual([runs[0]])
  expect((await asRunner(page, a.token, `/runner/runs/${runs[0]}/finish`, { outcome: 'stopped' })).status).toBe(200)
  await expect(first.locator('[data-run-said]')).toHaveText(/^Stopped by /, { timeout: 15_000 })
  expect(await blocks.evaluateAll((els) => els.map((e) => e.getAttribute('data-run-block')))).toEqual(order)
  await expect(first.getByTestId('run-stop')).toHaveCount(0)
  await expect(second.getByTestId('run-stop')).toHaveCount(1)
  expect((await asRunner(page, b.token, `/runner/runs/${runs[1]}/finish`, { outcome: 'done' })).status).toBe(200)
})

test('the connect window offers a runner, and hands over the command with its token', async ({ page }) => {
  await login(page)
  await page.getByTestId('nav-members').click()
  await page.getByTestId('members-add').click()
  await page.getByTestId('add-tab-agents').click()
  const asked = page.getByTestId('agent-connect')
  await asked.locator('[data-agent-reach="runner"]').click()
  await expect(asked.locator('[data-agent-runner-how]')).toBeVisible()
  await asked.getByTestId('agent-name').fill(`Runner ${Date.now()}`)
  await asked.getByTestId('agent-connect-next').click()
  await asked.locator('[data-agent-project]').filter({ hasText: 'Website' }).click()
  await asked.getByTestId('agent-connect-go').click()
  const made = page.getByTestId('agent-made')
  const token = (await made.getByTestId('agent-token').textContent())?.trim() ?? ''
  expect(token).toMatch(/^tok_/)
  /* The token in the environment, never on the command line, and the line that installs it. */
  const origin = new URL(page.url()).origin
  await expect(made.getByTestId('runner-command')).toHaveText(`TUFF_TOKEN=${token} npx -y @usetuff/runner --server ${origin}`)
  await expect(made.getByTestId('runner-install')).toHaveText(`TUFF_TOKEN=${token} npx -y @usetuff/runner install --server ${origin}`)
  await made.getByRole('button', { name: 'Done' }).click()
  /* Its page: not connected yet, and the command with a place for the token. */
  const open = page.locator('[data-agent-open]')
  await expect(open.locator('[data-runner-status="never"]')).toBeVisible({ timeout: 15_000 })
  await expect(open.getByTestId('runner-command')).toContainText('TUFF_TOKEN=<token> npx')
  await expect(open.getByTestId('runner-command')).not.toContainText('--token')

  /* The token was shown once. New token is right there, by the command,
     and opens the header's dialog: the commands with the new one in them. */
  await expect(open.locator('[data-runner-token-once]')).toContainText('Tuff shows a token only once')
  await open.getByTestId('runner-new-token').click()
  const dialog = page.getByTestId('agent-new-token-dialog')
  await expect(dialog).toBeVisible()
  await dialog.getByTestId('agent-new-token-go').click()
  const fresh = (await dialog.getByTestId('agent-token').textContent())?.trim() ?? ''
  expect(fresh).toMatch(/^tok_/)
  expect(fresh).not.toBe(token)
  await expect(dialog.getByTestId('runner-command')).toHaveText(`TUFF_TOKEN=${fresh} npx -y @usetuff/runner --server ${origin}`)
  await expect(dialog.getByTestId('runner-install')).toHaveText(`TUFF_TOKEN=${fresh} npx -y @usetuff/runner install --server ${origin}`)
})

/*
 * A runner stopped — Ctrl-C, or Stop running here — says goodbye, and the
 * page that shows it moves from Connected to Not connected by itself. The
 * page asks again every thirty seconds; here every half second
 * (`runnerAgainMs`), rather than waiting on a clock.
 */
test('after a runner says goodbye its page reads Not connected without a reload, and Connected again after a hello', async ({ page }) => {
  await page.addInitScript(() => {
    ;(window as unknown as { tuffRunnerAgainMs: number }).tuffRunnerAgainMs = 500
  })
  await login(page)
  const made = await page.evaluate(async (n) => {
    const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    const h = { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
    const projects = (await (await fetch('/api/projects', { headers: h })).json()) as { projects: { id: string; name: string }[] }
    const p = projects.projects.find((x) => x.name === 'Website')!
    const agent = await fetch('/api/agents', {
      method: 'POST',
      headers: h,
      body: JSON.stringify({ name: `Bye ${String(n).slice(-5)}`, project_ids: [p.id], reach: 'runner' }),
    })
    if (!agent.ok) return { error: `agents ${agent.status}` }
    const { agent_id, token } = (await agent.json()) as { agent_id: string; token: string }
    return { agentId: agent_id, token, ws: location.pathname.split('/')[1] ?? '' }
  }, Date.now())
  if ('error' in made) throw new Error(made.error)
  const { token, agentId, ws } = made

  expect((await asRunner(page, token, '/runner/hello', HELLO)).status).toBe(200)
  await page.goto(`/${ws}/members/${agentId}?tab=settings`)
  const line = page.locator('[data-runner-setup] [data-runner-status]')
  await expect(line).toHaveAttribute('data-runner-status', 'on', { timeout: 15_000 })
  await expect(line).toContainText('Connected · MacBook-Pro')
  const tall = (await line.boundingBox())?.height

  expect((await asRunner(page, token, '/runner/bye', {})).status).toBe(200)
  await expect(line).toHaveAttribute('data-runner-status', 'off', { timeout: 5_000 })
  await expect(line).toContainText('Not connected · last seen')
  /* The line keeps its height whichever it says. */
  expect((await line.boundingBox())?.height).toBe(tall)

  expect((await asRunner(page, token, '/runner/hello', HELLO)).status).toBe(200)
  await expect(line).toHaveAttribute('data-runner-status', 'on', { timeout: 5_000 })
})

/** As me: a message in a room, through my own session. */
async function sayIn(page: Page, room: string, text: string): Promise<number> {
  return page.evaluate(
    async ([r, t]) => {
      const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
      const res = await fetch(`/api/conversations/${r}/messages`, {
        method: 'POST',
        headers: { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' },
        body: JSON.stringify({ body: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: t }] }] } }),
      })
      return res.status
    },
    [room, text] as const,
  )
}

/*
 * In a room. Somebody wrote to a
 * runner agent and nothing said it had taken the message.
 */
test('a runner’s run on a direct message is said under the line: soon, then working with its step, its steps on a press, Stop, and gone when it finishes', async ({
  page,
}) => {
  await login(page)
  const made = await page.evaluate(async (n) => {
    const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    const h = { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
    const projects = (await (await fetch('/api/projects', { headers: h })).json()) as { projects: { id: string; name: string }[] }
    const p = projects.projects.find((x) => x.name === 'Website')!
    const name = `Chatty ${String(n).slice(-5)}`
    const agent = await fetch('/api/agents', {
      method: 'POST',
      headers: h,
      body: JSON.stringify({ name, project_ids: [p.id], reach: 'runner' }),
    })
    if (!agent.ok) return { error: `agents ${agent.status}` }
    const { agent_id, token } = (await agent.json()) as { agent_id: string; token: string }
    const dm = await fetch('/api/conversations/direct', { method: 'POST', headers: h, body: JSON.stringify({ actor_ids: [agent_id] }) })
    if (!dm.ok) return { error: `direct ${dm.status}` }
    const { id } = (await dm.json()) as { id: string }
    return { name, token, room: id, ws: location.pathname.split('/')[1] ?? '' }
  }, Date.now())
  if ('error' in made) throw new Error(made.error)
  const { name, token, room, ws } = made

  await page.goto(`/${ws}/chat/${room}`)
  const composer = page.locator('[data-chat-composer]').first()
  await expect(composer).toBeVisible({ timeout: 30_000 })
  const slot = page.locator('[data-typing-line]').first()
  const before = await composer.boundingBox()
  const tall = (await slot.boundingBox())?.height
  expect(tall).toBe(20)

  /* Written to: it will start soon — and the slot, a line tall all along, moves nothing. */
  const heights = await drawnWhole(
    page,
    '[data-typing-line]',
    async () => {
      expect(await sayIn(page, room, 'Look at the build?')).toBe(201)
      await expect(slot.locator('[data-run-said]')).toHaveText(`${name} will start soon`, { timeout: 15_000 })
    },
    600,
  )
  expect(heights, `the line changed height: ${heights.join(' → ')}`).toEqual([20])
  expect(await composer.boundingBox()).toEqual(before)

  /* Taken, and two steps said: working, with the step it is on. */
  expect((await asRunner(page, token, '/runner/hello', HELLO)).status).toBe(200)
  const claimed = await asRunner(page, token, '/runner/claim', { machine: 'MacBook-Pro', cli: 'claude', cli_version: '2.1.332' })
  expect(claimed.status).toBe(200)
  const run = claimed.body.run as { id: string; object_type: string }
  expect(run.object_type).toBe('conversation')
  await asRunner(page, token, `/runner/runs/${run.id}/steps`, {
    steps: [
      { seq: 0, kind: 'thought', title: 'Reading the message' },
      { seq: 1, kind: 'tool', title: 'Bash — **Read** the build log', detail: 'pnpm build\n3 errors' },
    ],
  })
  await expect(slot.locator('[data-run-said]')).toHaveText(`${name} is working…`, { timeout: 15_000 })
  await expect(slot.locator('[data-run-step]')).toHaveText('Bash — Read the build log', { timeout: 15_000 })
  expect((await slot.boundingBox())?.height).toBe(tall)
  expect(await composer.boundingBox()).toEqual(before)

  /* Pressed: its steps, the task's own list, each opening to its detail. */
  await slot.getByTestId('room-run-open').click()
  const steps = page.locator('[data-room-run-steps]')
  await expect(steps).toBeVisible()
  await expect(steps.locator('[data-run-step-row]')).toHaveCount(2)
  await steps.locator('[data-run-step-row="1"]').click()
  await expect(steps.locator('[data-run-step-detail="1"]')).toContainText('3 errors')
  /* A step said while they are open arrives in them. */
  await asRunner(page, token, `/runner/runs/${run.id}/steps`, { steps: [{ seq: 2, kind: 'text', title: 'Writing the answer' }] })
  await expect(steps.locator('[data-run-step-row]')).toHaveCount(3, { timeout: 15_000 })
  await page.keyboard.press('Escape')
  await expect(steps).toHaveCount(0)
  await expect(slot.locator('[data-run-step]')).toHaveText('Writing the answer')

  /* Stop: stopping at once, heard by the runner, and a quiet line once it has stopped, which then goes. */
  await slot.getByTestId('room-run-stop').click()
  await expect(slot.locator('[data-run-said]')).toHaveText(`${name} is stopping…`)
  await expect(slot.getByTestId('room-run-stop')).toHaveCount(0)
  await expect
    .poll(async () => (await asRunner(page, token, '/runner/hello', { ...HELLO, running: [run.id] })).body.stop, { timeout: 10_000 })
    .toEqual([run.id])
  expect((await asRunner(page, token, `/runner/runs/${run.id}/finish`, { outcome: 'stopped' })).status).toBe(200)
  await expect(page.locator('[data-run-ended]')).toHaveText(`${name} stopped`, { timeout: 15_000 })
  expect((await slot.boundingBox())?.height).toBe(tall)
  await expect(page.locator('[data-run-ended]')).toHaveCount(0, { timeout: 10_000 })

  /* Written to again: a run that finishes leaves no line — its answer is the message. */
  expect(await sayIn(page, room, 'And the tests?')).toBe(201)
  await expect(slot.locator('[data-run-said]')).toHaveText(`${name} will start soon`, { timeout: 15_000 })
  const again = await asRunner(page, token, '/runner/claim', { machine: 'MacBook-Pro', cli: 'claude', cli_version: '2.1.332' })
  expect(again.status).toBe(200)
  const second = (again.body.run as { id: string }).id
  await asRunner(page, token, `/runner/runs/${second}/steps`, { steps: [{ seq: 0, kind: 'tool', title: 'Bash — Run the tests' }] })
  await expect(slot.locator('[data-run-step]')).toHaveText('Bash — Run the tests', { timeout: 15_000 })
  expect((await asRunner(page, token, `/runner/runs/${second}/finish`, { outcome: 'done' })).status).toBe(200)
  await expect(page.locator('[data-room-run]')).toHaveCount(0, { timeout: 15_000 })
  await expect(page.locator('[data-run-ended]')).toHaveCount(0)
  expect((await slot.boundingBox())?.height).toBe(tall)
  expect(await composer.boundingBox()).toEqual(before)
})

/*
 * A message while it works. Written to
 * while it works, an agent whose CLI takes a message between steps has it
 * handed to the run under way, and the line says so; one whose CLI takes
 * none reads it when it is done, and the line says that instead of "will
 * start soon".
 */
test('a message while the agent works: the line says it will read it between steps, or when it is done for a CLI that takes none', async ({
  page,
}) => {
  await login(page)
  const made = await page.evaluate(async (n) => {
    const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    const h = { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
    const projects = (await (await fetch('/api/projects', { headers: h })).json()) as { projects: { id: string; name: string }[] }
    const p = projects.projects.find((x) => x.name === 'Website')!
    const name = `Busy ${String(n).slice(-5)}`
    const agent = await fetch('/api/agents', {
      method: 'POST',
      headers: h,
      body: JSON.stringify({ name, project_ids: [p.id], reach: 'runner' }),
    })
    if (!agent.ok) return { error: `agents ${agent.status}` }
    const { agent_id, token } = (await agent.json()) as { agent_id: string; token: string }
    const dm = await fetch('/api/conversations/direct', { method: 'POST', headers: h, body: JSON.stringify({ actor_ids: [agent_id] }) })
    if (!dm.ok) return { error: `direct ${dm.status}` }
    const { id } = (await dm.json()) as { id: string }
    return { name, token, room: id, ws: location.pathname.split('/')[1] ?? '' }
  }, Date.now())
  if ('error' in made) throw new Error(made.error)
  const { name, token, room, ws } = made

  await page.goto(`/${ws}/chat/${room}`)
  const composer = page.locator('[data-chat-composer]').first()
  await expect(composer).toBeVisible({ timeout: 30_000 })
  const slot = page.locator('[data-typing-line]').first()
  const said = slot.locator('[data-run-said]')

  /* At work on the first message, its runner saying the CLI takes more. */
  expect(await sayIn(page, room, 'Run the full check')).toBe(201)
  await expect(said).toHaveText(`${name} will start soon`, { timeout: 15_000 })
  expect((await asRunner(page, token, '/runner/hello', HELLO)).status).toBe(200)
  const run = (
    (await asRunner(page, token, '/runner/claim', { machine: 'MacBook-Pro', cli: 'claude', cli_version: '2.1.332' })).body.run as {
      id: string
    }
  ).id
  await asRunner(page, token, `/runner/runs/${run}/steps`, { steps: [{ seq: 0, kind: 'tool', title: 'Bash — Run the check' }] })
  await expect(said).toHaveText(`${name} is working…`, { timeout: 15_000 })
  expect((await asRunner(page, token, '/runner/hello', { ...HELLO, running: [run], listening: [run] })).status).toBe(200)
  const before = await composer.boundingBox()

  /* Written to again: handed to the run, said in place, nothing moves. */
  const heights = await drawnWhole(
    page,
    '[data-typing-line]',
    async () => {
      expect(await sayIn(page, room, 'Which model are you on?')).toBe(201)
      await expect(said).toHaveText(`${name} will read the message between steps`, { timeout: 15_000 })
    },
    600,
  )
  expect(heights, `the line changed height: ${heights.join(' → ')}`).toEqual([20])
  await expect(slot.locator('[data-room-run]')).toHaveAttribute('data-run-line', 'handed')
  expect(await composer.boundingBox()).toEqual(before)
  /* Its runner hears it and gives it to the CLI; the line says the same. */
  const handed = (await asRunner(page, token, '/runner/hello', { ...HELLO, running: [run], listening: [run] })).body.messages as {
    id: string
  }[]
  expect(handed).toHaveLength(1)
  await asRunner(page, token, '/runner/hello', { ...HELLO, running: [run], listening: [run], took: [handed[0]!.id] })

  /* Its answer in the room: back to working. */
  const answered = await page.evaluate(
    async ([t, r]) =>
      (
        await fetch(`/api/conversations/${r}/messages`, {
          method: 'POST',
          headers: { authorization: `Bearer ${t}`, 'x-api-version': '1', 'content-type': 'application/json' },
          body: JSON.stringify({ body: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Opus.' }] }] } }),
        })
      ).status,
    [token, room] as const,
  )
  expect(answered).toBe(201)
  await asRunner(page, token, `/runner/runs/${run}/steps`, { steps: [{ seq: 1, kind: 'tool', title: 'Bash — Run the check again' }] })
  await expect(said).toHaveText(`${name} is working…`, { timeout: 15_000 })

  /* A CLI that takes none: the next message waits, and the line says when it will be read. */
  await asRunner(page, token, '/runner/hello', { ...HELLO, running: [run], listening: [] })
  expect(await sayIn(page, room, 'And the tests?')).toBe(201)
  await expect(said).toHaveText(`${name} will read the message when it’s done`, { timeout: 15_000 })
  await expect(slot.locator('[data-room-run]')).toHaveAttribute('data-run-line', 'behind')
  expect((await slot.boundingBox())?.height).toBe(20)

  /* Done: the one behind it starts, and the line is the ordinary one. */
  expect((await asRunner(page, token, `/runner/runs/${run}/finish`, { outcome: 'done' })).status).toBe(200)
  await expect(said).toHaveText(`${name} will start soon`, { timeout: 15_000 })
})

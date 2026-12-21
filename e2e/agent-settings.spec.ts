import { test, expect, type Page } from '@playwright/test'
import { login } from './helpers.js'

/**
 * An agent's settings, on its page,
 * Its page in three tabs at their own addresses; Chosen people
 * picked and kept; how a runner agent runs, saved and sent with the claim;
 * what its CLIs have on the machine, as the runner's hello said. The
 * runner's calls are made with the agent's token from the page, as
 * `runner.spec.ts` makes them. Who may change what is the server's tests
 * (`agent-settings.test.ts`, `agent-work-from.test.ts`).
 */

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

/** An agent of mine on Website, connected now, and a task for it when asked. */
async function connect(page: Page, reach: 'runner' | 'mcp', task = false) {
  const made = await page.evaluate(
    async ([n, reach, task]) => {
      const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
      const h = { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
      const projects = (await (await fetch('/api/projects', { headers: h })).json()) as { projects: { id: string; name: string }[] }
      const p = projects.projects.find((x) => x.name === 'Website')!
      const name = `Settings ${String(n).slice(-5)}`
      const agent = await fetch('/api/agents', { method: 'POST', headers: h, body: JSON.stringify({ name, project_ids: [p.id], reach }) })
      if (!agent.ok) return { error: `agents ${agent.status}` }
      const { agent_id, token } = (await agent.json()) as { agent_id: string; token: string }
      if (task) {
        const t = await fetch(`/api/projects/${p.id}/tasks`, {
          method: 'POST',
          headers: h,
          body: JSON.stringify({ title: `Run me ${n}`, assignee_ids: [agent_id] }),
        })
        if (!t.ok) return { error: `task ${t.status}` }
      }
      return { agentId: agent_id, token, name, ws: location.pathname.split('/')[1] ?? '' }
    },
    [Date.now(), reach, task] as const,
  )
  if ('error' in made) throw new Error(made.error)
  return made
}

const HELLO = {
  machine: 'iMac',
  version: '0.2.0',
  clis: [
    { name: 'claude', version: '2.1.332', path: '/usr/local/bin/claude', outdated: false, others: [] },
    { name: 'codex', version: '0.80.0', path: '/usr/local/bin/codex', outdated: false, others: [] },
    { name: 'grok', version: '1.0.92', path: '/Users/yuri/.grok/bin/grok', outdated: false, others: [] },
    { name: 'agy', version: '1.5.21', path: '/Users/yuri/.local/bin/agy', outdated: false, others: [] },
  ],
  running: [] as string[],
  skills: { claude: [{ name: 'code-review', source: 'user' }], codex: [{ name: 'deploy', source: 'project' }] },
  mcp: {
    claude: [
      { name: 'tuff', transport: 'http', source: 'user', ours: true },
      { name: 'github', transport: 'stdio', source: 'project', ours: false },
    ],
  },
}

test('its page is three tabs, each at its own address, and the head stays where it is between them', async ({ page }) => {
  await login(page)
  await page.locator('aside [data-project]').first().waitFor({ timeout: 30_000 })
  const a = await connect(page, 'runner')
  expect((await asRunner(page, a.token, '/runner/hello', HELLO)).status).toBe(200)

  await page.goto(`/${a.ws}/members/${a.agentId}`)
  const open = page.locator('[data-agent-open]')
  await expect(open.getByTestId('agent-tab-overview')).toHaveAttribute('data-on', 'true', { timeout: 30_000 })
  await expect(open.locator('[data-agent-panel="overview"]')).toBeVisible()
  await expect(open.locator('[data-agent-panel="settings"]')).toBeHidden()
  const head = async () => (await open.getByTestId('agent-name').boundingBox())!.y

  const before = await head()
  await open.getByTestId('agent-tab-settings').click()
  await expect(page).toHaveURL(new RegExp(`/members/${a.agentId}\\?tab=settings$`))
  await expect(open.locator('[data-agent-work-from-card]')).toBeVisible()
  await expect(open.locator('[data-agent-reach-card]')).toBeVisible()
  await expect(open.locator('[data-agent-runtime-card]')).toBeVisible()
  expect(await head()).toBe(before)

  await open.getByTestId('agent-tab-capabilities').click()
  await expect(page).toHaveURL(new RegExp(`\\?tab=capabilities$`))
  await expect(open.locator('[data-agent-capabilities]')).toBeVisible()
  expect(await head()).toBe(before)

  // Back walks the tabs; Overview is the address without one.
  await page.goBack()
  await expect(page).toHaveURL(/\?tab=settings$/)
  await expect(open.locator('[data-agent-work-from-card]')).toBeVisible()
  await open.getByTestId('agent-tab-overview').click()
  await expect(page).toHaveURL(new RegExp(`/members/${a.agentId}$`))

  // An agent through MCP has no Runtime and no Capabilities.
  const m = await connect(page, 'mcp')
  await page.goto(`/${m.ws}/members/${m.agentId}?tab=capabilities`)
  await expect(open.getByTestId('agent-tab-overview')).toHaveAttribute('data-on', 'true', { timeout: 30_000 })
  await expect(open.getByTestId('agent-tab-capabilities')).toHaveCount(0)
  await open.getByTestId('agent-tab-settings').click()
  await expect(open.locator('[data-agent-runtime-card]')).toHaveCount(0)
})

test('Chosen people: picked on its page, saved, said on the card, and there after a reload', async ({ page }) => {
  await login(page)
  await page.locator('aside [data-project]').first().waitFor({ timeout: 30_000 })
  const a = await connect(page, 'mcp')
  await page.goto(`/${a.ws}/members/${a.agentId}?tab=settings`)
  const card = page.locator('[data-agent-work-from-card]')
  await expect(card.locator('[data-agent-work-from="connector"]')).toHaveAttribute('aria-checked', 'true', { timeout: 30_000 })

  // Chosen people opens the picker and saves nothing until somebody is ticked.
  await card.locator('[data-agent-work-from="people"]').click()
  const picker = card.locator('[data-agent-chosen]')
  await expect(picker).toBeVisible()
  // Its connector first, ticked, and not to be unticked.
  await expect(picker.locator('[data-always]')).toContainText('Always')
  const someone = picker.locator('button[data-agent-chosen-person]').first()
  await expect(someone).toBeVisible({ timeout: 15_000 })
  const who = (await someone.locator('[data-agent-chosen-name]').textContent())?.trim() ?? ''
  const saved = page.waitForResponse((r) => r.url().endsWith(`/api/agents/${a.agentId}`) && r.request().method() === 'PATCH')
  await someone.click()
  expect((await saved).status()).toBe(200)
  await expect(someone).toHaveAttribute('aria-checked', 'true')
  await expect(card.locator('[data-agent-work-from="people"] [data-agent-work-from-line]')).toContainText(who)

  await page.reload()
  await expect(card.locator('[data-agent-work-from="people"]')).toHaveAttribute('aria-checked', 'true', { timeout: 30_000 })
  await expect(card.locator('[data-agent-work-from="people"] [data-agent-work-from-line]')).toContainText(who)
  await expect(picker.locator('button[data-agent-chosen-person][aria-checked="true"]')).toHaveCount(1)

  // Unticked, nobody but its connector: Only me, kept as such.
  const back = page.waitForResponse((r) => r.url().endsWith(`/api/agents/${a.agentId}`) && r.request().method() === 'PATCH')
  await picker.locator('button[data-agent-chosen-person][aria-checked="true"]').click()
  expect((await back).status()).toBe(200)
  await page.reload()
  await expect(card.locator('[data-agent-work-from="connector"]')).toHaveAttribute('aria-checked', 'true', { timeout: 30_000 })
})

test('Runtime: the CLI, model, thinking and how many at once are saved, read back, and sent with the claim', async ({ page }) => {
  await login(page)
  await page.locator('aside [data-project]').first().waitFor({ timeout: 30_000 })
  const a = await connect(page, 'runner')
  expect((await asRunner(page, a.token, '/runner/hello', HELLO)).status).toBe(200)
  await page.goto(`/${a.ws}/members/${a.agentId}?tab=settings`)
  const runtime = page.locator('[data-agent-runtime]')
  await expect(runtime).toBeVisible({ timeout: 30_000 })
  const patched = () => page.waitForResponse((r) => r.url().endsWith(`/api/agents/${a.agentId}`) && r.request().method() === 'PATCH')

  // Every CLI a run can use, each with the version its runner found.
  const cli = runtime.getByTestId('agent-cli')
  await expect(cli.locator('option')).toHaveText([
    'Claude Code 2.1.332',
    'Codex 0.80.0',
    'Grok Build 1.0.92',
    'Antigravity 1.5.21',
    'OpenCode — Not on iMac',
  ])
  await expect(cli.locator('option[value="codex"]')).toBeEnabled()
  await expect(cli.locator('option[value="grok"]')).toBeEnabled()
  await expect(cli.locator('option[value="agy"]')).toBeEnabled()
  await expect(cli.locator('option[value="cursor"]')).toHaveCount(0)

  // Grok Build runs only with “Run commands without asking”: a browser cannot see this Mac's switch, so it says so while Grok is chosen.
  const needsTrusted = runtime.locator('[data-agent-cli-needs-trusted]')
  await expect(needsTrusted).toHaveCount(0)
  let saved = patched()
  await cli.selectOption('grok')
  expect((await saved).status()).toBe(200)
  await expect(needsTrusted).toHaveText('Grok Build needs “Run commands without asking”.')

  saved = patched()
  await cli.selectOption('codex')
  expect((await saved).status()).toBe(200)
  await expect(needsTrusted).toHaveCount(0)

  const model = runtime.getByTestId('agent-model')
  await expect(model).toHaveAttribute('placeholder', 'Codex default')
  saved = patched()
  await model.fill('gpt-5.1-codex')
  await model.press('Enter')
  expect((await saved).status()).toBe(200)

  saved = patched()
  await runtime.getByTestId('agent-thinking-high').click()
  expect((await saved).status()).toBe(200)

  saved = patched()
  await runtime.getByTestId('agent-concurrency-fewer').click()
  expect((await saved).status()).toBe(200)
  await expect(runtime.locator('[data-agent-concurrency-value]')).toHaveText('7')

  await page.reload()
  await expect(runtime.getByTestId('agent-cli')).toHaveValue('codex', { timeout: 30_000 })
  await expect(runtime.getByTestId('agent-model')).toHaveValue('gpt-5.1-codex')
  await expect(runtime.getByTestId('agent-thinking-high')).toHaveAttribute('data-on', 'true')
  await expect(runtime.locator('[data-agent-concurrency-value]')).toHaveText('7')

  // The next claim says them, as values.
  await page.evaluate(
    async ([agent]) => {
      const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
      const h = { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
      const projects = (await (await fetch('/api/projects', { headers: h })).json()) as { projects: { id: string; name: string }[] }
      const p = projects.projects.find((x) => x.name === 'Website')!
      await fetch(`/api/projects/${p.id}/tasks`, {
        method: 'POST',
        headers: h,
        body: JSON.stringify({ title: 'Claim me', assignee_ids: [agent] }),
      })
    },
    [a.agentId] as const,
  )
  const claimed = await asRunner(page, a.token, '/runner/claim', { machine: 'iMac', cli: 'claude', cli_version: '2.1.332' })
  expect(claimed.status).toBe(200)
  expect((claimed.body.run as { agent: unknown }).agent).toEqual({ cli: 'codex', model: 'gpt-5.1-codex', thinking: 'high' })
})

test('Runtime: the model is picked from what its CLI offers, Other… takes an id by hand, and a reader sees its name', async ({ page }) => {
  await login(page)
  await page.locator('aside [data-project]').first().waitFor({ timeout: 30_000 })
  const a = await connect(page, 'runner')
  const offers = {
    ...HELLO,
    clis: [
      {
        ...HELLO.clis[0]!,
        models: [
          { id: 'opus', name: 'Opus' },
          { id: 'sonnet', name: 'Sonnet' },
        ],
      },
      { ...HELLO.clis[1]!, models: [{ id: 'gpt-5.5', name: 'GPT-5.5' }] },
    ],
  }
  expect((await asRunner(page, a.token, '/runner/hello', offers)).status).toBe(200)
  await page.goto(`/${a.ws}/members/${a.agentId}?tab=settings`)
  const runtime = page.locator('[data-agent-runtime]')
  await expect(runtime).toBeVisible({ timeout: 30_000 })
  const patched = () => page.waitForResponse((r) => r.url().endsWith(`/api/agents/${a.agentId}`) && r.request().method() === 'PATCH')
  const sent = async (p: ReturnType<typeof patched>) => {
    const r = await p
    expect(r.status()).toBe(200)
    return JSON.parse(r.request().postData() ?? '{}') as Record<string, unknown>
  }

  // A picker of what Claude Code offers there, its default first, in place of the field and as tall.
  const pick = runtime.getByTestId('agent-model-pick')
  await expect(pick.locator('option')).toHaveText(['Claude Code default', 'Opus', 'Sonnet', 'Other…'])
  await expect(pick).toHaveValue('')
  await expect(runtime.getByTestId('agent-model')).toHaveCount(0)
  expect((await pick.boundingBox())!.height).toBe(32)
  await expect(runtime).toContainText('The models Claude Code offers on iMac')

  let saved = patched()
  await pick.selectOption('sonnet')
  expect(await sent(saved)).toEqual({ model: 'sonnet' })

  // Other… opens a field on its own row, focused; nothing above it moves.
  const inPanel = async () => (await pick.boundingBox())!.y - (await runtime.boundingBox())!.y
  const at = await inPanel()
  await pick.selectOption({ label: 'Other…' })
  const field = runtime.getByTestId('agent-model')
  await expect(field).toBeFocused()
  await expect(field).toHaveValue('')
  expect(await inPanel()).toBe(at)
  expect((await field.boundingBox())!.height).toBe(32)
  saved = patched()
  await field.fill('claude-opus-4-1')
  await field.press('Enter')
  expect(await sent(saved)).toEqual({ model: 'claude-opus-4-1' })

  // Read back, the id typed by hand is kept by its id, and said not to be in the list.
  await page.reload()
  await expect(pick).toHaveValue('claude-opus-4-1', { timeout: 30_000 })
  await expect(pick.locator('option')).toHaveText(['Claude Code default', 'Opus', 'Sonnet', 'claude-opus-4-1', 'Other…'])
  await expect(runtime).toContainText('Not in Claude Code’s list')
  await expect(runtime.getByTestId('agent-model')).toHaveCount(0)

  // Another CLI keeps the model, and offers its own list.
  saved = patched()
  await runtime.getByTestId('agent-cli').selectOption('codex')
  expect(await sent(saved)).toEqual({ cli: 'codex' })
  await expect(pick.locator('option')).toHaveText(['Codex default', 'GPT-5.5', 'claude-opus-4-1', 'Other…'])
  await expect(pick).toHaveValue('claude-opus-4-1')
  await expect(runtime).toContainText('Not in Codex’s list')
  saved = patched()
  await pick.selectOption('gpt-5.5')
  expect(await sent(saved)).toEqual({ model: 'gpt-5.5' })
  await expect(pick.locator('option')).toHaveText(['Codex default', 'GPT-5.5', 'Other…'])

  // Somebody who cannot change it reads the model by its name.
  await page.route(/\/api\/agents$/, async (route) => {
    const r = await route.fetch()
    const body = (await r.json()) as { agents: { actor_id: string; can_manage: boolean }[] }
    for (const g of body.agents) if (g.actor_id === a.agentId) g.can_manage = false
    await route.fulfill({ response: r, json: body })
  })
  await page.reload()
  const shown = page.locator('[data-agent-runtime-shown]')
  await expect(shown).toBeVisible({ timeout: 30_000 })
  await expect(shown.locator('[data-agent-model-shown]')).toHaveText('GPT-5.5')
})

test('Capabilities lists the skills and MCP servers its runner said, and marks Tuff’s own', async ({ page }) => {
  await login(page)
  await page.locator('aside [data-project]').first().waitFor({ timeout: 30_000 })
  const a = await connect(page, 'runner')
  expect((await asRunner(page, a.token, '/runner/hello', HELLO)).status).toBe(200)
  await page.goto(`/${a.ws}/members/${a.agentId}?tab=capabilities`)
  const caps = page.locator('[data-agent-capabilities]')
  await expect(caps).toBeVisible({ timeout: 30_000 })
  await expect(caps.locator('[data-agent-capabilities-cli="claude"] [data-agent-skill="code-review"]')).toContainText('user')
  /* Only the CLI this agent runs: Codex's skills are Codex's, not this agent's. */
  await expect(caps.locator('[data-agent-capabilities-cli="codex"]')).toHaveCount(0)
  await expect(caps.locator('[data-agent-mcp="tuff"] [data-agent-mcp-ours]')).toHaveText('Turned off for runs: it is this Tuff')
  await expect(caps.locator('[data-agent-mcp="github"] [data-agent-mcp-ours]')).toHaveCount(0)
})

test('the CLI picker shows a CLI its runner did not find, greyed, with how to install it', async ({ page }) => {
  await login(page)
  await page.locator('aside [data-project]').first().waitFor({ timeout: 30_000 })
  const a = await connect(page, 'runner')
  const only = { ...HELLO, clis: HELLO.clis.filter((c) => c.name === 'claude'), skills: { claude: [] }, mcp: { claude: [] } }
  expect((await asRunner(page, a.token, '/runner/hello', only)).status).toBe(200)
  await page.goto(`/${a.ws}/members/${a.agentId}?tab=settings`)
  const runtime = page.locator('[data-agent-runtime]')
  await expect(runtime).toBeVisible({ timeout: 30_000 })
  const cli = runtime.getByTestId('agent-cli')
  await expect(cli.locator('option')).toHaveText([
    'Claude Code 2.1.332',
    'Codex — Not on iMac',
    'Grok Build — Not on iMac',
    'Antigravity — Not on iMac',
    'OpenCode — Not on iMac',
  ])
  await expect(cli.locator('option[value="codex"]')).toBeDisabled()
  await expect(cli.locator('option[value="grok"]')).toBeDisabled()
  await expect(cli.locator('option[value="agy"]')).toBeDisabled()
  await expect(cli.locator('option[value="opencode"]')).toBeDisabled()
})

/*
 * Antigravity there and not starting — its self-update cut off
 * halfway, which its installer will not replace. Said as installed but not
 * starting, with the command that moves it aside and installs it again,
 * never as how to install it; found again once its runner says it starts.
 */
test('a CLI its runner found but cannot start is said so, with the fix, and offered again once it starts', async ({ page }) => {
  await login(page)
  await page.locator('aside [data-project]').first().waitFor({ timeout: 30_000 })
  const a = await connect(page, 'runner')
  const agy = HELLO.clis.find((c) => c.name === 'agy')!
  const broken = { ...HELLO, clis: [HELLO.clis[0]!, { ...agy, version: null, outdated: true, broken: true }] }
  expect((await asRunner(page, a.token, '/runner/hello', broken)).status).toBe(200)
  await page.goto(`/${a.ws}/members/${a.agentId}?tab=settings`)
  const runtime = page.locator('[data-agent-runtime]')
  await expect(runtime).toBeVisible({ timeout: 30_000 })
  const cli = runtime.getByTestId('agent-cli')
  await expect(cli.locator('option[value="agy"]')).toHaveText('Antigravity — Won’t start on iMac')
  await expect(cli.locator('option[value="agy"]')).toBeDisabled()
  await expect(cli.locator('option[value="codex"]')).toHaveText('Codex — Not on iMac')

  // Under the runner's line: the fix to copy, not the update for one too old.
  const fix =
    'mv /Users/yuri/.local/bin/agy /Users/yuri/.local/bin/agy.broken && curl -fsSL https://antigravity.google/cli/install.sh | bash'
  const status = page.locator('[data-runner-broken="agy"]')
  await expect(status).toContainText('Antigravity is installed but won’t start. Reinstall it:')
  await expect(status.getByTestId('runner-reinstall-agy')).toHaveText(fix)
  await expect(page.locator('[data-runner-outdated="agy"]')).toHaveCount(0)

  // Chosen anyway (an agent set to it before it broke): the hint says the same, with the command.
  const saved = page.waitForResponse((r) => r.url().endsWith(`/api/agents/${a.agentId}`) && r.request().method() === 'PATCH')
  await page.evaluate(async (id) => {
    const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    await fetch(`/api/agents/${id}`, {
      method: 'PATCH',
      headers: { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' },
      body: JSON.stringify({ cli: 'agy' }),
    })
  }, a.agentId)
  expect((await saved).status()).toBe(200)
  await page.reload()
  await expect(runtime.locator('[data-agent-cli-broken]')).toContainText(
    `Antigravity is installed but won’t start. Reinstall it with ${fix}.`,
    { timeout: 30_000 },
  )
  await expect(runtime.locator('[data-agent-cli-missing]')).toHaveCount(0)

  // Installed again: its runner says so, and it is offered with its version.
  expect((await asRunner(page, a.token, '/runner/hello', { ...HELLO, clis: [HELLO.clis[0]!, agy] })).status).toBe(200)
  await page.reload()
  await expect(cli.locator('option[value="agy"]')).toHaveText('Antigravity 1.5.21', { timeout: 30_000 })
  await expect(runtime.locator('[data-agent-cli-broken]')).toHaveCount(0)
  await expect(page.locator('[data-runner-broken]')).toHaveCount(0)
})

test('Antigravity chosen: Everyone on its projects becomes Only me, and while anybody else may give it work a line says why', async ({
  page,
}) => {
  await login(page)
  await page.locator('aside [data-project]').first().waitFor({ timeout: 30_000 })
  const a = await connect(page, 'runner')
  expect((await asRunner(page, a.token, '/runner/hello', HELLO)).status).toBe(200)
  await page.goto(`/${a.ws}/members/${a.agentId}?tab=settings`)
  const runtime = page.locator('[data-agent-runtime]')
  await expect(runtime).toBeVisible({ timeout: 30_000 })
  const card = page.locator('[data-agent-work-from-card]')
  const line = card.locator('[data-agent-work-from-agy]')
  const patched = () => page.waitForResponse((r) => r.url().endsWith(`/api/agents/${a.agentId}`) && r.request().method() === 'PATCH')

  let saved = patched()
  await card.locator('[data-agent-work-from="project"]').click()
  expect((await saved).status()).toBe(200)
  await expect(line).toHaveCount(0)

  saved = patched()
  await runtime.getByTestId('agent-cli').selectOption('agy')
  expect((await saved).status()).toBe(200)
  await expect(card.locator('[data-agent-work-from="connector"]')).toHaveAttribute('aria-checked', 'true')
  await expect(line).toHaveCount(0)

  // Its manager may still choose Everyone; the line says why it was moved, where the hint was.
  const height = await card.evaluate((el) => el.getBoundingClientRect().height)
  saved = patched()
  await card.locator('[data-agent-work-from="project"]').click()
  expect((await saved).status()).toBe(200)
  await expect(line).toHaveText('Google’s terms don’t allow one Antigravity subscription to be shared between people.')
  expect(await card.evaluate((el) => el.getBoundingClientRect().height)).toBe(height)

  await page.reload()
  await expect(card.locator('[data-agent-work-from="project"]')).toHaveAttribute('aria-checked', 'true', { timeout: 30_000 })
  await expect(line).toBeVisible()
})

/**
 * Its own instructions, the first block of Settings.
 * Written in the field, kept on leaving it,
 * there after a reload, and handed to the runner with the claim. Who may
 * write them is the server's tests (`agent-instructions.test.ts`).
 */
test('its instructions: written on Settings, kept on leaving the field, Escape puts them back, and the claim carries them', async ({
  page,
}) => {
  await login(page)
  await page.locator('aside [data-project]').first().waitFor({ timeout: 30_000 })
  const a = await connect(page, 'runner', true)
  expect((await asRunner(page, a.token, '/runner/hello', HELLO)).status).toBe(200)
  await page.goto(`/${a.ws}/members/${a.agentId}?tab=settings`)
  const block = page.locator('[data-agent-instructions]')
  const field = page.getByTestId('agent-instructions')
  await expect(field).toBeVisible({ timeout: 30_000 })
  await expect(field).toHaveValue('')
  // It is the first block of Settings, before who can give it work.
  const top = async (sel: string) => (await page.locator(sel).first().boundingBox())!.y
  expect(await top('[data-agent-instructions]')).toBeLessThan(await top('[data-agent-work-from-card]'))
  const height = (await field.boundingBox())!.height

  const role = 'You review pull requests.\n- Run the tests first.\n- Never merge.'
  await field.fill(role)
  // Lines stay lines: Enter is a new line, not a save.
  expect((await field.boundingBox())!.height).toBe(height)
  const saved = page.waitForResponse((r) => r.url().endsWith(`/api/agents/${a.agentId}`) && r.request().method() === 'PATCH')
  await block.getByText('Instructions', { exact: true }).click()
  expect((await saved).status()).toBe(200)

  // Escape puts back what was saved, and saves nothing.
  await field.click()
  await field.press('End')
  await field.pressSequentially(' Also merge.')
  let patched = false
  page.on('request', (r) => {
    if (r.url().endsWith(`/api/agents/${a.agentId}`) && r.method() === 'PATCH') patched = true
  })
  await field.press('Escape')
  await expect(field).toHaveValue(role)
  expect(patched).toBe(false)

  // There after a reload.
  await page.reload()
  await expect(page.getByTestId('agent-instructions')).toHaveValue(role, { timeout: 30_000 })

  // And the runner is handed them with its run.
  const claimed = await asRunner(page, a.token, '/runner/claim', { machine: 'iMac', cli: 'claude', cli_version: '2.1.332' })
  expect(claimed.status).toBe(200)
  expect((claimed.body.run as { instructions: string }).instructions).toBe(role)
})

/**
 * Its memory, under Instructions on Settings.
 * A row for each of its projects: None yet until the agent
 * remembers something there, then its document, which opens in Docs. Who
 * may write it is the server's tests (`agent-memory.test.ts`).
 */
test('its memory: a row for each of its projects, None yet until it remembers, then its document to open', async ({ page }) => {
  await login(page)
  await page.locator('aside [data-project]').first().waitFor({ timeout: 30_000 })
  const a = await connect(page, 'mcp')
  /* On a second project too, so one row has a memory and one has none. */
  const ids = await page.evaluate(async (agentId) => {
    const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    const h = { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
    const { projects } = (await (await fetch('/api/projects', { headers: h })).json()) as { projects: { id: string; name: string }[] }
    const site = projects.find((x) => x.name === 'Website')!
    const next = projects.find((x) => x.name !== 'Website')!
    await fetch(`/api/projects/${next.id}/members`, { method: 'POST', headers: h, body: JSON.stringify({ actor_id: agentId }) })
    return { site: site.id, next: next.id }
  }, a.agentId)
  await page.goto(`/${a.ws}/members/${a.agentId}?tab=settings`)
  const block = page.locator('[data-agent-memory]')
  await expect(block).toBeVisible({ timeout: 30_000 })
  await expect(block.locator(`[data-agent-memory-row="${ids.site}"] [data-agent-memory-none]`)).toBeVisible()
  // Under Instructions, before who can give it work.
  const top = async (sel: string) => (await page.locator(sel).first().boundingBox())!.y
  expect(await top('[data-agent-instructions]')).toBeLessThan(await top('[data-agent-memory]'))
  expect(await top('[data-agent-memory]')).toBeLessThan(await top('[data-agent-work-from-card]'))

  // The agent remembers, with its own token.
  const kept = await asRunner(page, a.token, '/me/memory', { project_id: ids.site, note: 'Read Linear’s changelog up to 4 Dec.' })
  expect(kept.status).toBe(201)
  await asRunner(page, a.token, '/me/memory', { project_id: ids.site, note: 'Proposed two tasks in Triage from it.' })
  await page.reload()
  const doc = block.locator(`[data-agent-memory-row="${ids.site}"] [data-agent-memory-doc]`)
  await expect(doc).toBeVisible({ timeout: 30_000 })
  await expect(doc).toContainText(`${a.name}’s memory`)
  await expect(block.locator(`[data-agent-memory-row="${ids.next}"] [data-agent-memory-none]`)).toBeVisible()

  if (process.env.SHOTS_DIR) {
    await block.scrollIntoViewIfNeeded()
    await page.mouse.move(800, 4)
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme })
      await page.waitForTimeout(300)
      await page.screenshot({ path: `${process.env.SHOTS_DIR}/agent-memory-${scheme}.png` })
    }
    await page.emulateMedia({ colorScheme: 'light' })
  }

  // It opens in Docs.
  await doc.click()
  await expect(page).toHaveURL(/\/files\/\d+/, { timeout: 30_000 })
  await expect(page.getByText('Read Linear’s changelog up to 4 Dec.', { exact: false })).toBeVisible({ timeout: 30_000 })
})

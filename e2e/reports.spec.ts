import { test, expect } from '@playwright/test'
import { drawnWhole, login } from './helpers.js'

/**
 * Reports. The path a manager walks: the row under
 * My Tasks, the dashboard drawn whole with its numbers, a tile pressed
 * through to its list and Back, a workload segment through to one person's
 * list, a day of the next two weeks through to its list and a task, and a
 * list's address reloaded; the page scrolled to its end inside the panel,
 * and the column at one x on the dashboard and on a short list. Who may open it and what is counted are the server's tests
 * (`reports.test.ts`).
 */
test('Reports: the numbers, a tile, a workload segment, a day, and back', async ({ page }) => {
  test.setTimeout(60_000)
  await login(page)
  const stamp = Date.now()

  /* An overdue task on me, one due tomorrow on nobody, both in Website. */
  const made = await page.evaluate(async (n) => {
    const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    const h = { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
    const me = (await (await fetch('/api/me', { headers: h })).json()) as { actor: { id: string }; workspace: { slug: string } }
    const projects = (await (await fetch('/api/projects', { headers: h })).json()) as { projects: { id: string; name: string }[] }
    const p = projects.projects.find((x) => x.name === 'Website')!
    const tomorrow = new Date(Date.now() + 86_400_000)
    const day = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`
    const ids: string[] = []
    for (const body of [
      { title: `Late report ${n}`, due_on: '2020-01-02', assignee_ids: [me.actor.id] },
      { title: `Nobody's report ${n}`, due_on: day },
    ]) {
      const t = await fetch(`/api/projects/${p.id}/tasks`, { method: 'POST', headers: h, body: JSON.stringify(body) })
      if (!t.ok) return { error: `task ${t.status}` }
      ids.push(((await t.json()) as { id: string }).id)
    }
    return { me: me.actor.id, ws: me.workspace.slug, late: ids[0]!, soon: ids[1]!, day }
  }, stamp)
  expect(made, JSON.stringify(made)).toHaveProperty('me')
  const { me, ws, day } = made as { me: string; ws: string; late: string; soon: string; day: string }

  /* The row right under My Tasks, opened whole, with its numbers in it. */
  const door = page.getByTestId('nav-reports')
  await expect(door).toBeVisible()
  await door.hover()
  await page.waitForTimeout(400)
  const heights = await drawnWhole(page, '[data-reports-dashboard]', () => door.click())
  expect(heights).toHaveLength(1)
  await expect(page).toHaveURL(new RegExp(`/${ws}/reports$`))
  // The owner reads every project, so there is no line saying it is a slice.
  await expect(page.locator('[data-reports-slice]')).toHaveCount(0)
  for (const tile of ['open', 'overdue', 'week', 'unassigned', 'done']) {
    await expect(page.locator(`[data-report-tile="${tile}"]`)).toBeVisible()
  }
  const overdueTile = page.locator('[data-report-tile="overdue"]')
  expect(Number(await overdueTile.getAttribute('data-count'))).toBeGreaterThanOrEqual(1)
  expect(Number(await page.locator('[data-report-tile="unassigned"]').getAttribute('data-count'))).toBeGreaterThanOrEqual(1)
  for (const card of ['workload', 'weeks', 'projects', 'next']) {
    await expect(page.locator(`[data-report-card="${card}"]`)).toBeVisible()
  }
  // Each chart says what it shows in a sentence over it; Projects' labels do.
  for (const card of ['weeks', 'next']) {
    await expect(page.locator(`[data-report-card="${card}"] [data-report-say]`)).not.toBeEmpty()
  }
  // A tile's second line is never cut: two lines are kept for it.
  for (const sub of await page.locator('[data-tile-sub]').all()) {
    expect(await sub.evaluate((el) => el.scrollHeight <= el.clientHeight + 1)).toBe(true)
  }

  /* Scrolled to its end, the page scrolls inside the panel, and the panel
     still reaches the window's foot: the window itself never scrolls. */
  const footGap = () =>
    page.evaluate(() => {
      const panel = document.querySelector('[data-reports]')!.closest('[data-panel]')!
      return { gap: Math.round(innerHeight - panel.getBoundingClientRect().bottom), window: document.scrollingElement!.scrollTop }
    })
  const atTop = await footGap()
  await page.locator('[data-reports]').evaluate((el) => el.scrollTo(0, el.scrollHeight))
  await page.mouse.wheel(0, 4000)
  const atEnd = await footGap()
  expect(atEnd).toEqual({ gap: atTop.gap, window: 0 })
  expect(atEnd.gap).toBeLessThanOrEqual(16)
  expect(await page.evaluate(() => document.scrollingElement!.scrollHeight <= innerHeight)).toBe(true)
  await page.locator('[data-reports]').evaluate((el) => el.scrollTo(0, 0))
  const column = () => page.locator('[data-report-numbers]').evaluate((el) => el.getBoundingClientRect().left)
  const dashboardX = await column()

  /* A tile: its list in place of the charts, drawn whole, the tile lit; Back to the charts. */
  const listed = await drawnWhole(page, '[data-reports-list="overdue"]', () => overdueTile.click())
  expect(listed).toHaveLength(1)
  await expect(page).toHaveURL(new RegExp(`/${ws}/reports\\?view=overdue$`))
  await expect(overdueTile).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('[data-reports-dashboard]')).toHaveCount(0)
  await expect(page.locator('[data-report-task]').filter({ hasText: `Late report ${stamp}` })).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL(new RegExp(`/${ws}/reports$`))
  await expect(page.locator('[data-reports-dashboard]')).toBeVisible()
  await expect(overdueTile).toHaveAttribute('aria-pressed', 'false')

  /* My overdue segment in Workload: the Overdue list, narrowed to me. */
  const workload = page.locator('[data-report-card="workload"]')
  const mine = workload.locator(`[data-workload-row="${me}"]`)
  if ((await mine.count()) === 0) await workload.locator('[data-report-more]').click()
  const segment = mine.locator('[data-part="overdue"]')
  await expect(segment).toBeVisible()
  expect(Number(await segment.getAttribute('data-count'))).toBeGreaterThanOrEqual(1)
  const narrowed = await drawnWhole(page, `[data-reports-list="overdue:${me}"]`, () => segment.click())
  expect(narrowed).toHaveLength(1)
  await expect(page).toHaveURL(new RegExp(`/${ws}/reports\\?view=overdue&who=${me}$`))
  await expect(page.locator(`[data-report-who="${me}"]`)).toBeVisible()
  const task = page.locator('[data-report-task]').filter({ hasText: `Late report ${stamp}` })
  await expect(task).toBeVisible()
  await expect(page.locator('[data-report-task]').filter({ hasText: `Nobody's report ${stamp}` })).toHaveCount(0)

  /* The list's address, reloaded: the same list, whole. */
  await page.reload()
  await expect(page.locator(`[data-reports-list="overdue:${me}"]`)).toBeVisible({ timeout: 15_000 })
  await expect(task).toBeVisible()

  /* Through to the task, and back to the list it came from. */
  await task.click()
  await expect(page).toHaveURL(new RegExp(`/${ws}/website/tasks/\\d+`))
  await expect(page.getByText(`Late report ${stamp}`).first()).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL(new RegExp(`/${ws}/reports\\?view=overdue&who=${me}$`))
  await expect(task).toBeVisible()

  /* Back to the charts, and tomorrow's column: what is due on it under
     the pointer, and a press opens the day's list at its own address. */
  await page.locator('[data-reports-close]').click()
  await expect(page).toHaveURL(new RegExp(`/${ws}/reports$`))
  const tomorrow = page.locator(`[data-day-open="${day}"]`)
  expect(Number(await page.locator(`[data-day="${day}"]`).getAttribute('data-count'))).toBeGreaterThanOrEqual(1)
  await tomorrow.hover()
  await expect(page.locator('[data-report-tip]')).toBeVisible()
  const dayList = await drawnWhole(page, '[data-reports-list="day"]', () => tomorrow.click())
  expect(dayList).toHaveLength(1)
  await expect(page).toHaveURL(new RegExp(`/${ws}/reports\\?view=day&on=${day}$`))
  const due = page.locator('[data-report-task]').filter({ hasText: `Nobody's report ${stamp}` })
  await expect(due).toBeVisible()
  // The column does not move sideways between the dashboard and a short list.
  expect(await column()).toBe(dashboardX)
  await page.reload()
  await expect(page.locator('[data-reports-list="day"]')).toBeVisible({ timeout: 15_000 })
  await due.click()
  await expect(page).toHaveURL(new RegExp(`/${ws}/website/tasks/\\d+`))
  await expect(page.getByText(`Nobody's report ${stamp}`).first()).toBeVisible()
})

/**
 * Handing work out. A task nobody has carried from
 * the queue onto a colleague's row is theirs, their bar grows, and ⌘Z puts
 * it back; a person's row opened into their tasks, drawn whole, at its own
 * address; a task carried from it onto somebody else's row moves to them;
 * and `a` on a task opens the assign menu with each person's load in it.
 * That the write is the task's own and refuses what it should is the
 * server's test (`reports.test.ts`).
 */
test('Reports: handing work out by dragging, ⌘Z, an opened row, and the a menu', async ({ page }) => {
  test.setTimeout(90_000)
  /* Tall enough for the people and the queue under them at once: a carry
     runs from one to the other. */
  await page.setViewportSize({ width: 1280, height: 1000 })
  await login(page)
  const stamp = Date.now()
  const made = await page.evaluate(async (n) => {
    const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    const h = { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
    const me = (await (await fetch('/api/me', { headers: h })).json()) as { actor: { id: string }; workspace: { slug: string } }
    const projects = (await (await fetch('/api/projects', { headers: h })).json()) as { projects: { id: string; name: string }[] }
    const p = projects.projects.find((x) => x.name === 'Website')!
    const members = (await (await fetch(`/api/projects/${p.id}/members`, { headers: h })).json()) as {
      members: { actor_id: string; agent?: boolean; joined?: boolean }[]
    }
    const other = members.members.find((m) => m.actor_id !== me.actor.id && !m.agent && m.joined !== false)
    if (!other) return { error: 'nobody else on Website' }
    const ids: string[] = []
    for (const body of [
      { title: `Queued ${n}`, due_on: '2020-01-03' },
      { title: `Mine ${n}`, due_on: '2020-01-04', assignee_ids: [me.actor.id] },
    ]) {
      const t = await fetch(`/api/projects/${p.id}/tasks`, { method: 'POST', headers: h, body: JSON.stringify(body) })
      if (!t.ok) return { error: `task ${t.status}` }
      ids.push(((await t.json()) as { id: string }).id)
    }
    return { me: me.actor.id, ws: me.workspace.slug, other: other.actor_id, queued: ids[0]!, mine: ids[1]! }
  }, stamp)
  expect(made, JSON.stringify(made)).toHaveProperty('me')
  const { me, ws, other, queued, mine } = made as { me: string; ws: string; other: string; queued: string; mine: string }
  const whoHas = (id: string) =>
    page.evaluate(async (task) => {
      const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
      const r = await fetch(`/api/tasks/${task}`, { headers: { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1' } })
      const b = (await r.json()) as { task?: { assignee_ids?: string[] }; assignee_ids?: string[] }
      return (b.task?.assignee_ids ?? b.assignee_ids ?? []).join(',')
    }, id)

  await page.goto(`/${ws}/reports`)
  await expect(page.locator('[data-reports-dashboard]')).toBeVisible({ timeout: 15_000 })
  const workload = page.locator('[data-report-card="workload"]')
  const row = (id: string) => workload.locator(`[data-workload-row="${id}"]`)
  if ((await row(other).count()) === 0 || (await row(me).count()) === 0) await workload.locator('[data-report-more]').click()
  const count = async (id: string) => Number(await row(id).locator('[data-workload-open-count]').getAttribute('data-workload-open-count'))
  const queue = page.locator('[data-hand-queue]')
  const inQueue = queue.locator(`[data-hand-task="${queued}"]`)
  // The oldest late first, so it is at the head of the queue.
  await expect(inQueue).toBeVisible()

  /* Carried by the mouse onto a colleague's row: the rows it may land on
     say so while it is carried, it is theirs on the server, their bar
     grows, and the queue lets it go. */
  const carry = async (from: ReturnType<typeof page.locator>, onto: ReturnType<typeof page.locator>) => {
    /* On the screen before it is pressed: a studio these tests ran in
       before holds their tasks too, and the queue can reach past the foot
       of the window, where a press lands on nothing. */
    await from.scrollIntoViewIfNeeded()
    const a = (await from.locator('[data-open-task]').boundingBox())!
    const b = (await onto.boundingBox())!
    await page.mouse.move(a.x + 8, a.y + a.height / 2)
    await page.mouse.down()
    for (let i = 1; i <= 12; i++)
      await page.mouse.move(
        a.x + 8 + ((b.x + b.width / 2 - a.x - 8) * i) / 12,
        a.y + a.height / 2 + ((b.y + b.height / 2 - a.y - a.height / 2) * i) / 12,
      )
    await expect(onto).toHaveAttribute('data-drop', 'over')
    await page.mouse.up()
  }
  const before = await count(other)
  await carry(inQueue, row(other))
  await expect(inQueue).toHaveCount(0)
  await expect.poll(() => count(other)).toBe(before + 1)
  await expect.poll(() => whoHas(queued)).toBe(other)

  /* ⌘Z: another write putting it back on nobody. */
  await page.keyboard.press('ControlOrMeta+z')
  await expect(inQueue).toBeVisible()
  await expect.poll(() => count(other)).toBe(before)
  await expect.poll(() => whoHas(queued)).toBe('')

  /* My row opened into my tasks: drawn whole, at its own address. */
  const opened = await drawnWhole(page, `[data-workload-open="${me}"]`, () => row(me).locator('[data-workload-name]').click())
  expect(opened).toHaveLength(1)
  await expect(page).toHaveURL(new RegExp(`/${ws}/reports\\?person=${me}$`))
  const myTask = page.locator(`[data-workload-open="${me}"] [data-hand-task="${mine}"]`)
  await expect(myTask).toBeVisible()
  await page.reload()
  await expect(myTask).toBeVisible({ timeout: 15_000 })

  /* Carried from my row onto the colleague's: off me, on them. */
  const mineBefore = await count(me)
  const theirsBefore = await count(other)
  await carry(myTask, row(other))
  await expect(myTask).toHaveCount(0)
  await expect.poll(() => whoHas(mine)).toBe(other)
  await expect.poll(() => count(me)).toBe(mineBefore - 1)
  await expect.poll(() => count(other)).toBe(theirsBefore + 1)

  /* `a` on a task in the queue: the assign menu, with how much is on each. */
  await inQueue.locator('[data-open-task]').focus()
  await page.keyboard.press('a')
  const menu = page.locator('[data-who-menu]')
  await expect(menu).toBeVisible()
  await expect(menu.locator(`[data-who-pick="${other}"] [data-who-load]`)).toHaveText(/\d+/)
  await page.keyboard.press('Escape')
  await expect(menu).toHaveCount(0)
  // And back to me, so the fixture is as it was.
  await page.keyboard.press('ControlOrMeta+z')
  await expect.poll(() => whoHas(mine)).toBe(me)
})

/*
 * The queue found by words and narrowed to a project — asked of the server,
 * so a task past the first hundred is found too — and a task carried over a
 * person and back, let go of over nothing, stays nobody's
 * (`reports.md`, "Finding one in the queue").
 */
test('Reports: the queue searched and narrowed to a project, and a carry given up on', async ({ page }) => {
  test.setTimeout(90_000)
  /* Tall enough for the people and the queue under them at once: a carry
     runs from one to the other. */
  await page.setViewportSize({ width: 1280, height: 1000 })
  await login(page)
  const stamp = Date.now()
  const made = await page.evaluate(async (n) => {
    const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    const h = { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
    const me = (await (await fetch('/api/me', { headers: h })).json()) as { actor: { id: string }; workspace: { slug: string } }
    const projects = (await (await fetch('/api/projects', { headers: h })).json()) as { projects: { id: string; name: string }[] }
    const web = projects.projects.find((x) => x.name === 'Website')
    const elsewhere = projects.projects.find((x) => x.name !== 'Website')
    if (!web || !elsewhere) return { error: 'two projects wanted' }
    const ids: string[] = []
    for (const [p, title] of [
      [web.id, `Findable ${n}`],
      [elsewhere.id, `Findable elsewhere ${n}`],
    ] as const) {
      const t = await fetch(`/api/projects/${p}/tasks`, {
        method: 'POST',
        headers: h,
        body: JSON.stringify({ title, due_on: '2020-01-02' }),
      })
      if (!t.ok) return { error: `task ${t.status}` }
      ids.push(((await t.json()) as { id: string }).id)
    }
    return { me: me.actor.id, ws: me.workspace.slug, web: web.id, here: ids[0]!, there: ids[1]! }
  }, stamp)
  expect(made, JSON.stringify(made)).toHaveProperty('me')
  const { me, ws, web, here, there } = made as { me: string; ws: string; web: string; here: string; there: string }
  const whoHas = (id: string) =>
    page.evaluate(async (task) => {
      const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
      const r = await fetch(`/api/tasks/${task}`, { headers: { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1' } })
      const b = (await r.json()) as { task?: { assignee_ids?: string[] }; assignee_ids?: string[] }
      return (b.task?.assignee_ids ?? b.assignee_ids ?? []).join(',')
    }, id)

  await page.goto(`/${ws}/reports`)
  await expect(page.locator('[data-reports-dashboard]')).toBeVisible({ timeout: 15_000 })
  const queue = page.locator('[data-hand-queue]')
  const task = (id: string) => queue.locator(`[data-hand-task="${id}"]`)

  /* Show all shows as many as the head counts — past the first page of a
     hundred, which it once showed under "Show all 100" over 121. A project
     of its own with a hundred and five nobody has, put away at the end. */
  const crowd = await page.evaluate(async (n) => {
    const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    const h = { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
    const made = await fetch('/api/projects', { method: 'POST', headers: h, body: JSON.stringify({ name: `Crowded ${n}` }) })
    if (!made.ok) return null
    const id = ((await made.json()) as { id: string }).id
    for (let i = 0; i < 105; i += 15)
      await Promise.all(
        Array.from({ length: Math.min(15, 105 - i) }, (_, k) =>
          fetch(`/api/projects/${id}/tasks`, { method: 'POST', headers: h, body: JSON.stringify({ title: `Crowd ${i + k} ${n}` }) }),
        ),
      )
    return id
  }, stamp)
  expect(crowd).toBeTruthy()
  /* Put away whatever happens below: a crowd left behind by a failed try is
     in the next test's queue in this studio, and in the retry's count. */
  try {
    await page.reload()
    await expect(queue).toBeVisible({ timeout: 15_000 })
    const more = page.locator('[data-report-card="queue"] [data-report-more]')
    /* The screen opens on what it showed last and the answer replaces it in
       place, so the head is read once it has the crowd in it. */
    const headNow = async () => Number(await page.locator('[data-report-card="queue"] h2 span').nth(1).textContent())
    await expect.poll(headNow, { timeout: 15_000 }).toBeGreaterThan(105)
    const head = await headNow()
    await expect(more).toHaveText(`Show all ${head}`)
    await more.click()
    await expect(queue.locator('[data-hand-task]')).toHaveCount(Math.min(head, 600), { timeout: 15_000 })
    await more.click()
  } finally {
    await page.evaluate(async (id) => {
      const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
      await fetch(`/api/projects/${id}`, { method: 'DELETE', headers: { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1' } })
    }, crowd)
  }

  /* Words: the two made, and nothing else. */
  await page.getByTestId('queue-find').click()
  await page.getByTestId('queue-find-field').fill(`Findable`)
  await page.getByTestId('queue-find-field').fill(`${stamp}`)
  await expect(task(here)).toBeVisible()
  await expect(task(there)).toBeVisible()
  await expect(queue.locator('[data-hand-task]')).toHaveCount(2)

  /* One project: Website's alone, and back to all of them. */
  await page.getByTestId('queue-project').click()
  await page.locator(`[data-project-menu] [data-project-option="${web}"]`).click()
  await expect(task(there)).toHaveCount(0)
  await expect(task(here)).toBeVisible()
  await page.getByTestId('queue-project').click()
  await page.locator('[data-project-menu] [data-project-option=""]').click()
  await expect(task(there)).toBeVisible()

  /* Words nothing has: said so. */
  await page.getByTestId('queue-find-field').fill(`nothing has this ${stamp}`)
  await expect(page.locator('[data-queue-none]')).toBeVisible()
  await page.getByTestId('queue-find-field').fill(`${stamp}`)
  await expect(task(here)).toBeVisible()

  /* Carried over my row, and back over the queue: let go there, it is
     still nobody's. */
  const workload = page.locator('[data-report-card="workload"]')
  const row = workload.locator(`[data-workload-row="${me}"]`)
  if ((await row.count()) === 0) await workload.locator('[data-report-more]').click()
  await task(here).scrollIntoViewIfNeeded()
  const a = (await task(here).locator('[data-open-task]').boundingBox())!
  const b = (await row.boundingBox())!
  await page.mouse.move(a.x + 8, a.y + a.height / 2)
  await page.mouse.down()
  for (let i = 1; i <= 12; i++)
    await page.mouse.move(
      a.x + 8 + ((b.x + b.width / 2 - a.x - 8) * i) / 12,
      a.y + a.height / 2 + ((b.y + b.height / 2 - a.y - a.height / 2) * i) / 12,
    )
  await expect(row).toHaveAttribute('data-drop', 'over')
  for (let i = 1; i <= 12; i++)
    await page.mouse.move(
      b.x + b.width / 2 + ((a.x + 8 - b.x - b.width / 2) * i) / 12,
      b.y + b.height / 2 + ((a.y + a.height / 2 - b.y - b.height / 2) * i) / 12,
    )
  await expect(row).not.toHaveAttribute('data-drop', 'over')
  await page.mouse.up()
  await expect(task(here)).toBeVisible()
  await page.waitForTimeout(500)
  expect(await whoHas(here)).toBe('')
})

/* The three groups fold at their names, as My Tasks' Stats does, and stay
   folded on this device; folded, the numbers keep a line beside the name. */
test('Reports: the groups fold and open at their names, and stay as they were left', async ({ page }) => {
  await login(page)
  const ws = await page.evaluate(async () => {
    const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    const me = await fetch('/api/me', { headers: { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1' } })
    return ((await me.json()) as { workspace: { slug: string } }).workspace.slug
  })
  await page.goto(`/${ws}/reports`)
  await expect(page.locator('[data-reports-dashboard]')).toBeVisible({ timeout: 15_000 })
  const head = (id: string) => page.getByTestId(`lane-fold-${id}`)
  for (const id of ['numbers', 'people', 'charts']) await expect(head(id)).toHaveAttribute('aria-expanded', 'true')

  await head('numbers').click()
  await expect(head('numbers')).toHaveAttribute('aria-expanded', 'false')
  await expect(head('numbers')).toContainText('Open ')
  await expect(page.locator('[data-report-tile="open"]')).not.toBeInViewport()
  await head('charts').click()
  await expect(head('charts')).toHaveAttribute('aria-expanded', 'false')

  await page.reload()
  await expect(head('numbers')).toHaveAttribute('aria-expanded', 'false', { timeout: 15_000 })
  await expect(head('charts')).toHaveAttribute('aria-expanded', 'false')
  await expect(head('people')).toHaveAttribute('aria-expanded', 'true')

  await head('numbers').click()
  await head('charts').click()
  await expect(page.locator('[data-report-tile="open"]')).toBeVisible()
  await expect(head('charts')).toHaveAttribute('aria-expanded', 'true')
})

/* Who is not offered it — a member the owner keeps the Members screen from —
   is walked in `stage5.spec.ts`, beside the Members screen's own door. */

/* The palette offers the door the column does, from the same answer. */
test('Reports from the palette', async ({ page }) => {
  await login(page)
  await page.keyboard.press('ControlOrMeta+k')
  await page.getByTestId('palette-input').fill('Reports')
  const row = page.getByTestId('palette-row').filter({ hasText: 'Reports' }).first()
  await expect(row).toBeVisible()
  await row.click()
  await expect(page).toHaveURL(/\/reports$/)
  await expect(page.locator('[data-reports-dashboard]')).toBeVisible({ timeout: 15_000 })
})

/*
 * The Reports page switch on a person's page — `docs/specs/member-rights.md`.
 * The owner turns it off for one member: their row in the column and the
 * address go, and People & Agents stays; turned on again, both are back.
 */
test('the owner turns Reports off for one person, and their row and address go', async ({ page, browser }) => {
  test.setTimeout(90_000)
  await login(page)
  await page.goto('/')
  const stamp = Date.now()
  /* A workspace of its own, so nothing is turned under the rest of the suite. */
  const made = await page.evaluate(async (n) => {
    const s = JSON.parse(localStorage.getItem('session') ?? 'null') as { access_token: string }
    const ask = (path: string, token: string, body?: unknown, method?: string) =>
      fetch(path, {
        method: method ?? (body === undefined ? 'GET' : 'POST'),
        headers: { authorization: `Bearer ${token}`, 'x-api-version': '1', 'content-type': 'application/json' },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      }).then((r) => r.json())
    const ws = await ask('/api/workspaces', s.access_token, { name: `Ledger ${n}` })
    const me = await ask('/api/me', ws.access_token)
    const into = (await ask('/api/invites', ws.access_token, { rights: [] })).token as string
    return { session: ws, slug: me.workspace.slug as string, into }
  }, stamp)

  const them = await (await browser.newContext()).newPage()
  await them.goto(`/invite/${made.into}`)
  await them.getByTestId('join-name').fill(`Kit ${stamp}`)
  await them.getByTestId('join-email').fill(`kit${stamp}@example.com`)
  await them.getByTestId('join-password').fill('correct-horse-battery-staple')
  await them.getByTestId('join').click()
  await expect(them.getByTestId('nav-my')).toBeVisible({ timeout: 20_000 })
  // Nothing said yet: the Members screen's switch, open by default, opens Reports too.
  await expect(them.getByTestId('nav-reports')).toBeVisible()
  const theirs = await them.evaluate(async () => {
    const s = JSON.parse(localStorage.getItem('session') ?? 'null') as { access_token: string }
    const r = await fetch('/api/me', { headers: { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1' } })
    return ((await r.json()) as { actor: { id: string } }).actor.id
  })

  /* The owner, on Kit's page: the switch reads the answer, and moves on the press. */
  await page.evaluate((s) => localStorage.setItem('session', JSON.stringify(s)), made.session)
  await page.goto(`/${made.slug}/members/${theirs}`)
  const reports = page.getByTestId('may-see-reports')
  await expect(reports).toHaveAttribute('aria-pressed', 'true', { timeout: 15_000 })
  await expect(page.locator('[data-may-people]')).toContainText('Reports page')
  const saved = page.waitForResponse((r) => r.url().includes(`/api/people/${theirs}`) && r.request().method() === 'PATCH')
  await reports.click()
  expect((await saved).status()).toBe(200)
  await expect(reports).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('[data-may-people]')).toContainText('Can’t open Reports.')
  // People & Agents was not what was said.
  await expect(page.getByTestId('may-see-members')).toHaveAttribute('aria-pressed', 'true')

  /* Kit: no row, and the address is the nothing a wrong one gets. People & Agents stays. */
  await them.goto(`/${made.slug}`)
  await expect(them.getByTestId('nav-my')).toBeVisible({ timeout: 15_000 })
  await expect(them.getByTestId('nav-reports')).toHaveCount(0)
  await expect(them.getByTestId('nav-members')).toBeVisible()
  await them.goto(`/${made.slug}/reports`)
  await expect(them.locator('[data-reports-closed]')).toBeVisible({ timeout: 15_000 })

  /* On again, and it stays after a reload of the owner's page. */
  await page.reload()
  await expect(page.getByTestId('may-see-reports')).toHaveAttribute('aria-pressed', 'false', { timeout: 15_000 })
  const again = page.waitForResponse((r) => r.url().includes(`/api/people/${theirs}`) && r.request().method() === 'PATCH')
  await page.getByTestId('may-see-reports').click()
  await again
  await them.goto(`/${made.slug}/reports`)
  await expect(them.locator('[data-reports-dashboard]')).toBeVisible({ timeout: 15_000 })
  await expect(them.getByTestId('nav-reports')).toBeVisible()
  await them.context().close()
})

/*
 * A client. The owner marks one member as a
 * client on their page: People & Agents says so beside the name, and
 * their row leaves Reports' workload; said back, the row returns.
 */
test('the owner marks somebody a client, who leaves the workload and is marked on People & Agents', async ({ page, browser }) => {
  test.setTimeout(90_000)
  await login(page)
  await page.goto('/')
  const stamp = Date.now()
  /* A workspace of its own, so nobody else's Reports changes under the suite. */
  const made = await page.evaluate(async (n) => {
    const s = JSON.parse(localStorage.getItem('session') ?? 'null') as { access_token: string }
    const ask = (path: string, token: string, body?: unknown) =>
      fetch(path, {
        method: body === undefined ? 'GET' : 'POST',
        headers: { authorization: `Bearer ${token}`, 'x-api-version': '1', 'content-type': 'application/json' },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      }).then((r) => r.json())
    const ws = await ask('/api/workspaces', s.access_token, { name: `Studio ${n}` })
    const me = await ask('/api/me', ws.access_token)
    const into = (await ask('/api/invites', ws.access_token, { rights: [] })).token as string
    return { session: ws, slug: me.workspace.slug as string, into }
  }, stamp)

  const them = await (await browser.newContext()).newPage()
  await them.goto(`/invite/${made.into}`)
  await them.getByTestId('join-name').fill(`Dana ${stamp}`)
  await them.getByTestId('join-email').fill(`dana${stamp}@example.com`)
  await them.getByTestId('join-password').fill('correct-horse-battery-staple')
  await them.getByTestId('join').click()
  await expect(them.getByTestId('nav-my')).toBeVisible({ timeout: 20_000 })
  const theirs = await them.evaluate(async () => {
    const s = JSON.parse(localStorage.getItem('session') ?? 'null') as { access_token: string }
    const r = await fetch('/api/me', { headers: { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1' } })
    return ((await r.json()) as { actor: { id: string } }).actor.id
  })
  await them.context().close()

  await page.evaluate((s) => localStorage.setItem('session', JSON.stringify(s)), made.session)
  await page.goto(`/${made.slug}/reports`)
  await expect(page.locator(`[data-workload-row="${theirs}"]`)).toBeVisible({ timeout: 15_000 })

  /* On Dana's page: off until the owner says so, and on with a press. */
  await page.goto(`/${made.slug}/members/${theirs}`)
  const client = page.getByTestId('person-client')
  await expect(client).toHaveAttribute('aria-pressed', 'false', { timeout: 15_000 })
  await expect(page.locator('[data-may-people]')).toContainText('Shown in Reports with the team.')
  const saved = page.waitForResponse((r) => r.url().includes(`/api/people/${theirs}`) && r.request().method() === 'PATCH')
  await client.click()
  expect((await saved).status()).toBe(200)
  await expect(client).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('[data-may-people]')).toContainText('Not shown in Reports. Can still be assigned tasks.')
  // Marked beside the name on People & Agents.
  await expect(page.locator(`[data-actor="${theirs}"]`)).toContainText('Client')

  /* Reports reads the team: no row for Dana. */
  await page.goto(`/${made.slug}/reports`)
  await expect(page.locator('[data-reports-dashboard]')).toBeVisible({ timeout: 15_000 })
  await expect(page.locator(`[data-workload-row="${theirs}"]`)).toHaveCount(0)

  /* Said back, the row returns. */
  await page.goto(`/${made.slug}/members/${theirs}`)
  await expect(page.getByTestId('person-client')).toHaveAttribute('aria-pressed', 'true', { timeout: 15_000 })
  const again = page.waitForResponse((r) => r.url().includes(`/api/people/${theirs}`) && r.request().method() === 'PATCH')
  await page.getByTestId('person-client').click()
  await again
  await page.goto(`/${made.slug}/reports`)
  await expect(page.locator(`[data-workload-row="${theirs}"]`)).toBeVisible({ timeout: 15_000 })
})

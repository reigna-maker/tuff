import { test, expect, type Page } from '@playwright/test'
import { login, drawnWhole, viewAnswers } from './helpers.js'

/**
 * The calendar. A fourth drawing after the
 * timeline: a project's tasks on the days they are on, six weeks of a
 * month or one week, the undated in a tray beside it. A drag moves a
 * task's dates in one request and ⌘Z puts them back; a task carried from
 * the tray onto a day is due that day; a day with more than its cell holds
 * says *+N more* and opens its list; the arrows walk the days and Enter
 * opens a task. On a phone it is a list by day, and My Tasks has the same
 * calendar across every project.
 * `CALENDAR_SHOTS` names a folder to keep pictures in.
 */
const SHOTS = process.env.CALENDAR_SHOTS

type T = { id: string; number: number; title: string }
type Staged = {
  ws: string
  slug: string
  project: string
  me: string
  today: string
  tasks: Record<'brief' | 'launch' | 'loose' | 'solo' | 'weekly' | 'mine' | 'homepage' | 'copy', T>
  busy: string
  crowd: T[]
}

/** Where a day falls in a week that starts on Monday, as the project's
    does by default: Monday 0 … Sunday 6. */
function weekdayOf(iso: string): number {
  return (new Date(`${iso}T12:00:00`).getDay() + 6) % 7
}

/** A day so many days from today on this machine's calendar, as `YYYY-MM-DD`. */
function plus(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/** A project of its own with a month of work in it: spans, deadlines, a repeat, a crowded day, and two with no date. */
async function stage(page: Page, n: number): Promise<Staged> {
  const ws = new URL(page.url()).pathname.split('/')[1]!
  const made = await page.evaluate(async (n) => {
    const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    const h = { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
    const day = (by: number) => {
      const d = new Date()
      d.setDate(d.getDate() + by)
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    }
    const me = ((await (await fetch('/api/me', { headers: h })).json()) as { actor: { id: string } }).actor.id
    const p = (await (
      await fetch('/api/projects', { method: 'POST', headers: h, body: JSON.stringify({ name: `Calendar ${n}` }) })
    ).json()) as {
      id: string
      slug: string
    }
    /* These are about the tasks on days: Show is Both here, as somebody who
       chose it keeps it — Events is the tab's first answer (`calendar.md`, "Show"). */
    localStorage.setItem(`calendar-show:${p.id}`, 'both')
    const { lists } = (await (await fetch(`/api/projects/${p.id}/lists`, { headers: h })).json()) as {
      lists: { id: string; icon: string }[]
    }
    const doing = lists.find((l) => l.icon === 'doing')?.id
    const done = lists.find((l) => l.icon === 'done')?.id
    const review = lists.find((l) => l.icon === 'review')?.id
    const make = async (title: string, more: Record<string, unknown>) => {
      const r = await fetch(`/api/projects/${p.id}/tasks`, { method: 'POST', headers: h, body: JSON.stringify({ title, ...more }) })
      const { id, number } = (await r.json()) as { id: string; number: number }
      return { id, number, title }
    }
    /* A month of an agency's work: some of it spans days, some is due on one. */
    const brief = await make(`Write the brief ${n}`, { starts_on: day(1), due_on: day(3), ...(doing ? { list_id: doing } : {}) })
    const launch = await make(`Launch the site ${n}`, { due_on: day(2) })
    await make('Kick-off with the client', { due_on: day(-6), ...(done ? { list_id: done } : {}) })
    await make('Moodboard', { starts_on: day(-5), due_on: day(-2), ...(done ? { list_id: done } : {}) })
    /* Some of it on the one signed in, for My Tasks. */
    const onMe = { assignee_ids: [me] }
    const homepage = await make('Homepage design', { starts_on: day(4), due_on: day(9), ...onMe, ...(doing ? { list_id: doing } : {}) })
    const copy = await make('Copy review', { starts_on: day(12), due_on: day(14), ...onMe, ...(review ? { list_id: review } : {}) })
    await make('Send the invoice', { due_on: day(-1) })
    await make('Photo shoot', { starts_on: day(15), due_on: day(16), ...onMe })
    await make('Newsletter', { due_on: day(18), ...onMe })
    await make('Analytics set-up', { starts_on: day(19), due_on: day(23), ...onMe, ...(doing ? { list_id: doing } : {}) })
    await make('Quarterly report', { due_on: day(25) })
    const solo = await make(`Call the printer ${n}`, { due_on: day(11) })
    /* Due on a day whose next repeat falls clear of the crowded day. */
    const weekly = await make(`Weekly status ${n}`, { due_on: day(6), repeat: { every: 'week' } })
    const mine = await make(`Mine to do ${n}`, { due_on: day(10), assignee_ids: [me] })
    /* A crowded day, more than its cell holds. */
    const crowd = []
    for (let i = 1; i <= 6; i++) crowd.push(await make(`Banner ${i} ${n}`, { due_on: day(8) }))
    const loose = await make(`Pick a name ${n}`, {})
    await make('Find a venue', {})
    return {
      slug: p.slug,
      project: p.id,
      me,
      today: day(0),
      busy: day(8),
      crowd,
      tasks: { brief, launch, loose, solo, weekly, mine, homepage, copy },
    }
  }, n)
  return { ws, ...made }
}

/** A task's two dates as the server has them. */
async function datesOf(page: Page, id: string): Promise<{ starts_on: string | null; due_on: string | null }> {
  return page.evaluate(async (id) => {
    const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    const r = await fetch(`/api/tasks/${id}`, { headers: { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1' } })
    const { task } = (await r.json()) as { task: { starts_on: string | null; due_on: string | null } }
    return { starts_on: task.starts_on, due_on: task.due_on }
  }, id)
}

/** The middle of a day's cell. */
async function cellAt(page: Page, iso: string): Promise<{ x: number; y: number }> {
  const cell = page.locator(`[data-cal-day="${iso}"]`)
  await cell.scrollIntoViewIfNeeded()
  const b = (await cell.boundingBox())!
  return { x: b.x + b.width / 2, y: b.y + b.height - 12 }
}

/** Carry from one point to another by the pointer, in steps. */
async function carry(page: Page, from: { x: number; y: number }, to: { x: number; y: number }, hold?: () => Promise<void>) {
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(from.x + 10, from.y + 4, { steps: 2 })
  await page.mouse.move(to.x, to.y, { steps: 12 })
  if (hold) await hold()
  await page.mouse.up()
}

test('the calendar opens whole on this month; a drag moves both dates in one request, ⌘Z puts them back, and the tray gives a day', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await login(page)
  const s = await stage(page, Date.now())
  const { brief, loose, weekly } = s.tasks

  /* Opened by its tab, second after Tasks, whole: the grid's height never changes once drawn. */
  await page.goto(`/${s.ws}/${s.slug}/tasks`)
  await expect(page.getByTestId('tool-calendar')).toBeVisible()
  const heights = await drawnWhole(page, '[data-calendar-grid]', async () => {
    await page.getByTestId('tool-calendar').click()
  })
  expect(heights.length, `drawn in pieces: ${heights.join(' → ')}`).toBe(1)
  await expect(page).toHaveURL(new RegExp(`/${s.slug}/calendar$`))

  /* Six weeks, today among them on Apple's red mark — its number, white on
     the system red, round, 24 across; a span is a bar, a due date alone a diamond. */
  await expect.poll(() => weeksInView(page)).toBe(6)
  await expect(page.locator(`[data-cal-day="${s.today}"][data-today]`)).toBeVisible()
  const mark = page.locator(`[data-cal-day="${s.today}"] [data-today-mark]`)
  await expect(mark).toHaveText(String(Number(s.today.slice(8))))
  const looks = await mark.evaluate((el) => {
    const cs = getComputedStyle(el)
    const red = getComputedStyle(document.documentElement).getPropertyValue('--today').trim()
    const probe = document.createElement('span')
    probe.style.color = red
    document.body.append(probe)
    const want = getComputedStyle(probe).color
    probe.remove()
    const r = el.getBoundingClientRect()
    return { bg: cs.backgroundColor, want, fg: cs.color, w: r.width, h: r.height, radius: cs.borderRadius }
  })
  expect(looks.bg).toBe(looks.want)
  expect(['rgb(255, 59, 48)', 'rgb(255, 69, 58)']).toContain(looks.bg)
  expect(looks.fg).toBe('rgb(255, 255, 255)')
  expect([looks.w, looks.h]).toEqual([24, 24])
  /* Only today wears it. */
  await expect(page.locator('[data-today-mark]')).toHaveCount(1)
  await expect(page.locator(`[data-cal-task="${brief.id}"]`).first()).toHaveAttribute('data-kind', 'bar')
  await expect(page.locator(`[data-cal-task="${s.tasks.launch.id}"]`)).toHaveAttribute('data-kind', 'diamond')
  /* No late mark: a task left of today says it. */
  await expect(page.locator('[data-overdue]')).toHaveCount(0)
  /* A weekly task's next repeat is drawn faintly, once, and is not a task. */
  await expect(page.locator(`[data-cal-repeat^="${weekly.id}~"]`)).toHaveCount(1)
  await expect(page.locator(`[data-cal-repeat^="${weekly.id}~"]`).first()).toBeVisible()
  await expect(page.locator(`[data-cal-repeat^="${weekly.id}~"]`).first()).toHaveCSS('pointer-events', 'none')
  /* Repeats off in the View panel: no faint repeat; on again, back. */
  await viewAnswers(page, true)
  await page.getByTestId('shows-repeats').click()
  await expect(page.locator(`[data-cal-repeat^="${weekly.id}~"]`)).toHaveCount(0)
  await page.getByTestId('shows-repeats').click()
  await expect(page.locator(`[data-cal-repeat^="${weekly.id}~"]`)).toHaveCount(1)
  await viewAnswers(page, false)
  /* The undated are in the tray. */
  await expect(page.locator(`[data-cal-tray-task="${loose.id}"]`)).toBeVisible()

  /* The bar carried two days on: both dates, one request. */
  const sent: string[] = []
  page.on('request', (r) => {
    if (r.method() === 'PATCH' && r.url().includes('/api/tasks/')) sent.push(r.postData() ?? '')
  })
  const bar = page.locator(`[data-cal-task="${brief.id}"]`).first()
  const b = (await bar.boundingBox())!
  const start = { x: b.x + 12, y: b.y + b.height / 2 }
  const target = await cellAt(page, plus(s.today, 3))
  await carry(page, start, target, async () => {
    await expect(page.getByTestId('calendar-said')).toContainText('→')
    await expect(page.locator(`[data-cal-day="${plus(s.today, 3)}"][data-landing]`)).toBeVisible()
  })
  await expect.poll(() => datesOf(page, brief.id)).toEqual({ starts_on: plus(s.today, 3), due_on: plus(s.today, 5) })
  expect(sent.length).toBe(1)
  expect(JSON.parse(sent[0]!)).toEqual({ starts_on: plus(s.today, 3), due_on: plus(s.today, 5) })
  await expect(page.locator(`[data-cal-task="${brief.id}"]`).first()).toHaveAttribute('data-from', plus(s.today, 3))

  /* ⌘Z puts both back, with another request. */
  await page.keyboard.press('ControlOrMeta+z')
  await expect.poll(() => datesOf(page, brief.id)).toEqual({ starts_on: plus(s.today, 1), due_on: plus(s.today, 3) })
  await expect(page.locator(`[data-cal-task="${brief.id}"]`).first()).toHaveAttribute('data-from', plus(s.today, 1))

  /* From the tray onto a day: due that day, alone; ⌘Z takes it back to the tray. */
  const row = (await page.locator(`[data-cal-tray-task="${loose.id}"]`).boundingBox())!
  const onto = await cellAt(page, plus(s.today, 5))
  await carry(page, { x: row.x + 40, y: row.y + row.height / 2 }, onto)
  await expect.poll(() => datesOf(page, loose.id)).toEqual({ starts_on: null, due_on: plus(s.today, 5) })
  expect(JSON.parse(sent[sent.length - 1]!)).toEqual({ due_on: plus(s.today, 5) })
  await expect(page.locator(`[data-cal-tray-task="${loose.id}"]`)).toHaveCount(0)
  await expect(page.locator(`[data-cal-task="${loose.id}"]`)).toBeVisible()
  await page.keyboard.press('ControlOrMeta+z')
  await expect.poll(() => datesOf(page, loose.id)).toEqual({ starts_on: null, due_on: null })
  await expect(page.locator(`[data-cal-tray-task="${loose.id}"]`)).toBeVisible()

  /* A right-click takes the dates off: the task goes to the tray. */
  await page.locator(`[data-cal-task="${s.tasks.launch.id}"]`).click({ button: 'right' })
  await page.getByTestId('timeline-clear-dates').click()
  await expect.poll(() => datesOf(page, s.tasks.launch.id)).toEqual({ starts_on: null, due_on: null })
  await expect(page.locator(`[data-cal-tray-task="${s.tasks.launch.id}"]`)).toBeVisible()
})

test('the Calendar is a tab, third after Tasks and Chat: its key is 3, and an old ?view=calendar settles on it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await login(page)
  const s = await stage(page, Date.now())
  await page.goto(`/${s.ws}/${s.slug}/tasks`)
  await expect(page.getByTestId('tool-calendar')).toBeVisible()
  /* Its place: Tasks, Chat, Calendar, Files, Announcements, then Activity and Settings. */
  const order = await page.locator('[data-tools-column] [data-tool]').evaluateAll((els) => els.map((e) => e.getAttribute('data-tool')))
  expect(order.slice(0, 5)).toEqual(['tasks', 'messages', 'calendar', 'files', 'posts'])
  /* The Tasks tab draws List, Board and Timeline, and no calendar. */
  await expect(page.getByTestId('view-list-mode')).toBeVisible()
  await expect(page.getByTestId('view-calendar')).toHaveCount(0)
  /* 3 opens it, 1 goes back to Tasks. */
  await page.locator('body').click({ position: { x: 5, y: 500 } })
  await page.keyboard.press('3')
  await expect(page).toHaveURL(new RegExp(`/${s.slug}/calendar$`))
  await expect(page.locator('[data-calendar-grid]')).toBeVisible()
  await page.keyboard.press('1')
  await expect(page).toHaveURL(new RegExp(`/${s.slug}/tasks`))
  /* A link from before settles on the tab, in place. */
  await page.goto(`/${s.ws}/${s.slug}/tasks?view=calendar`)
  await expect(page).toHaveURL(new RegExp(`/${s.slug}/calendar$`))
  await expect(page.locator('[data-calendar-grid]')).toBeVisible()
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/calendar-tab.png` })
})

test('Month and Week; a crowded day says +N more and opens its list; the arrows walk the days and Enter opens a task', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await login(page)
  const s = await stage(page, Date.now())
  await page.goto(`/${s.ws}/${s.slug}/calendar`)
  await expect.poll(() => weeksInView(page)).toBe(6)
  if (SHOTS) {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.waitForTimeout(300)
    await page.screenshot({ path: `${SHOTS}/calendar-month-dark.png` })
    await page.emulateMedia({ colorScheme: 'light' })
    await page.waitForTimeout(300)
    await page.screenshot({ path: `${SHOTS}/calendar-month-light.png` })
  }

  /* The crowded day: some of its tasks, and +N more for the rest. */
  const more = page.locator(`[data-cal-more="${s.busy}"]`)
  await expect(more).toBeVisible()
  const cell = page.locator(`[data-cal-day="${s.busy}"]`)
  const before = (await cell.boundingBox())!
  /* Seven tasks are on it: the six banners and the homepage's span. The
     number is those of them its week does not draw. */
  const drawn = await page.locator('[data-cal-week]').evaluateAll(
    (weeks, day) =>
      weeks
        .filter((w) => w.querySelector(`[data-cal-day="${day}"]`))
        .flatMap((w) => [...w.querySelectorAll('[data-cal-task]')])
        .filter((e) => e.getAttribute('data-from')! <= day && e.getAttribute('data-to')! >= day).length,
    s.busy,
  )
  await expect(more).toHaveText(`+${7 - drawn} more`)
  /* Pressed, the day's list opens over the cell with every one of them, and the cell keeps its size. */
  await more.click()
  const list = page.locator(`[data-cal-day-list="${s.busy}"]`)
  await expect(list).toBeVisible()
  for (const t of s.crowd) await expect(list.locator(`[data-cal-list-task="${t.id}"]`)).toBeVisible()
  const after = (await cell.boundingBox())!
  expect(after.height).toBe(before.height)
  expect(after.width).toBe(before.width)
  await page.keyboard.press('Escape')
  await expect(list).toHaveCount(0)

  /* Week: one row of seven whole days, every task of it drawn. */
  await viewAnswers(page, true)
  await page.getByTestId('calendar-week').click()
  await expect(page.locator('[data-calendar][data-scale="week"]')).toBeVisible()
  await expect(page.locator('[data-cal-week]')).toHaveCount(1)
  await expect(page.locator(`[data-cal-day="${s.today}"]`)).toBeVisible()
  await expect(page.locator('[data-cal-more]')).toHaveCount(0)
  if (SHOTS) {
    await viewAnswers(page, false)
    await page.getByTestId('calendar-next').click()
    await page.mouse.move(0, 0)
    await page.waitForTimeout(300)
    await page.screenshot({ path: `${SHOTS}/calendar-week.png` })
    await page.getByTestId('calendar-prev').click()
    await viewAnswers(page, true)
  }
  await page.getByTestId('calendar-month').click()
  await expect.poll(() => weeksInView(page)).toBe(6)
  /* ‹ › move a month, and Today brings this one back. */
  const title = await page.locator('[data-cal-title]').textContent()
  await page.getByTestId('calendar-next').click()
  await expect(page.locator('[data-cal-title]')).not.toHaveText(title!)
  await page.getByTestId('timeline-today').click()
  await expect(page.locator('[data-cal-title]')).toHaveText(title!)
  /* Status: one list picked shows its tasks alone, kept in the address;
     unpicked, every list again. */
  const doing = page.locator('[data-view-status="In Progress"]')
  await doing.click()
  await expect(page).toHaveURL(/[?&]status=/)
  await expect(page.locator(`[data-cal-task="${s.tasks.brief.id}"]`).first()).toBeVisible()
  await expect(page.locator(`[data-cal-task="${s.tasks.launch.id}"]`)).toHaveCount(0)
  await doing.click()
  await expect(page).not.toHaveURL(/[?&]status=/)
  await expect(page.locator(`[data-cal-task="${s.tasks.launch.id}"]`).first()).toBeVisible()
  await viewAnswers(page, false)

  /* The keys: the grid takes the focus, the arrows walk the days — down a
     week, on two days — and Enter opens the day's one task. */
  await page.locator('[data-calendar-grid]').focus()
  await page.keyboard.press('ArrowDown')
  await expect(page.locator(`[data-cal-day="${plus(s.today, 7)}"][data-cursor]`)).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator(`[data-cal-day="${plus(s.today, 9)}"][data-cursor]`)).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await expect(page.locator(`[data-cal-day="${plus(s.today, 11)}"][data-cursor]`)).toBeVisible()
  await page.keyboard.press('Enter')
  /* Over the Calendar, at its number there: closed, the calendar again. */
  await expect(page).toHaveURL(new RegExp(`/calendar/${s.tasks.solo.number}$`))
  await page.goBack()
  /* Back on the calendar, Enter on the crowded day opens its list, the arrows walk it, Enter opens one. */
  await expect(page.locator('[data-calendar-grid]')).toBeVisible()
  await page.locator('[data-calendar-grid]').focus()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowRight')
  await expect(page.locator(`[data-cal-day="${s.busy}"][data-cursor]`)).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(page.locator(`[data-cal-day-list="${s.busy}"]`)).toBeVisible()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/calendar\/\d+$/)
})

test('on a phone the calendar is a list by day, opened on today', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await login(page)
  const s = await stage(page, Date.now())
  await page.goto(`/${s.ws}/${s.slug}/calendar`)
  await expect(page.locator('[data-cal-phone]')).toBeVisible()
  /* No grid and no tray: days, each with its tasks. */
  await expect(page.locator('[data-calendar-grid]')).toHaveCount(0)
  await expect(page.locator('[data-cal-tray]')).toHaveCount(0)
  const day = page.locator(`[data-cal-phone-day="${s.busy}"]`)
  await expect(day).toBeVisible()
  for (const t of s.crowd) await expect(day.locator(`[data-cal-phone-task="${t.id}"]`)).toBeVisible()
  /* A span is listed once, on its first day, with its last beside it. */
  await expect(page.locator(`[data-cal-phone-task="${s.tasks.brief.id}"]`)).toHaveCount(1)
  await expect(page.locator(`[data-cal-phone-day="${plus(s.today, 1)}"] [data-cal-phone-task="${s.tasks.brief.id}"]`)).toContainText('→')
  /* Opened on today's day. */
  await expect(page.locator(`[data-cal-phone-day="${plus(s.today, 1)}"]`)).toBeInViewport()
  if (SHOTS) {
    await page.waitForTimeout(600)
    await page.screenshot({ path: `${SHOTS}/calendar-phone.png` })
  }
  /* A row opens its task. */
  await page.locator(`[data-cal-phone-task="${s.tasks.solo.id}"]`).click()
  await expect(page).toHaveURL(new RegExp(`/calendar/${s.tasks.solo.number}$`))
  await page.goto(`/${s.ws}/${s.slug}/calendar`)
  /* The round plus is on the tool's bar here, as it is on a desk: an event
     is made nowhere else on a phone. It opens on Event, Task beside it. */
  await page.getByTestId('create-new-event').click()
  await expect(page.getByTestId('new-event')).toBeVisible()
  await expect(page.getByTestId('make-as-task')).toBeVisible()
  await page.getByTestId('new-title').fill('Standup from a phone')
  await page.getByTestId('make').click()
  await expect(page.getByTestId('new-event')).toHaveCount(0)
  await expect(page.locator('[data-cal-phone] [data-cal-event]', { hasText: 'Standup from a phone' })).toBeVisible()
})

/**
 * Every frame from the press until two seconds after the grid first shows —
 * past the server's answers to the weeks in view:
 * whether the ground was drawn without its grid, and what the grid held in
 * view the first frame it was there — its height, its scroll, the tasks
 * and events in view — and each change of those after. Put on the page as
 * `__opening`, read back by `__opened()`.
 */
async function watchOpening(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __opened: () => { bareGround: number; first: string | null; changes: string[] } }
    let bareGround = 0
    let first: string | null = null
    let last: string | null = null
    let since = 0
    const changes: string[] = []
    const look = (t: number) => {
      const grid = document.querySelector('[data-calendar-grid]') as HTMLElement | null
      if (!grid && document.querySelector('[data-calendar-ground]')) bareGround++
      if (grid) {
        const box = grid.getBoundingClientRect()
        const inView = [...grid.querySelectorAll<HTMLElement>('[data-cal-task]')]
          .filter((el) => {
            const r = el.getBoundingClientRect()
            return r.bottom > box.top && r.top < box.bottom
          })
          .map((el) => el.dataset.calTask)
          .sort()
        /* And what a crowded day says it holds beyond what it draws. */
        const more = [...grid.querySelectorAll<HTMLElement>('[data-cal-more]')]
          .filter((el) => {
            const r = el.getBoundingClientRect()
            return r.bottom > box.top && r.top < box.bottom
          })
          .map((el) => `more:${el.dataset.calMore}=${el.textContent}`)
          .sort()
        const now = `h ${Math.round(box.height)} top ${grid.scrollTop} | ${inView.join(' ')} | ${more.join(' ')}`
        if (first === null) {
          first = now
          since = t
        } else if (now !== last) changes.push(now)
        last = now
      }
      if (!since || t - since < 2000) requestAnimationFrame(look)
    }
    requestAnimationFrame(look)
    w.__opened = () => ({ bareGround, first, changes })
  })
}

test('My Tasks has the same calendar, across every project', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await login(page)
  const s = await stage(page, Date.now())
  /* An event I am on, on the first day of the staged Homepage design on
     me: four days on, in the month's first view on any day of it. Not
     tomorrow, which the events' tests crowd on the same account. */
  const call = await page.evaluate(
    async ({ project, me, on }) => {
      const t = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
      const h = { authorization: `Bearer ${t.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
      const body = { title: 'Call the client', all_day: true, starts_on: on, ends_on: on, participant_ids: [me] }
      const r = await fetch(`/api/projects/${project}/events`, { method: 'POST', headers: h, body: JSON.stringify(body) })
      return ((await r.json()) as { id: string }).id
    },
    { project: s.project, me: s.me, on: plus(s.today, 4) },
  )
  /* A page of its own, nothing remembered: the first open of the calendar. */
  await page.goto(`/${s.ws}`)
  await expect(page.getByTestId('my-view-calendar')).toBeVisible()
  await watchOpening(page)
  const heights = await drawnWhole(page, '[data-calendar-grid]', async () => {
    await page.getByTestId('my-view-calendar').click()
  })
  expect(heights.length, `drawn in pieces: ${heights.join(' → ')}`).toBe(1)
  /* Opened whole, in place, on this month: the grid with its tasks and
     events in view the first frame it is there, never the ground without
     it, and nothing scrolled, laid in or moved after. */
  await page.waitForTimeout(800)
  const opened = await page.evaluate(() =>
    (window as unknown as { __opened: () => { bareGround: number; first: string | null; changes: string[] } }).__opened(),
  )
  expect(opened.bareGround, 'frames of the ground with no grid on it').toBe(0)
  /* The task and the event on their day — or, on a day crowded by the
     runs before this one on the same account, counted in its *+N more*. */
  const four = `more:${plus(s.today, 4)}=`
  expect(opened.first?.includes(s.tasks.homepage.id) || opened.first?.includes(four), opened.first ?? '').toBe(true)
  expect(opened.first?.includes(`ev:${call}:`) || opened.first?.includes(four), opened.first ?? '').toBe(true)
  expect(opened.changes, `first ${opened.first}`).toEqual([])
  await expect(page.locator(`[data-cal-day="${s.today}"][data-today]`)).toBeInViewport()
  await expect(page).toHaveURL(/view=calendar/)
  await expect(page.getByTestId('my-view-calendar')).toHaveAttribute('aria-pressed', 'true')
  /* No tray: what has no date is the list's. */
  await expect(page.locator('[data-cal-tray]')).toHaveCount(0)
  /* What is on me, on its day; what is not, not. */
  const mine = page.locator(`[data-cal-task="${s.tasks.mine.id}"]`)
  await expect(mine).toBeVisible()
  await expect(page.locator(`[data-cal-task="${s.tasks.solo.id}"]`)).toHaveCount(0)
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/calendar-mytasks.png` })
  /* Each tab its own: Created brings what I made and nobody gave me, and
     Assigned pressed again draws Assigned alone in every frame — one
     drawing, the one it settles on, never Created's rows laid in under it
     (the author's find: Created's long bars stayed under Assigned). What
     a day draws and what its *+N more* counts, so a task of Created's on a
     crowded day counts too. */
  await page.evaluate(() => {
    const w = window as unknown as { seen: string[]; watching: boolean }
    w.seen = []
    w.watching = true
    const look = () => {
      const grid = document.querySelector('[data-calendar-grid]')
      if (grid && document.querySelector('[data-pick="assigned"][data-on]')) {
        const drawn = [...grid.querySelectorAll<HTMLElement>('[data-cal-task]')].map((el) => el.dataset.calTask).sort()
        const more = [...grid.querySelectorAll<HTMLElement>('[data-cal-more]')]
          .map((el) => `${el.dataset.calMore}=${el.textContent}`)
          .sort()
        const now = `${drawn.join(' ')} | ${more.join(' ')}`
        if (w.seen[w.seen.length - 1] !== now) w.seen.push(now)
      }
      if (w.watching) requestAnimationFrame(look)
    }
    requestAnimationFrame(look)
  })
  const assignedWas = await page.locator('[data-calendar-grid]').evaluate((grid) => {
    const drawn = [...grid.querySelectorAll<HTMLElement>('[data-cal-task]')].map((el) => el.dataset.calTask).sort()
    const more = [...grid.querySelectorAll<HTMLElement>('[data-cal-more]')].map((el) => `${el.dataset.calMore}=${el.textContent}`).sort()
    return `${drawn.join(' ')} | ${more.join(' ')}`
  })
  /* Back at once, Created's reads still in the air — held, as a server
     under load holds them — then after them. */
  await page.route(/\/api\/my\/tasks\?tab=created&from=/, async (r) => {
    await new Promise((done) => setTimeout(done, 600))
    await r.continue()
  })
  await page.locator('[data-pick="created"]').click()
  await page.locator('[data-pick="assigned"]').click()
  await page.waitForTimeout(1500)
  await page.unroute(/\/api\/my\/tasks\?tab=created&from=/)
  await page.locator('[data-pick="created"]').click()
  await expect(page.locator(`[data-cal-task="${s.tasks.launch.id}"], [data-cal-more="${plus(s.today, 2)}"]`).first()).toBeVisible()
  await page.locator('[data-pick="assigned"]').click()
  await expect(page.locator('[data-pick="assigned"][data-on]')).toHaveCount(1)
  await page.waitForTimeout(1500)
  const seen = await page.evaluate(() => {
    const w = window as unknown as { seen: string[]; watching: boolean }
    w.watching = false
    return w.seen
  })
  expect(seen, 'Assigned drawn otherwise than it was').toEqual([assignedWas])
  await expect(mine).toBeVisible()
  /* Carried a day on and back with ⌘Z, as in a project. */
  const m = (await mine.boundingBox())!
  await carry(page, { x: m.x + 12, y: m.y + m.height / 2 }, await cellAt(page, plus(s.today, 11)))
  await expect.poll(() => datesOf(page, s.tasks.mine.id)).toEqual({ starts_on: null, due_on: plus(s.today, 11) })
  await page.keyboard.press('ControlOrMeta+z')
  await expect.poll(() => datesOf(page, s.tasks.mine.id)).toEqual({ starts_on: null, due_on: plus(s.today, 10) })
  /* Pressed, it opens in its project. */
  await page.locator(`[data-cal-task="${s.tasks.mine.id}"]`).click()
  await expect(page).toHaveURL(new RegExp(`/${s.slug}/tasks/${s.tasks.mine.number}`))
})

test('a project’s Calendar, pressed the first time, opens whole: the month with its tasks on its first frame, the run’s far weeks a frame after', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await login(page)
  const s = await stage(page, Date.now())
  /* A page of its own, nothing of the calendar remembered: its first open
     ("about a second the first time"). */
  await page.goto(`/${s.ws}/${s.slug}/tasks`)
  const tab = page.locator('[data-testid="tool-calendar"]:visible, [data-testid="side-tool-calendar"]:visible').first()
  await expect(tab).toBeVisible()
  await watchOpening(page)
  /* How many days the grid's first frame draws: the weeks around the view,
     eighteen of them — not the run's hundred-odd, which made that frame a
     long one. */
  await page.evaluate(() => {
    const w = window as unknown as { firstDays: number }
    w.firstDays = 0
    const look = () => {
      if (document.querySelector('[data-calendar-grid]')) w.firstDays = document.querySelectorAll('[data-cal-day]').length
      else requestAnimationFrame(look)
    }
    requestAnimationFrame(look)
  })
  const heights = await drawnWhole(page, '[data-calendar-grid]', async () => {
    await tab.click()
  })
  expect(heights.length, `drawn in pieces: ${heights.join(' → ')}`).toBe(1)
  await page.waitForTimeout(800)
  const opened = await page.evaluate(() =>
    (window as unknown as { __opened: () => { bareGround: number; first: string | null; changes: string[] } }).__opened(),
  )
  /* The tab it left stays until the month can be drawn: never the ground
     with nothing on it, then the month, then its tasks. */
  expect(opened.bareGround, 'frames of the ground with no grid on it').toBe(0)
  const three = `more:${plus(s.today, 3)}=`
  expect(opened.first?.includes(s.tasks.brief.id) || opened.first?.includes(three), opened.first ?? '').toBe(true)
  expect(opened.changes, `first ${opened.first}`).toEqual([])
  const firstDays = await page.evaluate(() => (window as unknown as { firstDays: number }).firstDays)
  expect(firstDays, 'days drawn in the first frame').toBeGreaterThan(0)
  expect(firstDays, 'days drawn in the first frame').toBeLessThanOrEqual(18 * 7)
  await expect(page.locator(`[data-cal-day="${s.today}"][data-today]`)).toBeInViewport()
  await expect(page).toHaveURL(new RegExp(`/${s.slug}/calendar`))
})

/** The PATCHes sent for one task, as their bodies. */
function patchesOf(page: Page, id: string): string[] {
  const sent: string[] = []
  page.on('request', (r) => {
    if (r.method() === 'PATCH' && r.url().includes(`/api/tasks/${id}`)) sent.push(r.postData() ?? '')
  })
  return sent
}

/** The middle of a task's end, on the segment of it that has that end. */
async function gripOf(page: Page, id: string, side: 'start' | 'end'): Promise<{ x: number; y: number }> {
  const bars = page.locator(`[data-cal-task="${id}"]`)
  const bar = side === 'start' ? bars.first() : bars.last()
  await bar.hover()
  /* Shown, and a deadline opened into its day's bar, before it is measured:
     both come in over 150 ms. */
  const mark = bar.locator(`[data-grip="${side}"] [data-grip-mark]`)
  await expect.poll(() => mark.evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
  const day = bar.locator('[data-diamond-day]')
  if (await day.count()) await expect.poll(() => day.evaluate((el) => getComputedStyle(el).transform)).toBe('none')
  const g = (await bar.locator(`[data-grip="${side}"]`).boundingBox())!
  return { x: g.x + g.width / 2, y: g.y + g.height / 2 }
}

test('a span’s end grip, carried back two days across the week, moves its due date alone in one request', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await login(page)
  const s = await stage(page, Date.now())
  const { homepage } = s.tasks
  await page.goto(`/${s.ws}/${s.slug}/calendar`)
  await expect(page.locator(`[data-cal-task="${homepage.id}"]`).first()).toBeVisible()
  const sent = patchesOf(page, homepage.id)
  /* Its last day is in the week after its first: the end is on that week's segment. */
  const end = await gripOf(page, homepage.id, 'end')
  const lastPiece = page.locator(`[data-cal-task="${homepage.id}"]`).last()
  /* The bar's whole length, every week's piece of it: which week its end
     lands in depends on the weekday the test runs on — from a Saturday its
     last piece is the Monday alone and the end carries back into the week
     before — so the length is measured over all of them. */
  const length = () =>
    page
      .locator(`[data-cal-task="${homepage.id}"]`)
      .evaluateAll((pieces) => pieces.reduce((sum, el) => sum + el.getBoundingClientRect().width, 0))
  const before = await length()
  await carry(page, end, await cellAt(page, plus(s.today, 7)), async () => {
    /* Live, before the hand lets go: the bar itself is two days shorter,
       laid out on the days it would land on. */
    await expect(lastPiece).toHaveAttribute('data-to', plus(s.today, 7))
    const during = await length()
    expect(during).toBeLessThan(before - 40)
    expect(sent.length).toBe(0)
    await expect(page.getByTestId('calendar-said')).toContainText('→')
    await expect(page.locator(`[data-cal-day="${plus(s.today, 7)}"][data-landing]`)).toBeVisible()
    await expect(page.locator(`[data-cal-day="${plus(s.today, 8)}"][data-landing]`)).toHaveCount(0)
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/calendar-resize.png` })
  })
  await expect.poll(() => datesOf(page, homepage.id)).toEqual({ starts_on: plus(s.today, 4), due_on: plus(s.today, 7) })
  expect(sent.length).toBe(1)
  expect(JSON.parse(sent[0]!)).toEqual({ starts_on: plus(s.today, 4), due_on: plus(s.today, 7) })
  await expect(page.locator(`[data-cal-task="${homepage.id}"]`).last()).toHaveAttribute('data-to', plus(s.today, 7))
})

test('a span’s start grip moves its start alone, never past its due date, where a single day is a deadline', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await login(page)
  const s = await stage(page, Date.now())
  const { brief } = s.tasks
  await page.goto(`/${s.ws}/${s.slug}/calendar`)
  await expect(page.locator(`[data-cal-task="${brief.id}"]`).first()).toBeVisible()
  const sent = patchesOf(page, brief.id)
  /* Back a day: the start alone. */
  await carry(page, await gripOf(page, brief.id, 'start'), await cellAt(page, s.today))
  await expect.poll(() => datesOf(page, brief.id)).toEqual({ starts_on: s.today, due_on: plus(s.today, 3) })
  expect(JSON.parse(sent[0]!)).toEqual({ starts_on: s.today, due_on: plus(s.today, 3) })
  /* Past its due date: held there, one day, which is that day's deadline. */
  await carry(page, await gripOf(page, brief.id, 'start'), await cellAt(page, plus(s.today, 6)))
  await expect.poll(() => datesOf(page, brief.id)).toEqual({ starts_on: null, due_on: plus(s.today, 3) })
  expect(sent.length).toBe(2)
  await expect(page.locator(`[data-cal-task="${brief.id}"]`)).toHaveAttribute('data-kind', 'diamond')
  /* And a deadline opens into its day's bar: its end stretches it into a span from its day. */
  await carry(page, await gripOf(page, brief.id, 'end'), await cellAt(page, plus(s.today, 5)))
  await expect.poll(() => datesOf(page, brief.id)).toEqual({ starts_on: plus(s.today, 3), due_on: plus(s.today, 5) })
})

test('⌘Z takes back a resize with another request, and Escape lets go of one writing nothing', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await login(page)
  const s = await stage(page, Date.now())
  const { homepage } = s.tasks
  await page.goto(`/${s.ws}/${s.slug}/calendar`)
  await expect(page.locator(`[data-cal-task="${homepage.id}"]`).first()).toBeVisible()
  const sent = patchesOf(page, homepage.id)
  await carry(page, await gripOf(page, homepage.id, 'end'), await cellAt(page, plus(s.today, 11)))
  await expect.poll(() => datesOf(page, homepage.id)).toEqual({ starts_on: plus(s.today, 4), due_on: plus(s.today, 11) })
  await page.keyboard.press('ControlOrMeta+z')
  await expect.poll(() => datesOf(page, homepage.id)).toEqual({ starts_on: plus(s.today, 4), due_on: plus(s.today, 9) })
  expect(sent.length).toBe(2)
  await expect(page.locator(`[data-cal-task="${homepage.id}"]`).last()).toHaveAttribute('data-to', plus(s.today, 9))
  /* Escape mid-resize: nothing lands. */
  await carry(page, await gripOf(page, homepage.id, 'start'), await cellAt(page, plus(s.today, 2)), async () => {
    await page.keyboard.press('Escape')
  })
  await page.waitForTimeout(300)
  expect(sent.length).toBe(2)
  await expect.poll(() => datesOf(page, homepage.id)).toEqual({ starts_on: plus(s.today, 4), due_on: plus(s.today, 9) })
})

test('a deadline opens into its day’s bar the whole width of its item, and the grid sits four inside the ground', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await login(page)
  const s = await stage(page, Date.now())
  await page.goto(`/${s.ws}/${s.slug}/calendar`)
  /* A deadline in a month's cell, and in the week. */
  for (const scale of ['month', 'week'] as const) {
    if (scale === 'week') {
      await viewAnswers(page, true)
      await page.getByTestId('calendar-week').click()
      await viewAnswers(page, false)
      await expect(page.locator('[data-calendar][data-scale="week"]')).toBeVisible()
      /* The deadline is two days on: from a Saturday or a Sunday that is
         next week, a press of the arrow away. */
      if (weekdayOf(s.today) >= 5) await page.getByTestId('calendar-next').click()
    }
    const item = page.locator(`[data-cal-task="${s.tasks.launch.id}"]`)
    await item.hover()
    const day = item.locator('[data-diamond-day]')
    await expect.poll(() => day.evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
    const outer = (await item.boundingBox())!
    const bar = (await day.boundingBox())!
    expect(bar.width, scale).toBeGreaterThanOrEqual(outer.width * 0.9)
    await page.mouse.move(0, 0)
  }
  /* The ground's padding under the grid and the tray is its sides': four, as Stats',
     in the month and the week, on a large window and a short one. */
  for (const [scale, w, h] of [
    ['week', 1440, 900],
    ['month', 1440, 900],
    ['month', 1280, 640],
  ] as const) {
    await page.setViewportSize({ width: w, height: h })
    await viewAnswers(page, true)
    await page.getByTestId(`calendar-${scale}`).click()
    await viewAnswers(page, false)
    await expect(page.locator(`[data-calendar][data-scale="${scale}"]`)).toBeVisible()
    await page.waitForTimeout(300)
    const ground = (await page.locator('[data-calendar-ground]').boundingBox())!
    const grid = (await page.locator('[data-calendar-grid]').boundingBox())!
    const said = `${scale} at ${w}×${h}`
    expect(Math.round(ground.y + ground.height - (grid.y + grid.height)), said).toBe(4)
    expect(Math.round(ground.x + ground.width - (grid.x + grid.width)), said).toBe(4)
    const tray = page.locator('[data-cal-tray]')
    if (await tray.count()) {
      const t = (await tray.boundingBox())!
      expect(Math.round(ground.y + ground.height - (t.y + t.height)), said).toBe(4)
      expect(Math.round(t.x - ground.x), said).toBe(4)
    }
  }
})

test('a finished deadline rests as a fainter one, its day’s bar hidden until the pointer is on it, and its words then in the bar’s ink', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await login(page)
  const s = await stage(page, Date.now())
  await page.evaluate(async (id) => {
    const t = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    const h = { authorization: `Bearer ${t.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
    await fetch(`/api/tasks/${id}`, { method: 'PATCH', headers: h, body: JSON.stringify({ completed: true }) })
  }, s.tasks.launch.id)
  await page.goto(`/${s.ws}/${s.slug}/calendar`)
  const item = page.locator(`[data-cal-task="${s.tasks.launch.id}"]`)
  await expect(item).toBeVisible()
  const day = item.locator('[data-diamond-day]')
  /* At rest: no bar, as an unfinished deadline — the author caught a
     finished one sitting on its colour with grey words over it. */
  await page.mouse.move(0, 0)
  await expect.poll(() => day.evaluate((el) => getComputedStyle(el).opacity)).toBe('0')
  await expect.poll(() => item.locator('[data-diamond-mark]').evaluate((el) => getComputedStyle(el).opacity)).toBe('0.64')
  /* Under the pointer: the bar, fainter, and the words on it white. */
  await item.hover()
  await expect.poll(() => day.evaluate((el) => getComputedStyle(el).opacity)).toBe('0.64')
  await expect.poll(() => item.evaluate((el) => getComputedStyle(el).color)).toBe('rgb(255, 255, 255)')
  await expect.poll(() => item.locator('[data-diamond-mark]').evaluate((el) => getComputedStyle(el).opacity)).toBe('0')
})

/** How many of the month's week rows stand whole in the grid's view. */
async function weeksInView(page: Page): Promise<number> {
  return page.locator('[data-calendar-grid]').evaluate((grid) => {
    const box = grid.getBoundingClientRect()
    return [...grid.querySelectorAll('[data-cal-week]')].filter((w) => {
      const r = w.getBoundingClientRect()
      return r.top >= box.top - 1 && r.bottom <= box.bottom + 1
    }).length
  })
}

/** The month grid's scroll, and the height of its rows. */
async function scrollOf(page: Page): Promise<{ top: number; row: number }> {
  return page.locator('[data-calendar-grid]').evaluate((grid) => ({
    top: grid.scrollTop,
    row: (grid.querySelector('[data-cal-week]') as HTMLElement).getBoundingClientRect().height,
  }))
}

/** Waits for a scroll to come to rest. */
async function rested(page: Page, selector: string): Promise<number> {
  let was = -1
  let top = -2
  await expect
    .poll(async () => {
      top = await page.locator(selector).evaluate((el) => el.scrollTop)
      const still = top === was
      was = top
      return still
    })
    .toBe(true)
  return top
}

/**
 * Every point of the grid's view on a day with its number, sampled in the
 * frame: bare ground under any of them is a week a fling outran. Put on the
 * page as `__bare()`, since the page's policy refuses a string evaluated.
 */
const installBare = (page: Page) =>
  page.evaluate(() => {
    ;(window as unknown as { __bare: () => number[] }).__bare = () => {
      const grid = document.querySelector('[data-calendar-grid]')!
      const box = grid.getBoundingClientRect()
      const out: number[] = []
      for (let y = box.top + 4; y < box.bottom - 4; y += 36)
        for (const c of [0, 3, 6]) {
          const x = box.left + (box.width * (c + 0.5)) / 7
          /* Whatever is on top there — a day, a task on it, or the line
             between two weeks — belongs to a week drawn with its days. */
          const day = document.elementFromPoint(x, y)?.closest('[data-cal-week]')
          if (!day || !/\d/.test(day.textContent ?? '')) out.push(Math.round(y - box.top))
        }
      return out
    }
  })

test('a fling never outruns the weeks: every week in view has its days drawn in every frame, down a year and back', async ({ page }) => {
  test.setTimeout(90_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await login(page)
  /* A project of its own with nothing on the one signed in: the staged one
     puts tasks on them, and My Tasks' calendar, run beside this, counts
     every one of those on its days. */
  const ws = new URL(page.url()).pathname.split('/')[1]!
  const s = await page.evaluate(async () => {
    const t = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    const h = { authorization: `Bearer ${t.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
    const p = (await (
      await fetch('/api/projects', { method: 'POST', headers: h, body: JSON.stringify({ name: `Fling ${Date.now() % 100000}` }) })
    ).json()) as {
      id: string
      slug: string
    }
    const day = (by: number) => {
      const d = new Date()
      d.setDate(d.getDate() + by)
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    }
    for (let i = 0; i < 40; i++)
      await fetch(`/api/projects/${p.id}/tasks`, {
        method: 'POST',
        headers: h,
        body: JSON.stringify({ title: `Week ${i}`, due_on: day(i * 9 - 180) }),
      })
    localStorage.setItem(`calendar-show:${p.id}`, 'both')
    return { slug: p.slug }
  })
  await page.goto(`/${ws}/${s.slug}/calendar`)
  await expect.poll(() => weeksInView(page)).toBe(6)
  await installBare(page)
  /* Thousands of pixels in a few frames, set straight on the scroll and
     looked at in the same frame, before anything has had a chance to
     answer the scroll — then each frame after. */
  const jumps = await page.evaluate(async () => {
    const bare = (window as unknown as { __bare: () => number[] }).__bare
    const grid = document.querySelector('[data-calendar-grid]') as HTMLElement
    const misses: string[] = []
    const frame = () => new Promise((r) => requestAnimationFrame(r))
    for (const by of [2400, 3600, 4800, -6000, -4800, 3000]) {
      grid.scrollTop += by
      const now = bare()
      if (now.length) misses.push(`at ${grid.scrollTop} at once: ${now.length} bare`)
      await frame()
      const next = bare()
      if (next.length) misses.push(`at ${grid.scrollTop} a frame on: ${next.length} bare`)
    }
    return misses
  })
  expect(jumps).toEqual([])
  /* And a real wheel's fling, every frame of it sampled while it runs. */
  await page.evaluate(() => {
    const w = window as unknown as { bare: string[]; sampling: boolean; __bare: () => number[] }
    w.bare = []
    w.sampling = true
    const look = () => {
      const now = w.__bare()
      if (now.length) w.bare.push(`${now.length} bare at ${(document.querySelector('[data-calendar-grid]') as HTMLElement).scrollTop}`)
      if (w.sampling) requestAnimationFrame(look)
    }
    requestAnimationFrame(look)
  })
  const g = (await page.locator('[data-calendar-grid]').boundingBox())!
  await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2)
  for (let i = 0; i < 8; i++) await page.mouse.wheel(0, 3000)
  for (let i = 0; i < 8; i++) await page.mouse.wheel(0, -3000)
  await page.waitForTimeout(400)
  const wheeled = await page.evaluate(() => {
    const w = window as unknown as { bare: string[]; sampling: boolean }
    w.sampling = false
    return w.bare
  })
  expect(wheeled).toEqual([])
})

/**
 * Left open, a calendar keeps every week in view drawn with its days, in
 * every frame, through what happens to a screen nobody is touching: the
 * window losing and finding focus, a tab away and back, a change heard
 * on the socket, the window's height changing, a phone's width and back.
 * After the phone's width it is where it was, not at the top of its run;
 * after the height has changed a few pixels at a time while a scroll's
 * frame was pending, the same week is on top, on a week's edge, under the
 * same month; and once still it is still — no scroll goes on by itself.
 * Sampled as the fling's test samples, a point every 36 pixels.
 */
async function sitIdle(page: Page, project: { id: string; me: string }) {
  /* Every frame: the weeks drawn with their days cover the view from top
     to foot, by where the rows are — and what is on top in the band we saw, the view's top 160 pixels, is a week. Light enough to run
     each frame beside the page: the fling's sampler, seventy-five points a
     frame, took a hundred milliseconds of every one on a busy machine, and
     the test waited on its own sampling. */
  await page.evaluate(() => {
    const w = window as unknown as { bare: string[]; sampling: boolean; scrolls: number }
    w.bare = []
    w.sampling = true
    w.scrolls = 0
    document.querySelector('[data-calendar-grid]')?.addEventListener('scroll', () => w.scrolls++)
    const look = () => {
      const grid = document.querySelector('[data-calendar-grid]') as HTMLElement | null
      /* A phone's width has no grid: nothing to look at there. */
      const box = grid?.getBoundingClientRect()
      if (grid && box && box.width > 0) {
        const spans = [...grid.querySelectorAll<HTMLElement>('[data-cal-week]')]
          .filter((r) => r.querySelector('[data-cal-day]'))
          .map((r) => r.getBoundingClientRect())
          .filter((r) => r.bottom > box.top && r.top < box.bottom)
          .sort((a, b) => a.top - b.top)
        let reach = box.top
        for (const r of spans) if (r.top <= reach + 1) reach = Math.max(reach, r.bottom)
        if (reach < box.bottom - 1) w.bare.push(`drawn to ${Math.round(reach - box.top)} of ${Math.round(box.height)} at ${grid.scrollTop}`)
        for (const y of [4, 40, 80, 120, 156]) {
          const on = document.elementFromPoint(box.left + box.width / 2, box.top + y)?.closest('[data-cal-week]')
          if (!on || !/\d/.test(on.textContent ?? '')) w.bare.push(`bare at ${y} at ${grid.scrollTop}`)
        }
      }
      if (w.sampling) requestAnimationFrame(look)
    }
    requestAnimationFrame(look)
  })
  const at = await scrollOf(page)
  const topWeek = () =>
    page.locator('[data-calendar-grid]').evaluate((g) => {
      const box = g.getBoundingClientRect()
      const on = document.elementFromPoint(box.left + box.width / 2, box.top + 4)?.closest<HTMLElement>('[data-cal-week]')
      return on?.dataset.calWeek ?? 'none'
    })
  const where = async () => ({ week: await topWeek(), title: await page.locator('[data-cal-title]').textContent() })
  const was = await where()
  await page.evaluate(() => {
    window.dispatchEvent(new Event('blur'))
    window.dispatchEvent(new Event('focus'))
    document.dispatchEvent(new Event('visibilitychange'))
  })
  const away = await page.context().newPage()
  await away.bringToFront()
  await page.bringToFront()
  await away.close()
  /* A change heard: a task put on me, an event I am on — six days on, a
     day the other tests leave alone. */
  await page.evaluate(async ({ id, me }) => {
    const t = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    const h = { authorization: `Bearer ${t.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
    const on = new Date(Date.now() + 6 * 86_400_000).toISOString().slice(0, 10)
    const post = (path: string, body: unknown) => fetch(path, { method: 'POST', headers: h, body: JSON.stringify(body) })
    await post(`/api/projects/${id}/tasks`, { title: 'Heard', due_on: on, assignee_ids: [me] })
    await post(`/api/projects/${id}/events`, { title: 'Heard too', all_day: true, starts_on: on, ends_on: on, participant_ids: [me] })
  }, project)
  await page.setViewportSize({ width: 1440, height: 720 })
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect.poll(() => scrollOf(page).then((x) => x.top)).toBe(at.top)
  await page.setViewportSize({ width: 400, height: 900 })
  await expect(page.locator('[data-calendar-grid]')).toHaveCount(0)
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect.poll(() => scrollOf(page).then((x) => x.top), 'the month after a phone’s width').toBe(at.top)
  /* The height a few pixels at a time, each change with a scroll's frame
     pending — a toast, a banner, a line of the head coming and going. */
  for (let i = 0; i < 6; i++) {
    await page.locator('[data-calendar-grid]').evaluate((g) => g.dispatchEvent(new Event('scroll')))
    await page.setViewportSize({ width: 1440, height: 900 - ((i * 13) % 61) })
  }
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect.poll(where).toEqual(was)
  const after = await scrollOf(page)
  expect(after.top % after.row, `between two weeks: ${after.top} by rows of ${after.row}`).toBe(0)
  /* Still, it stays still: no scroll answering a scroll. */
  const quiet = await page.evaluate(async () => {
    const w = window as unknown as { scrolls: number }
    await new Promise((r) => setTimeout(r, 300))
    const from = w.scrolls
    await new Promise((r) => setTimeout(r, 500))
    return w.scrolls - from
  })
  expect(quiet, 'scrolls by themselves').toBe(0)
  const bare = await page.evaluate(() => {
    const w = window as unknown as { bare: string[]; sampling: boolean }
    w.sampling = false
    return w.bare
  })
  expect(bare).toEqual([])
}

test('left open, a calendar keeps every week in view drawn — My Tasks’ and a project’s', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await login(page)
  const s = await stage(page, Date.now())
  await page.goto(`/${s.ws}?view=calendar`)
  await expect.poll(() => weeksInView(page)).toBe(6)
  /* Two weeks up from the month, where the author's was. */
  await page.locator('[data-calendar-grid]').evaluate((g) => {
    g.scrollTop -= 2 * (g.querySelector('[data-cal-week]') as HTMLElement).getBoundingClientRect().height
  })
  await rested(page, '[data-calendar-grid]')
  await sitIdle(page, { id: s.project, me: s.me })
  await page.goto(`/${s.ws}/${s.slug}/calendar`)
  await expect.poll(() => weeksInView(page)).toBe(6)
  await sitIdle(page, { id: s.project, me: s.me })
})

test('the month scrolls by whole weeks: the head names the month that fills the view, ‹ › go a month, and a drag lands after a scroll', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await login(page)
  const s = await stage(page, Date.now())
  await page.goto(`/${s.ws}/${s.slug}/calendar`)
  await expect.poll(() => weeksInView(page)).toBe(6)
  const title = page.locator('[data-cal-title]')
  const december = (await title.textContent())!
  const { row } = await scrollOf(page)

  /* A wheel down four weeks: the next month fills the view, and the scroll
     comes to rest on a week's top edge. */
  const grid = (await page.locator('[data-calendar-grid]').boundingBox())!
  await page.mouse.move(grid.x + grid.width / 2, grid.y + grid.height / 2)
  await page.mouse.wheel(0, row * 4 + row / 3)
  await expect(title).not.toHaveText(december)
  const next = (await title.textContent())!
  const top = await rested(page, '[data-calendar-grid]')
  expect(top % row, `${top} on rows of ${row}`).toBe(0)
  if (SHOTS) {
    /* Mid-scroll, two months in view. */
    await page.mouse.wheel(0, -row * 2)
    await rested(page, '[data-calendar-grid]')
    await page.screenshot({ path: `${SHOTS}/calendar-scroll.png` })
    await page.mouse.wheel(0, row * 2)
    await rested(page, '[data-calendar-grid]')
  }

  /* ‹ and › still go a month: back to December, on to the next. */
  await page.getByTestId('calendar-prev').click()
  await expect(title).toHaveText(december)
  await page.getByTestId('calendar-next').click()
  await expect(title).toHaveText(next)
  await page.getByTestId('calendar-prev').click()
  await expect(title).toHaveText(december)
  await rested(page, '[data-calendar-grid]')

  /* One week down by the wheel, and a drag a day on still lands where it is let go. */
  await page.mouse.move(grid.x + grid.width / 2, grid.y + grid.height / 2)
  await page.mouse.wheel(0, row)
  await rested(page, '[data-calendar-grid]')
  const { copy } = s.tasks
  const sent = patchesOf(page, copy.id)
  const bar = page.locator(`[data-cal-task="${copy.id}"]`).first()
  const b = (await bar.boundingBox())!
  await carry(page, { x: b.x + 24, y: b.y + b.height / 2 }, await cellAt(page, plus(s.today, 13)))
  await expect.poll(() => datesOf(page, copy.id)).toEqual({ starts_on: plus(s.today, 13), due_on: plus(s.today, 15) })
  expect(sent.length).toBe(1)

  /* A task held at the grid's foot scrolls the weeks under it. */
  const before = (await scrollOf(page)).top
  const held = (await bar.boundingBox())!
  await page.mouse.move(held.x + 24, held.y + held.height / 2)
  await page.mouse.down()
  await page.mouse.move(held.x + 40, held.y + held.height / 2 + 8, { steps: 2 })
  await page.mouse.move(grid.x + grid.width / 2, grid.y + grid.height - 12, { steps: 8 })
  await expect.poll(async () => (await scrollOf(page)).top).toBeGreaterThan(before + row)
  await page.keyboard.press('Escape')
  await page.mouse.up()
  expect(sent.length).toBe(1)
})

test('Agenda lists the days with something on them from today, a span once with its days, reads more as it scrolls, and ‹ › go a week', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await login(page)
  const s = await stage(page, Date.now())
  await page.goto(`/${s.ws}/${s.slug}/calendar`)
  await expect.poll(() => weeksInView(page)).toBe(6)
  const asked: string[] = []
  page.on('request', (r) => {
    const m = /tasks\?from=(\d{4}-\d{2}-\d{2})/.exec(r.url())
    if (m) asked.push(m[1]!)
  })
  await viewAnswers(page, true)
  const heights = await drawnWhole(page, '[data-cal-agenda-days]', async () => {
    await page.getByTestId('calendar-agenda').click()
  })
  expect(heights.length, `drawn in pieces: ${heights.join(' → ')}`).toBe(1)
  await viewAnswers(page, false)

  /* Opened on today: the first day with something on it from today stands
     at the top, and the days before it are above. */
  const days = page.locator('[data-cal-agenda-days]')
  const first = page.locator(`[data-cal-agenda-day="${plus(s.today, 1)}"]`)
  await expect(first).toBeVisible()
  const atTop = await first.evaluate((el) => Math.abs(el.getBoundingClientRect().top - el.parentElement!.getBoundingClientRect().top))
  expect(atTop).toBeLessThanOrEqual(2)
  await expect(page.locator(`[data-cal-agenda-day="${plus(s.today, -1)}"]`)).toHaveCount(1)
  await expect(page.locator(`[data-cal-agenda-day="${plus(s.today, 1)}"]`)).toContainText('Tomorrow')

  /* A span once, on its first day, with its days beside its title. */
  const brief = page.locator(`[data-cal-agenda-task="${s.tasks.brief.id}"]`)
  await expect(brief).toHaveCount(1)
  await expect(brief.locator('[data-cal-agenda-span]')).toContainText('→')
  await expect(first.locator(`[data-cal-agenda-task="${s.tasks.brief.id}"]`)).toHaveCount(1)
  if (SHOTS) {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.waitForTimeout(300)
    await page.screenshot({ path: `${SHOTS}/calendar-agenda-dark.png` })
    await page.emulateMedia({ colorScheme: 'light' })
  }

  /* ‹ › a week from the first day in view. */
  const topDay = async () =>
    days.evaluate((box) => {
      const top = box.getBoundingClientRect().top
      const el = [...box.querySelectorAll<HTMLElement>('[data-cal-agenda-day]')].find((d) => d.getBoundingClientRect().bottom > top + 1)
      return el?.dataset.calAgendaDay ?? ''
    })
  const was = await topDay()
  await page.getByTestId('calendar-next').click()
  await expect.poll(topDay).not.toBe(was)
  expect((await topDay()) >= plus(was, 7)).toBe(true)
  await page.getByTestId('calendar-prev').click()
  await expect.poll(topDay).toBe(was)

  /* Scrolled to its end, it reads the weeks after. */
  const furthest = () => asked.reduce((m, d) => (d > m ? d : m), '')
  const reached = furthest()
  for (let i = 0; i < 4; i++) {
    await days.evaluate((el) => {
      el.scrollTop = el.scrollHeight
    })
    await page.waitForTimeout(300)
  }
  await expect.poll(furthest).not.toBe(reached)
  expect(furthest() > reached).toBe(true)
})

test('a short Agenda still steps: › again and again goes on from where it stands, and ‹ comes back', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await login(page)
  const ws = new URL(page.url()).pathname.split('/')[1]!
  /* Three days with something on them a week apart: a list that fits its
     box, which did not scroll, so ‹ › had nowhere to take it. */
  const made = await page.evaluate(async (n) => {
    const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    const h = { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
    const day = (by: number) => {
      const d = new Date()
      d.setDate(d.getDate() + by)
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    }
    const p = (await (
      await fetch('/api/projects', { method: 'POST', headers: h, body: JSON.stringify({ name: `Short agenda ${n}` }) })
    ).json()) as { id: string; slug: string }
    localStorage.setItem(`calendar-show:${p.id}`, 'both')
    localStorage.setItem(`calendar-scale:${p.id}`, 'agenda')
    for (const by of [1, 8, 15])
      await fetch(`/api/projects/${p.id}/tasks`, {
        method: 'POST',
        headers: h,
        body: JSON.stringify({ title: `Due in ${by}`, due_on: day(by) }),
      })
    return { slug: p.slug, days: [day(1), day(8), day(15)] }
  }, Date.now())
  await page.goto(`/${ws}/${made.slug}/calendar`)
  const days = page.locator('[data-cal-agenda-days]')
  await expect(page.locator('[data-cal-agenda-day]')).toHaveCount(3)
  const topDay = async () =>
    days.evaluate((box) => {
      const top = box.getBoundingClientRect().top
      const el = [...box.querySelectorAll<HTMLElement>('[data-cal-agenda-day]')].find((d) => d.getBoundingClientRect().bottom > top + 1)
      return el?.dataset.calAgendaDay ?? ''
    })
  const [a, b, c] = made.days as [string, string, string]
  await expect.poll(topDay).toBe(a)
  await page.getByTestId('calendar-next').click()
  await expect.poll(topDay).toBe(b)
  await page.getByTestId('calendar-next').click()
  await expect.poll(topDay).toBe(c)
  /* Nothing after the last: it stays, and ‹ still works from there. */
  await page.getByTestId('calendar-next').click()
  await page.waitForTimeout(300)
  expect(await topDay()).toBe(c)
  await page.getByTestId('calendar-prev').click()
  await expect.poll(topDay).toBe(b)
  await page.getByTestId('calendar-prev').click()
  await expect.poll(topDay).toBe(a)
})

/** What is wrong with the rows in the grid's view: they must tile it from
    top to foot, each with its days' lines to its bottom. Empty when right. */
async function untiled(page: Page): Promise<string> {
  return page.locator('[data-calendar-grid]').evaluate((grid) => {
    const box = grid.getBoundingClientRect()
    const rows = [...grid.querySelectorAll<HTMLElement>('[data-cal-week]')]
      .map((w) => ({ w, r: w.getBoundingClientRect() }))
      .filter(({ r }) => r.bottom > box.top + 1 && r.top < box.bottom - 1)
      .sort((a, b) => a.r.top - b.r.top)
    if (rows.length === 0) return 'no rows in view'
    const out: string[] = []
    if (rows[0]!.r.top > box.top + 1) out.push(`a gap of ${Math.round(rows[0]!.r.top - box.top)} at the top`)
    for (let i = 1; i < rows.length; i++) {
      const gap = rows[i]!.r.top - rows[i - 1]!.r.bottom
      if (Math.abs(gap) > 1) out.push(`a gap of ${Math.round(gap)} above ${rows[i]!.w.dataset.calWeek}`)
    }
    const last = rows[rows.length - 1]!.r
    if (last.bottom < box.bottom - 1) out.push(`a band of ${Math.round(box.bottom - last.bottom)} under the last row`)
    for (const { w, r } of rows)
      for (const d of w.querySelectorAll<HTMLElement>('[data-cal-day]')) {
        const h = d.getBoundingClientRect().height
        if (Math.abs(h - r.height) > 1) out.push(`${d.dataset.calDay} drawn ${Math.round(h)} of ${Math.round(r.height)}`)
      }
    return out.join('; ')
  })
}

test('the rows tile the grid to its foot after Agenda, in Month and Week, and all the way down a long scroll', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await login(page)
  const s = await stage(page, Date.now())
  await page.goto(`/${s.ws}/${s.slug}/calendar`)
  await expect.poll(() => weeksInView(page)).toBe(6)
  expect(await untiled(page)).toBe('')
  const scaleTo = async (scale: 'month' | 'week' | 'agenda') => {
    await viewAnswers(page, true)
    await page.getByTestId(`calendar-${scale}`).click()
    await viewAnswers(page, false)
    await expect(page.locator(`[data-calendar][data-scale="${scale}"]`)).toBeVisible()
    await page.waitForTimeout(300)
  }
  for (const scale of ['agenda', 'month', 'agenda', 'week', 'month'] as const) {
    await scaleTo(scale)
    if (scale !== 'agenda') await expect.poll(() => untiled(page), { message: scale }).toBe('')
  }
  /* A long way down, in steps, and back up: whole after each. */
  const grid = (await page.locator('[data-calendar-grid]').boundingBox())!
  await page.mouse.move(grid.x + grid.width / 2, grid.y + grid.height / 2)
  for (const by of [900, 900, 2400, 2400, 2400, -3000, -3000]) {
    await page.mouse.wheel(0, by)
    await rested(page, '[data-calendar-grid]')
    await expect.poll(() => untiled(page), { message: `after ${by}` }).toBe('')
  }
})

test('days drawn on empty ground open the new-task window with them set, on Event, and saving it as a task makes one across them', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await login(page)
  const s = await stage(page, Date.now())
  await page.goto(`/${s.ws}/${s.slug}/calendar`)
  await expect.poll(() => weeksInView(page)).toBe(6)
  /* Three days with nothing on them, pressed low in their cells. */
  const from = plus(s.today, 26)
  const to = plus(s.today, 28)
  /* Their week in the middle of the grid: on some dates it is the bottom
     row, and a press low in it lands in the band where a drag scrolls. */
  const middle = async () => {
    await page.locator(`[data-cal-day="${from}"]`).evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await rested(page, '[data-calendar-grid]')
  }
  await middle()
  const a = await cellAt(page, from)
  const b = await cellAt(page, to)
  /* A press that does not move draws nothing. */
  await page.mouse.click(a.x, a.y)
  await page.waitForTimeout(200)
  await expect(page.getByTestId('new-title')).toHaveCount(0)
  await carry(page, a, b, async () => {
    await expect(page.getByTestId('calendar-said')).toContainText('→')
    await expect(page.locator('[data-cal-draft]').first()).toBeVisible()
    await expect(page.locator(`[data-cal-day="${plus(s.today, 27)}"][data-landing]`)).toBeVisible()
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/calendar-draw.png` })
  })
  const title = page.getByTestId('new-title')
  await expect(title).toBeVisible()
  /* On the Calendar tab the window opens on Event; Task is a press away. */
  await expect(page.getByTestId('new-event')).toBeVisible()
  await page.getByTestId('make-as-task').click()
  await expect(page.getByTestId('new-start')).toContainText(new Date(`${from}T12:00:00`).getDate().toString())
  await expect(page.getByTestId('new-due')).toContainText(new Date(`${to}T12:00:00`).getDate().toString())
  const name = `Drawn ${Date.now()}`
  await title.fill(name)
  await title.press('Enter')
  await expect(title).toHaveCount(0, { timeout: 15_000 })
  await expect
    .poll(() =>
      page.evaluate(
        async ({ project, from, to, name }) => {
          const t = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
          const r = await fetch(`/api/projects/${project}/tasks?from=${from}&to=${to}`, {
            headers: { authorization: `Bearer ${t.access_token}`, 'x-api-version': '1' },
          })
          const { tasks } = (await r.json()) as { tasks: { title: string; starts_on: string | null; due_on: string | null }[] }
          const one = tasks.find((x) => x.title === name)
          return one ? { starts_on: one.starts_on, due_on: one.due_on } : null
        },
        { project: s.project, from, to, name },
      ),
    )
    .toEqual({ starts_on: from, due_on: to })

  /* Escape lets go of a drawing: no window. */
  await page.goto(`/${s.ws}/${s.slug}/calendar`)
  await expect.poll(() => weeksInView(page)).toBe(6)
  await middle()
  await carry(page, await cellAt(page, from), await cellAt(page, to), async () => {
    await page.keyboard.press('Escape')
  })
  await page.waitForTimeout(300)
  await expect(page.getByTestId('new-title')).toHaveCount(0)
})

test('with reduced motion, Month opens on this month and stays there as its rows take their height — a project’s and My Tasks’', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await login(page)
  const s = await stage(page, Date.now())
  await page.evaluate((id) => {
    localStorage.setItem(`calendar-scale:${id}`, 'month')
    localStorage.setItem('calendar-scale:my', 'month')
  }, s.project)
  const month = new Date(`${s.today}T12:00:00`).toLocaleDateString('en-GB', { month: 'long' })
  /* Every frame for a while once six weeks fill the view: the head names
     this month throughout, and today's week is in view at the end. Reduced
     motion made every change of size a 1 ms transition, and the first
     frame's rows growing to the panel's sixth carried the view nine weeks
     on — February, on 2 December. */
  for (const at of [`/${s.ws}/${s.slug}/calendar`, `/${s.ws}?view=calendar`]) {
    await page.goto(at)
    await expect.poll(() => weeksInView(page), { message: at }).toBe(6)
    const seen = await page.evaluate(
      () =>
        new Promise<string[]>((done) => {
          const titles: string[] = []
          const frame = () => {
            titles.push(document.querySelector('[data-cal-title]')?.textContent ?? '')
            if (titles.length < 45) requestAnimationFrame(frame)
            else done(titles)
          }
          requestAnimationFrame(frame)
        }),
    )
    expect([...new Set(seen)], at).toEqual([month])
    await rested(page, '[data-calendar-grid]')
    await expect(page.locator('[data-cal-title]')).toHaveText(month)
    const inView = await page.locator('[data-calendar-grid]').evaluate((grid, today) => {
      const box = grid.getBoundingClientRect()
      const r = grid.querySelector(`[data-cal-day="${today}"]`)?.getBoundingClientRect()
      return !!r && r.top >= box.top - 1 && r.bottom <= box.bottom + 1
    }, s.today)
    expect(inView, `today's week in view at ${at}`).toBe(true)
  }
})

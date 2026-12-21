import { test, expect, type Page } from '@playwright/test'
import { add, login, make, openProject, settleThenReload, shownAs, viewAnswers } from './helpers.js'

/*
 * With several tasks taken, the letters answer for all of them —
 * `docs/specs/many-at-once.md`, "From the keyboard".
 *
 * They pressed the control on the row the cursor stood on, which after `x`
 * is the last row taken: `p` and a digit changed that one task and left the
 * other three as they were, under a bar that said "4 selected".
 */

/** A project of its own with four tasks in it, on the list, and the hand off it. */
async function fourTasks(page: Page, what: string) {
  await login(page)
  const stamp = Date.now()
  await add(page, 'new-project', `${what} ${stamp}`)
  await openProject(page, `${what} ${stamp}`)
  await page.getByTestId('tool-tasks').click()
  const titles = ['one', 'two', 'three', 'four'].map((n) => `${what} ${n} ${stamp}`)
  await make(page, page.getByTestId('create-new-task'), ...titles)
  await shownAs(page, 'list')
  await expect(page.locator('[data-task]')).toHaveCount(4, { timeout: 15_000 })
  /* Nothing under the pointer and nothing focused: from here it is keys. */
  await page.mouse.move(0, 0)
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  /* The rows in the order the list draws them, which is the order the
     cursor walks. */
  const order = await page
    .locator('[data-task]')
    .evaluateAll((els, ts) => els.map((e) => ts.find((t) => e.textContent?.includes(t))!), titles)
  const rowOf = (title: string) => page.locator('[data-task]').filter({ hasText: title })
  return { stamp, order, rowOf }
}

/**
 * The cursor to the row with this title, by the arrow keys alone. The list
 * can have moved under it — three tasks put in another list stand in that
 * list's band — so the steps are counted from where it is now.
 */
async function walkTo(page: Page, title: string) {
  for (let i = 0; i < 8; i++) {
    const [lit, want] = await page
      .locator('[data-task]')
      .evaluateAll((els, t) => [els.findIndex((e) => e.hasAttribute('data-lit')), els.findIndex((e) => e.textContent?.includes(t))], title)
    if (lit === want) return
    await page.keyboard.press(lit < want ? 'ArrowDown' : 'ArrowUp')
  }
}

test('several tasks taken by key are changed by key, every one of them', async ({ page }) => {
  const { stamp, order, rowOf } = await fourTasks(page, 'By keys')
  const [a, b, c, d] = order as [string, string, string, string]
  const three = [a, b, c]

  /* The first three: `x` on the first, two steps down, Shift+`x` for the
     run between. */
  await page.keyboard.press('ArrowDown')
  await expect(rowOf(a)).toHaveAttribute('data-lit', '')
  await page.keyboard.press('x')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Shift+X')
  await expect(page.locator('[data-taken-bar]')).toContainText('3 selected')
  for (const t of three) await expect(rowOf(t)).toHaveAttribute('data-taken', '')
  await expect(rowOf(d)).not.toHaveAttribute('data-taken', '')

  /* How urgent: the bar's menu, and the digit picks for all three. */
  await page.keyboard.press('p')
  await expect(page.locator('[data-priority-menu]')).toHaveCount(1)
  await page.keyboard.press('1')
  await expect(page.locator('[data-priority-menu]')).toHaveCount(0)
  for (const t of three) await expect(rowOf(t).locator('[data-priority]')).toHaveAttribute('data-priority', 'urgent')
  await expect(rowOf(d).locator('[data-priority]')).toHaveAttribute('data-priority', '')
  // The selection survives the answer, for the next question.
  await expect(page.locator('[data-taken-bar]')).toContainText('3 selected')

  /* Where it is: the second list in the menu, by its digit. */
  await page.keyboard.press('s')
  const menu = page.locator('[data-status-menu]')
  await expect(menu).toHaveCount(1)
  const second = ((await menu.locator('[data-status-pick]').nth(1).textContent()) ?? '').replace(/\d+$/, '').trim()
  const was = await rowOf(d).locator('[data-status]').getAttribute('data-status')
  expect(second).not.toBe(was)
  await page.keyboard.press('2')
  await expect(menu).toHaveCount(0)
  for (const t of three) await expect(rowOf(t).locator('[data-status]')).toHaveAttribute('data-status', second)
  await expect(rowOf(d).locator('[data-status]')).toHaveAttribute('data-status', was ?? '')

  /* Who has it: the first person after "No one". A new project keeps a task
     to one person, so the pick is the answer and shuts the menu. */
  await page.keyboard.press('a')
  await expect(page.locator('[data-who-menu]')).toHaveCount(1)
  await page.keyboard.press('2')
  await expect(page.locator('[data-who-menu]')).toHaveCount(0)
  const who = await rowOf(a).locator('[data-who]').getAttribute('data-who')
  expect(who).toBeTruthy()
  for (const t of three) await expect(rowOf(t).locator('[data-who]')).toHaveAttribute('data-who', who!)
  await expect(rowOf(d).locator('[data-who]')).toHaveAttribute('data-who', '')

  /* Labels: the hand is in the menu's field; a new name and Enter makes it
     and gives it to all three. */
  const label = `Keyed ${`${stamp}`.slice(-6)}`
  await page.keyboard.press('l')
  await expect(page.getByTestId('label-search')).toBeFocused()
  await page.keyboard.type(label)
  await page.keyboard.press('Enter')
  for (const t of three) await expect(rowOf(t).locator('[data-label]').filter({ hasText: label })).toHaveCount(1)
  await expect(rowOf(d).locator('[data-label]').filter({ hasText: label })).toHaveCount(0)
  /* Escape shuts the menu and leaves the selection; the next puts it down. */
  await page.keyboard.press('Escape')
  await expect(page.locator('[data-label-menu]')).toHaveCount(0)
  await expect(page.locator('[data-taken-bar]')).toContainText('3 selected')

  /* The fourth taken as well: the label is on three of the four, so the
     menu does not tick it, and its name and Enter give it to the fourth. */
  await walkTo(page, d)
  await expect(rowOf(d)).toHaveAttribute('data-lit', '')
  await page.keyboard.press('x')
  await expect(page.locator('[data-taken-bar]')).toContainText('4 selected')
  await page.keyboard.press('l')
  const pick = page.locator('[data-label-menu] [data-label-pick]').filter({ hasText: label })
  await expect(pick).toHaveAttribute('aria-checked', 'false')
  await page.keyboard.type(label)
  await page.keyboard.press('Enter')
  for (const t of order) await expect(rowOf(t).locator('[data-label]').filter({ hasText: label })).toHaveCount(1)
  await expect(pick).toHaveAttribute('aria-checked', 'true')
  // The field is cleared for the next name.
  await expect(page.getByTestId('label-search')).toHaveValue('')
  /* On all four now, so the same again takes it off all four. */
  await page.keyboard.type(label)
  await page.keyboard.press('Enter')
  for (const t of order) await expect(rowOf(t).locator('[data-label]').filter({ hasText: label })).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(page.locator('[data-taken-bar]')).toContainText('4 selected')
  await page.keyboard.press('Escape')
  await expect(page.locator('[data-taken-bar]')).toHaveCount(0)

  /* It survives the server, not only the screen. */
  await settleThenReload(page, '/api/tasks/')
  for (const t of three) {
    await expect(rowOf(t).locator('[data-priority]')).toHaveAttribute('data-priority', 'urgent', { timeout: 15_000 })
    await expect(rowOf(t).locator('[data-status]')).toHaveAttribute('data-status', second)
    await expect(rowOf(t).locator('[data-who]')).toHaveAttribute('data-who', who!)
  }
  await expect(rowOf(d).locator('[data-priority]')).toHaveAttribute('data-priority', '')
  await expect(rowOf(d).locator('[data-who]')).toHaveAttribute('data-who', '')
})

test('with one task, a letter changes that one and no other', async ({ page }) => {
  const { order, rowOf } = await fourTasks(page, 'One key')
  const [a, b, c] = order as [string, string, string, string]

  /* Nothing taken: the row the cursor is on, through its own control, as
     it always was. */
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowDown')
  await expect(rowOf(b)).toHaveAttribute('data-lit', '')
  await page.keyboard.press('p')
  await expect(page.locator('[data-priority-menu]')).toHaveCount(1)
  await expect(page.locator('[data-taken-bar]')).toHaveCount(0)
  await page.keyboard.press('2')
  await expect(rowOf(b).locator('[data-priority]')).toHaveAttribute('data-priority', 'high')
  for (const t of [a, c]) await expect(rowOf(t).locator('[data-priority]')).toHaveAttribute('data-priority', '')

  /* One taken, and the cursor moved on to another row: the letter answers
     for what is taken, which the bar says, and its menu ticks that task's
     own answer as its row's would. */
  await page.keyboard.press('x')
  await expect(page.locator('[data-taken-bar]')).toContainText('1 selected')
  await page.keyboard.press('ArrowDown')
  await expect(rowOf(c)).toHaveAttribute('data-lit', '')
  await page.keyboard.press('p')
  /* The tick is the one glyph in the row drawn in the second ink; the mark
     beside the name is drawn in its own. */
  const tick = (p: string) => page.locator(`[data-priority-menu] [data-priority-pick="${p}"] svg.text-ink-2`)
  await expect(tick('high')).toHaveCount(1)
  await expect(tick('low')).toHaveCount(0)
  await page.keyboard.press('4')
  await expect(rowOf(b).locator('[data-priority]')).toHaveAttribute('data-priority', 'low')
  for (const t of [a, c]) await expect(rowOf(t).locator('[data-priority]')).toHaveAttribute('data-priority', '')
})

test('cards taken on the board answer the letters too', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 900 })
  const { rowOf, order } = await fourTasks(page, 'Board keys')
  await shownAs(page, 'board')
  await viewAnswers(page, false)
  const card = (t: string) => page.locator('[data-card]').filter({ hasText: t })
  await expect(card(order[0]!)).toBeVisible({ timeout: 15_000 })
  await card(order[0]!).click({ modifiers: ['Meta'] })
  await card(order[2]!).click({ modifiers: ['Meta'] })
  await expect(page.locator('[data-taken-bar]')).toContainText('2 selected')
  await page.mouse.move(0, 0)

  /* No cursor on a board, but there is a selection to answer for. */
  await page.keyboard.press('p')
  await expect(page.locator('[data-priority-menu]')).toHaveCount(1)
  await page.keyboard.press('3')
  await expect(page.locator('[data-priority-menu]')).toHaveCount(0)
  /* Read back on the list, where every row draws its priority. */
  await page.keyboard.press('Escape')
  await expect(page.locator('[data-taken-bar]')).toHaveCount(0)
  await shownAs(page, 'list')
  for (const t of [order[0]!, order[2]!]) await expect(rowOf(t).locator('[data-priority]')).toHaveAttribute('data-priority', 'medium')
  for (const t of [order[1]!, order[3]!]) await expect(rowOf(t).locator('[data-priority]')).toHaveAttribute('data-priority', '')
})

/*
 * ⌘⌫ deletes — `docs/specs/keyboard.md`, "Deleting" (issue #26). The row
 * the cursor is on with nothing taken, every taken one with something
 * taken; soft, so the toast's Undo and ⌘Z put them back.
 */
test('⌘⌫ deletes the row under the cursor, or every task taken, and ⌘Z puts them back', async ({ page }) => {
  const { order, rowOf } = await fourTasks(page, 'Delete by key')
  const [a, b, c, d] = order as [string, string, string, string]

  /* A letter alone does nothing of the kind: Backspace without the chord
     leaves the row where it is. */
  await walkTo(page, b)
  await expect(rowOf(b)).toHaveAttribute('data-lit', '')
  await page.keyboard.press('Backspace')
  await expect(rowOf(b)).toHaveCount(1)

  /* The cursor's row, with nothing taken. */
  await page.keyboard.press('ControlOrMeta+Backspace')
  await expect(rowOf(b)).toHaveCount(0)
  await expect(page.locator('[data-undo-toast]')).toBeVisible()
  await expect(rowOf(a)).toHaveCount(1)
  await expect(rowOf(c)).toHaveCount(1)
  await page.keyboard.press('ControlOrMeta+z')
  await expect(rowOf(b)).toHaveCount(1, { timeout: 15_000 })

  /* Two taken, the cursor on a third that is not: the taken ones go, the
     cursor's stays — the bar says which tasks a key changes. */
  await page.mouse.move(0, 0)
  await walkTo(page, a)
  await page.keyboard.press('x')
  await walkTo(page, c)
  await page.keyboard.press('x')
  await expect(page.locator('[data-taken-bar]')).toContainText('2 selected')
  await walkTo(page, d)
  await page.keyboard.press('ControlOrMeta+Backspace')
  await expect(rowOf(a)).toHaveCount(0)
  await expect(rowOf(c)).toHaveCount(0)
  await expect(rowOf(d)).toHaveCount(1)
  await expect(page.locator('[data-undo-toast]')).toContainText('2 tasks')
  await page.getByTestId('undo-delete').click()
  for (const t of [a, c]) await expect(rowOf(t)).toHaveCount(1, { timeout: 15_000 })

  /* A held chord is one press: the keyboard's repeats delete nothing. */
  await walkTo(page, d)
  await expect(rowOf(d)).toHaveAttribute('data-lit', '')
  await page.evaluate(() =>
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', metaKey: true, ctrlKey: true, repeat: true, bubbles: true })),
  )
  await expect(rowOf(d)).toHaveCount(1)

  /* The cursor left on a row of the list deletes nothing on the board,
     which draws no cursor. */
  await shownAs(page, 'board')
  await page.keyboard.press('ControlOrMeta+Backspace')
  await shownAs(page, 'list')
  for (const t of order) await expect(rowOf(t)).toHaveCount(1, { timeout: 15_000 })

  /* After a reload, the four are all there: nothing was deleted for good. */
  await page.reload()
  for (const t of order) await expect(rowOf(t)).toHaveCount(1, { timeout: 15_000 })
})

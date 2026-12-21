import { expect, type Locator, type Page, test } from '@playwright/test'
import { login } from './helpers'

/*
 * The add window on a phone, with the keys up.
 * The author opened it on an iPhone and could not use it: the
 * stage took the room, the field was out of sight and the foot was cut in
 * half. The keyboard cannot be raised here, so a short screen
 * stands in for it — 480 is what an iPhone leaves above its keys — and a
 * touch screen with a field focused is the keyboard up, as the app reads it.
 */
test.describe('the add window on a phone', () => {
  test.use({ hasTouch: true, isMobile: true })

  /** Whether a thing is wholly inside what can be seen. */
  const seen = (l: Locator) =>
    l.evaluate((el) => {
      const r = el.getBoundingClientRect()
      const vv = window.visualViewport!
      return r.top >= vv.offsetTop - 0.5 && r.bottom <= vv.offsetTop + vv.height + 0.5 && r.height > 0
    })

  /* The keys put away, as a tap on nothing does. */
  async function away(page: Page) {
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
    await expect(page.locator('html')).not.toHaveAttribute('data-keyboard', '')
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  }

  async function typing(page: Page, field: Locator, primary: Locator) {
    await field.click()
    await expect(field).toBeFocused()
    await expect(page.locator('html')).toHaveAttribute('data-keyboard', '')
    /* The picture gives up its room while the keys are up. */
    await expect(page.locator('[data-stage-band] [data-stage-picture]:visible')).toHaveCount(0)
    await expect.poll(() => seen(field)).toBe(true)
    await expect.poll(() => seen(primary)).toBe(true)
  }

  for (const height of [844, 480]) {
    test(`at 390 by ${height} the field being written in and the foot's button stay in sight on every step`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height })
      await login(page)
      await page.goto(`/${new URL(page.url()).pathname.split('/')[1]}/members`)
      /* A phone may open on one person: back to the list, where the plus is. */
      const add = page.getByTestId('members-add')
      await expect(add.or(page.getByTestId('person-back')).first()).toBeVisible()
      if (!(await add.isVisible())) await page.getByTestId('person-back').click()
      await add.click()

      // Inviting.
      await typing(page, page.getByTestId('invite-emails'), page.getByTestId('invite-send'))
      await page.getByTestId('invite-emails').fill('phone@example.com')
      await expect.poll(() => seen(page.getByTestId('invite-send'))).toBe(true)

      /* Connecting: the name, a webhook's address, then the second step —
         every press made with the field still being written in, as a thumb
         does: the window must not change shape under it before it lands. */
      await page.getByTestId('add-tab-agents').click()
      const asked = page.getByTestId('agent-connect')
      await typing(page, asked.getByTestId('agent-name'), asked.getByTestId('agent-connect-next'))
      await asked.getByTestId('agent-name').fill(`Phone ${Date.now()}`)
      await asked.locator('[data-agent-reach="webhook"]').click()
      await typing(page, asked.getByTestId('agent-url'), asked.getByTestId('agent-connect-next'))
      await asked.getByTestId('agent-url').fill('https://example.com/hook')
      await expect(asked.getByTestId('agent-url')).toBeFocused()
      await asked.getByTestId('agent-connect-next').tap()
      await expect(asked.locator('[data-agent-face-pick]').first()).toBeAttached()
      await typing(page, asked.getByTestId('agent-name'), asked.getByTestId('agent-connect-go'))
      // And back, then Continue pressed by a pointer held a moment, with the name being typed.
      await asked.getByTestId('agent-connect-back').click()
      await asked.getByTestId('agent-name').click()
      await expect(asked.getByTestId('agent-name')).toBeFocused()
      await asked.getByTestId('agent-connect-next').click({ delay: 120 })
      await expect(asked.locator('[data-agent-face-pick]').first()).toBeAttached()
      await typing(page, asked.getByTestId('agent-name'), asked.getByTestId('agent-connect-go'))
      // With nothing being written, the picture is back.
      await away(page)
      await expect(page.locator('html')).not.toHaveAttribute('data-keyboard', '')
      await expect(page.locator('[data-agent-stage] [data-stage-picture]')).toBeVisible()
      await expect.poll(() => seen(asked.getByTestId('agent-connect-go'))).toBe(true)
    })
  }
})

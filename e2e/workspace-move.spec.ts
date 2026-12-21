import { test, expect } from '@playwright/test'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { ZipWriter } from '../server/src/zip.js'
import { PASSWORD, drawnWhole, login, openSettings } from './helpers.js'

/*
 * The whole workspace out, and an archive back in.
 *
 * The browser's half: the press opens a window drawn whole that says what
 * the file holds and asks for the password, and only its button starts the
 * export; a Tuff archive chosen in Import is uploaded and shows what it
 * adds and to whom, and starts only on its own press.
 * `pnpm check` runs no worker, so neither gets further than started here —
 * the archive's contents and the round trip are the server's tests
 * (`server/test/workspace-move.test.ts`).
 */

test('the owner exports the workspace from a window that asks for the password', async ({ page }) => {
  await login(page)
  await openSettings(page, 'export')
  const section = page.getByTestId('workspace-export')
  await expect(section.getByText('Export workspace')).toBeVisible()
  const open = section.getByTestId('workspace-export-open')
  /* A retry finds the one the first attempt started, still being made. */
  const status = section.getByTestId('workspace-export-status')
  const already = (await status.count()) > 0 && (await status.getAttribute('data-state')) === 'running'
  if (!already) {
    await expect(open).toBeEnabled({ timeout: 15_000 })
    const heights = await drawnWhole(page, '[data-testid="workspace-export-dialog"]', () => open.click())
    expect(heights.length, `the window changed height: ${heights.join(' → ')}`).toBe(1)
    const dialog = page.getByTestId('workspace-export-dialog')
    await expect(dialog.getByText(/Direct messages, passwords/)).toBeVisible()
    const go = dialog.getByTestId('workspace-export-go')
    await expect(go).toBeDisabled()
    await dialog.getByTestId('workspace-export-password').fill('not the password')
    await go.click()
    await expect(dialog.getByRole('alert')).toHaveText('Incorrect password. Try again.')
    await dialog.getByTestId('workspace-export-password').fill(PASSWORD)
    await go.click()
    await expect(dialog).toHaveCount(0)
  }
  await expect(section.getByTestId('workspace-export-status')).toHaveAttribute('data-state', 'running')
  await expect(section.getByTestId('workspace-export-status')).toHaveText('Making the file…')
  await expect(open).toBeDisabled()
})

test('a Tuff archive chosen in Import shows what it adds, and starts only on the press', async ({ page }) => {
  const dir = await mkdtemp(join(tmpdir(), 'tuff-e2e-'))
  try {
    /* A small archive of one project, made as the export makes them. */
    const ref = randomUUID()
    const name = `Brought back ${Date.now()}`
    const path = join(dir, 'tuff.zip')
    const zip = new ZipWriter(path)
    await zip.add(
      'tuff-export.json',
      JSON.stringify({
        format: 'tuff-export',
        version: 1,
        exported_at: new Date().toISOString(),
        workspace: { name: 'Elsewhere', slug: 'elsewhere' },
        projects: [{ ref, name, tasks: 1, posts: 0, docs: 0, events: 0, messages: 0 }],
        counts: { projects: 1, tasks: 1 },
        left_out: [],
        left_behind: { agents: 2, webhooks: 1 },
      }),
    )
    await zip.add('people.json', '[]')
    await zip.add(
      `projects/${ref}/project.json`,
      JSON.stringify({
        ref,
        name,
        slug: null,
        key: null,
        description: null,
        tools: ['tasks'],
        archived: false,
        mark_icon: null,
        mark_tint: null,
        lists: [],
        labels: [],
        cycles: [],
        members: [],
        channels: [],
      }),
    )
    await zip.close()

    await login(page)
    await openSettings(page, 'import')
    const section = page.getByTestId('import-from')
    await section.getByTestId('import-tuff').click()
    const panel = section.getByTestId('import-tuff-panel')
    /* A retry lets go of what the first attempt left waiting or running. */
    const choose = panel.getByTestId('import-tuff-choose')
    const leftOver = panel.getByTestId('import-tuff-cancel').or(panel.getByTestId('import-stop'))
    await expect(choose.or(leftOver).first()).toBeVisible()
    if (await leftOver.count()) await leftOver.first().click()
    await expect(choose).toBeVisible({ timeout: 15_000 })
    await panel
      .getByTestId('import-tuff-file')
      .setInputFiles({ name: 'tuff.zip', mimeType: 'application/zip', buffer: await readFile(path) })
    /* Uploaded, then read by the worker — run here, as `pnpm check` runs none. */
    await expect(panel.getByTestId('import-tuff-reading')).toContainText('Reading the file…', { timeout: 15_000 })
    const prepared = spawnSync('pnpm', ['--filter', '@tracker/server', 'exec', 'tsx', './scripts/prepare.ts'], { encoding: 'utf8' })
    expect(prepared.status, prepared.stderr).toBe(0)
    /* Read, not started: what it adds, to whom, and what stays behind — and only the press starts it. */
    const preview = panel.getByTestId('import-tuff-preview')
    await expect(preview).toContainText('From Elsewhere', { timeout: 15_000 })
    await expect(preview.getByTestId('import-tuff-address')).toHaveText(
      'Links to /elsewhere/… will open here only if this workspace’s address is elsewhere.',
    )
    await expect(preview.getByTestId(`import-tuff-project-${ref}`)).toContainText(name)
    await expect(preview.getByTestId(`import-tuff-project-${ref}`)).toContainText('Nobody here is added to it.')
    await expect(preview.getByTestId('import-tuff-behind')).toHaveText(
      'Not brought: 2 agents and 1 webhook. Set them up again in Settings.',
    )
    await expect(panel.getByTestId('import-tuff-running')).toHaveCount(0)
    await preview.getByTestId('import-tuff-start').click()
    await expect(panel.getByTestId('import-tuff-running')).toContainText('Importing…', { timeout: 15_000 })
    /* Stopped, so nothing is left running in the studio; with nothing brought there is nothing to report. */
    await panel.getByTestId('import-stop').click()
    await expect(panel.getByTestId('import-tuff-running')).toHaveCount(0, { timeout: 15_000 })
    await expect(panel.getByTestId('import-tuff-choose')).toBeVisible()
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('a file that is not a Tuff archive is refused in words', async ({ page }) => {
  await login(page)
  await openSettings(page, 'import')
  const section = page.getByTestId('import-from')
  await section.getByTestId('import-tuff').click()
  await section
    .getByTestId('import-tuff-file')
    .setInputFiles({ name: 'notes.zip', mimeType: 'application/zip', buffer: Buffer.from('just words') })
  await expect(section.getByText('Couldn’t read that file. Choose the .zip Tuff made.')).toBeVisible({ timeout: 15_000 })
})

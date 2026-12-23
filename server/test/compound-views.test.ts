import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { app } from '../src/http/routes.js'
import { addPerson, bearerFor, closeDb, makeOwner, makeProject, withActor } from './helpers.js'

after(async () => {
  await closeDb()
})

/**
 * Compound: the view a project opens on, and what its views are called —
 * set with its settings, read in both reads, held by the database.
 */

type J = Record<string, any>
async function call(method: string, path: string, token: string, body?: unknown) {
  const r = await app.request(path, {
    method,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  })
  return { status: r.status, body: (await r.json().catch(() => ({}))) as J }
}

test('a project opens on the list with its views by their own names until its settings say otherwise', async () => {
  const s = await makeOwner()
  const project = await makeProject(s.ctx, s.workspaceId, 'Views')
  assert.deepEqual((await call('GET', `/api/projects/${project}`, s.token)).body.views, {})
  const row = ((await call('GET', '/api/projects', s.token)).body.projects as J[]).find((p) => p.id === project)!
  assert.deepEqual(row.views, {})
})

test('its opening view and names are set, kept without blanks, read in both reads, and written in the feed', async () => {
  const s = await makeOwner()
  const project = await makeProject(s.ctx, s.workspaceId, 'Views')
  const ok = await call('PATCH', `/api/projects/${project}`, s.token, {
    views: { default: 'board', names: { list: '  Sections ', board: 'Pipeline', timeline: '' } },
  })
  assert.equal(ok.status, 200, JSON.stringify(ok.body))
  const want = { default: 'board', names: { list: 'Sections', board: 'Pipeline' } }
  assert.deepEqual((await call('GET', `/api/projects/${project}`, s.token)).body.views, want)
  const row = ((await call('GET', '/api/projects', s.token)).body.projects as J[]).find((p) => p.id === project)!
  assert.deepEqual(row.views, want)

  /* The list again, and every name its own: nothing left. */
  assert.equal((await call('PATCH', `/api/projects/${project}`, s.token, { views: { default: 'list', names: {} } })).status, 200)
  assert.deepEqual((await call('GET', `/api/projects/${project}`, s.token)).body.views, {})

  /* Another setting changed leaves the views where they were. */
  await call('PATCH', `/api/projects/${project}`, s.token, { views: { default: 'timeline' } })
  await call('PATCH', `/api/projects/${project}`, s.token, { week_starts: 7 })
  assert.deepEqual((await call('GET', `/api/projects/${project}`, s.token)).body.views, { default: 'timeline' })

  const lines = await withActor(
    s.ctx.actorId,
    (tx) => tx`select meta from activity_event where project_id = ${project} and action = 'project.update' and meta ? 'views'`,
  )
  assert.ok(lines.length >= 2)
})

test('a view that is not one, a name too long or on two lines, is refused; and so is anybody without the settings', async () => {
  const s = await makeOwner()
  const project = await makeProject(s.ctx, s.workspaceId, 'Views')
  for (const bad of [
    { views: { default: 'calendar' } },
    { views: { names: { list: 'x'.repeat(31) } } },
    { views: { names: { board: 'two\nlines' } } },
    { views: 'board' },
  ]) {
    const r = await call('PATCH', `/api/projects/${project}`, s.token, bad)
    assert.equal(r.status, 400, JSON.stringify(bad))
  }
  const member = await addPerson(s.ctx, s.workspaceId, 'member', [project], [])
  const theirs = await bearerFor(member.actorId, s.workspaceId)
  const r = await call('PATCH', `/api/projects/${project}`, theirs, { views: { default: 'board' } })
  assert.equal(r.status, 403)

  /* The database holds the shape for a writer that forgets. */
  await assert.rejects(withActor(s.ctx.actorId, (tx) => tx`update project set views = '[]'::jsonb where id = ${project}`))
})

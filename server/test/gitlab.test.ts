import { test, after, before } from 'node:test'
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { createServer, type IncomingMessage, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { v7 as uuidv7 } from 'uuid'

const { app } = await import('../src/http/routes.js')
const { withActor } = await import('../src/db.js')
const { forgeWork } = await import('../src/forgeWork.js')
const { reach, addressOf, repositoryPage, changePage } = await import('../src/forges/reach.js')
const { askHost, hostAddressAllowed } = await import('../src/outbound.js')
const { gitlab } = await import('../src/forges/gitlab.js')
const { gitea } = await import('../src/forges/gitea.js')
const { seal } = await import('../src/auth/seal.js')
const { addPerson, alone, asTableOwner, closeDb, makeOwner, makeProject } = await import('./helpers.js')

/*
 * GitLab and Gitea, the code half.
 *
 * Nothing here talks to a real GitLab or Gitea. A fake of each — a small
 * server on this machine — answers the three calls a link makes and writes
 * down what it was sent; the webhook bodies follow the hosts' own
 * documentation:
 *   https://docs.gitlab.com/user/project/integrations/webhook_events/
 *   https://docs.gitea.com/usage/webhooks
 * The fake is on 127.0.0.1, which the service never asks, so the tests
 * that use it say the machine allows it (`reach.allowPrivate`) as an owner
 * of their own server would with `CODE_HOSTS_ALLOW_PRIVATE=1`; the tests of
 * the guard put it back.
 */

const TOKEN = 'glpat-THE-SECRET-TOKEN-0123456789'
const GITEA_TOKEN = 'gitea0123456789abcdefTHESECRET'

type Hook = { id: number; host: 'gitlab' | 'gitea'; repo: string; url: string; secret: string; gone: boolean }
/* `web`: the page the host names for it, when people open it at another address than Tuff asks. */
type Project = { id: number; path: string; maintainer: boolean; web?: string }
const hooks: Hook[] = []
const projects = new Map<string, Project>()
let fake: Server
let base = ''

const bodyOf = (req: IncomingMessage) =>
  new Promise<string>((done) => {
    let s = ''
    req.on('data', (d) => (s += d))
    req.on('end', () => done(s))
  })

before(async () => {
  fake = createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://x')
    const raw = await bodyOf(req)
    const send = (status: number, body?: unknown) => {
      res.writeHead(status, { 'content-type': 'application/json' })
      res.end(body === undefined ? '' : JSON.stringify(body))
    }
    /* GitLab: `PRIVATE-TOKEN`, a project by its URL-encoded path or id. */
    let m = /^\/api\/v4\/projects\/([^/]+)(\/hooks(?:\/(\d+))?)?$/.exec(url.pathname)
    if (m) {
      if (req.headers['private-token'] !== TOKEN) return send(401, { message: `401 Unauthorized ${TOKEN}` })
      const key = decodeURIComponent(m[1]!)
      const p = [...projects.values()].find((x) => x.path === key || String(x.id) === key)
      if (!p) return send(404, { message: '404 Project Not Found' })
      if (!m[2]) {
        return send(200, {
          id: p.id,
          path_with_namespace: p.path,
          web_url: p.web ?? `${base}/${p.path}`,
          visibility: 'private',
          default_branch: 'main',
          permissions: { project_access: { access_level: p.maintainer ? 40 : 30 }, group_access: null },
        })
      }
      if (req.method === 'POST') {
        if (!p.maintainer) return send(403, { message: '403 Forbidden' })
        const b = JSON.parse(raw) as { url: string; token: string }
        const h: Hook = { id: hooks.length + 1, host: 'gitlab', repo: p.path, url: b.url, secret: b.token, gone: false }
        hooks.push(h)
        return send(201, { id: h.id, url: b.url })
      }
      if (req.method === 'DELETE') {
        const h = hooks.find((x) => x.id === Number(m![3]))
        if (h) h.gone = true
        return send(204)
      }
    }
    /* Gitea: `Authorization: token …`, a repository by owner and name. */
    m = /^\/api\/v1\/repos\/([^/]+\/[^/]+)(\/hooks(?:\/(\d+))?)?$/.exec(url.pathname)
    if (m) {
      if (req.headers.authorization !== `token ${GITEA_TOKEN}`) return send(401, { message: 'token is required' })
      const p = projects.get(`gitea:${m[1]}`)
      if (!p) return send(404, {})
      if (!m[2])
        return send(200, {
          id: p.id,
          full_name: p.path,
          html_url: p.web ?? `${base}/${p.path}`,
          private: true,
          default_branch: 'main',
          permissions: { admin: p.maintainer, push: true, pull: true },
        })
      if (req.method === 'POST') {
        const b = JSON.parse(raw) as { config: { url: string; secret: string } }
        const h: Hook = { id: hooks.length + 1, host: 'gitea', repo: p.path, url: b.config.url, secret: b.config.secret, gone: false }
        hooks.push(h)
        return send(201, { id: h.id })
      }
      if (req.method === 'DELETE') {
        const h = hooks.find((x) => x.id === Number(m![3]))
        if (h) h.gone = true
        return send(204)
      }
    }
    send(404, {})
  })
  await new Promise<void>((r) => fake.listen(0, '127.0.0.1', r))
  base = `http://127.0.0.1:${(fake.address() as AddressInfo).port}`
})

after(async () => {
  fake?.close()
  await closeDb()
})

/* The fake is on this machine: allowed only as your own server's owner allows it. */
const onTheLan = () => {
  reach.allowPrivate = () => true
}
const asTheService = () => {
  reach.allowPrivate = () => false
}

const api = (token: string, path: string, init: { method?: string; body?: unknown } = {}) =>
  app.request(`/api${path}`, {
    method: init.method ?? 'GET',
    headers: { authorization: `Bearer ${token}`, ...(init.body === undefined ? {} : { 'content-type': 'application/json' }) },
    ...(init.body === undefined ? {} : { body: JSON.stringify(init.body) }),
  })

/** A project with the lists a host moves tasks between, and one task in its backlog. */
async function setUp(name = 'Code') {
  const owner = await makeOwner()
  const { ctx, workspaceId } = owner
  const project = await makeProject(ctx, workspaceId, name)
  const [backlog, doing, review, done] = [uuidv7(), uuidv7(), uuidv7(), uuidv7()]
  const task = uuidv7()
  const handle = await withActor(ctx.actorId, workspaceId, async (tx) => {
    for (const [id, n, icon, key, finishes] of [
      [backlog, 'Backlog', 'backlog', 'a0', false],
      [doing, 'Doing', 'doing', 'a1', false],
      [review, 'In review', 'review', 'a2', false],
      [done, 'Done', 'done', 'a3', true],
    ] as const) {
      await tx`insert into task_list (id, workspace_id, project_id, author_id, name, icon, sort_key, finishes)
               values (${id}, ${workspaceId}, ${project}, ${ctx.actorId}, ${n}, ${icon}, ${key}, ${finishes})`
    }
    await tx`insert into task (id, workspace_id, project_id, author_id, title, sort_key, list_id)
             values (${task}, ${workspaceId}, ${project}, ${ctx.actorId}, 'Sign in', 'a0', ${backlog})`
    const [t] = await tx<{ number: number }[]>`select number from task where id = ${task}`
    const [p] = await tx<{ key: string }[]>`select key from project where id = ${project}`
    return `${p!.key}-${t!.number}`
  })
  const listOf = async () =>
    (await withActor(ctx.actorId, workspaceId, (tx) => tx<{ list_id: string }[]>`select list_id from task where id = ${task}`))[0]!.list_id
  return { ...owner, project, task, handle, lists: { backlog, doing, review, done }, listOf }
}

const newRepo = (host: 'gitlab' | 'gitea', maintainer = true, web?: (path: string) => string) => {
  const id = Math.floor(Math.random() * 1e9) + 1
  const path = `acme${id}/web`
  projects.set(host === 'gitea' ? `gitea:${path}` : `gitlab:${path}`, { id, path, maintainer, ...(web ? { web: web(path) } : {}) })
  return { id, path }
}

const applied = () => alone('forge', () => forgeWork(20, '0'))

/* A delivery as GitLab sends it: the secret as it is, in `X-Gitlab-Token`. */
const fromGitlab = (linkPath: string, event: string, payload: unknown, secret: string | null, delivery = uuidv7()) =>
  app.request(linkPath, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-gitlab-event': event,
      'idempotency-key': delivery,
      ...(secret === null ? {} : { 'x-gitlab-token': secret }),
    },
    body: JSON.stringify(payload),
  })

/* As Gitea sends it: HMAC-SHA256 of the body, hex, in `X-Gitea-Signature`. */
const fromGitea = (linkPath: string, event: string, payload: unknown, secret: string | null, type?: string) => {
  const body = JSON.stringify(payload)
  return app.request(linkPath, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-gitea-event': event,
      ...(type ? { 'x-gitea-event-type': type } : {}),
      'x-gitea-delivery': uuidv7(),
      ...(secret === null ? {} : { 'x-gitea-signature': createHmac('sha256', secret).update(body).digest('hex') }),
    },
    body,
  })
}

/* GitLab's `Merge Request Hook`, shaped as its documentation's example. */
const mergeRequest = (repo: number, over: Record<string, unknown> = {}, top: Record<string, unknown> = {}) => ({
  object_kind: 'merge_request',
  event_type: 'merge_request',
  user: { id: 1, name: 'Administrator', username: 'root', avatar_url: 'https://example.com/a.png', email: '[REDACTED]' },
  project: { id: repo, name: 'Web', web_url: `${base}/acme/web`, path_with_namespace: 'acme/web', default_branch: 'main' },
  object_attributes: {
    id: 99,
    iid: 7,
    target_branch: 'main',
    source_branch: 'ms-viewport',
    source_project_id: repo,
    author_id: 51,
    title: 'MS-Viewport',
    created_at: '2013-12-03T17:23:34Z',
    state: 'opened',
    merge_status: 'unchecked',
    target_project_id: repo,
    description: '',
    url: `${base}/acme/web/-/merge_requests/7`,
    last_commit: { id: 'da1560886d4f094c3e6c9ef40349f7d38b5d27d7', message: 'fixed readme' },
    work_in_progress: false,
    draft: false,
    action: 'open',
    detailed_merge_status: 'not_open',
    ...over,
  },
  labels: [],
  changes: {},
  ...top,
})

/* ---------------------------------------------------------------- tests */

test('a repository’s address is read as its server and its path', () => {
  assert.deepEqual(addressOf('gitlab', 'gitlab.com/acme/web'), { base: 'https://gitlab.com', path: 'acme/web' })
  assert.deepEqual(addressOf('gitlab', 'https://git.example.com:8443/acme/sub/web.git'), {
    base: 'https://git.example.com:8443',
    path: 'acme/sub/web',
  })
  assert.deepEqual(addressOf('gitlab', 'https://gitlab.com/acme/web/-/merge_requests/7'), { base: 'https://gitlab.com', path: 'acme/web' })
  assert.deepEqual(addressOf('gitea', 'https://gitea.example.com/acme/web/pulls/3'), {
    base: 'https://gitea.example.com',
    path: 'acme/web',
  })
  assert.equal(addressOf('gitlab', 'https://gitlab.com/acme'), null)
  assert.equal(addressOf('gitlab', 'https://user:pass@gitlab.com/acme/web'), null)
  assert.equal(addressOf('gitlab', 'ftp://gitlab.com/acme/web'), null)
  assert.equal(addressOf('gitlab', 'https://gitlab.com/acme/../web'), null)
})

test('a code host is asked only at an address the edition allows', async () => {
  // The service: never a private, loopback or link-local address, and never plain http.
  assert.equal(hostAddressAllowed('8.8.8.8', false, false), true)
  assert.equal(hostAddressAllowed('10.0.0.5', false, false), false)
  assert.equal(hostAddressAllowed('127.0.0.1', false, false), false)
  // Your own server, with its owner's word: the LAN, and http only there.
  assert.equal(hostAddressAllowed('10.0.0.5', true, true), true)
  assert.equal(hostAddressAllowed('8.8.8.8', true, true), false, 'no token across the internet in the clear')
  // Never the metadata address or link-local, whatever is allowed.
  assert.equal(hostAddressAllowed('169.254.169.254', true, false), false)
  assert.equal(hostAddressAllowed('fe80::1', true, false), false)
  // `::1` is loopback, where `localhost` resolves first: your own server's to allow, as 127.0.0.1 is.
  assert.equal(hostAddressAllowed('::1', true, true), true)
  assert.equal(hostAddressAllowed('::1', false, false), false)
  assert.equal(hostAddressAllowed('::0.0.0.1', true, true), true, 'the same address, written otherwise')
  assert.equal(hostAddressAllowed('::ffff:0:1', true, true), false, 'mapped 0.0.0.1 is not loopback')

  await assert.rejects(askHost('https://127.0.0.1/api/v4/projects/1', {}, { allowPrivate: false }), { why: 'private' })
  await assert.rejects(askHost('http://gitlab.example.com/x', {}, { allowPrivate: false }), { why: 'refused' })
  await assert.rejects(askHost('https://gitlab.local/x', {}, { allowPrivate: false }), { why: 'private' })
  // A public name that resolves inside is refused at the socket.
  await assert.rejects(
    askHost(
      'https://gitlab.example.com/x',
      {},
      { allowPrivate: false, resolve: (_h, done) => done(null, [{ address: '10.1.2.3', family: 4 }]) },
    ),
    { why: 'private' },
  )
  await assert.rejects(
    askHost(
      'https://meta.example.com/x',
      {},
      { allowPrivate: true, resolve: (_h, done) => done(null, [{ address: '169.254.169.254', family: 4 }]) },
    ),
    { why: 'private' },
  )
})

test('on the service, a private server address is refused before anything is sent to it', async () => {
  asTheService()
  const { token, project } = await setUp()
  const before = hooks.length
  for (const url of [`${base}/acme/web`, 'https://10.0.0.7/acme/web', 'https://[::1]/acme/web', 'https://169.254.169.254/acme/web']) {
    const r = await api(token, `/projects/${project}/forge`, { method: 'PUT', body: { host: 'gitlab', url, token: TOKEN } })
    assert.equal(r.status, 400, url)
  }
  assert.equal(hooks.length, before, 'nothing was asked of the fake')
})

test('connecting GitLab checks the token, adds a webhook with its own secret, and never answers the token', async () => {
  onTheLan()
  const { token, project, ctx, workspaceId } = await setUp()
  const repo = newRepo('gitlab')

  // A wrong token: refused, and GitLab's words (which echo it) not passed on.
  const wrong = await api(token, `/projects/${project}/forge`, {
    method: 'PUT',
    body: { host: 'gitlab', url: `${base}/${repo.path}`, token: 'glpat-wrong-wrong-wrong' },
  })
  assert.equal(wrong.status, 400)
  assert.ok(!(await wrong.text()).includes(TOKEN))

  const r = await api(token, `/projects/${project}/forge`, {
    method: 'PUT',
    body: { host: 'gitlab', url: `${base}/${repo.path}`, token: TOKEN },
  })
  const said = await r.text()
  assert.equal(r.status, 201, said)
  assert.ok(!said.includes(TOKEN), 'the token is not in the answer')
  const hook = hooks.at(-1)!
  assert.equal(hook.repo, repo.path)
  assert.match(hook.url, /\/hooks\/gitlab\/[0-9a-f-]{36}$/)
  assert.ok(hook.secret.length >= 40)

  const read = await api(token, `/projects/${project}/forge`)
  const body = await read.text()
  assert.ok(!body.includes(TOKEN) && !body.includes(hook.secret), 'neither the token nor the secret is read back')
  const link = (JSON.parse(body) as { link: { host: string; repo_name: string } }).link
  assert.deepEqual([link.host, link.repo_name], ['gitlab', repo.path])

  // Sealed, and not selectable by the application role at all.
  await assert.rejects(
    () => withActor(ctx.actorId, workspaceId, (tx) => tx`select token_enc from forge_link where project_id = ${project}`),
    /permission denied/i,
  )
  await assert.rejects(
    () => withActor(ctx.actorId, workspaceId, (tx) => tx`select secret_enc from forge_link where project_id = ${project}`),
    /permission denied/i,
  )
  const [row] = await asTableOwner()<
    { token_enc: string }[]
  >`select token_enc from forge_link where project_id = ${project} and deleted_at is null`
  assert.ok(row && !row.token_enc.includes(TOKEN), 'kept sealed')

  // A second repository for the same project, or GitHub beside it: no.
  const again = await api(token, `/projects/${project}/forge`, {
    method: 'PUT',
    body: { host: 'gitlab', url: `${base}/${newRepo('gitlab').path}`, token: TOKEN },
  })
  assert.equal(again.status, 409)
})

test('a token without a maintainer’s rights is refused before anything is added', async () => {
  onTheLan()
  const { token, project } = await setUp()
  const repo = newRepo('gitlab', false)
  const before = hooks.length
  const r = await api(token, `/projects/${project}/forge`, {
    method: 'PUT',
    body: { host: 'gitlab', url: `${base}/${repo.path}`, token: TOKEN },
  })
  assert.equal(r.status, 403)
  assert.equal(hooks.length, before)
})

test('only someone who may change the project’s tools connects it, and only in person', async () => {
  onTheLan()
  const { token, project, ctx, workspaceId } = await setUp()
  const repo = newRepo('gitlab')
  // A member without the right.
  const member = await addPerson(ctx, workspaceId, 'member', [project])
  const { issueAccessToken } = await import('../src/auth/tokens.js')
  const memberToken = await issueAccessToken({ sub: member.actorId, workspace_id: workspaceId })
  const m = await api(memberToken, `/projects/${project}/forge`, {
    method: 'PUT',
    body: { host: 'gitlab', url: `${base}/${repo.path}`, token: TOKEN },
  })
  assert.equal(m.status, 403)
  // The owner, through a token a code host's change carries: no.
  const viaHost = await issueAccessToken({ sub: ctx.actorId, workspace_id: workspaceId, via: 'gitlab' })
  const h = await api(viaHost, `/projects/${project}/forge`, {
    method: 'PUT',
    body: { host: 'gitlab', url: `${base}/${repo.path}`, token: TOKEN },
  })
  assert.equal(h.status, 403)
  // And not through a token with no session behind it.
  const bare = await issueAccessToken({ sub: ctx.actorId, workspace_id: workspaceId })
  const b = await api(bare, `/projects/${project}/forge`, {
    method: 'PUT',
    body: { host: 'gitlab', url: `${base}/${repo.path}`, token: TOKEN },
  })
  assert.equal(b.status, 403)
  // The owner's own session: yes.
  const ok = await api(token, `/projects/${project}/forge`, {
    method: 'PUT',
    body: { host: 'gitlab', url: `${base}/${repo.path}`, token: TOKEN },
  })
  assert.equal(ok.status, 201)
})

/** Connected through the API, as a person presses it; the webhook GitLab was given. */
async function connected(host: 'gitlab' | 'gitea', name?: string, web?: (path: string) => string) {
  onTheLan()
  const s = await setUp(name)
  const repo = newRepo(host, true, web)
  const r = await api(s.token, `/projects/${s.project}/forge`, {
    method: 'PUT',
    body: { host, url: `${base}/${repo.path}`, token: host === 'gitea' ? GITEA_TOKEN : TOKEN },
  })
  assert.equal(r.status, 201, await r.text())
  const hook = hooks.at(-1)!
  return { ...s, repo, hook, path: new URL(hook.url).pathname }
}

test('a GitLab delivery is believed only with its link’s own secret', async () => {
  const a = await connected('gitlab')
  const payload = mergeRequest(a.repo.id)
  assert.equal((await fromGitlab(a.path, 'Merge Request Hook', payload, null)).status, 403, 'no secret')
  assert.equal((await fromGitlab(a.path, 'Merge Request Hook', payload, 'nope')).status, 403, 'a wrong one')
  assert.equal((await fromGitlab(a.path, 'Merge Request Hook', payload, `${a.hook.secret}x`)).status, 403, 'nearly right')
  assert.equal((await fromGitlab(`/hooks/gitlab/${uuidv7()}`, 'Merge Request Hook', payload, a.hook.secret)).status, 403, 'another link')
  assert.equal((await fromGitlab(a.path.replace('/gitlab/', '/gitea/'), 'Merge Request Hook', payload, a.hook.secret)).status, 403)
  // Another link's secret on this link's door.
  const b = await connected('gitlab')
  assert.equal((await fromGitlab(a.path, 'Merge Request Hook', payload, b.hook.secret)).status, 403)
  // Unsigned is refused before a large body is read.
  const big = await app.request(a.path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-gitlab-event': 'Push Hook' },
    body: 'x'.repeat(1024 * 1024),
  })
  assert.equal(big.status, 403)
  // Over the cap, even signed.
  const huge = await app.request(a.path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-gitlab-event': 'Push Hook', 'x-gitlab-token': a.hook.secret },
    body: 'x'.repeat(6 * 1024 * 1024),
  })
  assert.equal(huge.status, 413)
  // The right one, and an event nobody acts on: answered, dropped.
  assert.equal((await fromGitlab(a.path, 'Merge Request Hook', payload, a.hook.secret)).status, 202)
  assert.equal((await fromGitlab(a.path, 'Wiki Page Hook', {}, a.hook.secret)).status, 202)
})

test('a merge request that names a task is on it and moves it, as the person who connected it', async () => {
  const s = await connected('gitlab')
  const mr = (over: Record<string, unknown>, top: Record<string, unknown> = {}) =>
    mergeRequest(s.repo.id, { title: `Sign-in errors (${s.handle})`, description: `Closes ${s.handle}`, ...over }, top)

  // A draft: started.
  await fromGitlab(s.path, 'Merge Request Hook', mr({ draft: true, action: 'open' }), s.hook.secret)
  await applied()
  assert.equal(await s.listOf(), s.lists.doing)

  // Marked ready: into review.
  await fromGitlab(
    s.path,
    'Merge Request Hook',
    mr({ draft: false, action: 'update' }, { changes: { draft: { previous: true, current: false } } }),
    s.hook.secret,
  )
  await applied()
  assert.equal(await s.listOf(), s.lists.review)

  // An edit of its words moves nothing, though the task was moved back by hand.
  await withActor(s.ctx.actorId, s.workspaceId, (tx) => tx`update task set list_id = ${s.lists.doing} where id = ${s.task}`)
  await fromGitlab(
    s.path,
    'Merge Request Hook',
    mr({ action: 'update' }, { changes: { title: { previous: 'a', current: 'b' } } }),
    s.hook.secret,
  )
  await applied()
  assert.equal(await s.listOf(), s.lists.doing)

  // Its pipeline passes, then it is approved and merged: done, since it closes it.
  await fromGitlab(
    s.path,
    'Pipeline Hook',
    {
      object_kind: 'pipeline',
      object_attributes: { id: 31, sha: 'da1560886d4f094c3e6c9ef40349f7d38b5d27d7', ref: 'ms-viewport', status: 'success' },
      project: { id: s.repo.id },
    },
    s.hook.secret,
  )
  await fromGitlab(s.path, 'Merge Request Hook', mr({ action: 'approved' }), s.hook.secret)
  await fromGitlab(s.path, 'Merge Request Hook', mr({ state: 'merged', action: 'merge' }), s.hook.secret)
  await applied()
  assert.equal(await s.listOf(), s.lists.done)

  const read = await api(s.token, `/tasks/${s.task}`)
  const raw = await read.text()
  assert.ok(!raw.includes(TOKEN) && !raw.includes(s.hook.secret), 'the task says nothing of the token')
  const body = JSON.parse(raw) as {
    forge: { changes: { host: string; number: number; state: string; review: string; checks: string; closes: boolean; url: string }[] }
  }
  assert.deepEqual(
    body.forge.changes.map((c) => [c.host, c.number, c.state, c.review, c.checks, c.closes]),
    [['gitlab', 7, 'merged', 'approved', 'success', true]],
  )
  assert.ok(body.forge.changes[0]!.url.startsWith(base))

  // The moves are the connector's, said to have come from GitLab.
  const lines = await withActor(
    s.ctx.actorId,
    s.workspaceId,
    (tx) => tx<{ actor_id: string; origin: string }[]>`
      select actor_id, origin from activity_event where object_id = ${s.task} and action = 'task.update'`,
  )
  assert.ok(lines.length >= 3)
  assert.ok(lines.every((l) => l.actor_id === s.ctx.actorId && l.origin === 'gitlab'))
})

test('a fork’s merge request, and a page on another host, are not believed', async () => {
  const s = await connected('gitlab')
  await fromGitlab(
    s.path,
    'Merge Request Hook',
    mergeRequest(s.repo.id, { iid: 99, title: `x ${s.handle}`, source_project_id: s.repo.id + 1 }),
    s.hook.secret,
  )
  await fromGitlab(
    s.path,
    'Merge Request Hook',
    mergeRequest(s.repo.id, { iid: 8, title: `y ${s.handle}`, url: 'https://evil.example.com/phish' }),
    s.hook.secret,
  )
  await applied()
  const rows = await withActor(
    s.ctx.actorId,
    s.workspaceId,
    (tx) => tx<{ number: number; url: string }[]>`select number, url from forge_change where project_id = ${s.project} order by number`,
  )
  assert.deepEqual(
    rows.map((r) => r.number),
    [8],
    'a fork’s is not even kept',
  )
  assert.equal(rows[0]!.url, `${base}/${s.repo.path}/-/merge_requests/8`, 'a page elsewhere is not drawn as its link')
})

test('a push: a new branch starts a task, a closing commit on the default branch finishes it', async () => {
  const s = await connected('gitlab')
  const push = (over: Record<string, unknown>) => ({
    object_kind: 'push',
    event_name: 'push',
    before: '95790bf891e76fee5e1747ab589903a6a1f80f22',
    after: 'da1560886d4f094c3e6c9ef40349f7d38b5d27d7',
    ref: 'refs/heads/main',
    user_username: 'jsmith',
    project_id: s.repo.id,
    project: { id: s.repo.id, path_with_namespace: s.repo.path, default_branch: 'main' },
    commits: [],
    total_commits_count: 0,
    ...over,
  })
  await fromGitlab(
    s.path,
    'Push Hook',
    push({ before: '0000000000000000000000000000000000000000', ref: `refs/heads/jsmith/${s.handle.toLowerCase()}-sign-in` }),
    s.hook.secret,
  )
  await applied()
  assert.equal(await s.listOf(), s.lists.doing)
  await fromGitlab(
    s.path,
    'Push Hook',
    push({ commits: [{ id: 'b6568db1bc1dcd7f8b4d5a946b0b91f9dacd7327', message: `Fix the form\n\nFixes ${s.handle}` }] }),
    s.hook.secret,
  )
  await applied()
  assert.equal(await s.listOf(), s.lists.done)
})

test('a delivery that names a repository connected in another workspace touches nothing there', async () => {
  const mine = await connected('gitlab', 'Mine')
  const theirs = await connected('gitlab', 'Theirs')
  // Signed for my link, about their repository, naming their task's handle.
  const delivery = uuidv7()
  const r = await fromGitlab(
    mine.path,
    'Merge Request Hook',
    mergeRequest(theirs.repo.id, {
      title: `Take over ${theirs.handle}`,
      description: `Closes ${theirs.handle}`,
      state: 'merged',
      action: 'merge',
    }),
    mine.hook.secret,
    delivery,
  )
  assert.equal(r.status, 202)
  await applied()
  assert.equal(await theirs.listOf(), theirs.lists.backlog, 'their task did not move')
  const [kept] = await asTableOwner()<{ n: number }[]>`
    select count(*)::int as n from forge_change where project_id in (${mine.project}, ${theirs.project})`
  assert.equal(kept!.n, 0, 'nothing was kept for either')
  const [done] = await asTableOwner()<{ done: boolean; error: string | null }[]>`
    select done_at is not null as done, error from forge_event where id = ${`${new URL(mine.hook.url).pathname.split('/').pop()}:${delivery}`}`
  assert.deepEqual(done, { done: true, error: null })
})

test('a Gitea delivery is believed only with its HMAC, and moves the task', async () => {
  const s = await connected('gitea')
  const pr = (action: string, over: Record<string, unknown> = {}) => ({
    action,
    number: 3,
    pull_request: {
      id: 1,
      number: 3,
      user: { id: 1, login: 'yuri', avatar_url: 'https://example.com/a.png' },
      title: `Sign-in errors ${s.handle}`,
      body: `Fixes ${s.handle}`,
      state: 'open',
      html_url: `${base}/${s.repo.path}/pulls/3`,
      merged: false,
      merged_at: null,
      draft: false,
      head: {
        label: 'sign-in',
        ref: 'sign-in',
        sha: 'b6568db1bc1dcd7f8b4d5a946b0b91f9dacd7327',
        repo_id: s.repo.id,
        repo: { id: s.repo.id },
      },
      base: { label: 'main', ref: 'main', sha: 'da1560886d4f094c3e6c9ef40349f7d38b5d27d7', repo_id: s.repo.id, repo: { id: s.repo.id } },
      ...over,
    },
    repository: { id: s.repo.id, full_name: s.repo.path, default_branch: 'main' },
    sender: { id: 1, login: 'yuri' },
  })
  assert.equal((await fromGitea(s.path, 'pull_request', pr('opened'), null)).status, 403)
  assert.equal((await fromGitea(s.path, 'pull_request', pr('opened'), 'not-the-secret')).status, 403)
  assert.equal((await fromGitea(s.path, 'pull_request', pr('opened'), s.hook.secret)).status, 202)
  await applied()
  assert.equal(await s.listOf(), s.lists.review)
  await fromGitea(s.path, 'pull_request', pr('closed', { state: 'closed', merged: true }), s.hook.secret)
  await applied()
  assert.equal(await s.listOf(), s.lists.done)
  const [row] = await withActor(
    s.ctx.actorId,
    s.workspaceId,
    (tx) => tx<{ state: string; author_login: string }[]>`select state, author_login from forge_change where project_id = ${s.project}`,
  )
  assert.deepEqual(row, { state: 'merged', author_login: 'yuri' })
})

test('disconnecting forgets the token and the secret, takes the webhook off, and its deliveries are refused', async () => {
  const s = await connected('gitlab')
  const r = await api(s.token, `/projects/${s.project}/forge`, { method: 'DELETE' })
  assert.equal(r.status, 204)
  assert.equal(s.hook.gone, true, 'the webhook was taken off GitLab')
  const [row] = await asTableOwner()<{ token_enc: string | null; secret_enc: string | null }[]>`
    select token_enc, secret_enc from forge_link where project_id = ${s.project}`
  assert.deepEqual(row, { token_enc: null, secret_enc: null })
  assert.equal((await fromGitlab(s.path, 'Merge Request Hook', mergeRequest(s.repo.id), s.hook.secret)).status, 403)
  assert.deepEqual(((await (await api(s.token, `/projects/${s.project}/forge`)).json()) as { link: unknown }).link, null)
})

test('the link stops when its person may no longer act on the project', async () => {
  const s = await connected('gitlab')
  // Somebody else connects it, then is taken off the project.
  await api(s.token, `/projects/${s.project}/forge`, { method: 'DELETE' })
  const admin = await addPerson(s.ctx, s.workspaceId, 'member', [s.project], ['task.create', 'manage'])
  const linkId = uuidv7()
  /* With a token and a webhook on the fake GitLab, as a link made by a press has. */
  const hook: Hook = { id: hooks.length + 1, host: 'gitlab', repo: s.repo.path, url: `x/${linkId}`, secret: 'x', gone: false }
  hooks.push(hook)
  await asTableOwner()`
    insert into forge_link (id, workspace_id, project_id, host, base_url, repo_id, repo_name, web_url, private, linked_by,
                            hook_id, token_enc, secret_enc)
    values (${linkId}, ${s.workspaceId}, ${s.project}, 'gitlab', ${base}, ${s.repo.id}, ${s.repo.path}, ${base}, true, ${admin.actorId},
            ${hook.id}, ${seal('forge', TOKEN)}, ${seal('forge', 'x')})`
  await asTableOwner()`update project_member set deleted_at = now() where project_id = ${s.project} and actor_id = ${admin.actorId}`
  await asTableOwner()`
    insert into forge_event (id, link_id, event, payload)
    values (${`${linkId}:1`}, ${linkId}, 'Merge Request Hook',
            ${asTableOwner().json(mergeRequest(s.repo.id, { title: `x ${s.handle}`, action: 'open' }) as never)})`
  await applied()
  assert.equal(await s.listOf(), s.lists.backlog)
  const [link] = await asTableOwner()<{ stopped: boolean; token_enc: string | null; secret_enc: string | null }[]>`
    select stopped_at is not null as stopped, token_enc, secret_enc from forge_link where id = ${linkId}`
  assert.deepEqual({ ...link }, { stopped: true, token_enc: null, secret_enc: null }, 'stopped, and keeps no token')
  assert.equal(hook.gone, true, 'the webhook was taken off GitLab with the token, once, on the way out')
})

/** A link made by somebody other than the owner, with a token, a secret the test knows, and a webhook on the fake. */
async function linkedBy(s: Awaited<ReturnType<typeof setUp>>, actor: string, repo = newRepo('gitlab')) {
  const id = uuidv7()
  const secret = `secret-${id}`
  const hook: Hook = { id: hooks.length + 1, host: 'gitlab', repo: repo.path, url: `x/${id}`, secret, gone: false }
  hooks.push(hook)
  await asTableOwner()`
    insert into forge_link (id, workspace_id, project_id, host, base_url, repo_id, repo_name, web_url, private, linked_by,
                            hook_id, token_enc, secret_enc)
    values (${id}, ${s.workspaceId}, ${s.project}, 'gitlab', ${base}, ${repo.id}, ${repo.path}, ${base}, true, ${actor},
            ${hook.id}, ${seal('forge', TOKEN)}, ${seal('forge', secret)})`
  const state = async () =>
    (
      await asTableOwner()<{ stopped: boolean; why: string | null; gone: boolean; token_enc: string | null; secret_enc: string | null }[]>`
      select stopped_at is not null as stopped, stopped_why as why, deleted_at is not null as gone, token_enc, secret_enc
      from forge_link where id = ${id}`
    )[0]!
  const deliver = () => fromGitlab(`/hooks/gitlab/${id}`, 'Merge Request Hook', mergeRequest(repo.id), secret)
  return { id, secret, hook, repo, state, deliver }
}

test('a linker taken out of the workspace: the link stops, and the token and secret are forgotten at once', async () => {
  onTheLan()
  const s = await setUp()
  const admin = await addPerson(s.ctx, s.workspaceId, 'member', [s.project], ['task.create', 'manage'])
  const l = await linkedBy(s, admin.actorId)
  assert.equal((await l.deliver()).status, 202, 'live before')
  assert.equal(
    await withActor(
      s.ctx.actorId,
      s.workspaceId,
      async (tx) => (await tx<{ ok: boolean }[]>`select remove_from_workspace(${admin.actorId}) as ok`)[0]!.ok,
    ),
    true,
  )
  assert.deepEqual({ ...(await l.state()) }, { stopped: true, why: 'linker_removed', gone: false, token_enc: null, secret_enc: null })
  assert.equal((await l.deliver()).status, 403)
  // Taken out in the database alone: the webhook is left on the host, refused here.
  assert.equal(l.hook.gone, false)
})

test('an account deleted: the links it made stop, where it is a member and where it had already gone', async () => {
  onTheLan()
  const s = await setUp()
  const join = async () => {
    const person = await makeOwner()
    await asTableOwner()`
      insert into membership (id, workspace_id, actor_id, role, joined_at)
      values (${uuidv7()}, ${s.workspaceId}, ${person.ctx.actorId}, 'member', now())`
    await asTableOwner()`
      insert into project_member (id, workspace_id, project_id, actor_id, added_by, rights)
      values (${uuidv7()}, ${s.workspaceId}, ${s.project}, ${person.ctx.actorId}, ${s.ctx.actorId}, ${['task.create', 'manage']})`
    return person.ctx.actorId
  }
  const stopped = { stopped: true, why: 'linker_removed', gone: false, token_enc: null, secret_enc: null }
  for (const gone of [false, true]) {
    const actor = await join()
    const l = await linkedBy(s, actor)
    /* Out of the workspace already, as somebody who left before this was
       written was: the link still holds the token they gave. */
    if (gone) await asTableOwner()`update membership set deleted_at = now() where workspace_id = ${s.workspaceId} and actor_id = ${actor}`
    const [r] = await asTableOwner()<{ answer: { ok: boolean } }[]>`select account_deletion(${actor}, false) as answer`
    assert.equal(r!.answer.ok, true)
    assert.deepEqual({ ...(await l.state()) }, stopped, gone ? 'gone before' : 'a member')
    assert.equal((await l.deliver()).status, 403)
    // The next one on a project without a link.
    await asTableOwner()`update forge_link set deleted_at = now() where id = ${l.id}`
  }
  // A dry run changes nothing.
  const actor = await join()
  const l = await linkedBy(s, actor)
  await asTableOwner()`select account_deletion(${actor}, true)`
  assert.equal((await l.state()).stopped, false)
  assert.notEqual((await l.state()).token_enc, null)
})

test('a workspace deleted: its links go with their token and secret, and the door refuses their deliveries', async () => {
  const s = await connected('gitlab')
  assert.equal((await fromGitlab(s.path, 'Merge Request Hook', mergeRequest(s.repo.id), s.hook.secret)).status, 202, 'live before')
  const [r] = await withActor(
    s.ctx.actorId,
    s.workspaceId,
    (tx) => tx<{ answer: { ok: boolean } }[]>`select delete_workspace(false) as answer`,
  )
  assert.equal(r!.answer.ok, true)
  const [row] = await asTableOwner()<{ why: string | null; gone: boolean; token_enc: string | null; secret_enc: string | null }[]>`
    select stopped_why as why, deleted_at is not null as gone, token_enc, secret_enc from forge_link where project_id = ${s.project}`
  assert.deepEqual({ ...row }, { why: 'workspace_deleted', gone: true, token_enc: null, secret_enc: null })
  assert.equal((await fromGitlab(s.path, 'Merge Request Hook', mergeRequest(s.repo.id), s.hook.secret)).status, 403)

  // And a link whose own row still stands is refused too, once its workspace is deleted.
  const t = await connected('gitlab')
  await asTableOwner()`update workspace set deleted_at = now() where id = ${t.workspaceId}`
  assert.equal((await fromGitlab(t.path, 'Merge Request Hook', mergeRequest(t.repo.id), t.hook.secret)).status, 403)
  const { asWorker } = await import('../src/db.js')
  const linkId = t.path.split('/').pop()!
  assert.equal((await asWorker((tx) => tx`select * from forge_route(${linkId})`)).length, 0)
})

test('a server opened at another address than Tuff asks: its changes link to the page people open', async () => {
  // Tuff asks `http://127.0.0.1:…`; people open `https://git.example.com`, which the host names as the repository's page.
  const s = await connected('gitea', undefined, (path) => `https://git.example.com/${path}`)
  const link = (await (await api(s.token, `/projects/${s.project}/forge`)).json()) as { link: { web_url: string } }
  assert.equal(link.link.web_url, `https://git.example.com/${s.repo.path}`)
  await fromGitea(
    s.path,
    'pull_request',
    {
      action: 'opened',
      number: 5,
      pull_request: {
        number: 5,
        title: `x ${s.handle}`,
        state: 'open',
        // Whatever the delivery says its page is, the link's own page is what is kept.
        html_url: 'https://evil.example.com/phish',
        head: { ref: 'x', repo_id: s.repo.id },
        base: { ref: 'main', repo_id: s.repo.id },
      },
      repository: { id: s.repo.id, full_name: s.repo.path },
    },
    s.hook.secret,
  )
  await applied()
  const [row] = await withActor(
    s.ctx.actorId,
    s.workspaceId,
    (tx) => tx<{ url: string }[]>`select url from forge_change where project_id = ${s.project}`,
  )
  assert.equal(row!.url, `https://git.example.com/${s.repo.path}/pulls/5`)
})

test('a repository’s page is believed only as its own path', () => {
  const base = 'http://gitea:3000'
  assert.equal(repositoryPage(base, 'acme/web', 'https://git.example.com/acme/web'), 'https://git.example.com/acme/web')
  assert.equal(
    repositoryPage(base, 'acme/web', 'https://example.com/git/Acme/Web/'),
    'https://example.com/git/Acme/Web',
    'under a sub-path, any case',
  )
  for (const page of [
    'https://evil.example.com/phish',
    'https://evil.example.com/acme/web-not',
    'https://evil.example.com/notacme/web',
    'javascript:alert(1)//acme/web',
    'ftp://git.example.com/acme/web',
    'https://u:p@git.example.com/acme/web',
    'https://git.example.com/x?r=/acme/web',
    'https://git.example.com/acme/web?x=1',
    'https://git.example.com/acme/web#x',
    `https://git.example.com/${'a'.repeat(600)}/acme/web`,
    42,
    null,
  ])
    assert.equal(repositoryPage(base, 'acme/web', page), `${base}/acme/web`, String(page))
  // Percent-encoded, a path grows: past what a change's row allows after it, the address Tuff asks.
  assert.equal(repositoryPage(base, 'acme/web', `https://git.example.com/${'é'.repeat(250)}/acme/web`), `${base}/acme/web`)
  const long = `https://git.example.com/${'a'.repeat(560 - 'https://git.example.com//acme/web'.length)}/acme/web`
  assert.equal(repositoryPage(base, 'acme/web', long), long)
  assert.equal(repositoryPage(base, 'acme/web', long.replace('/acme/web', 'x/acme/web')), `${base}/acme/web`)
  assert.equal(changePage('gitea', 'https://git.example.com/acme/web', 3), 'https://git.example.com/acme/web/pulls/3')
  // A page kept before: its slash, query and fragment left off.
  assert.equal(changePage('gitea', 'https://git.example.com/acme/web/?x=1#y', 3), 'https://git.example.com/acme/web/pulls/3')
  assert.equal(changePage('gitlab', 'https://gitlab.example.com/g/s/p', 7), 'https://gitlab.example.com/g/s/p/-/merge_requests/7')
})

test('your own server’s GitLab or Gitea at `localhost`: asked at `::1` where its owner allows it', async () => {
  const six = createServer((_req, res) => {
    res.writeHead(200, { 'content-type': 'application/json' })
    res.end('{"ok":true}')
  })
  await new Promise<void>((r) => six.listen(0, '::1', r))
  try {
    const url = `http://localhost:${(six.address() as AddressInfo).port}/api/v1/version`
    const resolve: Parameters<typeof askHost>[2]['resolve'] = (_h, done) => done(null, [{ address: '::1', family: 6 }])
    const r = await askHost(url, {}, { allowPrivate: true, resolve })
    assert.equal(r.status, 200)
    await assert.rejects(askHost(url, {}, { allowPrivate: false, resolve }), { why: 'refused' })
  } finally {
    six.close()
  }
})

test('the providers read the documented payloads', () => {
  const facts = gitlab.facts('Merge Request Hook', mergeRequest(14) as never, 14)
  assert.equal(facts.length, 1)
  assert.deepEqual(
    (({ number, state, draft, inside, moves, author }) => ({ number, state, draft, inside, moves, author }))(facts[0] as never),
    { number: 7, state: 'open', draft: false, inside: true, moves: true, author: 'root' },
  )
  assert.deepEqual(gitlab.facts('Pipeline Hook', { object_attributes: { sha: 'nope', status: 'success' } }, 14), [])
  assert.equal(gitlab.repoOf({ project: { id: 14 } }), 14)
  assert.equal(gitea.repoOf({ repository: { id: '15' } }), 15)
  assert.equal(
    gitea.facts(
      'pull_request',
      { action: 'opened', pull_request: { number: 2, title: 'WIP: x', state: 'open', head: { repo_id: 1 }, base: { repo_id: 1 } } },
      1,
    )[0]!.kind,
    'change',
  )
  const draft = gitea.facts(
    'pull_request',
    { action: 'opened', pull_request: { number: 2, title: 'WIP: x', state: 'open', head: { repo_id: 1 }, base: { repo_id: 1 } } },
    1,
  )[0] as { draft: boolean }
  assert.equal(draft.draft, true)
})

test('a link and its changes are seen only inside their workspace, by people on the project', async () => {
  const s = await connected('gitlab')
  await fromGitlab(s.path, 'Merge Request Hook', mergeRequest(s.repo.id, { title: `x ${s.handle}` }), s.hook.secret)
  await applied()
  const seen = async (actor: string, workspace: string) =>
    withActor(actor, workspace, async (tx) => ({
      links: (await tx`select id from forge_link where project_id = ${s.project}`).length,
      changes: (await tx`select id from forge_change where project_id = ${s.project}`).length,
      named: (await tx`select 1 from forge_change_task where project_id = ${s.project}`).length,
    }))
  assert.deepEqual(await seen(s.ctx.actorId, s.workspaceId), { links: 1, changes: 1, named: 1 })
  // Somebody in this workspace who is not on the project.
  const outsider = await addPerson(s.ctx, s.workspaceId, 'member')
  assert.deepEqual(await seen(outsider.actorId, s.workspaceId), { links: 0, changes: 0, named: 0 })
  // The owner of another workspace.
  const other = await makeOwner()
  assert.deepEqual(await seen(other.ctx.actorId, other.workspaceId), { links: 0, changes: 0, named: 0 })
  // And the queue is nobody's to read.
  await assert.rejects(
    () => withActor(s.ctx.actorId, s.workspaceId, (tx) => tx`select payload from forge_event limit 1`),
    /permission denied/i,
  )
})

test('the queue’s functions are the worker’s: the application role is refused them', async () => {
  const { withoutActor } = await import('../src/db.js')
  for (const call of [
    () => withoutActor((tx) => tx`select * from forge_events_claim(1)`),
    () => withoutActor((tx) => tx`select * from forge_route(${uuidv7()})`),
    () => withoutActor((tx) => tx`select forge_link_stop(${uuidv7()}, 'x')`),
    () => withoutActor((tx) => tx`select forge_event_done('x', null, false)`),
    () => withoutActor((tx) => tx`select forge_events_clear()`),
  ]) {
    await assert.rejects(call(), /permission denied/)
  }
  // Letting a link go needs somebody, in the link's workspace, who can see its project.
  const s = await connected('gitlab')
  assert.equal((await withoutActor((tx) => tx`select * from forge_link_let_go(${s.project})`)).length, 0)
  const other = await makeOwner()
  assert.equal((await withActor(other.ctx.actorId, other.workspaceId, (tx) => tx`select * from forge_link_let_go(${s.project})`)).length, 0)
  const [still] = await asTableOwner()<{ live: boolean; sealed: boolean }[]>`
    select deleted_at is null as live, token_enc is not null as sealed from forge_link where project_id = ${s.project}`
  assert.deepEqual(still, { live: true, sealed: true })
})

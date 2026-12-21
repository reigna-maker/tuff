import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { app } from '../src/http/routes.js'
import { issueApiToken } from '../src/auth/flows.js'
import { addPerson, asTableOwner, closeDb, makeOwner, severalOn } from './helpers.js'

after(async () => {
  await closeDb()
})

/*
 * What an agent reads, and writing on what it read.
 */
type J = Record<string, unknown>
type Result = { content: { type: string; text: string }[]; isError?: boolean }
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='

let n = 0
async function call(token: string, name: string, args: J = {}): Promise<Result> {
  const r = await app.request('/mcp', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', authorization: `Bearer ${token}` },
    body: JSON.stringify({ jsonrpc: '2.0', id: ++n, method: 'tools/call', params: { name, arguments: args } }),
  })
  const out = (await r.json()) as { result?: Result; error?: { message: string } }
  return out.result ?? { content: [{ type: 'text', text: out.error?.message ?? 'no result' }], isError: true }
}
const textOf = (r: Result) => r.content[r.content.length - 1]!.text
const dataOf = (r: Result): J => {
  const m = /^<user_content source="[^"]+">\n([\s\S]*)\n<\/user_content>$/.exec(textOf(r))
  return JSON.parse(m ? m[1]! : textOf(r)) as J
}
async function ok(token: string, name: string, args: J = {}): Promise<J> {
  const r = await call(token, name, args)
  assert.notEqual(r.isError, true, `${name}: ${r.content[0]?.text}`)
  return dataOf(r)
}
async function refused(token: string, name: string, args: J = {}): Promise<string> {
  const r = await call(token, name, args)
  assert.equal(r.isError, true, `${name} should be refused, said ${r.content[0]?.text}`)
  return r.content[0]!.text
}
async function rest(token: string, method: string, path: string, body?: unknown) {
  const r = await app.request(path, {
    method,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  return { status: r.status, body: (await r.json().catch(() => ({}))) as J }
}
const p = (...content: J[]): J => ({ type: 'paragraph', content })
const t = (text: string): J => ({ type: 'text', text })
const doc = (...content: J[]): J => ({ type: 'doc', content })

/** An owner, a token of theirs for the agent, a project, a picture, a task to point at and a member. */
async function world() {
  const owner = await makeOwner()
  const token = await issueApiToken(owner.ctx.actorId, owner.workspaceId, 'Agent', [], 30)
  const project = (await ok(token, 'create_project', { name: 'Website' })) as { id: string; key: string }
  const made = await ok(token, 'create_task', { project_id: project.id, title: 'Fix the menu' })
  const { task: tt } = (await rest(owner.token, 'GET', `/api/tasks/${made.id}`)).body as { task: { number: number } }
  const picture = (await ok(token, 'upload_file', { project_id: project.id, name: 'menu.png', content_base64: PNG })).id as string
  const ben = await addPerson(owner.ctx, owner.workspaceId, 'member', [project.id])
  return { owner, token, project, target: { id: made.id as string, number: tt.number }, picture, ben }
}

/* -------------------------------------------------------------- */

test('a caption written on a picture is kept, and reads back as written; a file keeps its own name', async () => {
  const w = await world()
  const report = (await ok(w.token, 'upload_file', { project_id: w.project.id, name: 'report.txt', text: 'hi' })).id as string
  const made = await ok(w.token, 'create_post', {
    project_id: w.project.id,
    title: 'Cover',
    body: `Here it is.\n\n![Обложка](file:${w.picture})\n\n![The report](file:${report})`,
  })
  const stored = ((await rest(w.owner.token, 'GET', `/api/posts/${made.id}`)).body.post as { body: { content: J[] } }).body
  const nodes = stored.content.filter((b) => b.type === 'attachment') as { attrs: J }[]
  assert.equal(nodes[0]!.attrs.name, 'Обложка')
  assert.equal(nodes[0]!.attrs.kind, 'image')
  assert.equal(nodes[1]!.attrs.name, 'report.txt', 'a file keeps the name it downloads under')
  const read = (await ok(w.token, 'read_post', { post_id: made.id })) as { post: { body: string } }
  assert.ok(read.post.body.includes(`![Обложка](file:${w.picture})`), read.post.body)

  // Written back as read, nothing changes; a caption changed is the new caption.
  await ok(w.token, 'update_post', { post_id: made.id, body: read.post.body })
  assert.deepEqual(((await rest(w.owner.token, 'GET', `/api/posts/${made.id}`)).body.post as J).body, stored)
  await ok(w.token, 'update_post', { post_id: made.id, body: read.post.body.replace('Обложка', 'Cover, wide') })
  const again = (await ok(w.token, 'read_post', { post_id: made.id })) as { post: { body: string } }
  assert.ok(again.post.body.includes(`![Cover, wide](file:${w.picture})`), again.post.body)

  // An empty caption is the file's name, as before.
  const task = await ok(w.token, 'create_task', { project_id: w.project.id, title: 'Plain', description: `![](file:${w.picture})` })
  const plain = (await ok(w.token, 'read_task', { task: task.id as string })) as { task: { body: string } }
  assert.ok(plain.task.body.includes(`![menu.png](file:${w.picture})`), plain.task.body)
})

test("a picture's name survives a rewrite of the words around it, however the read wrote it", async () => {
  const w = await world()
  const names = ['report [final].png', 'two  spaces.png', 'Screenshot 2026-12-07 at 10.15.00 AM.png', 'menu.png']
  const ids: string[] = []
  for (const name of names.slice(0, 3)) {
    ids.push((await ok(w.token, 'upload_file', { project_id: w.project.id, name, content_base64: PNG })).id as string)
  }
  ids.push(w.picture)
  const picture = (id: string, name: string) => ({
    type: 'attachment',
    attrs: { fileId: id, name, kind: 'image', size: 70, pixelWidth: 1, pixelHeight: 1 },
  })
  // As a person keeps it, the last one captioned by hand.
  const theirs = doc(
    p(t('Before the pictures.')),
    picture(ids[0]!, names[0]!),
    picture(ids[1]!, names[1]!),
    picture(ids[2]!, names[2]!),
    picture(ids[3]!, 'The menu, as a person captioned it'),
    p(t('After the pictures.')),
  )
  const made = await ok(w.token, 'create_post', { project_id: w.project.id, title: 'Shots', body: 'x' })
  assert.equal((await rest(w.owner.token, 'PATCH', `/api/posts/${made.id}`, { body: theirs })).status, 200)
  const read = (await ok(w.token, 'read_post', { post_id: made.id })) as { post: { body: string } }
  assert.ok(read.post.body.includes(`![report [final .png](file:${ids[0]})`), read.post.body)
  // Only the words near them changed, and the captioned one written with no caption at all.
  const written = read.post.body
    .replace('Before the pictures.', 'Before the shots.')
    .replace(`![The menu, as a person captioned it](file:${ids[3]})`, `![](file:${ids[3]})`)
  await ok(w.token, 'update_post', { post_id: made.id, body: written })
  const stored = ((await rest(w.owner.token, 'GET', `/api/posts/${made.id}`)).body.post as { body: { content: J[] } }).body
  assert.deepEqual(stored.content.slice(1, 6), (theirs.content as J[]).slice(1, 6))
  assert.deepEqual(stored.content[0], p(t('Before the shots.')))
})

/* ---------------------------------------------------- 1. stale whole bodies */

test("a whole description written on an old read is refused as stale, and the person's change stays", async () => {
  const w = await world()
  const task = await ok(w.token, 'create_task', { project_id: w.project.id, title: 'Plan', description: 'A\n\nB\n\nC' })
  const read = (await ok(w.token, 'read_task', { task: task.id as string })) as { task: { body: string; updated_at: string } }
  assert.equal(typeof read.task.updated_at, 'string')
  // A person changes B and adds D after the agent read it.
  await new Promise((r) => setTimeout(r, 5))
  const theirs = doc(p(t('A')), p(t('B, changed')), p(t('C')), p(t('D')))
  assert.equal((await rest(w.owner.token, 'PATCH', `/api/tasks/${task.id}`, { body: theirs })).status, 200)
  const said = await refused(w.token, 'update_task', {
    task_id: task.id,
    description: `${read.task.body}\n\nMine.`,
    base_updated_at: read.task.updated_at,
  })
  assert.match(said, /changed after you read it\. Read it again/)
  assert.deepEqual(((await rest(w.owner.token, 'GET', `/api/tasks/${task.id}`)).body.task as J).body, theirs)
  // Read again, written on what is there: taken, and its clock comes back for the next write.
  const fresh = (await ok(w.token, 'read_task', { task: task.id as string })) as { task: { body: string; updated_at: string } }
  const wrote = await ok(w.token, 'update_task', {
    task_id: task.id,
    description: `${fresh.task.body}\n\nMine.`,
    base_updated_at: fresh.task.updated_at,
  })
  assert.equal(typeof wrote.updated_at, 'string')
  const now = (await ok(w.token, 'read_task', { task: task.id as string })) as { task: { body: string } }
  assert.ok(now.task.body.includes('B, changed') && now.task.body.includes('D') && now.task.body.includes('Mine.'), now.task.body)
  await ok(w.token, 'update_task', { task_id: task.id, description: `${now.task.body}\n\nMore.`, base_updated_at: wrote.updated_at })
  // Without it, the write is today's: a client that does not send it is unaffected.
  await ok(w.token, 'update_task', { task_id: task.id, description: 'Rewritten.' })
  // Point edits need none.
  await ok(w.token, 'update_task', { task_id: task.id, edits: [{ old: 'Rewritten.', new: 'Rewritten again.' }] })
  // Over REST, the same refusal in its own code.
  const stale = await rest(w.owner.token, 'PATCH', `/api/tasks/${task.id}`, {
    body: doc(p(t('x'))),
    base_updated_at: '2020-01-01T00:00:00.000Z',
  })
  assert.equal(stale.status, 409)
  assert.equal((stale.body.error as J).code, 'stale')
  /* Any clock but the one read: a write that waited on the row's lock is
     stamped with its transaction's start, which can be older than a read. */
  const clock = ((await rest(w.owner.token, 'GET', `/api/tasks/${task.id}`)).body.task as { updated_at: string }).updated_at
  const later = new Date(Date.parse(clock) + 1000).toISOString()
  assert.equal((await rest(w.owner.token, 'PATCH', `/api/tasks/${task.id}`, { body: doc(p(t('x'))), base_updated_at: later })).status, 409)
  assert.equal((await rest(w.owner.token, 'PATCH', `/api/tasks/${task.id}`, { body: doc(p(t('x'))), base_updated_at: clock })).status, 200)
})

test('a whole announcement body written on an old read is refused as stale', async () => {
  const w = await world()
  const made = await ok(w.token, 'create_post', { project_id: w.project.id, title: 'News', body: 'One\n\nTwo' })
  const read = (await ok(w.token, 'read_post', { post_id: made.id })) as { post: { body: string; updated_at: string } }
  await new Promise((r) => setTimeout(r, 5))
  const theirs = doc(p(t('One')), p(t('Two, better')))
  assert.equal((await rest(w.owner.token, 'PATCH', `/api/posts/${made.id}`, { body: theirs })).status, 200)
  const said = await refused(w.token, 'update_post', {
    post_id: made.id,
    body: `${read.post.body}\n\nThree`,
    base_updated_at: read.post.updated_at,
  })
  assert.match(said, /changed after you read it/)
  assert.deepEqual(((await rest(w.owner.token, 'GET', `/api/posts/${made.id}`)).body.post as J).body, theirs)
  const fresh = (await ok(w.token, 'read_post', { post_id: made.id })) as { post: { body: string; updated_at: string } }
  const wrote = await ok(w.token, 'update_post', {
    post_id: made.id,
    body: `${fresh.post.body}\n\nThree`,
    base_updated_at: fresh.post.updated_at,
  })
  assert.equal(typeof wrote.updated_at, 'string')
  // A title alone is not a body: no base asked.
  await ok(w.token, 'update_post', { post_id: made.id, title: 'News, again' })
})

/* ----------------------------------------------- 2. labels and people changed */

test("labels and people are added and taken off on what the task has, keeping a person's change since the read", async () => {
  const w = await world()
  const labels = (await ok(w.token, 'list_labels', { project_id: w.project.id })) as { labels: { id: string; name: string }[] }
  const [bug, feature, improvement] = labels.labels.map((l) => l.id)
  const task = await ok(w.token, 'create_task', { project_id: w.project.id, title: 'Tag me', label_ids: [bug] })
  // A person puts on another after the agent read it.
  assert.equal((await rest(w.owner.token, 'PATCH', `/api/tasks/${task.id}`, { labels: [bug, feature] })).status, 200)
  await ok(w.token, 'update_task', { task_id: task.id, label_ids_add: [improvement] })
  const on = async () =>
    (((await rest(w.owner.token, 'GET', `/api/tasks/${task.id}`)).body.task as { labels: { id: string }[] }).labels ?? [])
      .map((l) => l.id)
      .sort()
  assert.deepEqual(await on(), [bug, feature, improvement].sort())
  await ok(w.token, 'update_task', { task_id: task.id, label_ids_remove: [bug] })
  assert.deepEqual(await on(), [feature, improvement].sort())
  // Taking one off that is not there, or adding one that is, changes nothing.
  await ok(w.token, 'update_task', { task_id: task.id, label_ids_add: [feature], label_ids_remove: [bug] })
  assert.deepEqual(await on(), [feature, improvement].sort())
  assert.match(await refused(w.token, 'update_task', { task_id: task.id, label_ids: [bug], label_ids_add: [feature] }), /not both/)
  const both = await rest(w.owner.token, 'PATCH', `/api/tasks/${task.id}`, { labels: [bug], labels_add: [feature] })
  assert.equal(both.status, 400)

  // People: one is added beside another, and taken off alone.
  await severalOn(w.project.id)
  const sam = await addPerson(w.owner.ctx, w.owner.workspaceId, 'member', [w.project.id])
  assert.equal((await rest(w.owner.token, 'PATCH', `/api/tasks/${task.id}`, { assignee_ids: [w.ben.actorId] })).status, 200)
  await ok(w.token, 'update_task', { task_id: task.id, assignee_ids_add: [sam.actorId] })
  const who = async () => ((await rest(w.owner.token, 'GET', `/api/tasks/${task.id}`)).body.task as { assignee_ids: string[] }).assignee_ids
  assert.deepEqual(await who(), [w.ben.actorId, sam.actorId])
  await ok(w.token, 'update_task', { task_id: task.id, assignee_ids_remove: [w.ben.actorId] })
  assert.deepEqual(await who(), [sam.actorId])
  // The rules of a whole set hold: one assignee unless the project says several.
  await severalOn(w.project.id, false)
  assert.equal((await call(w.token, 'update_task', { task_id: task.id, assignee_ids_add: [w.ben.actorId] })).isError, true)
  assert.deepEqual(await who(), [sam.actorId])
})

/* -------------------------------------------------- 3. update_doc needs a rev */

test('update_doc with a body needs base_rev, and a paragraph a person wrote since the read is never written over', async () => {
  const w = await world()
  const made = await ok(w.token, 'create_doc', { project_id: w.project.id, title: 'Brief', body: 'First.' })
  assert.match(await refused(w.token, 'update_doc', { doc_id: made.id, body: 'Mine.' }), /read_doc first and pass its rev as base_rev/)
  const raw = await rest(w.owner.token, 'PATCH', `/api/files/${made.id}`, { body: doc(p(t('x'))), from: 'markdown' })
  assert.equal(raw.status, 400)
  // The web's own write sends no `from`, and is as it was.
  const read = (await ok(w.token, 'read_doc', { doc_id: made.id })) as { file: { body: string; rev: number } }
  assert.equal((await rest(w.owner.token, 'PATCH', `/api/files/${made.id}`, { body: doc(p(t('First.')), p(t('Theirs.'))) })).status, 200)
  // Nobody has it open, so it keeps one body per revision: the old rev is stale, and theirs stays.
  assert.match(
    await refused(w.token, 'update_doc', { doc_id: made.id, body: `${read.file.body}\n\nMine.`, base_rev: read.file.rev }),
    /stale/,
  )
  const between = (await ok(w.token, 'read_doc', { doc_id: made.id })) as { file: { body: string; rev: number } }
  assert.ok(between.file.body.includes('Theirs.') && !between.file.body.includes('Mine.'), between.file.body)
  // Read again, written on what is there.
  const wrote = await ok(w.token, 'update_doc', { doc_id: made.id, body: `${between.file.body}\n\nMine.`, base_rev: between.file.rev })
  assert.equal(typeof wrote.rev, 'number')
  const now = (await ok(w.token, 'read_doc', { doc_id: made.id })) as { file: { body: string } }
  assert.ok(now.file.body.includes('Theirs.') && now.file.body.includes('Mine.'), now.file.body)
  // A rename alone asks for none.
  await ok(w.token, 'update_doc', { doc_id: made.id, title: 'Brief, renamed' })
})

/* ------------------------------------------ 4 and 5. read_project and list_tasks */

test('read_project of a large project is a summary under 30 000 characters, and list_tasks reads every task once', async () => {
  const w = await world()
  const lists = (await rest(w.owner.token, 'GET', `/api/projects/${w.project.id}/lists`)).body.lists as {
    id: string
    name: string
    finishes: boolean
  }[]
  const todo = lists.find((l) => l.name === 'Todo')!
  const doing = lists.find((l) => l.name === 'In Progress')!
  const done = lists.find((l) => l.name === 'Done')!
  const db = asTableOwner()
  const ws = w.owner.workspaceId
  const me = w.owner.ctx.actorId
  // 250 in Todo, 150 in progress, 99 done: with the one the world made, 500.
  await db`
    insert into task (id, workspace_id, project_id, author_id, title, sort_key, list_id, assignee_ids)
    select gen_random_uuid(), ${ws}, ${w.project.id}, ${me}, 'Todo task ' || i, 'b' || lpad(i::text, 4, '0'), ${todo.id},
           case when i % 5 = 0 then array[${w.ben.actorId}]::uuid[] else '{}'::uuid[] end
    from generate_series(1, 250) i`
  await db`
    insert into task (id, workspace_id, project_id, author_id, title, sort_key, list_id)
    select gen_random_uuid(), ${ws}, ${w.project.id}, ${me}, 'Doing task ' || i, 'b' || lpad(i::text, 4, '0'), ${doing.id}
    from generate_series(1, 150) i`
  await db`
    insert into task (id, workspace_id, project_id, author_id, title, sort_key, list_id, completed_at)
    select gen_random_uuid(), ${ws}, ${w.project.id}, ${me}, 'Done task ' || i, 'b' || lpad(i::text, 4, '0'), ${done.id}, now()
    from generate_series(1, 99) i`
  // Thirty announcements of a page each.
  const page = 'This is a long paragraph of an announcement that goes on for a while. '.repeat(45)
  await db`
    insert into post (id, workspace_id, project_id, author_id, title, body, published_at)
    select gen_random_uuid(), ${ws}, ${w.project.id}, ${me}, 'News ' || i,
           jsonb_build_object('type', 'doc', 'content', jsonb_build_array(jsonb_build_object('type', 'paragraph',
             'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text', ${page}::text))))),
           now() - make_interval(mins => i)
    from generate_series(1, 30) i`
  // A hundred files: pictures, which are listed with signed links, and links.
  await db`
    insert into file (id, workspace_id, project_id, author_id, name, storage_key, content_type, size_bytes)
    select gen_random_uuid(), ${ws}, ${w.project.id}, ${me}, 'shot-' || i || '.png', 'k/' || gen_random_uuid(), 'image/png', 70
    from generate_series(1, 70) i`
  await db`
    insert into file (id, workspace_id, project_id, author_id, name, url)
    select gen_random_uuid(), ${ws}, ${w.project.id}, ${me}, 'Mockup ' || i, 'https://www.figma.com/file/abc' || i
    from generate_series(1, 30) i`

  const r = await call(w.token, 'read_project', { project_id: w.project.id })
  assert.notEqual(r.isError, true, textOf(r))
  const said = r.content.map((c) => c.text).join('')
  assert.ok(said.length < 30_000, `${said.length} characters`)
  assert.ok(!said.includes('"type":"doc"'), 'no body in the editor’s JSON')
  assert.ok(!said.includes('token='), 'no signed link')
  assert.ok(!said.includes('avatar_url'))
  assert.ok(!said.includes(':null'), 'no null fields')
  const data = dataOf(r) as {
    lists: { id: string; name: string; tasks: number; finishes?: boolean }[]
    open_tasks: {
      list: string
      list_id: string
      tasks: { id: string; handle: string; url: string; assignees?: string[] }[]
      more?: number
    }[]
    posts: J[]
    files: J[]
    more_files?: boolean
  }
  assert.equal(data.lists.find((l) => l.id === todo.id)!.tasks, 250)
  const todoTasks = data.open_tasks.find((l) => l.list_id === todo.id)!
  assert.equal(todoTasks.tasks.length, 10)
  assert.equal(todoTasks.more, 240)
  assert.match(todoTasks.tasks[0]!.handle, new RegExp(`^${w.project.key}-\\d+$`))
  assert.match(todoTasks.tasks[0]!.url, /\/tasks\/\d+$/)
  assert.ok(!data.open_tasks.some((l) => l.list_id === done.id), 'a finishing list has no open tasks')
  assert.equal(data.posts.length, 20)
  assert.ok(!('body' in data.posts[0]!))
  assert.equal(data.files.length, 30)
  assert.equal(data.more_files, true)

  // list_tasks: a list read whole, a page at a time, each task once.
  const seen = new Set<string>()
  let cursor: string | undefined
  let pages = 0
  do {
    const got = (await ok(w.token, 'list_tasks', { project_id: w.project.id, list_id: todo.id, ...(cursor ? { cursor } : {}) })) as {
      tasks: { id: string; handle: string; url: string }[]
      next_cursor?: string
      total?: number
    }
    for (const row of got.tasks) {
      assert.ok(!seen.has(row.id), `${row.handle} twice`)
      seen.add(row.id)
    }
    if (pages === 0) assert.equal(got.total, 250)
    cursor = got.next_cursor
    pages++
  } while (cursor && pages < 10)
  assert.equal(seen.size, 250)

  // The project's open tasks: every one of them, none done.
  const open = new Set<string>()
  cursor = undefined
  pages = 0
  do {
    const got = (await ok(w.token, 'list_tasks', { project_id: w.project.id, ...(cursor ? { cursor } : {}) })) as {
      tasks: { id: string; list?: string; done?: boolean }[]
      next_cursor?: string
    }
    for (const row of got.tasks) {
      assert.notEqual(row.done, true)
      open.add(row.id)
    }
    cursor = got.next_cursor
    pages++
  } while (cursor && pages < 20)
  assert.equal(open.size, 401)
  // One person's, from as many pages as it takes.
  const bens = (await ok(w.token, 'list_tasks', { project_id: w.project.id, list_id: todo.id, assignee_id: w.ben.actorId })) as {
    tasks: { assignees: string[] }[]
  }
  assert.equal(bens.tasks.length, 50)
})

/* ------------------------------------------------ 6. chat in the agent's dialect */

test('a message read and written back unchanged is the message it was, pictures, mentions and chips included', async () => {
  const w = await world()
  const rooms = (await rest(w.owner.token, 'GET', '/api/conversations')).body.conversations as { id: string; project_id: string | null }[]
  const room = rooms.find((c) => c.project_id === w.project.id)!
  const chip = {
    type: 'taskref',
    attrs: { id: w.target.id, projectId: w.project.id, number: w.target.number, key: w.project.key, title: 'Fix the menu' },
  }
  const mention = { type: 'mention', attrs: { id: w.ben.actorId, label: 'Ben' } }
  const body = doc(p(t('Ask '), mention, t(' about '), chip, t(', typo here.')), {
    type: 'attachment',
    attrs: { fileId: w.picture, name: 'menu.png', kind: 'image', size: 70, pixelWidth: 1, pixelHeight: 1 },
  })
  const sent = (await rest(w.owner.token, 'POST', `/api/conversations/${room.id}/messages`, { body })).body as { id: string }
  const before = ((await rest(w.owner.token, 'GET', `/api/messages/${sent.id}`)).body.message as J).body
  const read = (await ok(w.token, 'read_messages', { conversation_id: room.id })) as {
    messages: { id: string; text: string; attachments?: { id: string; url: string }[] }[]
  }
  const mine = read.messages.find((m) => m.id === sent.id)!
  assert.ok(!mine.text.includes('token='), mine.text)
  assert.ok(mine.text.includes(`![menu.png](file:${w.picture})`), mine.text)
  assert.ok(mine.text.includes(`@Ben about ${w.project.key}-${w.target.number}`), mine.text)
  assert.ok(mine.attachments?.[0]?.url.includes('token='), 'the link is beside the text')
  await ok(w.token, 'update_message', { message_id: sent.id, body: mine.text })
  assert.deepEqual(((await rest(w.owner.token, 'GET', `/api/messages/${sent.id}`)).body.message as J).body, before)
  // A typo fixed changes that block; the picture's block is kept whole.
  await ok(w.token, 'update_message', { message_id: sent.id, body: mine.text.replace('typo here', 'fixed') })
  const after = ((await rest(w.owner.token, 'GET', `/api/messages/${sent.id}`)).body.message as { body: { content: J[] } }).body
  assert.deepEqual(after.content[1], (before as { content: J[] }).content[1])
  assert.ok(JSON.stringify(after.content[0]).includes('"taskref"'), 'the chip is a chip again in the room of its project')
  // Somebody who cannot see the room is not told it exists.
  const stranger = await makeOwner()
  assert.equal((await rest(stranger.token, 'GET', `/api/messages/${sent.id}`)).status, 404)
})

test('a comment read and written back unchanged is the comment it was', async () => {
  const w = await world()
  const mention = { type: 'mention', attrs: { id: w.ben.actorId, label: 'Ben' } }
  const chip = {
    type: 'taskref',
    attrs: { id: w.target.id, projectId: w.project.id, number: w.target.number, key: w.project.key, title: 'Fix the menu' },
  }
  const body = doc(p(t('Thanks '), mention, t(', see '), chip), {
    type: 'attachment',
    attrs: { fileId: w.picture, name: 'menu.png', kind: 'image', size: 70, pixelWidth: 1, pixelHeight: 1 },
  })
  const said = (await rest(w.owner.token, 'POST', `/api/tasks/${w.target.id}/comments`, { body })).body as { id: string }
  const before = ((await rest(w.owner.token, 'GET', `/api/comments/${said.id}`)).body.comment as J).body
  const read = (await ok(w.token, 'read_task', { task: w.target.id })) as { comments: { id: string; body: string }[] }
  const mine = read.comments.find((c) => c.id === said.id)!
  await ok(w.token, 'update_comment', { comment_id: said.id, body: mine.body })
  assert.deepEqual(((await rest(w.owner.token, 'GET', `/api/comments/${said.id}`)).body.comment as J).body, before)
  const stranger = await makeOwner()
  assert.equal((await rest(stranger.token, 'GET', `/api/comments/${said.id}`)).status, 404)
})

test('a comment on a task in the trash is not read alone, as the task’s list of them is not', async () => {
  const w = await world()
  const said = (await rest(w.owner.token, 'POST', `/api/tasks/${w.target.id}/comments`, { body: doc(p(t('Seen.'))) })).body as {
    id: string
  }
  assert.equal((await rest(w.owner.token, 'GET', `/api/comments/${said.id}`)).status, 200)
  assert.equal((await rest(w.owner.token, 'DELETE', `/api/tasks/${w.target.id}`)).status, 200)
  assert.equal((await rest(w.owner.token, 'GET', `/api/tasks/${w.target.id}/comments`)).status, 404)
  assert.equal((await rest(w.owner.token, 'GET', `/api/comments/${said.id}`)).status, 404)
})

test('an imported comment or message read alone names no author, as its list does', async () => {
  const w = await world()
  const said = (await rest(w.owner.token, 'POST', `/api/tasks/${w.target.id}/comments`, { body: doc(p(t('From Linear.'))) })).body as {
    id: string
  }
  const rooms = (await rest(w.owner.token, 'GET', '/api/conversations')).body.conversations as { id: string; project_id: string | null }[]
  const room = rooms.find((c) => c.project_id === w.project.id)!
  const sent = (await rest(w.owner.token, 'POST', `/api/conversations/${room.id}/messages`, { body: doc(p(t('From Slack.'))) })).body as {
    id: string
  }
  // Brought in by the owner, said as somebody who is not a member.
  await asTableOwner()`update comment set said_as = 'Ann at Linear' where id = ${said.id}`
  await asTableOwner()`update message set said_as = 'Ann at Slack' where id = ${sent.id}`
  const comment = (await rest(w.owner.token, 'GET', `/api/comments/${said.id}`)).body.comment as J
  assert.equal(comment.author_id, null)
  const message = (await rest(w.owner.token, 'GET', `/api/messages/${sent.id}`)).body.message as J
  assert.equal(message.author_id, null)
})

/* -------------------------------------------------------- 7. a link's address */

test("a link's own address is read as link, and url is where it opens in Tuff", async () => {
  const w = await world()
  const address = 'https://www.figma.com/file/xyz/Mockups'
  const made = (await ok(w.token, 'add_link', { project_id: w.project.id, name: 'Mockups', link: address })) as { id: string }
  const folder = (await ok(w.token, 'list_folder', { project_id: w.project.id })) as { files: { id: string; link?: string; url: string }[] }
  const row = folder.files.find((f) => f.id === made.id)!
  assert.equal(row.link, address)
  assert.match(row.url, /\/files\/\d+$/)
  const project = (await ok(w.token, 'read_project', { project_id: w.project.id })) as {
    files: { id: string; link?: string; url: string }[]
  }
  const there = project.files.find((f) => f.id === made.id)!
  assert.equal(there.link, address)
  assert.match(there.url, /\/files\/\d+$/)
  const read = (await ok(w.token, 'read_doc', { doc_id: made.id })) as { file: { link?: string; url: string } }
  assert.equal(read.file.link, address)
  assert.match(read.file.url, /\/files\/\d+$/)
  // A picture has no link.
  assert.equal(folder.files.find((f) => f.id === w.picture)?.link, undefined)
})

/* ------------------------------------------------------------- 8. less noise */

test('read_activity gives each line its url and handle and the project once; reads carry no nulls or faces', async () => {
  const w = await world()
  await ok(w.token, 'update_task', { task_id: w.target.id, title: 'Fix the menu, now' })
  const r = await call(w.token, 'read_activity', { project_id: w.project.id })
  assert.notEqual(r.isError, true, textOf(r))
  const raw = textOf(r)
  assert.ok(!raw.includes('avatar_url'), raw)
  assert.ok(!raw.includes(':null'), raw)
  assert.ok(!raw.includes('\n  '), 'compact, not indented')
  const data = dataOf(r) as { projects: { id: string; key: string; url: string }[]; events: J[] }
  assert.equal(data.projects.length, 1)
  assert.equal(data.projects[0]!.key, w.project.key)
  const line = data.events.find((e) => e.object_id === w.target.id)!
  assert.equal(line.handle, `${w.project.key}-${w.target.number}`)
  assert.match(String(line.url), new RegExp(`/tasks/${w.target.number}$`))
  assert.ok(!('project_name' in line) && !('project_slug' in line))
  const people = textOf(await call(w.token, 'list_people'))
  assert.ok(!people.includes('avatar_url'))
})

test('a removed due date reads as removed in the feed: meta keeps its nulls', async () => {
  const w = await world()
  assert.equal((await rest(w.owner.token, 'PATCH', `/api/tasks/${w.target.id}`, { due_on: '2027-01-15' })).status, 200)
  assert.equal((await rest(w.owner.token, 'PATCH', `/api/tasks/${w.target.id}`, { due_on: null })).status, 200)
  const data = (await ok(w.token, 'read_activity', { object_id: w.target.id })) as { events: { meta?: J }[] }
  const metas = data.events.map((e) => e.meta ?? {})
  assert.ok(
    metas.some((m) => 'due' in m && m.due === null),
    JSON.stringify(metas),
  )
  assert.ok(
    metas.some((m) => m.due === '2027-01-15'),
    JSON.stringify(metas),
  )
})

/* ----------------------------------- the agent-experience audit of 12 December */

test("an event's notes or people written whole on an old read are refused as stale; people are added and taken off on who is on it", async () => {
  const w = await world()
  const sam = await addPerson(w.owner.ctx, w.owner.workspaceId, 'member', [w.project.id])
  const vera = await addPerson(w.owner.ctx, w.owner.workspaceId, 'member', [w.project.id])
  const day = new Date(Date.now() + 7 * 864e5)
  const at = (h: number) => new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), h)).toISOString()
  const made = await ok(w.token, 'create_event', {
    project_id: w.project.id,
    title: 'Planning',
    starts_at: at(10),
    ends_at: at(11),
    participant_ids: [w.ben.actorId, sam.actorId],
    notes: 'A\n\nB',
  })
  const read = (await ok(w.token, 'read_event', { event_id: made.id })) as { body: string; updated_at: string }
  assert.equal(typeof read.updated_at, 'string')
  // A person adds an agenda and Vera after the agent read it.
  await new Promise((r) => setTimeout(r, 5))
  const theirs = doc(p(t('A')), p(t('B')), p(t('C, the agenda')))
  const changed = await rest(w.owner.token, 'PATCH', `/api/events/${made.id}`, {
    body: theirs,
    participant_ids: [w.ben.actorId, sam.actorId, vera.actorId],
  })
  assert.equal(changed.status, 200)
  const event = async () =>
    (await rest(w.owner.token, 'GET', `/api/events/${made.id}`)).body.event as { body: J; participant_ids: string[] }
  assert.match(
    await refused(w.token, 'update_event', {
      event_id: made.id,
      notes: `${read.body}\n\nRecording`,
      base_updated_at: read.updated_at,
    }),
    /changed after you read it\. Read it again/,
  )
  assert.match(
    await refused(w.token, 'update_event', {
      event_id: made.id,
      participant_ids: [w.ben.actorId, sam.actorId],
      base_updated_at: read.updated_at,
    }),
    /changed after you read it/,
  )
  assert.deepEqual((await event()).body, theirs)
  assert.deepEqual((await event()).participant_ids, [w.ben.actorId, sam.actorId, vera.actorId])
  // Added and taken off on who is on it now: Vera stays.
  await ok(w.token, 'update_event', { event_id: made.id, participant_ids_remove: [sam.actorId] })
  assert.deepEqual((await event()).participant_ids, [w.ben.actorId, vera.actorId])
  const wrote = await ok(w.token, 'update_event', { event_id: made.id, participant_ids_add: [sam.actorId] })
  assert.deepEqual((await event()).participant_ids, [w.ben.actorId, vera.actorId, sam.actorId])
  assert.equal(typeof wrote.updated_at, 'string')
  assert.match(
    await refused(w.token, 'update_event', { event_id: made.id, participant_ids: [sam.actorId], participant_ids_add: [vera.actorId] }),
    /not both/,
  )
  // Some words of the notes changed in place keep the person's agenda.
  await ok(w.token, 'update_event', { event_id: made.id, edits: [{ old: 'B', new: 'B, done' }] })
  const now = (await ok(w.token, 'read_event', { event_id: made.id })) as { body: string; updated_at: string }
  assert.ok(now.body.includes('B, done') && now.body.includes('C, the agenda'), now.body)
  assert.match(await refused(w.token, 'update_event', { event_id: made.id, edits: [{ old: 'Nowhere', new: 'x' }] }), /./)
  assert.match(await refused(w.token, 'update_event', { event_id: made.id, notes: 'x', edits: [{ old: 'A', new: 'a' }] }), /not both/)
  // On a fresh read, taken; without a base, the write is today's.
  await ok(w.token, 'update_event', { event_id: made.id, notes: `${now.body}\n\nRecording`, base_updated_at: now.updated_at })
  await ok(w.token, 'update_event', { event_id: made.id, notes: 'Rewritten.' })
  // Over REST, the refusal in its own code; the two ways of naming people are one or the other.
  const stale = await rest(w.owner.token, 'PATCH', `/api/events/${made.id}`, {
    body: doc(p(t('x'))),
    base_updated_at: '2020-01-01T00:00:00.000Z',
  })
  assert.equal(stale.status, 409)
  assert.equal((stale.body.error as J).code, 'stale')
  const both = await rest(w.owner.token, 'PATCH', `/api/events/${made.id}`, { participant_ids: [], participant_ids_add: [sam.actorId] })
  assert.equal(both.status, 400)
  // A title alone asks no base.
  assert.equal(
    (
      await rest(w.owner.token, 'PATCH', `/api/events/${made.id}`, {
        title: 'Planning, again',
        base_updated_at: '2020-01-01T00:00:00.000Z',
      })
    ).status,
    200,
  )
})

test('read_messages is newest first, and before reads the older ones', async () => {
  const w = await world()
  const rooms = (await ok(w.token, 'list_conversations')) as { conversations: J[] }
  const main = rooms.conversations.find((r) => r.room === 'Website · main')
  assert.ok(main, JSON.stringify(rooms.conversations))
  for (const said of ['one', 'two', 'three']) {
    await ok(w.token, 'send_message', { conversation_id: main.id, body: said })
    await new Promise((r) => setTimeout(r, 5))
  }
  const page = (await ok(w.token, 'read_messages', { conversation_id: main.id, limit: 2 })) as {
    messages: { text: string; at: string }[]
    next_cursor: string
  }
  assert.deepEqual(
    page.messages.map((m) => m.text),
    ['three', 'two'],
  )
  const older = (await ok(w.token, 'read_messages', { conversation_id: main.id, limit: 2, before: page.next_cursor })) as {
    messages: { text: string; at: string }[]
  }
  assert.equal(older.messages[0]!.text, 'one')
  assert.ok(older.messages.every((m) => Date.parse(m.at) <= Date.parse(page.messages.at(-1)!.at)))
})

test('list_conversations names each room by its project and counts in numbers; list_people says each right once', async () => {
  const w = await world()
  const rooms = (await ok(w.token, 'list_conversations')) as { conversations: J[] }
  const main = rooms.conversations.find((r) => r.room === 'Website · main')!
  assert.equal(main.project_id, w.project.id)
  assert.equal(typeof main.unread, 'number')
  assert.equal(typeof main.mentions, 'number')
  for (const gone of ['can', 'notify', 'read_through', 'hidden', 'left', 'name', 'project_slug']) assert.ok(!(gone in main), gone)
  const { people } = (await ok(w.token, 'list_people')) as { people: J[] }
  for (const person of people) {
    for (const gone of ['may_create_projects', 'may_see_members', 'may_see_reports', 'may_invite_people', 'may_connect_agents'])
      assert.ok(!(gone in person), gone)
    for (const kept of ['creates_projects', 'sees_members', 'sees_reports', 'invites_people', 'connects_agents'])
      assert.equal(typeof person[kept], 'boolean', kept)
  }
})

test("a handle is the task it names, never another project's task whose words mention it", async () => {
  const w = await world()
  const other = (await ok(w.token, 'create_project', { name: 'Other' })) as { id: string }
  const made = await ok(w.token, 'create_task', { project_id: other.id, title: 'Placeholder' })
  const { number } = (await rest(w.owner.token, 'GET', `/api/tasks/${made.id}`)).body.task as { number: number }
  const handle = `QZX-${number}`
  await ok(w.token, 'update_task', { task_id: made.id, title: `Follow up on ${handle}` })
  // Search finds it by its words, with the number asked for — which is what took it before.
  const found = await rest(w.owner.token, 'GET', `/api/search?${new URLSearchParams({ q: handle, type: 'task' })}`)
  assert.ok((found.body.results as { id: string; number: number }[]).some((r) => r.id === made.id && r.number === number))
  assert.match(await refused(w.token, 'read_task', { task: handle }), new RegExp(`No task ${handle} that you can see`))
  // Its own handle still finds it.
  const key = ((await rest(w.owner.token, 'GET', `/api/projects/${other.id}`)).body as { key: string }).key
  const read = (await ok(w.token, 'read_task', { task: `${key}-${number}` })) as { task: { id: string } }
  assert.equal(read.task.id, made.id)
})

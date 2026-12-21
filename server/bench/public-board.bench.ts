import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { app } from '../src/http/routes.js'
import { closeRealtime } from '../src/realtime.js'
import { keepBoardHeadsFor } from '../src/http/publicBoard.js'
import { addPerson, asTableOwner, closeDb, makeOwner, makeProject } from '../test/helpers.js'
import { tookAsync } from './time.js'

/*
 * What a board shared to the web costs on the design's ten thousand tasks,
 * migration 512. A
 * stranger's head read (every column counted, its first pages, those
 * cards' steps, everybody and every label on the board), the same read
 * kept for a crowd, and a column's next page of fifty and of two hundred.
 */

after(async () => {
  await closeRealtime()
  await closeDb()
})

const call = (method: string, path: string, token: string | null, body?: unknown) =>
  app.request(path, {
    method,
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': `192.0.2.${Math.floor(Math.random() * 250) + 1}`,
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })

test('a shared board of ten thousand tasks is read inside the budget', async () => {
  const { ctx, workspaceId, token } = await makeOwner()
  const project = await makeProject(ctx, workspaceId, 'The big one')
  const people = [ctx.actorId]
  for (let i = 0; i < 9; i++) people.push((await addPerson(ctx, workspaceId, 'member', [project])).actorId)
  const labels: string[] = []
  for (let i = 0; i < 20; i++) {
    const r = await call('POST', `/api/projects/${project}/labels`, token, { name: `Label ${i}` })
    labels.push(((await r.json()) as { id: string }).id)
  }
  const owner = asTableOwner()
  await owner`
    insert into task_list (id, workspace_id, project_id, author_id, name, sort_key, icon, finishes)
    select gen_random_uuid(), ${workspaceId}, ${project}, ${ctx.actorId}, v.name, v.key, v.icon, v.finishes
    from (values ('Backlog','a0','open',false), ('Doing','a1','doing',false),
                 ('In review','a2','review',false), ('Done','a3','done',true)) as v(name, key, icon, finishes)`
  /* Ten thousand cards across the four, a person on every third. */
  await owner`
    insert into task (id, workspace_id, project_id, author_id, title, sort_key, due_on, list_id, completed_at, assignee_ids)
    select gen_random_uuid(), ${workspaceId}, ${project}, ${ctx.actorId}, 'Task ' || i, 'e' || lpad(i::text, 5, '0'),
           case when i % 3 = 0 then current_date - (i % 30) else null end,
           (select id from task_list l where l.project_id = ${project} order by l.sort_key offset (i % 4) limit 1),
           case when i % 4 = 3 then now() else null end,
           case when i % 3 = 0 then array[(${people}::uuid[])[1 + i % 10]] else '{}' end
    from generate_series(1, 10000) i`
  /* Three steps under each of the first thousand, and a label on every fifth card. */
  await owner`
    insert into task (id, workspace_id, project_id, author_id, title, sort_key, parent_id, assignee_ids)
    select gen_random_uuid(), ${workspaceId}, ${project}, ${ctx.actorId}, 'Step ' || s, 'a' || s, t.id,
           array[(${people}::uuid[])[1 + (t.number + s) % 10]]
    from (select id, number from task where project_id = ${project} and parent_id is null order by sort_key limit 1000) t
    cross join generate_series(1, 3) s`
  await owner`
    insert into task_label (id, workspace_id, task_id, label_id)
    select gen_random_uuid(), ${workspaceId}, t.id, (${labels}::uuid[])[1 + (t.number / 5) % 20]
    from task t where t.project_id = ${project} and t.parent_id is null and t.number % 5 = 0`
  await owner`analyze task`

  const on = await call('PUT', `/api/projects/${project}/public`, token, { public: true })
  const link = ((await on.json()) as { token: string }).token
  const look = (path = '') => call('GET', `/api/public/boards/${link}${path}`, null)

  keepBoardHeadsFor(0)
  await look() // warm the plans
  const heads: number[] = []
  type Board = {
    lists: { id: string; total: number; next_cursor: string }[]
    tasks: unknown[]
    people: unknown[]
    labels: unknown[]
  }
  let board: Board | null = null
  for (let i = 0; i < 5; i++) {
    heads.push(
      await tookAsync(async () => {
        const r = await look()
        assert.equal(r.status, 200)
        board = (await r.json()) as Board
      }),
    )
  }
  assert.equal(
    board!.lists.reduce((n, l) => n + l.total, 0),
    10_000,
  )
  assert.equal(board!.tasks.length, 200)
  assert.equal(board!.people.length, 10)
  assert.equal(board!.labels.length, 20)

  keepBoardHeadsFor(30_000)
  await look()
  const kept: number[] = []
  for (let i = 0; i < 5; i++) kept.push(await tookAsync(async () => assert.equal((await look()).status, 200)))

  const list = board!.lists[0]!
  const pages: Record<number, number[]> = { 50: [], 200: [] }
  for (const limit of [50, 200] as const) {
    for (let i = 0; i < 5; i++) {
      pages[limit]!.push(
        await tookAsync(async () => {
          const r = await look(`?list=${list.id}&cursor=${encodeURIComponent(list.next_cursor)}&limit=${limit}`)
          assert.equal(r.status, 200)
          assert.equal(((await r.json()) as { tasks: unknown[] }).tasks.length, limit)
        }),
      )
    }
  }
  const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]!
  const said = {
    head: Math.round(median(heads)),
    headKept: Math.round(median(kept)),
    page50: Math.round(median(pages[50]!)),
    page200: Math.round(median(pages[200]!)),
  }
  console.log('shared board, 10 000 tasks (median ms):', said)
  assert.ok(said.head < 200, `the head read took ${said.head} ms`)
  assert.ok(said.headKept < 50, `the kept head took ${said.headKept} ms`)
  assert.ok(said.page50 < 200, `a page of fifty took ${said.page50} ms`)
  assert.ok(said.page200 < 200, `a page of two hundred took ${said.page200} ms`)
})

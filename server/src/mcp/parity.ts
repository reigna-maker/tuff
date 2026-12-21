/**
 * What a person configures in the app, as tools.
 * A customer asked for every action through MCP, "including
 * creating and fully configuring new projects", and the audit is the list of
 * what that means: the project's settings and who is on it, its lists,
 * labels and sprints, its channels, and the smaller things a person does in
 * passing — a reaction, a pin, an hour logged, a task watched.
 *
 * Each is one request to the endpoint the web uses, as the token's person or
 * agent, so `can()`, row-level security and the limits decide exactly as
 * they do for the screen. Nothing here decides who is on a project or what
 * they may do there: the server refuses both to every token, and a tool
 * that carried them would be a second way to grant them — so none does.
 * What stays out, and why, is the spec's to say.
 *
 * What a tool answers is what the agent sent, or what the server made of
 * it — never another person's words unwrapped. A name somebody else wrote
 * comes back only through `asData`, as data.
 */
import type { McpServer, RegisteredTool } from '@modelcontextprotocol/sdk/server/mcp.js'
import { ListColor, ListIcon, MarkIcon, MarkTint, Tool } from '@tracker/shared-schema'
import { z } from 'zod'

type Call = (path: string, init?: RequestInit) => Promise<unknown>
type Place = 'tasks' | 'posts' | 'files'
type Said = { content: { type: 'text'; text: string }[] }

/** What `tuffServer` lends these tools: its call, its addresses and its ways of answering. */
export type Kit = {
  server: McpServer
  made: Record<string, RegisteredTool>
  call: Call
  site: string
  workspace: () => Promise<string>
  url: (projectId: string, tool?: Place, number?: number | null) => Promise<string>
  /** A project's name, key and slug are read once per connection; renamed, it is read again. */
  forget: (projectId: string) => void
  projectOf: (projectId: string) => Promise<{ slug: string; name: string; key?: string }>
  taskNamed: (task: string) => Promise<string>
  brief: (said: Record<string, unknown>) => Said
  asData: (kind: string, value: unknown) => string
}

/* The label colours the endpoint takes — `labels.ts`, the product's ten. */
const LabelColor = z.enum(['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'indigo', 'purple', 'pink', 'grey'])
const Day = z.string().describe('A day, YYYY-MM-DD.')

export function parityTools(k: Kit): void {
  const { server, made, call, brief, asData } = k
  const data = (kind: string, value: unknown): Said => ({ content: [{ type: 'text' as const, text: asData(kind, value) }] })
  const room = async (id: string) => `${k.site}/${await k.workspace()}/chat/${id}`
  const body = (value: Record<string, unknown>) =>
    JSON.stringify(Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)))

  /* ------------------------------------------------------------- projects */

  made.update_project = server.tool(
    'update_project',
    "Change a project's settings: its name, its description, which tools it has (posts, tasks, files, messages, and calendar on or off — at least one of the five), its mark (mark_icon, and mark_tint 0–9; null gives the project its own back), whether a task may have several assignees (several_assignees; off, a task has one), and its week: the day it starts on (week_starts, 1 Monday … 7 Sunday) and its weekend days (weekend, ISO days, at most six). Only what is given changes. Only somebody who holds the project's settings right can.",
    {
      project_id: z.uuid(),
      name: z.string().min(1).max(200).optional(),
      /** '' clears it. */
      description: z.string().max(2000).optional(),
      tools: z.array(Tool).optional(),
      calendar: z.boolean().optional().describe('The Calendar tool: its tasks and events by date.'),
      mark_icon: MarkIcon.nullable().optional(),
      mark_tint: MarkTint.nullable().optional(),
      several_assignees: z.boolean().optional(),
      week_starts: z.int().min(1).max(7).optional(),
      weekend: z.array(z.int().min(1).max(7)).max(6).optional(),
    },
    async ({ project_id, ...change }) => {
      await call(`/api/projects/${project_id}`, { method: 'PATCH', body: body(change) })
      k.forget(project_id)
      /* Its name only when it was this call's to give: otherwise it is
         somebody else's words, answered outside the wrapper. */
      return brief({ ok: true, id: project_id, ...(change.name !== undefined ? { name: change.name } : {}), url: await k.url(project_id) })
    },
  )

  /* A project's copy as a template — the shape of the work, not its state:
     the same press as the app's Copy project (`POST /api/projects/:id/copy`). */
  made.copy_project = server.tool(
    'copy_project',
    "Start a new project as a copy of one, as a template: its description, tools, lists and labels, and its tasks and subtasks by title. Nothing arrives done — a finished task lands in the first open list. With starts_on (YYYY-MM-DD) each due date falls as far after it as it fell after the source's first; without, the copies have no dates. Nobody else is put on it. Answers with its id, name, key and url.",
    { project_id: z.uuid(), name: z.string().min(1).max(200), starts_on: Day.optional() },
    async ({ project_id, name, starts_on }) => {
      const { id } = (await call(`/api/projects/${project_id}/copy`, { method: 'POST', body: body({ name, starts_on }) })) as { id: string }
      const read = await k.projectOf(id)
      return brief({ id, name, key: read.key ?? null, slug: read.slug, url: await k.url(id) })
    },
  )

  made.list_project_members = server.tool(
    'list_project_members',
    'The people and agents on a project, each with the rights they hold there (task.create, task.delete, channel.create, channel.delete, edit.any, manage) and their role in the workspace. An agent carries may_give_work.',
    { project_id: z.uuid() },
    async ({ project_id }) => {
      const { members } = (await call(`/api/projects/${project_id}/members`)) as {
        members: { actor_id: string; name: string; role: string | null; rights: string[] | null; agent: boolean; may_give_work?: boolean }[]
      }
      return data(
        'members',
        members.map((m) => ({
          id: m.actor_id,
          name: m.name,
          role: m.role,
          rights: m.rights ?? [],
          agent: m.agent,
          ...(m.agent ? { may_give_work: m.may_give_work ?? false } : {}),
        })),
      )
    },
  )

  /* Putting somebody on a project is not here: who is on a project is a
     person's decision, and the endpoint refuses every token
     (`project.member.add` in `NEVER_VIA_MCP`). The tool that was here let a
     person's token put anybody in the workspace — their own agent included —
     on any project they were on. */

  /* ---------------------------------------------------------------- lists */

  const LIST =
    "icon is the list's mark, the stage its work is at: backlog, open, started, doing, review, done or stopped. color is one of red, orange, yellow, green, teal, blue, indigo, purple, pink or grey (null lets the mark decide). finishes: true makes it a list where work is done — every task in it counts as finished."

  made.create_list = server.tool(
    'create_list',
    `Add a list to a project, after its others. A task's list is the whole of its status, and a board draws the lists as its columns. ${LIST} Answers with its id.`,
    {
      project_id: z.uuid(),
      name: z.string().min(1).max(200),
      icon: ListIcon.optional(),
      color: ListColor.nullable().optional(),
      finishes: z.boolean().optional(),
    },
    async ({ project_id, ...list }) => {
      const { id } = (await call(`/api/projects/${project_id}/lists`, { method: 'POST', body: body(list) })) as { id: string }
      return brief({ id, name: list.name })
    },
  )

  made.update_list = server.tool(
    'update_list',
    "Change a list: rename it, change its mark or colour, set its progress (0 still figuring it out … 1 making it), or move it — after another list's id, or first with null. icon is the list's mark: backlog, open, started, doing, review, done or stopped. color is one of red, orange, yellow, green, teal, blue, indigo, purple, pink or grey (null lets the mark decide). Only what is given changes. Whether a list finishes work is changed in Tuff: it finishes or reopens every task in the list at once. List ids come from read_project.",
    {
      list_id: z.uuid(),
      name: z.string().min(1).max(200).optional(),
      icon: ListIcon.optional(),
      color: ListColor.nullable().optional(),
      progress: z.number().min(0).max(1).optional(),
      after: z.uuid().nullable().optional(),
    },
    async ({ list_id, ...change }) => {
      await call(`/api/lists/${list_id}`, { method: 'PATCH', body: body(change) })
      return brief({ ok: true, id: list_id })
    },
  )

  /* ------------------------------------------------------ labels, sprints */

  made.update_label = server.tool(
    'update_label',
    "Rename a label, give it a colour (red, orange, yellow, green, teal, blue, indigo, purple, pink or grey; null for its own), or move it in its project's order — after another label's id, or first with null. A name another label in the project has is refused. Label ids come from list_labels.",
    {
      label_id: z.uuid(),
      name: z.string().min(1).max(40).optional(),
      color: LabelColor.nullable().optional(),
      after: z.uuid().nullable().optional(),
    },
    async ({ label_id, ...change }) => {
      const read = (await call(`/api/labels/${label_id}`, { method: 'PATCH', body: body(change) })) as {
        id: string
        name: string
        color: string | null
      }
      /* What this call set, as the server wrote it, and nothing else: a
         label's name somebody else gave it is their words, not a receipt. */
      return brief({
        ok: true,
        id: read.id,
        ...(change.name !== undefined ? { name: read.name } : {}),
        ...(change.color !== undefined ? { color: read.color } : {}),
      })
    },
  )

  made.update_cycle = server.tool(
    'update_cycle',
    'Rename a sprint or move its dates — its first and last day, YYYY-MM-DD; the end cannot be before the start. Sprint ids come from list_cycles.',
    { cycle_id: z.uuid(), name: z.string().min(1).max(200).optional(), starts_on: Day.optional(), ends_on: Day.optional() },
    async ({ cycle_id, ...change }) => {
      await call(`/api/cycles/${cycle_id}`, { method: 'PATCH', body: body(change) })
      return brief({ ok: true, id: cycle_id })
    },
  )

  /* ----------------------------------------------------------------- chat */

  made.create_channel = server.tool(
    'create_channel',
    "Open a channel. With project_id, in that project: for everyone on it, or with member_ids for those people of the project only (you are always in it). Without, a channel outside every project: for everyone in the workspace, or with member_ids for those people. Its name is written as a channel's is — lower case, hyphens for spaces. Answers with its id and url; write in it with send_message.",
    { project_id: z.uuid().optional(), name: z.string().min(1).max(200), member_ids: z.array(z.uuid()).min(1).max(200).optional() },
    async ({ project_id, name, member_ids }) => {
      const { id } = (await call(project_id ? `/api/projects/${project_id}/conversations` : '/api/conversations/channels', {
        method: 'POST',
        body: body({ name, member_ids }),
      })) as { id: string }
      return brief({ id, url: await room(id) })
    },
  )

  made.rename_channel = server.tool(
    'rename_channel',
    'Rename a channel. Conversation ids come from list_conversations; a direct conversation has no name to change.',
    { conversation_id: z.uuid(), name: z.string().min(1).max(200) },
    async ({ conversation_id, name }) => {
      const said = (await call(`/api/conversations/${conversation_id}`, { method: 'PATCH', body: JSON.stringify({ name }) })) as {
        name: string
      }
      return brief({ ok: true, id: conversation_id, name: said.name })
    },
  )

  made.list_conversation_members = server.tool(
    'list_conversation_members',
    'Who is in a channel or a direct conversation, by name and id, and whether the channel is for chosen people rather than its whole project.',
    { conversation_id: z.uuid() },
    async ({ conversation_id }) => {
      const said = (await call(`/api/conversations/${conversation_id}/members`)) as {
        members: { actor_id: string; name: string; title?: string | null; role?: string | null; may_give_work?: boolean }[]
        chosen: boolean
      }
      return data('conversation_members', {
        chosen: said.chosen,
        members: said.members.map((m) => ({
          id: m.actor_id,
          name: m.name,
          ...(m.title ? { title: m.title } : {}),
          role: m.role ?? null,
          ...(m.may_give_work !== undefined ? { may_give_work: m.may_give_work } : {}),
        })),
      })
    },
  )

  made.start_conversation = server.tool(
    'start_conversation',
    'Open a direct conversation with people in the workspace — person ids from list_people — or the one you already have with exactly them. name is for a group. Answers with its id and url; write in it with send_message.',
    { person_ids: z.array(z.uuid()).min(1).max(50), name: z.string().max(200).optional() },
    async ({ person_ids, name }) => {
      const { id } = (await call('/api/conversations/direct', { method: 'POST', body: body({ actor_ids: person_ids, name }) })) as {
        id: string
      }
      return brief({ id, url: await room(id) })
    },
  )

  /* On a message, on a comment on a task, a document or an announcement,
     or on a task itself — the same reaction, the comment reactions spec,
     On a task the plain 👍 is its vote,
     which the server refuses every token. */
  made.react = server.tool(
    'react',
    'Put a reaction on a message, a comment or a task — one emoji, like 🎉 — or take your own off with remove: true. Give message_id (from read_messages), comment_id (a comment in read_task, read_doc or read_post) or task_id, one of the three. On a task the plain 👍 is a vote, which no tool casts: use another emoji. Nobody is notified.',
    {
      message_id: z.uuid().optional(),
      comment_id: z.uuid().optional(),
      task_id: z.uuid().optional(),
      emoji: z.string().min(1).max(16),
      remove: z.boolean().optional(),
    },
    async ({ message_id, comment_id, task_id, emoji, remove }) => {
      if ([message_id, comment_id, task_id].filter(Boolean).length !== 1)
        throw new Error('Give message_id, comment_id or task_id, one of the three.')
      const on = message_id ? `/api/messages/${message_id}` : comment_id ? `/api/comments/${comment_id}` : `/api/tasks/${task_id}`
      await call(`${on}/reactions/${encodeURIComponent(emoji)}`, { method: remove ? 'DELETE' : 'PUT' })
      return brief({ ok: true, id: message_id ?? comment_id ?? task_id, emoji, on: !remove })
    },
  )

  /* A decision made in a thread, kept where the work is — the web's Make a
     task on a message (`docs/specs/chat-threads.md`), with the link back. */
  made.message_to_task = server.tool(
    'message_to_task',
    "Make a message in a project's channel into a task (into the project's Triage, or its first list), or with to: post into an announcement — with the message's words as its body and a link back to it. Only a message in a project's room can. Answers with its id, number and url.",
    { message_id: z.uuid(), title: z.string().min(1).max(300), to: z.enum(['task', 'post']).optional() },
    async ({ message_id, title, to }) => {
      const kind = to ?? 'task'
      const { id } = (await call(`/api/messages/${message_id}/promote`, { method: 'POST', body: JSON.stringify({ to: kind, title }) })) as {
        id: string
      }
      const read = (await call(`/api/${kind}s/${id}`)) as Record<string, { project_id: string; number: number }>
      const row = read[kind]!
      return brief({ id, number: row.number, url: await k.url(row.project_id, kind === 'task' ? 'tasks' : 'posts', row.number) })
    },
  )

  /* -------------------------------------------------- watching, docs, time */

  made.watch = server.tool(
    'watch',
    'Watch a task, an announcement or a document — be told when it changes or somebody comments — or stop with watching: false. A task by its id or its handle, like ACM-41.',
    { object_type: z.enum(['task', 'post', 'file']), object_id: z.string(), watching: z.boolean().default(true) },
    async ({ object_type, object_id, watching }) => {
      const id = object_type === 'task' ? await k.taskNamed(object_id) : z.uuid().parse(object_id)
      await call(`/api/${object_type}s/${id}/subscription`, { method: watching ? 'POST' : 'DELETE' })
      return brief({ ok: true, id, watching })
    },
  )

  made.add_link = server.tool(
    'add_link',
    "Keep a link in a project's Docs, beside its documents and uploads: a name and an http or https address. Answers with its id, number and the url it opens at in Tuff.",
    { project_id: z.uuid(), name: z.string().min(1).max(300), link: z.string().min(1).max(2048) },
    async ({ project_id, name, link }) => {
      const { id } = (await call(`/api/projects/${project_id}/files`, { method: 'POST', body: JSON.stringify({ name, url: link }) })) as {
        id: string
      }
      const { file } = (await call(`/api/files/${id}`)) as { file: { project_id: string; number: number } }
      return brief({ id, number: file.number, link, url: await k.url(file.project_id, 'files', file.number) })
    },
  )

  made.pin_doc = server.tool(
    'pin_doc',
    "Pin a document, upload, link or folder at the head of its list in its project's Files (a pinned folder leads the folders), or let it go with pinned: false.",
    { doc_id: z.uuid(), pinned: z.boolean().default(true) },
    async ({ doc_id, pinned }) => {
      await call(`/api/files/${doc_id}/pin`, { method: 'PUT', body: JSON.stringify({ pinned }) })
      return brief({ ok: true, id: doc_id, pinned })
    },
  )

  /*
   * Hours, your own. Never for somebody else, which
   * the endpoint lets whoever runs the project do: a line of hours is a
   * claim about a person's day, and the tool takes no person to make it.
   */
  made.log_time = server.tool(
    'log_time',
    'Log hours you spent: on a task (by id or handle, like ACM-41), or on a project as a whole with project_id. minutes up to 1440, spent_on the day (YYYY-MM-DD), and a note if useful. Only your own hours.',
    {
      task: z.string().optional(),
      project_id: z.uuid().optional(),
      minutes: z.int().min(1).max(1440),
      spent_on: Day,
      note: z.string().max(1000).optional(),
    },
    async ({ task, project_id, minutes, spent_on, note }) => {
      if ((task === undefined) === (project_id === undefined)) throw new Error('Give either task or project_id.')
      const on = task ? await k.taskNamed(task) : null
      const project = on ? ((await call(`/api/tasks/${on}`)) as { task: { project_id: string } }).task.project_id : project_id!
      const { id } = (await call('/api/time', {
        method: 'POST',
        body: body({ project_id: project, ...(on ? { object_type: 'task', object_id: on } : {}), minutes, spent_on, note }),
      })) as { id: string }
      return brief({ id, project_id: project, ...(on ? { task_id: on } : {}), minutes, spent_on })
    },
  )

  made.read_time = server.tool(
    'read_time',
    "Hours logged, in minutes, by project and by person: for one project with project_id, or across every project you can see. Everybody's hours across projects follow the workspace's Members screen setting: where it is the owner's, you see your own.",
    { project_id: z.uuid().optional() },
    async ({ project_id }) => data('time', await call(`/api/time${project_id ? `?project=${project_id}` : ''}`)),
  )
}

const reads = { readOnlyHint: true, destructiveHint: false, idempotentHint: true }
const adds = { readOnlyHint: false, destructiveHint: false, idempotentHint: false }
/* It changes what is there, in place. */
const changes = { readOnlyHint: false, destructiveHint: true, idempotentHint: true }
/* Your own state set again to the same: a pin, a watch, a reaction. */
const toggles = { readOnlyHint: false, destructiveHint: false, idempotentHint: true }

/** Each tool's title and annotations, read with the rest by `tuffServer` and the skill (`http/discovery.ts`). */
export const PARITY_ABOUT: Record<string, { title: string; readOnlyHint: boolean; destructiveHint: boolean; idempotentHint: boolean }> = {
  update_project: { title: 'Change a project’s settings', ...changes },
  copy_project: { title: 'Copy a project', ...adds },
  list_project_members: { title: 'List a project’s people', ...reads },
  create_list: { title: 'Add a list', ...adds },
  update_list: { title: 'Change a list', ...changes },
  update_label: { title: 'Change a label', ...changes },
  update_cycle: { title: 'Change a sprint', ...changes },
  create_channel: { title: 'Open a channel', ...adds },
  rename_channel: { title: 'Rename a channel', ...changes },
  list_conversation_members: { title: 'List who is in a conversation', ...reads },
  /* With the same people it opens the one there is. */
  start_conversation: { title: 'Start a direct conversation', ...toggles },
  react: { title: 'React to a message, a comment or a task', ...toggles },
  message_to_task: { title: 'Make a message into a task', ...adds },
  watch: { title: 'Watch or stop watching', ...toggles },
  add_link: { title: 'Add a link to Docs', ...adds },
  pin_doc: { title: 'Pin a document', ...toggles },
  log_time: { title: 'Log hours', ...adds },
  read_time: { title: 'Read hours', ...reads },
}

import { Hono } from 'hono'
import { z } from 'zod'
import { RichBody } from './body.js'
import { v7 as uuidv7 } from 'uuid'
import type { Tx } from '../db.js'
import { withActor } from '../db.js'
import { facedAs } from '../storage.js'
import { allow, type AuthContext, allowIn } from '../auth/context.js'
import { record } from './activity.js'
import { LINES, doer, linkMentionedObjects, mentionedIds, notify, veilDocrefs } from '../notify.js'
import { publishTo } from '../realtime.js'
import { answerTextColumn, answerWords, approvalColumn, askedNote, whoIsAsked, type Choice } from '../questions.js'
import { notTaking } from '../intake.js'
import { type Delivery, mayRestartOn, pausedOn, restarted, sayingTo, workingOn } from './runner.js'

/**
 * What every object a person creates has in common.
 *
 * The design lists author, subscribers, client visibility and a stable URL once
 * for all four entities rather than per entity. Writing the same endpoint four
 * times is four chances to get the visibility check subtly different, and the
 * one that is wrong is the one facing the client.
 */

export const missing = { error: { code: 'not_found' } } as const
export const forbidden = { error: { code: 'forbidden' } } as const

export type ObjectKind = 'post' | 'task' | 'file' | 'message'

/**
 * Whether this actor may change this row.
 *
 * Authorship first, then the switch: a member editing somebody else's document
 * is the one place the workspace gets a say, and `can` already folds it in.
 */
export function mayEdit(ctx: AuthContext, authorId: string, projectId?: string, about: DocEditing = {}): boolean {
  // The author with what the document says, too: an agent that wrote a
  // document now for agents and kept to some editors edits it only when
  // picked by name.
  if (authorId === ctx.actorId) return allow(ctx, 'content.edit.own', { inProject: true, isAuthor: true, ...editingOf(ctx, about) })
  // Editing what somebody else wrote is one of the things running a project
  // carries, so the project has to be named. Without it only the owner and
  // the workspace switch answer — which is the old behaviour, and the right
  // fallback for a caller that has not got the project to hand.
  // `agentMemory`: a file that is an agent's memory, which no other agent
  // edits. `editors` and `editorIds`: who
  // its author let change it. Every caller
  // about a document says them.
  return allowIn(ctx, 'content.edit.any', projectId, { isAuthor: false, ...editingOf(ctx, about) })
}

/**
 * What a written document says about who changes it, as every place that
 * decides a change to one reads it from the row: whether it is an agent's
 * memory, who its author let edit it (`file.editors`), and its chosen
 * editors (`file_editor`). Unsaid is what
 * every document was: everyone who can see it.
 */
export type DocEditing = {
  agentMemory?: boolean
  editors?: string | null
  editorIds?: readonly string[] | null
  /** Marked for agents. */
  forAgents?: boolean | null
}

/** The same, as `can()` takes it, for the one asking. */
export function editingOf(
  ctx: AuthContext,
  about: DocEditing,
): { agentMemory: boolean; editors: 'all' | 'author' | 'chosen'; chosenEditor: boolean; forAgents: boolean } {
  const editors = about.editors === 'author' || about.editors === 'chosen' ? about.editors : 'all'
  return {
    agentMemory: about.agentMemory === true,
    editors,
    chosenEditor: editors === 'chosen' && (about.editorIds ?? []).includes(ctx.actorId),
    forAgents: about.forAgents === true,
  }
}

/**
 * Whether this actor may change what somebody else *said*.
 *
 * Not `mayEdit`. The workspace switch is about documents — the permission
 * matrix says "only your own, and others' documents behind the switch" — and a comment is not a
 * document: it is speech with a name on it, and rewriting it leaves that name
 * underneath. So the owner and whoever runs the project, and nobody else.
 */
export function mayEditSaid(ctx: AuthContext, authorId: string, projectId?: string): boolean {
  if (authorId === ctx.actorId) {
    return allow(ctx, 'content.edit.own', { inProject: true, isAuthor: true })
  }
  return allowIn(ctx, 'content.edit.said', projectId, { isAuthor: false })
}

/**
 * Whether this actor may change, or take away, an announcement an agent
 * wrote because they connected that agent.
 * Announcements only: a comment's and a
 * message's endpoints ask `mayEditSaid`, which never says `connectedIt`,
 * and the name keeps a caller from widening them by passing one more
 * argument.
 *
 * `connector` is `agentsConnector`'s answer. On the project means a row on
 * its list of people (`ctx.rights` holds one key for each), or the owner
 * with a proved address — asked here as well as by the row's policy, so
 * `can()` refuses a connector off the project by itself.
 */
export function mayEditAgentsAnnouncement(ctx: AuthContext, connector: string | null, projectId: string): boolean {
  if (connector === null || connector !== ctx.actorId) return false
  const onIt = ctx.rights[projectId] !== undefined || (ctx.role === 'owner' && ctx.unproved !== true)
  return allowIn(ctx, 'content.edit.said', projectId, { isAuthor: false, connectedIt: true, inProject: onIt })
}

/**
 * Who connected the agent that wrote something — when its author is an
 * agent still standing in this workspace, and null otherwise.
 *
 * Not disconnected (`deleted_at`: by its connector, by the owner, or by its
 * connector leaving the workspace), and not
 * stopped (`stopped_at`: its connector's account changed hands, and until
 * a new token is made for it nobody holds it). Of this workspace
 * alone, by the query and by the table's own policy. An announcement's
 * endpoints ask it, so the agent's connector may change and take away what
 * it said.
 */
export async function agentsConnector(tx: Tx, ctx: AuthContext, authorId: string): Promise<string | null> {
  const [g] = await tx<{ created_by: string }[]>`
    select g.created_by from agent g
    where g.actor_id = ${authorId} and g.workspace_id = ${ctx.workspaceId}
      and g.deleted_at is null and g.stopped_at is null`
  return g?.created_by ?? null
}

/**
 * Whether this actor may put back something deleted.
 *
 * Whoever deleted it, while they are still on its project; anybody else,
 * only with the right that deletes anybody's — never its author as such,
 * or a manager's delete would be the author's to undo for thirty days.
 * Never through a token, nor by GitHub or an import acting as somebody:
 * Undo is a press on a screen. A row deleted before anybody kept who did it
 * has no deleter, and is the right's alone.
 */
export function mayTakeBack(
  ctx: AuthContext,
  deletedBy: string | null,
  projectId: string | null | undefined,
  anybodys: Parameters<typeof allowIn>[1],
): boolean {
  if (ctx.viaMcp || ctx.viaGithub || ctx.viaImport) return false
  if (deletedBy === ctx.actorId) return allowIn(ctx, 'content.edit.own', projectId, { isAuthor: true })
  return allowIn(ctx, anybodys, projectId, { isAuthor: false })
}

/* Whether a file is not the whole project's: sent in a room with chosen
   people — or a room of no project — or a document still its author's or
   its chosen people's. The project's feed,
   its webhooks and its socket never name such a file. Read as a column of
   `file f`. */
export const apart = (tx: Tx) => tx`file_apart(f.id)`

/*
 * Whether what is said on this thing is the project's to hear. Not on a
 * file sent in a room with chosen people, nor on a document that is still
 * its author's or its chosen people's: its upload was never told to the
 * project, its feed, its webhooks or its socket, and what is said about it
 * is not either — the line carried the file's id and project to every
 * webhook. The review of; the undo spec.
 */
async function toldToProject(tx: Tx, objectType: string, objectId: string): Promise<boolean> {
  if (objectType !== 'file') return true
  const [r] = await tx<{ chosen: boolean }[]>`select ${apart(tx)} as chosen from file f where f.id = ${objectId}`
  return !r?.chosen
}

export async function isInProject(tx: Tx, projectId: string): Promise<boolean> {
  const [row] = await tx<{ ok: boolean }[]>`select in_project(${projectId}) as ok`
  return row?.ok === true
}

/** Subscribing the author is what makes the inbox useful without a setting. */
export async function subscribe(tx: Tx, ctx: AuthContext, objectType: string, objectId: string): Promise<void> {
  await tx`
    insert into subscription (id, workspace_id, object_type, object_id, actor_id)
    values (${uuidv7()}, ${ctx.workspaceId}, ${objectType}::object_kind, ${objectId},
            ${ctx.actorId})
    on conflict do nothing`
}

/**
 * Following a post or a document, and stopping.
 * The task's two endpoints, said once for the other two
 * kinds: idempotent, soft, the reader's own row and nobody else's (the
 * policy on `subscription` is `actor_id = current_actor()`). Starting asks
 * that the thing is there for the reader — row-level security decides —
 * and stopping answers `ok` whatever, as the task's does: a thing you cannot
 * see is one you will not hear about. Commenting again follows it again,
 * as it does a task.
 */
export async function follow(ctx: AuthContext, kind: 'post' | 'file', id: string, on: boolean): Promise<boolean> {
  return withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    if (!on) {
      await tx`
        update subscription set deleted_at = now(), updated_at = now()
        where object_type = ${kind}::object_kind and object_id = ${id}
          and actor_id = ${ctx.actorId} and deleted_at is null`
      return true
    }
    const [there] =
      kind === 'post'
        ? await tx<{ id: string }[]>`select id from post where id = ${id} and deleted_at is null`
        : await tx<{ id: string }[]>`select id from file where id = ${id} and deleted_at is null`
    if (!there) return false
    /* Revive first, then insert: the unique index is partial on
       `deleted_at is null` — the task's handler says why. */
    const back = await tx<{ id: string }[]>`
      update subscription set deleted_at = null, updated_at = now()
      where object_type = ${kind}::object_kind and object_id = ${id}
        and actor_id = ${ctx.actorId} and deleted_at is not null
      returning id`
    if (back.length === 0) await subscribe(tx, ctx, kind, id)
    return true
  })
}

export const CommentBody = z.object({ body: RichBody })

/**
 * One emoji, as a reaction takes it — on a message (`docs/specs/chat-threads.md`)
 * or on a comment. Up to sixteen
 * characters of pictographs and what joins them; anything else is a 400.
 */
export const Emoji = z
  .string()
  .min(1)
  .max(16)
  .regex(/^[\p{Extended_Pictographic}\p{Emoji_Component}\u200d\ufe0f\u20e3]+$/u)

/** The emoji in an address, URL-encoded or not, read by `Emoji`. */
export function emojiFrom(raw: string) {
  let said = raw
  try {
    said = decodeURIComponent(raw)
  } catch {
    // Already decoded, or not an escape at all; the schema decides.
  }
  return Emoji.safeParse(said)
}

/*
 * How many comments one answer carries, and how much of them,
 * finding 5. A task read with its comments sent
 * every one of them whole, so four hundred long ones were an answer of
 * gigabytes. The newest two hundred, and no more than 4 MB of their bodies
 * (always at least one); the rest are `comments_earlier`'s to ask for.
 */
export const COMMENTS_MOST = 200
export const COMMENT_BYTES_MOST = 4 * 1024 * 1024

/** A page of comments, oldest first, and the cursor to the ones before it — null when there are none. */
export type CommentPage = { comments: readonly unknown[]; earlier: string | null }

/**
 * Comments on anything, on one schema.
 *
 * The target is a pair rather than four nullable columns: adding a fifth
 * commentable thing should not be a migration, and a nullable column per type
 * is how a table ends up with eleven of them.
 */
export async function listComments(
  ctx: AuthContext,
  objectType: ObjectKind,
  objectId: string,
  before: string | null = null,
): Promise<CommentPage> {
  return withActor(ctx.actorId, ctx.workspaceId, (tx) => commentsIn(tx, objectType, objectId, before))
}

/** `<created_at>_<id>` of a comment, or null for anything else. */
const COMMENT_CURSOR =
  /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?Z)_([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i
export const commentCursor = (v: string | undefined | null): { at: string; id: string } | null => {
  const m = v ? COMMENT_CURSOR.exec(v) : null
  return m && !Number.isNaN(Date.parse(m[1]!)) ? { at: m[1]!, id: m[2]! } : null
}

/**
 * The same, inside a transaction somebody already has open — so a screen
 * that reads an object and its comments together does it in one, with the
 * queries sent side by side.
 */
export async function commentsIn(tx: Tx, objectType: ObjectKind, objectId: string, before: string | null = null): Promise<CommentPage> {
  const from = commentCursor(before)
  // `edited_at` rather than `updated_at`: null until somebody has actually
  // changed it, so the screen does not have to compare two timestamps and
  // decide what counts as a change.
  /* Said on GitHub by somebody who is not a person here: their name, no
     face and no person to open — as a line from Slack is drawn. */
  /* The newest first, one more than a page so whether there are earlier
     ones is known, each with what its body weighs and what the page weighs
     down to it. The moment as text both ways, to the microsecond, so a
     cursor never skips a comment written in the same millisecond. */
  const rows = await tx<{ id: string; at_key: string; n: number; running: number; total: number }[]>`
       with page as (
         select c.id, c.created_at, octet_length(c.body::text) as weight from comment c
         where c.object_type = ${objectType}::object_kind and c.object_id = ${objectId}
           and c.deleted_at is null
           ${from ? tx`and (c.created_at, c.id) < (${from.at}::text::timestamptz, ${from.id}::uuid)` : tx``}
         order by c.created_at desc, c.id desc
         limit ${COMMENTS_MOST + 1}
       ), kept as (
         select id, created_at,
                row_number() over (order by created_at desc, id desc)::int as n,
                sum(weight) over (order by created_at desc, id desc)::bigint as running,
                count(*) over ()::int as total
         from page
       )
       select c.id, c.body,
              case when c.said_as is null then c.author_id end as author_id, c.parent_id,
              coalesce(c.said_as, a.name) as author_name,
              case when c.said_as is null then a.avatar_key end as author_avatar, c.origin, c.created_at,
              case when c.updated_at > c.created_at then c.updated_at end as edited_at,
              /* On words in a document, and whether it is settled. */
              c.quote, c.resolved_at, c.resolved_by, rb.name as resolved_by_name,
              /* A note, which woke no agent. */
              c.note,
              /* Copied with its task from another, and from which: its
                 handle only to a reader who can read the original, as the
                 copy's feed line. */
              c.copied_from is not null as copied,
              case when c.copied_from is not null then (
                select pr.key || '-' || ot.number from comment oc
                join task ot on ot.id = oc.object_id and oc.object_type = 'task'
                join project pr on pr.id = ot.project_id
                where oc.id = c.copied_from) end as copied_from,
              /* A question with choices, and its answer. */
              c.choices, c.asked, c.answer, c.answer_text, c.answered_by, c.answered_at, ab.name as answered_by_name,
              /* An approval, and a question folded. */
              ${approvalColumn(tx)},
              /* Whether the reader may answer it in words — only somebody
                 the agent takes work from. */
              ${answerTextColumn(tx)},
              /* Folded by a merge pressed here says closed on the wire,
                 which the apps decode as a closed set, and closed_merged
                 beside it. */
              c.closed_at, case when c.closed_why = 'merged' then 'closed' else c.closed_why end as closed_why,
              case when c.closed_why = 'merged' then true end as closed_merged, c.closed_pull as merged_pull,
              /* Merged on GitHub: nobody here closed it, and GitHub's
                 login says who merged it. */
              coalesce(cb.name, '@' || c.closed_login, case when c.closed_why = 'merged' then 'GitHub' end) as closed_by_name,
              /* Each emoji once, with who put it there and their names, in
                 the order they first arrived -- the chat's own reactions,
                 Through the reactions'
                 policy, which asks the comment's. */
              coalesce((
                select json_agg(json_build_object('emoji', g.emoji, 'actors', g.actors, 'names', g.names)
                                order by g.first)
                from (select x.emoji, array_agg(x.actor_id order by x.created_at) as actors,
                             array_agg(xa.name order by x.created_at) as names,
                             min(x.created_at) as first
                      from message_reaction x join actor xa on xa.id = x.actor_id
                      where x.comment_id = c.id
                      group by x.emoji) g
              ), '[]'::json) as reactions,
              to_char(c.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') as at_key,
              k.n, k.running, k.total
       from kept k
       join comment c on c.id = k.id
       join actor a on a.id = c.author_id
       left join actor rb on rb.id = c.resolved_by
       left join actor ab on ab.id = c.answered_by
       left join actor cb on cb.id = c.closed_by
       where k.n <= ${COMMENTS_MOST} and (k.n = 1 or k.running <= ${COMMENT_BYTES_MOST})
       order by c.created_at, c.id`
  const oldest = rows[0]
  const earlier = oldest && oldest.total > rows.length ? `${oldest.at_key}_${oldest.id}` : null
  return {
    comments: rows.map(({ at_key: _a, n: _n, running: _r, total: _t, ...r }) =>
      facedAs(r as Record<string, unknown>, 'author_avatar', 'author_avatar_url'),
    ),
    earlier,
  }
}

export async function addComment(
  ctx: AuthContext,
  objectType: ObjectKind,
  objectId: string,
  projectId: string,
  body: unknown,
  /** The comment this answers, if it is a reply. */
  answering: string | null = null,
  /** The name it was said under on GitHub, by somebody who is not a person
      here — taken only from a change GitHub caused. */
  saidAs: string | null = null,
  /** Words in the document it is on, marked with its id in the same
      transaction. Answers the words,
      `null` when they are not there, `''` when there are none. */
  anchor: ((tx: Tx, id: string) => Promise<string | null>) | null = null,
  /** A question with choices, on a task, asked of these people or of the
      task's. */
  question: { choices: Choice[]; to: string[] | null } | null = null,
  /** How it reaches an agent at work on the thing — into its run, the next
      run, or a restart. Null: as before. */
  delivery: Delivery | null = null,
  /** A note: written for people, it wakes no
      agent. Everybody else hears of it as of any comment. */
  note = false,
): Promise<{ id: string; quote?: string; asked?: string[] } | null | 'anchor_gone' | 'anchor_empty' | 'nobody_to_ask' | 'restart_refused'> {
  if (!allow(ctx, 'content.create', { inProject: true })) return null
  const id = uuidv7()
  return withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    if (!(await isInProject(tx, projectId))) return null
    /* An anchor starts a thread: a reply is on its thread's words already. */
    if (anchor && answering) return null
    let quote: string | null = null
    if (anchor) {
      quote = await anchor(tx, id)
      if (quote === null) return 'anchor_gone' as const
      if (!quote) return 'anchor_empty' as const
      quote = quote.length > 500 ? `${quote.slice(0, 499)}…` : quote
    }
    /* One level: a reply to a reply answers the comment its parent answers.
       And only a comment on the same thing — a reply cannot hop objects. */
    let parent: string | null = null
    if (answering) {
      const [p] = await tx<{ id: string; parent_id: string | null }[]>`
        select id, parent_id from comment
        where id = ${answering} and object_type = ${objectType}::object_kind
          and object_id = ${objectId} and deleted_at is null`
      if (!p) return null
      parent = p.parent_id ?? p.id
    }
    /* A question starts a thread, on a task, and is asked of somebody. */
    let asked: string[] | null = null
    if (question) {
      if (objectType !== 'task' || parent || anchor) return null
      asked = await whoIsAsked(tx, ctx, objectId, question.to)
      if (!asked.length) return 'nobody_to_ask' as const
    }
    /* Restart ends somebody's run: a person in person who may stop one
       going here, asked before anything is written. */
    if (delivery === 'restart' && !(await mayRestartOn(tx, ctx, objectId))) return 'restart_refused' as const
    /* A note is for no agent: it is not sent to one at work either, and is
       no question to anybody. */
    if (note && (delivery || question)) return null
    /* A draft it names is named without its title. */
    const said = await veilDocrefs(tx, body)
    await tx`
      insert into comment
        (id, workspace_id, project_id, object_type, object_id, author_id, body, origin, parent_id, said_as, quote,
         choices, asked, note)
      values (${id}, ${ctx.workspaceId}, ${projectId}, ${objectType}::object_kind,
              ${objectId}, ${ctx.actorId}, ${tx.json(said as never)},
              ${ctx.viaGithub ? 'github' : ctx.viaMcp ? 'mcp' : 'web'}::origin_kind, ${parent},
              ${ctx.viaGithub ? saidAs : null}, ${quote},
              ${question ? tx.json(question.choices.map((c) => ({ label: c.label, recommended: c.recommended === true })) as never) : null},
              ${asked}::uuid[], ${note})`
    await subscribe(tx, ctx, objectType, objectId)
    // A comment notifies about the thing it is on rather than about itself:
    // people subscribe to a task, not to each remark made on it.
    if (asked) {
      await askedNote(tx, ctx, objectId, body, asked)
    } else {
      const who = await doer(tx, ctx.actorId)
      /* Written with a choice while agents work on the task: it is for
         them, named or not — the task is what their run is about. Every
         gate a mention meets stands. */
      const going = delivery && objectType === 'task' ? await workingOn(tx, ctx, objectId) : []
      /* And while an agent is paused on the task, a person's comment on it,
         written in person, is for it as the composer's would be to a run at
         work: it waits for the run Continue queues (`agent_hears`, migration
         455). Not another agent's, a token's, a
         tool's, GitHub's or an import's — those would be hand-offs nobody
         made; one that names the agent reaches it as a mention does. */
      const inPerson = !ctx.agent && !ctx.viaMcp && !ctx.viaGithub && !ctx.viaImport
      const paused = objectType === 'task' && inPerson && !note ? await pausedOn(tx, ctx, objectId) : []
      const working = [...new Set([...going, ...paused])]
      /* And the comment its notes are about, for `agent_hears`: a mention
         of an agent at work here is handed to its run, waits, or restarts
         it, as its writer chose (migration 430). */
      await sayingTo(tx, { comment: id, delivery }, () =>
        notify(tx, ctx, {
          objectType,
          objectId,
          body,
          what: (l) => LINES(l).commented(who(l)),
          kind: 'commented',
          ...(working.length ? { also: { ids: working, reason: 'mentioned' as const } } : {}),
          ...(note ? { toAgents: false } : {}),
        }),
      )
      if (delivery === 'restart') await restarted(tx, ctx, objectId)
    }
    await linkMentionedObjects(tx, ctx, { type: objectType, id: objectId }, body)
    if (await toldToProject(tx, objectType, objectId))
      await record(tx, ctx, `${objectType}.comment`, {
        projectId,
        objectType,
        objectId,
      })
    return quote ? { id, quote } : asked ? { id, asked } : { id }
  })
}

/* ---------------------------------------------------------- one comment */

type Vars = { ctx: AuthContext }

/**
 * Changing and withdrawing what was said.
 *
 * A comment could be made and never touched again: a typo stood for ever and
 * a line sent to the wrong task stayed on it. Both endpoints are here rather
 * than three times over on posts, tasks and files, because a comment's id is
 * its own — what it is *on* is a pair of columns and not part of the address.
 *
 * `mayEditSaid` decides both: your own always, somebody else's only for the
 * owner and whoever runs the project. Not `mayEdit`, which the bodies use —
 * the workspace switch there is about *documents*, and a comment is not one.
 * Rewriting somebody's sentence leaves their name under it.
 *
 * Deleting is not given a stronger right than editing, because anybody who
 * can rewrite a sentence into nothing has already deleted it — a separate
 * permission there would read as protection and be none.
 */
export const comments = new Hono<{ Variables: Vars }>()

async function held(ctx: AuthContext, id: string) {
  return withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [row] = await tx<
      { author_id: string; project_id: string | null; object_type: ObjectKind; object_id: string }[]
    >`select c.author_id, c.project_id, c.object_type, c.object_id from comment c
      where c.id = ${id} and c.deleted_at is null
        and case c.object_type
              when 'task' then c.project_id is not null
              when 'post' then c.project_id is not null
              when 'file' then exists (select 1 from file o where o.id = c.object_id and o.deleted_at is null)
              else false
            end`
    /* And the file it is on, read under its own policies: a file sent in a
       room with chosen people is hidden from whoever is outside the room,
       the owner and the runners included, and so is what was said about
       it. A task and an announcement are as visible as their project,
       which the comment's own policy already asks. `cmt_read` asks the
       same (migrations 237, 238); asked here too, so not seeing the object
       is the 404 and never a 403. */
    return row ?? null
  })
}

/**
 * Whether a comment waits for an agent: handed to a run going, queued for
 * the next, or kept on a run a pause ended for the run Continue queues
 *  — read under the writer's name either way.
 */
async function waitsForAgent(ctx: AuthContext, id: string): Promise<boolean> {
  const [r] = await withActor(
    ctx.actorId,
    ctx.workspaceId,
    (tx) => tx<{ waits: boolean }[]>`
      select exists (
        select 1 from agent_run_message h join agent_run r on r.id = h.run_id
        where h.workspace_id = ${ctx.workspaceId} and h.comment_id = ${id}
          and h.taken_at is null and h.removed_at is null and h.fell_back_at is null
          and (r.state in ('queued', 'running')
               or exists (select 1 from agent_pause p
                          where p.run_id = r.id and p.workspace_id = ${ctx.workspaceId}))) as waits`,
  )
  return r?.waits === true
}

/*
 * One comment, as the reader may see it. What an
 * agent changing its own comment reads first, so the blocks it did not
 * change stay as they are. Found as `held` finds one, so a comment on
 * something out of the reader's sight is a 404.
 */
comments.get('/comments/:id', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  if (!/^[0-9a-f-]{36}$/i.test(id)) return c.json(missing, 404)
  const row = await held(ctx, id)
  if (!row) return c.json(missing, 404)
  const [comment] = await withActor(
    ctx.actorId,
    ctx.workspaceId,
    /* Said as the list says it: an imported comment's author is the words
       it was said as, never the person who imported it. And only on a task
       or an announcement still there — the list of a trashed one is a 404. */
    (tx) => tx`
      select c.id, c.object_type, c.object_id, c.project_id, c.parent_id,
             case when c.said_as is null then c.author_id end as author_id,
             c.body, c.created_at, c.updated_at
      from comment c where c.id = ${id} and c.deleted_at is null
        and case c.object_type
              when 'task' then exists (select 1 from task t where t.id = c.object_id and t.deleted_at is null)
              when 'post' then exists (select 1 from post p where p.id = c.object_id and p.deleted_at is null)
              else true
            end`,
  )
  if (!comment) return c.json(missing, 404)
  return c.json({ comment })
})

comments.patch('/comments/:id', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  const body = CommentBody.safeParse(await c.req.json().catch(() => ({})))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)

  // Row-level security has already refused anything outside the projects this
  // person is on, so not finding it is the 404 the design asks for rather than
  // a 403 that admits the row exists.
  const row = await held(ctx, id)
  if (!row) return c.json(missing, 404)
  if (!mayEditSaid(ctx, row.author_id, row.project_id ?? undefined)) return c.json(forbidden, 403)
  /* Somebody else's, never through a token — an agent's, a person's tool,
     one held to a few projects, the owner's own — nor by GitHub or an
     import acting as somebody: rewriting a sentence into nothing is
     deleting it, which no token does. One's own stays a token's to fix,
     which is what `update_comment` is for. As an announcement is; */
  if (row.author_id !== ctx.actorId && (ctx.viaMcp || ctx.viaGithub || ctx.viaImport)) return c.json(forbidden, 403)
  /* While it waits for an agent, only its writer changes its words: they go
     into the agent's prompt under the writer's name. */
  if (row.author_id !== ctx.actorId && (await waitsForAgent(ctx, id))) return c.json(forbidden, 403)

  const done = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    /* What it said before, held until the write, so two edits at once each
       compare against the words they replace and a name is not told twice
       — or not at all. */
    const [was] = await tx<{ body: unknown; approval_kind: string | null; note: boolean; copied: boolean }[]>`
      select body, approval_kind, note, copied_from is not null as copied
      from comment where id = ${id} and deleted_at is null for update`
    if (!was) return false
    /* Copied with its task, its words are the ones said on the original,
       and stay them for everybody, its author too — the database holds it
       as well (`comment_copy_holds`, migration 503). */
    if (was.copied) return 'copied' as const
    /* An approval keeps the words it was answered on;
       the database holds it too. */
    if (was.approval_kind) return 'approval' as const
    await tx`
      update comment set body = ${tx.json((await veilDocrefs(tx, body.data.body)) as never)}, updated_at = now()
      where id = ${id}`
    /* What it mentions is re-read, because the edit is what changed it. A
       link left behind by a sentence somebody deleted is a link to
       something nobody is talking about. */
    await linkMentionedObjects(tx, ctx, { type: row.object_type, id: row.object_id }, body.data.body)
    /* A name the edit added is told, once; the names it already had are
       not told again, and nobody watching hears about a typo fixed —
       `docs/specs/task-mentions.md`. */
    const before = new Set(mentionedIds(was.body))
    const fresh = mentionedIds(body.data.body).filter((x) => x !== 'everyone' && !before.has(x))
    if (fresh.length) {
      const who = await doer(tx, ctx.actorId)
      await notify(tx, ctx, {
        objectType: row.object_type,
        objectId: row.object_id,
        body: { type: 'doc', content: fresh.map((x) => ({ type: 'mention', attrs: { id: x } })) },
        watchers: false,
        what: (l) => LINES(l).commented(who(l)),
        kind: 'commented',
        /* A note's names stay a note's: an agent named in an edit is not woken. */
        ...(was.note ? { toAgents: false } : {}),
      })
    }
    if (await toldToProject(tx, row.object_type, row.object_id))
      await record(tx, ctx, `${row.object_type}.comment.edit`, {
        projectId: row.project_id,
        objectType: row.object_type,
        objectId: row.object_id,
      })
    return true
  })
  if (done === 'approval')
    return c.json({ error: { code: 'approval_fixed', message: 'An approval keeps the words it was asked with.' } }, 409)
  if (done === 'copied')
    return c.json({ error: { code: 'copied_fixed', message: 'A copied comment keeps the words it was copied with.' } }, 409)
  if (!done) return c.json(missing, 404)
  return c.json({ ok: true })
})

comments.delete('/comments/:id', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  const row = await held(ctx, id)
  if (!row) return c.json(missing, 404)
  /* Never through a token, one's own included — as a task is not; and
     somebody else's never by GitHub or an import acting as somebody.
     GitHub carrying a deletion made there acts as the comment's author. */
  if (
    !mayEditSaid(ctx, row.author_id, row.project_id ?? undefined) ||
    ctx.viaMcp ||
    (row.author_id !== ctx.actorId && (ctx.viaGithub || ctx.viaImport))
  )
    return c.json(forbidden, 403)

  await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    // Soft, like everything else, and the clear-out takes it for good —
    // and who did it, so Undo is theirs.
    await tx`update comment set deleted_at = now(), deleted_by = ${ctx.actorId}, updated_at = now() where id = ${id}`
    if (await toldToProject(tx, row.object_type, row.object_id))
      await record(tx, ctx, `${row.object_type}.comment.delete`, {
        projectId: row.project_id,
        objectType: row.object_type,
        objectId: row.object_id,
      })
  })
  return c.json({ ok: true })
})

/*
 * A comment put back, which is what the toast's Undo presses.
 * Whoever deleted it, or whoever may change what
 * anybody said here (`content.edit.said`: the owner, whoever runs the
 * project). Only while the thing it is on stands, read under the same
 * policies as reading it: `404` otherwise, and for what the asker cannot
 * see. Back where it was — its thread, its words in a document, its
 * answers.
 */
comments.post('/comments/:id/restore', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  const result = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [row] = await tx<
      { deleted_by: string | null; project_id: string | null; object_type: ObjectKind; object_id: string }[]
    >`select c.deleted_by, c.project_id, c.object_type, c.object_id from comment c
      where c.id = ${id} and c.workspace_id = ${ctx.workspaceId} and c.deleted_at is not null
        and case c.object_type
              when 'task' then exists (select 1 from task o where o.id = c.object_id and o.deleted_at is null)
              when 'post' then exists (select 1 from post o where o.id = c.object_id and o.deleted_at is null)
              when 'file' then exists (select 1 from file o where o.id = c.object_id and o.deleted_at is null)
              else false
            end`
    /* Not `for update`: that asks the row's update policy, which is the
       question below, and its refusal would read as not being there. */
    if (!row) return 'missing' as const
    if (row.project_id && !(await isInProject(tx, row.project_id))) return 'missing' as const
    if (!mayTakeBack(ctx, row.deleted_by, row.project_id, 'content.edit.said')) return 'forbidden' as const
    /* Only a deleted one, and only what the row's policy lets this asker
       write: a restore that changed nothing says so, and logs nothing. */
    const back = await tx`
      update comment set deleted_at = null, deleted_by = null, updated_at = now()
      where id = ${id} and deleted_at is not null returning id`
    if (back.length === 0) return 'missing' as const
    /* No words in the line, as its delete had none: the thing it is on is
       named to whoever may read it, by the feed's own join — and nothing at
       all for a file in a room of chosen people. */
    if (await toldToProject(tx, row.object_type, row.object_id))
      await record(tx, ctx, `${row.object_type}.comment.restore`, {
        projectId: row.project_id,
        objectType: row.object_type,
        objectId: row.object_id,
      })
    return 'ok' as const
  })
  if (result === 'missing') return c.json(missing, 404)
  if (result === 'forbidden') return c.json(forbidden, 403)
  return c.json({ ok: true })
})

/*
 * A thread on a document's words settled, or opened again.
 * Whoever may comment on the document
 * may do either: it is not a change to what anybody said, so not
 * `mayEditSaid`; and through a token too, since it takes nothing away and
 * the same call takes it back.
 */
comments.put('/comments/:id/resolved', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  const body = z.object({ resolved: z.boolean() }).safeParse(await c.req.json().catch(() => ({})))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  const row = await held(ctx, id)
  if (!row) return c.json(missing, 404)
  if (!allowIn(ctx, 'content.create', row.project_id ?? undefined, { inProject: true })) return c.json(forbidden, 403)

  const done = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    /* Read again under every policy, in the transaction that changes it. */
    const [t] = await tx<{ quote: string | null; parent_id: string | null; resolved_at: string | null }[]>`
      select quote, parent_id, resolved_at from comment where id = ${id} and deleted_at is null`
    if (!t) return 'missing' as const
    if (!t.quote || t.parent_id) return 'not_anchored' as const
    if (row.project_id && !(await isInProject(tx, row.project_id))) return 'missing' as const
    if (Boolean(t.resolved_at) === body.data.resolved) return 'same' as const
    const [r] = await tx<{ ok: boolean }[]>`select resolve_thread(${id}, ${body.data.resolved}) as ok`
    if (!r?.ok) return 'missing' as const
    await record(tx, ctx, `${row.object_type}.comment.${body.data.resolved ? 'resolve' : 'reopen'}`, {
      projectId: row.project_id,
      objectType: row.object_type,
      objectId: row.object_id,
    })
    return 'done' as const
  })
  if (done === 'missing') return c.json(missing, 404)
  if (done === 'not_anchored')
    return c.json({ error: { code: 'not_anchored', message: 'Only a comment on words in a document is resolved.' } }, 409)
  return c.json({ ok: true, resolved: body.data.resolved })
})

/*
 * An emoji on a comment, and taking it back.
 *
 * The chat's reaction (`docs/specs/chat-threads.md`), on a comment instead
 * of a chat message. Whoever can read the comment may react, which its
 * policies say and nothing else does — no right of its own, so nobody who can see a comment
 * is kept from reacting to it and nobody who cannot is told it exists (404).
 * One per person per emoji; adding twice is adding once. Nobody is notified
 * and no line goes in the feed: a thumbs-up is not news. The screens
 * looking at the thing hear it, so it lands for everybody — not for a file
 * kept to a room's people or a document or an announcement still its
 * author's, which the project's socket is never told of (`record`).
 */
async function reactToComment(ctx: AuthContext, id: string, raw: string, on: boolean): Promise<400 | 404 | 204> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return 404
  const emoji = emojiFrom(raw)
  if (!emoji.success) return 400
  const row = await held(ctx, id)
  if (!row) return 404
  return withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    if (on) {
      const put = await tx`
        insert into message_reaction (id, workspace_id, comment_id, actor_id, emoji)
        select ${uuidv7()}, ${ctx.workspaceId}, c.id, ${ctx.actorId}, ${emoji.data}
        from comment c where c.id = ${id} and c.deleted_at is null
        on conflict (comment_id, actor_id, emoji) where comment_id is not null do nothing
        returning id`
      /* Not there for the insert either: gone between the two reads. A
         reaction already there is not a 404, so ask again. */
      if (put.length === 0) {
        const [still] = await tx`select 1 from comment where id = ${id} and deleted_at is null`
        if (!still) return 404 as const
      }
    } else {
      await tx`
        delete from message_reaction
        where comment_id = ${id} and actor_id = ${ctx.actorId} and emoji = ${emoji.data}`
    }
    if (row.project_id && (await toldOfReaction(tx, row.object_type, row.object_id)))
      await publishTo(tx, [`project:${row.project_id}`], `${row.object_type}.comment.react`, {
        object_type: row.object_type,
        object_id: row.object_id,
        actor_id: ctx.actorId,
        tab: ctx.tab ?? null,
      })
    return 204 as const
  })
}

/** Whether the project's screens may hear about the thing — as `record` decides for its socket. */
async function toldOfReaction(tx: Tx, objectType: ObjectKind, objectId: string): Promise<boolean> {
  if (objectType === 'file') return toldToProject(tx, objectType, objectId)
  if (objectType === 'post') {
    const [p] = await tx<{ apart: boolean }[]>`select post_apart(${objectId}) as apart`
    return p?.apart !== true
  }
  return true
}

for (const [verb, on] of [
  ['put', true],
  ['delete', false],
] as const) {
  comments[verb]('/comments/:id/reactions/:emoji', async (c) => {
    const r = await reactToComment(c.get('ctx'), c.req.param('id'), c.req.param('emoji'), on)
    if (r === 400) return c.json({ error: { code: 'invalid', message: 'One emoji' } }, 400)
    if (r === 404) return c.json(missing, 404)
    return c.body(null, 204)
  })
}

/*
 * A question answered. A person's press,
 * or their words when none of the choices fits ("When none of them fits"):
 * `question.answer` is never an agent's and never a token's. Once: a second
 * answer, either way, is `409 answered` with the one that stands. Through
 * `answer_question`, a definer, because the question is the agent's comment
 * and `cmt_update` lets only its author and the project's runners change it.
 */
type Answered = {
  choices: Choice[] | null
  answer: number | null
  answer_text: string | null
  answered_by: string | null
  answered_by_name: string | null
  answered_at: string | null
  approval: { kind: string; ref: string | null; standing: boolean } | null
  approved: boolean | null
  closed_why: 'replaced' | 'closed' | null
  closed_merged: boolean | null
  merged_pull: number | null
}
const answeredIn = async (tx: Tx, id: string): Promise<Answered | undefined> =>
  (
    await tx<Answered[]>`select c.choices, c.answer, c.answer_text, c.answered_by, a.name as answered_by_name, c.answered_at,
        ${approvalColumn(tx)},
        case when c.approval_kind is null or c.answered_at is null then null
             else approval_meaning(c.choices, c.answer) in ('approve', 'always') end as approved,
        case when c.closed_why = 'merged' then 'closed' else c.closed_why end as closed_why,
        case when c.closed_why = 'merged' then true end as closed_merged, c.closed_pull as merged_pull
      from comment c left join actor a on a.id = c.answered_by where c.id = ${id}`
  )[0]

/** Whether the person asking connected this agent — `approval.answer`'s `connectedIt`. */
export async function connectedBy(ctx: AuthContext, agentId: string): Promise<boolean> {
  if (ctx.agent) return false
  return withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [r] = await tx`select 1 from agent where actor_id = ${agentId} and created_by = ${ctx.actorId} and deleted_at is null`
    return Boolean(r)
  })
}

/* An answer in words from somebody the agent does not take work from. */
const notTakingWords = {
  error: {
    code: 'not_taking',
    message: 'This agent takes written answers only from the people it takes work from. Choose one of its answers.',
  },
}

comments.put('/comments/:id/answer', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  /* A choice, or words of the person's own — one of the two. */
  const body = z
    .object({
      choice: z.int().min(0).max(3).optional(),
      /* Long enough to be cleaned and then measured. */
      text: z.string().max(2000).transform(answerWords).pipe(z.string().min(1).max(500)).optional(),
    })
    .refine((b) => (b.choice === undefined) !== (b.text === undefined))
    .safeParse(await c.req.json().catch(() => ({})))
  if (!body.success) return c.json({ error: { code: 'invalid' } }, 400)
  const choice = body.data.choice ?? null
  const words = body.data.text ?? null
  const row = await held(ctx, id)
  if (!row) return c.json(missing, 404)
  /* An approval is answered by whoever connected the agent or runs the
     project, in person; any other
     question by anybody who may comment. */
  const [kind] = await withActor(
    ctx.actorId,
    ctx.workspaceId,
    (tx) => tx<{ approval_kind: string | null }[]>`select approval_kind from comment where id = ${id} and deleted_at is null`,
  )
  const approval = Boolean(kind?.approval_kind)
  if (approval) {
    const connectedIt = await connectedBy(ctx, row.author_id)
    if (!allowIn(ctx, 'approval.answer', row.project_id ?? undefined, { inProject: true, connectedIt })) return c.json(forbidden, 403)
  } else if (!allowIn(ctx, 'question.answer', row.project_id ?? undefined, { inProject: true })) return c.json(forbidden, 403)
  /* An approval's choices are what the runner reads: never words. */
  if (approval && choice === null) return c.json({ error: { code: 'invalid', message: 'An approval is answered with a choice.' } }, 400)
  /* Words reach the agent as work does: only from somebody it takes work
     from. Anybody else presses a choice. */
  if (words !== null) {
    const refused = await withActor(ctx.actorId, ctx.workspaceId, (tx) => notTaking(tx, ctx, [row.author_id]))
    if (refused.length) return c.json(notTakingWords, 403)
  }

  const done = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
    const [q] = await tx<{ choices: unknown; author_id: string; asked: string[] | null; stops_passes: boolean }[]>`
      select choices, author_id, asked, stops_passes from comment where id = ${id} and deleted_at is null`
    if (!q) return { said: 'missing' as const }
    if (!q.choices) return { said: 'not_a_question' as const }
    const [r] = approval
      ? await tx<{ said: string }[]>`select answer_approval(${id}, ${choice}) as said`
      : await tx<{ said: string }[]>`select answer_question(${id}, ${choice}::int, ${words}::text) as said`
    const said = (r?.said ?? 'missing') as 'done' | 'missing' | 'answered' | 'out_of_range' | 'closed' | 'forbidden' | 'not_taking'
    if (said !== 'done') return { said, now: await answeredIn(tx, id) }
    /* My own note about it is read: the press was the reading. */
    await tx`
      update notification set read_at = now()
      where actor_id = ${ctx.actorId} and reason = 'asked' and object_type = 'task'
        and object_id = ${row.object_id} and read_at is null`
    /* The agent that asked hears it, where it comes for what was said to it
       (`my_mentions`). */
    const who = await doer(tx, ctx.actorId)
    await notify(tx, ctx, {
      objectType: 'task',
      objectId: row.object_id,
      watchers: false,
      also: { ids: [q.author_id], reason: 'mentioned' },
      kind: 'answered',
      /* From somebody it asked, whoever it takes work from: the choices
         are its own. Anybody else's answer is a word from somebody it may
         not take work from, and asked as one (the review of). */
      answers: approval || (choice !== null && (q.asked ?? []).includes(ctx.actorId)),
      what: (l) => LINES(l).answered(who(l)),
    })
    /* Agents stopped passing the task between lists, and the person lets
       them go on: their own move, the list's agent given the task. */
    if (q.stops_passes && choice === 0 && row.object_type === 'task') {
      /* Asked for when needed: the tasks' routes import this file. */
      const { passOnAnswered } = await import('./tasks.js')
      await passOnAnswered(tx, ctx, row.object_id)
    }
    /* And everybody else asked reads their Needs you again: it is answered. */
    const others = (q.asked ?? []).filter((x) => x !== ctx.actorId)
    if (others.length) {
      await publishTo(
        tx,
        others.map((x) => `actor:${x}`),
        'notification',
        { reason: 'asked', object_type: 'task', object_id: row.object_id, workspace_id: ctx.workspaceId },
      )
    }
    await record(tx, ctx, 'task.comment.answer', {
      projectId: row.project_id,
      objectType: 'task',
      objectId: row.object_id,
      meta: {
        comment_id: id,
        ...(words === null ? { choice } : { text: words }),
        ...(kind?.approval_kind ? { approval_kind: kind.approval_kind } : {}),
      },
    })
    return { said, now: await answeredIn(tx, id) }
  })
  if (done.said === 'missing') return c.json(missing, 404)
  if (done.said === 'forbidden') return c.json(forbidden, 403)
  if (done.said === 'not_taking') return c.json(notTakingWords, 403)
  if (done.said === 'closed')
    return c.json({ error: { code: 'closed', message: 'This question was closed without an answer.' }, ...done.now }, 409)
  if (done.said === 'not_a_question')
    return c.json({ error: { code: 'not_a_question', message: 'Only a question with choices is answered.' } }, 409)
  if (done.said === 'out_of_range') return c.json({ error: { code: 'invalid', message: 'No such choice.' } }, 400)
  if (done.said === 'answered')
    return c.json({ error: { code: 'answered', message: 'Someone already answered this question.' }, ...done.now }, 409)
  return c.json({ ok: true, ...done.now })
})

/* Whether a question is answered, and with what — what `get_answer` asks. */
comments.get('/comments/:id/answer', async (c) => {
  const ctx = c.get('ctx')
  const id = c.req.param('id')
  const row = await held(ctx, id)
  if (!row) return c.json(missing, 404)
  const q = await withActor(ctx.actorId, ctx.workspaceId, (tx) => answeredIn(tx, id))
  if (!q?.choices) return c.json({ error: { code: 'not_a_question', message: 'Only a question with choices is answered.' } }, 409)
  return c.json({ id, object_id: row.object_id, ...q })
})

/**
 * What the endpoints answer with, as opposed to what the tables hold.
 *
 * `entities.ts` describes the objects. This describes the shapes those
 * objects arrive in, which are not the same thing and never were:
 *
 * - a row carries `icon_key`, a response carries `icon_url` — a signed link
 *   good for an hour, because there are no public URLs and the client must
 *   never see a key;
 * - a person arrives as a membership, so `actor_id` rather than `id`, with
 *   the role and the presence joined on;
 * - a project arrives with `can`, the actions this reader may take in it,
 *   worked out from rights already loaded rather than asked per screen.
 *
 * Until this file existed the web client hand-wrote all of it. The project's handbook
 * says client types are generated and never hand-written, and that was true
 * of Swift and Kotlin and false of the one client that exists: `generate`
 * emitted no TypeScript, so there was nothing to import and twelve files
 * each kept their own idea of a person.
 *
 * The cost of that was not theoretical. Adding a picture to a person meant
 * finding every local declaration that had to learn the field, and three
 * separate times a face failed to draw because the server was sending
 * something a hand-written type refused to carry. A shape written once is a
 * shape that cannot disagree with itself.
 *
 * These are **response** schemas, so they are deliberately loose where the
 * server is loose: a field the endpoint only sometimes computes is optional
 * here, and saying otherwise would be a contract the server does not keep.
 */
import { z } from 'zod'
import { RichText, Uuid } from './primitives.js'
import { Action, WorkspaceSettings } from './permissions.js'
import { Presence, Role } from './enums.js'
import { Project, Task, Message, Comment, Post, Priority } from './entities.js'
import { Repeat } from './repeat.js'
import { RepeatAt } from './schedule.js'

/**
 * A link this product made, never one pointing out of it.
 *
 * `/api/blob/<key>?token=…` — relative, signed over the key and an expiry.
 * It is a plain string rather than a url: an absolute URL is the one shape
 * this must not be. `docs/specs/avatar.md`.
 */
export const SignedLink = z.string()

/** A picture somebody uploaded, or null for the generated mark. */
const picture = { avatar_url: SignedLink.nullable().optional() }

/**
 * What an agent says it is doing now. Live
 * only: a status older than three minutes is in no answer, and `until` is
 * when this one stops being shown. `since` is when it began on this task;
 * `at` when it last said so. `task_id`, `project_id` and `task_number` are
 * null for a status that names no task; one that names a task reaches only
 * whoever can see it. `doing` is the agent's own words: project text.
 */
export const AgentStatus = z.object({
  agent_id: Uuid,
  task_id: Uuid.nullable(),
  project_id: Uuid.nullable(),
  task_number: z.number().int().nullable(),
  /* The room and the thread it is said for, or null — optional, since an
     answer from before has neither. */
  conversation_id: Uuid.nullable().optional(),
  thread_id: Uuid.nullable().optional(),
  doing: z.string(),
  since: z.string(),
  at: z.string(),
  until: z.string(),
  /** On a task's own `working`: whether the reader may stop that agent's
      work there — `agent.stop`, for an agent without a runner.
      Absent elsewhere. */
  can_stop: z.boolean().optional(),
})
/** `GET /api/working`: the live statuses the reader may see. */
export const AgentStatusList = z.object({ working: z.array(AgentStatus) })

/**
 * A person pressed Stop on an agent's work here.
 * Who and when; it holds until a person wakes
 * the agent on that thing again.
 */
export const StoppedHere = z.object({ by_name: z.string().nullable(), at: z.string() })
/** One of a task's stops: which agent, by whom, when. */
export const AgentStopOnTask = z.object({ agent_id: Uuid, agent_name: z.string(), by_name: z.string().nullable(), at: z.string() })

/** An agent given the task while it was still being written, waiting for it
    to be quiet before it is woken, and when it will be. */
export const AgentWaking = z.object({ agent_id: Uuid, at: z.string() })

/**
 * `PUT /api/me/status`: what is said now, or null once it is taken away.
 * `stopped` when it named a task or a room a person stopped the agent on:
 * nothing was kept, and the agent should stop. Absent otherwise.
 */
export const AgentStatusSet = z.object({ status: AgentStatus.nullable(), stopped: StoppedHere.optional() })
/** `POST /api/agents/:id/stop`. */
export const AgentWorkStopped = z.object({ ok: z.literal(true) })

/**
 * An agent's memory on one project: the
 * document, by its id, its number in the project's Docs and its name.
 */
export const AgentMemoryDoc = z.object({ project_id: Uuid, id: Uuid, number: z.int(), name: z.string() })
/**
 * `POST /api/me/memory`: the line was added. `made` when this line made the
 * document; `characters` what it holds now, of `most`.
 */
export const AgentMemoryKept = z.object({
  ok: z.literal(true),
  id: Uuid,
  number: z.int().nullable(),
  made: z.boolean(),
  characters: z.int(),
  most: z.int(),
})

/**
 * An agent at work in a room.
 * Woken there for a message, or saying it is: `thread_id` is the thread it
 * was called in (null for the room's own line), `message_id` the message it
 * was called for, `doing` its own words when it has said some (project
 * text), and `until` when it stops being shown.
 */
export const AgentInRoom = z.object({
  agent_id: Uuid,
  name: z.string(),
  thread_id: Uuid.nullable(),
  message_id: Uuid.nullable(),
  doing: z.string().nullable(),
  until: z.string(),
  /** Whether the reader may stop it here — `agent.stop`, for an agent
      without a runner. Absent from a server from
      before it. */
  can_stop: z.boolean().optional(),
})
/** `GET /api/conversations/:id/working`. */
export const AgentInRoomList = z.object({ working: z.array(AgentInRoom) })

/**
 * Somebody in this workspace, as `/api/people` and the member lists answer.
 *
 * `actor_id`, not `id`: this is a membership with the actor joined on, and
 * calling it `id` would make a person look like a row of one table when they
 * are a row of two.
 */
export const PersonInWorkspace = z.object({
  actor_id: Uuid,
  name: z.string(),
  ...picture,
  role: Role.or(z.string()).nullable().optional(),
  joined_at: z.string().nullable().optional(),
  /** Here, away or busy — derived, never stored. `docs/specs/presence.md`. */
  presence: Presence.nullable().optional(),
  /**
   * What the owner said about this person — `docs/specs/member-rights.md`.
   * `may_create_projects` null follows the workspace switch;
   * `creates_projects` is the answer either way.
   */
  may_create_projects: z.boolean().nullable().optional(),
  /** What they do, in their own words — sent where a list shows it. */
  title: z.string().nullable().optional(),
  may_create_channels: z.boolean().optional(),
  creates_projects: z.boolean().optional(),
  /** The same about the Members screen and inviting: `may_*` null follows
      the switch, the other is the answer — `docs/specs/member-rights.md`. */
  may_see_members: z.boolean().nullable().optional(),
  may_invite_people: z.boolean().nullable().optional(),
  sees_members: z.boolean().optional(),
  invites_people: z.boolean().optional(),
  /** And about Reports: null follows the person's Members answer.
      The `may_*` words reach only the owner, who
      says them; everybody reads the `sees_*` answers. */
  may_see_reports: z.boolean().nullable().optional(),
  sees_reports: z.boolean().optional(),
  /** Connecting agents: the owner's word about this person, and the answer. */
  may_connect_agents: z.boolean().optional(),
  connects_agents: z.boolean().optional(),
  /** A client the team works for, as the owner said: left out of Reports'
      people, and a member in every other way. Sent to everybody; false for
      an agent. */
  client: z.boolean().optional(),
  /** An agent, not a person: drawn apart, takes no seat. */
  agent: z.boolean().optional(),
  /** An agent's last visit, sent for agents only — a task it has in progress shows it working while it keeps coming. */
  active_at: z.string().nullable().optional(),
  /** What an agent says it is doing now, for agents only; null when nothing live, or its task is one the reader cannot see. */
  status: AgentStatus.nullable().optional(),
  /**
   * Whose agent it is — the name of whoever connected it, for agents only and
   * only in `/projects/:id/members`; null when nobody's is known. The panel
   * that chooses a document's people says it under the agent's name.
   */
  connected_by_name: z.string().nullable().optional(),
  /**
   * Whom an agent takes work from, for agents only:
   * `connector`, its connector alone (and their other agents), or
   * `project`, anybody on its projects. Absent on a person. An agent that
   * takes work from chosen people is said
   * as `connector` — the narrower of the two the apps' decoders know —
   * and `may_give_work` is the answer for the reader.
   */
  takes_work_from: z.enum(['connector', 'project']).optional(),
  /**
   * For an agent that takes work from chosen people alone: how many it
   * takes work from besides its connector, counted as its refusal counts
   * them, so a picker says *Takes work only from Yuri and 2 others*. A
   * count, never who; absent for any other.
   */
  chosen_others: z.number().int().optional(),
  /**
   * Whether the reader may give this agent work — assign it, wake it with a
   * mention, name it on a list (`agent.give`). For agents only; a picker
   * shows one the reader may not give work to, and says whose it is.
   */
  may_give_work: z.boolean().optional(),
  /**
   * Whether Tuff can start this agent when it is given work — true for one
   * reached by runner or webhook (a routine is a webhook), false for one
   * reached through MCP alone, which comes for its work when it next checks
   * its tasks. For agents only, in `/projects/:id/members`; the task's
   * screen says so beside a schedule.
   */
  wakeable: z.boolean().optional(),
  /**
   * Whether a trial can be started for this agent now: reached by runner,
   * and its runner's last hello said the CLI it runs keeps a no-change mode.
   * True or absent; for agents only.
   */
  can_try: z.boolean().optional(),
  /** What an agent is for, as its manager wrote it, up to 255 characters.
      For agents only. */
  description: z.string().nullable().optional(),
})

/** The same person, as a project's member list answers: with their rights. */
export const PersonInProject = PersonInWorkspace.extend({
  /* Always sent by `/projects/:id/members` — the whole reason that list is
     separate from `/people` is that it answers what somebody may do here. */
  rights: z.array(z.string()),
  /** In the workspace and joined: whom a task may be given to and an event
      may name. False for somebody invited who never joined, or gone since. */
  joined: z.boolean().optional(),
})

/**
 * A project as the lists answer, which is the row plus two computed things.
 *
 * `icon_url` is signed from `icon_key`, which does not leave the server.
 * `can` is what this reader may do here — held on a project, so `/api/me`
 * cannot answer it and a screen that asked per project would ask again on
 * every switch.
 */
export const ProjectInList = Project.partial({
  created_at: true,
  updated_at: true,
  deleted_at: true,
  workspace_id: true,
  /* Absent from an answer of a server before it, read as off — and kept
     on a device from before it (`docs/specs/offline.md`). */
  several_assignees: true,
  /* And its week, read as Monday and Saturday–Sunday when absent. */
  week_starts: true,
  weekend: true,
}).extend({
  icon_url: SignedLink.nullable().optional(),
  /** What its mark was chosen to be — a glyph's name and a tint, 0–9 — or
      null for what its id gives. */
  mark_icon: z.string().nullable().optional(),
  mark_tint: z.number().int().nullable().optional(),
  can: z.array(Action.or(z.string())).optional(),
  /** The project's instructions for agents — the first written document it
      marked so, or null; on `GET /api/projects/:id` only. */
  for_agents: z
    .object({ id: Uuid, number: z.number().int().nullable(), name: z.string() })
    .nullable()
    .optional(),
  /** Its skills for agents — the other documents it marked so, in the order
      they were marked, each with `about`, its opening words (null when it
      says nothing yet); on `GET /api/projects/:id` only, absent from a
      server before migration 390. */
  agent_skills: z
    .array(z.object({ id: Uuid, number: z.number().int().nullable(), name: z.string(), about: z.string().nullable() }))
    .optional(),
  /** Its board on the web by link, or null when it is not.
      `token` only to whoever may take it off the web (`project.unshare`),
      null to everybody else; `password` whether one is asked. Absent from a
      server before migration 508. */
  public_board: z
    .object({ token: z.string().nullable(), password: z.boolean() })
    .nullable()
    .optional(),
})

/**
 * The 👍 on a task. How many, who in the order they
 * voted, and their names beside them, as a reaction says its `actors` and
 * `names`. On every task a list, a write or `GET /api/tasks/:id` answers;
 * optional, so an answer from a server before migration 486 decodes.
 */
const TaskVoteFields = {
  votes: z.number().int().optional(),
  voter_ids: z.array(Uuid).optional(),
  voter_names: z.array(z.string()).optional(),
}

/** A task as a list answers it: the row, with the names it is read beside. */
export const TaskInList = Task.partial({
  created_at: true,
  updated_at: true,
  deleted_at: true,
  workspace_id: true,
}).extend({
  author_name: z.string().optional(),
  author_avatar_url: SignedLink.nullable().optional(),
  ...TaskVoteFields,
})

/** A message, with its author's face — `docs/specs/avatar.md`. */
export const MessageInRoom = Message.partial({
  updated_at: true,
  deleted_at: true,
  workspace_id: true,
  /* A room's list does not say whose room each line is: the room is the
     address it was read from. */
  conversation_id: true,
}).extend({
  /** Null for a message brought across from Slack under the name of
      somebody who is not here — `said_as`. */
  author_id: z.string().nullable(),
  said_as: z.string().nullable().optional(),
  author_name: z.string(),
  author_avatar_url: SignedLink.nullable().optional(),
  /** How many replies hang off it, counted rather than fetched. */
  replies: z.union([z.number(), z.string()]).optional(),
  edited_at: z.string().nullable().optional(),
  /** Each emoji on it once, with who put it there, in the order they first
      arrived. `docs/specs/chat-threads.md`. */
  reactions: z.array(z.object({ emoji: z.string(), actors: z.array(z.string()) })).optional(),
  /** Deleted and still listed because it has answers: no body, nothing of
      what it said. `docs/specs/message-edit.md`. */
  body: z.record(z.string(), z.unknown()).nullable(),
  deleted: z.boolean().optional(),
  /** Who answered it, latest first, four at most; and when the last did. */
  repliers: z.array(z.object({ id: z.string(), name: z.string(), avatar_url: z.string().nullable().optional() })).optional(),
  last_reply_at: z.string().nullable().optional(),
  /** The task it was made into, if the reader may see it — drawn under it
      as the task's card. `docs/specs/chat-threads.md`. */
  promoted_task_id: z.string().nullable().optional(),
  /** A reply said in the room as well as in its thread — listed in the
      room's history with the thread it answers. `docs/specs/chat-threads.md`. */
  also_in_room: z.boolean().optional(),
  /** On such a reply in the room's list: the first words of the message
      its thread hangs from, or null when that one was deleted. */
  thread_said: z.string().nullable().optional(),
  /** The room's incoming webhook it came through, named by `said_as` —
      drawn with App beside it. Null for everything else. */
  hook_id: z.string().nullable().optional(),
  /** When **you** asked to be reminded of it, or null — nobody else's is
      ever said. */
  reminder_at: z.string().nullable().optional(),
})

/** One answer a question offers. */
export const QuestionChoice = z.object({
  label: z.string(),
  recommended: z.boolean(),
})

/**
 * What makes a question an approval. Its
 * choices are the server's: Approve, Approve always and Deny (no Approve
 * always for `git.push` and `github.merge`), read by their labels.
 */
export const QuestionApproval = z.object({
  /** The sort of action, `github.merge`, `mail.send`. */
  kind: z.string(),
  /** One line in the agent's words: what it asks to do. */
  what: z.string(),
  /** What exactly — a commit, a version — or null. */
  ref: z.string().nullable(),
  /** Answered at once by a standing approval, and whose it was. */
  standing: z.boolean(),
  standing_by_name: z.string().nullable().optional(),
  standing_at: z.string().nullable().optional(),
  /** When a run took it: one press opens one run. */
  used_at: z.string().nullable().optional(),
  /** Whether the reader connected the agent that asks: with `approval.answer`
      on the project, whether the buttons are theirs to press. */
  mine: z.boolean(),
})

/** A comment on anything, with the same. */
export const CommentOnObject = Comment.partial({
  updated_at: true,
  deleted_at: true,
  workspace_id: true,
  /* Read with the thing it is on, which is the address it was read from. */
  object_type: true,
  object_id: true,
}).extend({
  author_name: z.string(),
  author_avatar_url: SignedLink.nullable().optional(),
  edited_at: z.string().nullable().optional(),
  /** The comment this one answers; null for one that starts a thread. */
  parent_id: z.string().nullable().optional(),
  /** A note: written for people, or for an agent to read later, it woke no
      agent. Absent from a server from before it. */
  note: z.boolean().optional(),
  /** Copied with its task from another task:
      its author's words, said there, fixed. Absent before migration 503. */
  copied: z.boolean().optional(),
  /** The handle of the task it was copied from, like `ACM-41` — null for a
      reader who cannot read that task, and on every comment not copied. */
  copied_from: z.string().nullable().optional(),
  /** On words in a document: the words as they were when it was said, and
      whether the thread is settled.
      Null on every other comment. */
  quote: z.string().nullable().optional(),
  resolved_at: z.string().nullable().optional(),
  resolved_by: z.string().nullable().optional(),
  resolved_by_name: z.string().nullable().optional(),
  /** Read with its document: no mark in the body names it any more. */
  on_deleted_text: z.boolean().optional(),
  /** A question with choices, asked by an agent, and its answer.
      Null on every other comment. */
  choices: z.array(QuestionChoice).nullable().optional(),
  /** Who it was asked of. */
  asked: z.array(Uuid).nullable().optional(),
  /** The index of the choice pressed; null until somebody answers. */
  answer: z.number().int().nullable().optional(),
  /** What the person wrote when none of the choices fitted ("Other…");
      an answered question has this or `answer`, never both. Absent from a
      server before migration 472. */
  answer_text: z.string().nullable().optional(),
  /** Whether the reader may answer it in words: only somebody the agent
      that asks takes work from. Null on
      any other comment and on an approval; absent before migration 473. */
  can_answer_text: z.boolean().nullable().optional(),
  answered_by: Uuid.nullable().optional(),
  answered_by_name: z.string().nullable().optional(),
  answered_at: z.string().nullable().optional(),
  /** An approval's own. Null on any other comment. */
  approval: QuestionApproval.nullable().optional(),
  /** A question folded without an answer: `replaced` by a newer one of the
      same kind, or `closed` by the agent that asked. Null while it is open. */
  closed_at: z.string().nullable().optional(),
  closed_why: z.enum(['replaced', 'closed']).nullable().optional(),
  /** Closed because the task's pull request was merged — pressed here
       or on GitHub itself
       — a `github.merge` approval,
      folded; `closed_why` says `closed` with it. */
  closed_merged: z.boolean().nullable().optional(),
  /** The pull request whose merge folded it, with `closed_merged`. */
  merged_pull: z.number().int().nullable().optional(),
  /** Who closed it: a person's name, or for a merge on GitHub `@login`
      (`GitHub` when GitHub named nobody). */
  closed_by_name: z.string().nullable().optional(),
  /** Each emoji on it once, with who put it there and their names in the
      same order, in the order they first arrived — a message's reactions,
      on a comment. Absent from a server before migration 461. */
  reactions: z
    .array(z.object({ emoji: z.string(), actors: z.array(z.string()), names: z.array(z.string()).optional() }))
    .optional(),
})


/**
 * A question still open, asked of the reader — `GET /api/inbox`, `questions`:
 * the inbox's Needs you.
 */
export const QuestionInInbox = z.object({
  /** The comment that asks it. */
  id: Uuid,
  task_id: Uuid,
  body: RichText,
  /** Its words as plain text. */
  excerpt: z.string().nullable().optional(),
  choices: z.array(QuestionChoice),
  created_at: z.string(),
  by_id: Uuid,
  by_name: z.string(),
  by_avatar_url: z.string().nullable().optional(),
  title: z.string(),
  task_number: z.number().int(),
  project_id: Uuid,
  project_name: z.string(),
  project_key: z.string().nullable().optional(),
  project_slug: z.string(),
  /** An approval's own, when it is one. */
  approval: QuestionApproval.nullable().optional(),
  /** Whether the reader may answer it in words, as on a comment. */
  can_answer_text: z.boolean().nullable().optional(),
})

/** `PUT` and `GET /api/comments/:id/answer` — the question's answer, or none yet. */
export const QuestionAnswer = z.object({
  ok: z.boolean().optional(),
  id: Uuid.optional(),
  object_id: Uuid.optional(),
  choices: z.array(QuestionChoice),
  answer: z.number().int().nullable(),
  /** Words of the person's own instead of a choice — `answer` is then
      null. Absent from a server before migration 472. */
  answer_text: z.string().nullable().optional(),
  answered_by: Uuid.nullable(),
  answered_by_name: z.string().nullable(),
  answered_at: z.string().nullable(),
  /** An approval's own, when it is one; `approved` once answered — true for
      Approve and Approve always, false for Deny. */
  approval: QuestionApproval.nullable().optional(),
  approved: z.boolean().nullable().optional(),
  closed_why: z.enum(['replaced', 'closed']).nullable().optional(),
  /** Folded by a merge pressed on the task. */
  closed_merged: z.boolean().nullable().optional(),
  /** Which pull request that merge was. */
  merged_pull: z.number().int().nullable().optional(),
})

/**
 * `POST /api/tasks/:id/approvals` — an approval asked. `approved` true when a
 * standing approval answered it at once (`standing`), null while it waits
 * for a press.
 */
export const ApprovalAsked = z.object({
  id: Uuid,
  asked: z.array(Uuid),
  approved: z.boolean().nullable(),
  standing: z.boolean(),
  /** The older open approvals of the same kind on the task it replaced. */
  replaced: z.array(Uuid),
})

/** A standing approval: this agent, this project, this kind. */
export const AgentAllow = z.object({
  id: Uuid,
  project_id: Uuid,
  project_name: z.string(),
  kind: z.string(),
  made_by: Uuid.nullable(),
  made_by_name: z.string().nullable(),
  made_at: z.string(),
})
/** `GET /api/agents/:id/allows` — the ones the reader may take back. */
export const AgentAllowList = z.object({ allows: z.array(AgentAllow) })

/** An announcement as the index answers it: whole, with how many replies it
    has rather than the replies. */
export const PostInList = Post.partial({
  updated_at: true,
  deleted_at: true,
  workspace_id: true,
}).extend({
  author_name: z.string(),
  author_avatar_url: SignedLink.nullable().optional(),
  reply_count: z.number().int(),
})

/**
 * A line of the feed — what the product noticed, not what somebody said.
 *
 * It carries the names of the things it is about because a record that
 * cannot say what it happened to is the entire question.
 */
export const ActivityLine = z.object({
  id: Uuid,
  action: z.string(),
  object_type: z.string().nullable().optional(),
  object_id: Uuid.nullable().optional(),
  object_title: z.string().nullable().optional(),
  object_number: z.union([z.number(), z.string()]).nullable().optional(),
  origin: z.string().nullable().optional(),
  at: z.string(),
  meta: z.unknown().optional(),
  actor_id: Uuid.nullable().optional(),
  actor_name: z.string().nullable().optional(),
  actor_avatar_url: SignedLink.nullable().optional(),
  project_id: Uuid.nullable().optional(),
  project_name: z.string().nullable().optional(),
  project_slug: z.string().nullable().optional(),
  project_key: z.string().nullable().optional(),
})

export type SignedLink = z.infer<typeof SignedLink>
export type PersonInWorkspace = z.infer<typeof PersonInWorkspace>
export type AgentStatus = z.infer<typeof AgentStatus>
export type AgentInRoom = z.infer<typeof AgentInRoom>
export type PersonInProject = z.infer<typeof PersonInProject>
export type ProjectInList = z.infer<typeof ProjectInList>
export type TaskInList = z.infer<typeof TaskInList>
export type MessageInRoom = z.infer<typeof MessageInRoom>
export type CommentOnObject = z.infer<typeof CommentOnObject>
export type QuestionChoice = z.infer<typeof QuestionChoice>
export type QuestionApproval = z.infer<typeof QuestionApproval>
export type AgentAllow = z.infer<typeof AgentAllow>
export type QuestionInInbox = z.infer<typeof QuestionInInbox>
export type QuestionAnswer = z.infer<typeof QuestionAnswer>
export type PostInList = z.infer<typeof PostInList>
export type ActivityLine = z.infer<typeof ActivityLine>

/* ------------------------------------------------------------------------
 * The answers a client reads to stand up at all.
 *
 * They were typed by hand in the web (`Session` in `data/api.ts`, `Mine` in
 * `MyTasks.tsx`), which is one client; a second written in Swift is where
 * hand-typing becomes two copies of every answer drifting apart, so each is
 * the schema's, and each list comes with the envelope it arrives in.
 * ---------------------------------------------------------------------- */

/** A count as Postgres answers it: `count(*)` comes back as a string. */
export const Count = z.union([z.number(), z.string()])
/** A count that may not have been kept — a size recorded before sizes were. */
export const CountOrNone = z.union([z.number(), z.string(), z.null()])

/** What signing in, renewing and entering a workspace all answer. */
export const Session = z.object({
  access_token: z.string(),
  refresh_token: z.string(),
  /** Seconds the access token lives; renew before, or on a 401. */
  expires_in: z.number().int(),
  actor_id: Uuid,
  workspace_id: Uuid,
})

/**
 * What leaving a workspace answers — `POST /api/me/leave`,
 * A session for where you go next — another
 * workspace you are in, or the one made for you in the same press — and
 * that workspace, so the client goes to its address.
 */
/**
 * A session in no workspace:
 * answered by signing in (to a client that sends `nowhere: true`), by
 * renewing one, and by leaving the last workspace. It reaches only the
 * person's own short list; everything else is `403 no_workspace`.
 */
export const NowhereSession = Session.extend({ workspace_id: z.null(), nowhere: z.literal(true) })
export const LeftWorkspace = z.object({
  ok: z.boolean(),
  session: z.union([Session, NowhereSession]),
  /** Null when it was the last one: the session is a `NowhereSession`. */
  workspace: z.object({ id: Uuid, slug: z.string(), name: z.string() }).nullable(),
})
/** `GET /api/me` to a session in no workspace. */
export const NowhereMe = z.object({
  actor: z.object({ id: Uuid, name: z.string(), avatar_url: z.string().nullable().optional() }),
  email: z.string(),
  workspace: z.null(),
  role: z.null(),
  /** `workspace.create`, or nothing. */
  can: z.array(z.string()),
  nowhere: z.literal(true),
})
/** `GET /api/me/invitations` — to a session in no workspace. */
export const WaitingInvitations = z.object({
  invitations: z.array(
    z.object({
      id: Uuid,
      workspace_name: z.string(),
      /** Mailed to that workspace's own domain, and taken there from its
          letter rather than here. */
      host: z.string().optional(),
    }),
  ),
})

/**
 * `GET /api/me/unconfirmed` — the workspaces the account was in before its
 * address was proved, waiting for the person's Join or Leave.
 */
export const UnconfirmedWorkspaces = z.object({
  waiting: z.array(
    z.object({
      id: Uuid,
      name: z.string(),
      /** `owner` is offered Join alone: a workspace keeps its owner. */
      role: Role,
    }),
  ),
})
/**
 * `POST /api/me/unconfirmed/:workspaceId` — the answer taken, and, to a
 * session in no workspace that joined, a session for the workspace joined
 * beside it, as `PasswordSet` carries one.
 */
export const UnconfirmedAnswered = z
  .object({ ok: z.literal(true), answer: z.enum(['joined', 'left']) })
  .extend(Session.partial().shape)

/**
 * Which ways in this deployment has keys for — `GET /auth/providers`. A
 * screen draws a button only for these: one that answers "not set up" is
 * worse than none.
 */
export const Providers = z.object({
  google: z.boolean(),
  apple: z.boolean(),
  github: z.boolean(),
  /** A server's own OpenID Connect provider, and what its button calls it
      (`OIDC_NAME`, else "SSO"); null when `oidc` is false. Never on the
      service. */
  oidc: z.boolean(),
  oidc_name: z.string().nullable(),
  mail: z.boolean(),
  /** True only on a server of one's own with no mail set up: the screens
      say so instead of promising a letter. Always false on the service. */
  no_mail: z.boolean(),
  /** Whether somebody without an invitation may sign up — false only on a
      server of one's own with sign-up closed. */
  sign_up: z.boolean(),
})

/**
 * How a server of one's own sends mail, as its owner's screens are told —
 * never a password or a key, only whether one is set. `source` is the
 * environment (`SMTP_URL`, `RESEND_API_KEY`), which wins and is read-only
 * there, the settings saved from the screen, or null for no mail.
 */
export const MailSetup = z.object({
  source: z.enum(['env', 'saved']).nullable(),
  via: z.enum(['smtp', 'resend']).nullable(),
  host: z.string().nullable(),
  port: z.number().int().nullable(),
  security: z.enum(['tls', 'starttls', 'none']).nullable(),
  user: z.string().nullable(),
  /** Whether a password (SMTP) or an API key (Resend) is set. */
  secret_set: z.boolean(),
  /** Who letters are from: `tuff@example.com` or `Tuff <tuff@example.com>`. */
  sender: z.string().nullable(),
})
/** `GET /auth/setup`, behind the setup link: what the first screen opens with. */
export const SetupState = z.object({
  /** The address the owner's account must use (`OWNER_EMAIL`), or null for any. */
  owner_email: z.string().nullable(),
  mail_setup: MailSetup,
})
/** `PUT` and `DELETE /auth/setup/mail`. */
export const SetupMail = z.object({ mail_setup: MailSetup })

/**
 * Your own server, as its owner's screen reads it — `GET /api/instance`.
 * Never answered on the service.
 */
export const InstanceOwner = z.object({
  actor_id: Uuid,
  name: z.string(),
  /** Null only for an account deleted since it was named. */
  email: z.string().nullable(),
  added_at: z.string(),
})
/**
 * A release of Tuff for your own server, as the daily check last heard of
 * it.
 */
export const ServerRelease = z.object({
  /** `X.Y.Z`, no `v`. */
  version: z.string(),
  /** Its release notes on GitHub. */
  url: z.string(),
  published_at: z.string().nullable(),
  /** Whether its notes have a `### Security` section. */
  security: z.boolean(),
})
/**
 * What the last update of a server of one's own did, for its owners: the
 * versions, the backup taken before migrating, and how many migrations
 * ran.
 */
export const ServerUpdate = z.object({
  /** The version it ran before, `X.Y.Z`; null when that is not known. */
  from: z.string().nullable(),
  /** The version it runs since, `X.Y.Z`. */
  to: z.string(),
  at: z.string(),
  /** The dump's path inside the app's container; null when none was taken. */
  backup: z.string().nullable(),
  /** Why migrations ran with no backup: `SKIP_PRE_MIGRATION_BACKUP`, no
      `BACKUP_DIR`, a folder that is not a volume, or a Postgres newer than
      the image's `pg_dump`. Null when one was taken, or nothing migrated. */
  no_backup: z.enum(['skipped', 'no_folder', 'not_a_volume', 'postgres_newer']).nullable(),
  /** How many migrations ran; 0 when the update changed nothing in the database. */
  migrations: z.number().int(),
  /** The release's notes on GitHub; null for a build that is not a release. */
  notes: z.string().nullable(),
})
export type ServerUpdate = z.infer<typeof ServerUpdate>
/**
 * The version a server of one's own runs, and a newer one when there is —
 * for its owners only: `GET /api/instance` and `GET /api/me`'s `server`.
 */
export const ServerVersion = z.object({
  /** What it runs, `X.Y.Z`; `0.0.0` for a build from before any release. */
  current: z.string(),
  /** The commit it was built from, seven characters, or `unknown`. */
  commit: z.string(),
  /** Whether the daily check runs — false with `UPDATE_CHECK=off`. */
  check: z.boolean(),
  /** A release newer than `current`, or null: none heard of, none newer,
      or a build at `0.0.0`. */
  latest: ServerRelease.nullable(),
  /** The last update, until an owner dismisses it, or null. */
  updated: ServerUpdate.nullable(),
})
export const Instance = z.object({
  /** Whether somebody without an invitation may make an account. */
  sign_up_open: z.boolean(),
  owners: z.array(InstanceOwner),
  /** Whether letters leave the server, or only reach its log. */
  mail: z.boolean(),
  /** How it sends them, set up from the screen or by the environment. */
  mail_setup: MailSetup,
  version: ServerVersion,
})
export type ServerRelease = z.infer<typeof ServerRelease>
export type ServerVersion = z.infer<typeof ServerVersion>
/**
 * Whether a server of one's own is working, for its owners —
 * `GET /api/instance/health`.
 * Booleans, times and words only: never a path, a bucket, an environment
 * value or an address.
 */
export const InstanceHealth = z.object({
  /** The worker's last beat (once a minute) and its last clear-out (hourly). */
  worker: z.object({
    seen_at: z.string().nullable(),
    cleared_at: z.string().nullable(),
    /** Seen in the last three minutes, by the database's clock. */
    alive: z.boolean(),
    /** Cleared out in the last two hours. */
    clearing: z.boolean(),
  }),
  /** A probe that saves, reads back and deletes a few bytes, and which step failed, if any. */
  storage: z.object({
    kind: z.enum(['disk', 'bucket']),
    failed: z.enum(['write', 'read', 'remove']).nullable(),
  }),
  /** `APP_URL` against the origin the page sent in `?origin=`; `unset` only off production. */
  app_url: z.enum(['same', 'other', 'unset']),
  /** Whether the newest migration this build carries has run. */
  database: z.object({ current: z.boolean() }),
})
export type InstanceHealth = z.infer<typeof InstanceHealth>
/** `POST /api/instance/test-letter`: whether the letter left, and whether mail is set up at all. */
export const InstanceLetter = z.object({ sent: z.boolean(), mail: z.boolean() })

/** `GET /api/me/ways-in`: what an account signs in with besides its
    password, what this deployment offers, and what adding or removing one
    asks. */
export const WayIn = z.object({
  id: z.uuid(),
  /** `oidc` is a server's own provider. */
  provider: z.enum(['google', 'apple', 'github', 'oidc']),
  email: z.string().nullable(),
  created_at: z.string(),
})
export const WaysIn = z.object({
  offered: z.array(z.enum(['google', 'apple', 'github', 'oidc'])),
  /** What a server's own provider is called (`OIDC_NAME`, else "SSO") when
      `offered` has it; null otherwise, and always on the service. */
  oidc_name: z.string().nullable(),
  ways: z.array(WayIn),
  password: z.boolean(),
  asks: z.enum(['password', 'password_and_code', 'email']),
})
export type WaysIn = z.infer<typeof WaysIn>

/** `POST /api/me/ways-in/:provider`: where to go next — the browser
    with the cookie it was given, or an app's sheet with the challenge it
    sent. */
export const WayInStart = z.object({ url: z.string() })
export type WayInStart = z.infer<typeof WayInStart>

/** `POST /api/me/ways-in/:provider/finish`: the app's link, made, and
    the address of the account there, when the provider gave one. */
export const WayInAdded = z.object({ provider: z.enum(['google', 'apple', 'github', 'oidc']), email: z.string().nullable() })
export type WayInAdded = z.infer<typeof WayInAdded>

/** Every refusal: `{ error: { code, message? } }` — `totp_required`,
    `email_unverified`, `unauthorized`, `forbidden`, `not_found`, `invalid`.
    `removed`, from `/auth/refresh`, names the workspace the person was
    taken out of, so a device clears what it kept of it and says so —
    `docs/specs/removing-someone.md`. */
export const RemovedFrom = z.object({ id: Uuid, name: z.string() })
export const ApiError = z.object({
  error: z.object({ code: z.string(), message: z.string().optional(), workspace: RemovedFrom.optional() }),
})

/** `GET /api/workspaces`: every workspace this account is in, and the one
    the session is for. */
export const WorkspaceInList = z.object({
  id: Uuid,
  name: z.string(),
  slug: z.string(),
  role: Role.or(z.string()),
  mark_icon: z.string().nullable().optional(),
  mark_tint: z.number().int().nullable().optional(),
  plan: z.string().optional(),
  icon_url: SignedLink.nullable().optional(),
  /** Whether this person has an unread notification there that its bell
      would count — the dot on its mark. A yes or
      no about their own notes, and nothing else of that workspace. */
  unread: z.boolean().optional(),
})
export const WorkspaceList = z.object({
  workspaces: z.array(WorkspaceInList),
  current: Uuid.nullable().optional(),
})

/**
 * `GET /api/me`: who is asking, where, and what they may do there.
 *
 * `can` is strings rather than the action enum on purpose: a server that has
 * learned an action an older client has not must not make that client unable
 * to read who it is.
 */
export const MeActor = z.object({
  id: Uuid,
  name: z.string(),
  title: z.string().nullable().optional(),
  timezone: z.string().nullable().optional(),
  /** What they read the product in — `en` or `fr` — or null for never
      said, which reads as English. */
  language: z.string().nullable().optional(),
  presence: Presence.or(z.string()).nullable().optional(),
  /** What they chose, `away` or `busy`, or null for "work it out" —
      `presence` is what that comes to now. `docs/specs/presence.md`. */
  chosen: z.string().nullable().optional(),
  avatar_url: SignedLink.nullable().optional(),
})
/**
 * A workspace's own name and mark, worn in Tuff's place on what it shows to
 * people. The server works it out from the
 * plan at every read; null wherever it is not worn, which on your own
 * server is everywhere. `mark_tint` is never null here: a colour nobody
 * chose is the one the workspace's id gives, worked out by the server and
 * handed over as a colour.
 */
export const Brand = z.object({
  name: z.string(),
  icon_url: SignedLink.nullable(),
  mark_icon: z.string().nullable(),
  mark_tint: z.number().int(),
})
export type Brand = z.infer<typeof Brand>

export const MeWorkspace = z.object({
  id: Uuid,
  name: z.string(),
  slug: z.string(),
  mark_icon: z.string().nullable().optional(),
  mark_tint: z.number().int().nullable().optional(),
  icon_url: SignedLink.nullable().optional(),
  /** The brand this workspace wears, or null — the tab's icon and title. */
  brand: Brand.nullable().optional(),
  /** Where the workspace's own links point: its connected domain on a
      branded plan, else null for this server's own address. */
  origin: z.string().nullable().optional(),
  /** To whoever may set the workspace's own domain, and only while it holds:
      the domain stopped — paused, dropped or taken — and was neither
      connected again nor removed. The dot on the way to Settings. */
  domain_stopped: z.boolean().optional(),
})
export const Me = z.object({
  actor: MeActor,
  workspace: MeWorkspace,
  role: Role.or(z.string()),
  plan: z.string().optional(),
  settings: WorkspaceSettings.partial().optional(),
  via_mcp: z.boolean().optional(),
  can: z.array(z.string()),
  /** Your own server's version and a newer release — to its owners only,
      absent for everybody else and always on the service. */
  server: ServerVersion.optional(),
  /** The workspace's own domain this session was made on, when it was.
      Such a session sees this workspace only. */
  host: z.string().nullable().optional(),
  /** On such a session, what the person's role allows at usetuff.com that
      the host refuses (`NEVER_ON_A_HOST`), so a client can point there
      instead of hiding it. Strings, as `can` is. */
  can_off_host: z.array(z.string()).optional(),
  /** To a runner's own token alone: whom its agent takes work from, and
      for Chosen people how many of those chosen count now — what the Mac
      app's warning says before it runs without asking.
      Absent for everybody else. */
  works_for: z
    .object({
      takes_from: z.enum(['connector', 'project', 'people']),
      people: z.number().int(),
    })
    .optional(),
  /** To an agent's own token alone: its own instructions, as whoever
      connected it wrote them, or null.
      Absent for everybody else, and from a server before
      migration 391. */
  agent: z
    .object({
      instructions: z.string().nullable(),
      /** Its memory on each project it is on.
          Absent from a server before migration 420. */
      memory: z.array(AgentMemoryDoc).optional(),
    })
    .optional(),
})

/** `GET /api/projects`. */
export const ProjectPage = z.object({
  projects: z.array(ProjectInList),
  next_cursor: z.string().nullable().optional(),
})

/** A project's list as its tasks screen reads it — `GET /api/projects/:id/lists`. */
export const ListInProject = z.object({
  id: Uuid,
  name: z.string(),
  sort_key: z.string().nullable().optional(),
  icon: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
  finishes: z.boolean().optional(),
  narrow: z.boolean().optional(),
  /** Whether it is the project's triage. */
  intake: z.boolean().optional(),
  /** The agent that takes its new tasks, or null. */
  agent_id: Uuid.nullable().optional(),
  /** That agent is off the project or disconnected, so the list gives nothing. */
  agent_gone: z.boolean().optional(),
  /** That agent does not take work from the reader, so what they make or
      move here stays with nobody on it. */
  agent_refuses: z.boolean().optional(),
  /** That agent may only read, so the list gives it nothing. */
  agent_read_only: z.boolean().optional(),
  /** How many tasks are in it. */
  tasks: Count.optional(),
})
export const ListsInProject = z.object({ lists: z.array(ListInProject) })

/**
 * The picture a card shows: the copy for showing, signed for the reader,
 * and its size, so the card holds its room before the bytes arrive. A size
 * nobody knows is null in both halves.
 */
export const TaskPicture = z.object({
  file_id: Uuid,
  thumb_url: SignedLink,
  width: z.number().int().nullable().optional(),
  height: z.number().int().nullable().optional(),
})
/** A task as a project's list answers it — `GET /api/projects/:id/tasks`. */
export const TaskInProject = z.object({
  id: Uuid,
  number: z.number().int(),
  title: z.string(),
  list_id: Uuid.nullable(),
  /** Everybody on it, in order. */
  assignee_ids: z.array(Uuid).optional(),
  /** The first of them, for a client that draws one face. */
  assignee_id: Uuid.nullable().optional(),
  due_on: z.string().nullable().optional(),
  /** The day it starts. */
  starts_on: z.string().nullable().optional(),
  priority: z.string().nullable().optional(),
  sort_key: z.string().nullable().optional(),
  parent_id: Uuid.nullable().optional(),
  completed_at: z.string().nullable().optional(),
  created_at: z.string().optional(),
  labels: z.array(z.lazy(() => LabelOnTask)).optional(),
  /** The sprint it is in, or none. */
  cycle_id: Uuid.nullable().optional(),
  author_id: Uuid.nullable().optional(),
  starts_at: z.string().nullable().optional(),
  ends_at: z.string().nullable().optional(),
  /** When somebody last decided something about it — "Last updated". */
  decided_at: z.string().nullable().optional(),
  /** When anything about it last changed, which says an agent at it is
   *  still there. */
  updated_at: z.string().nullable().optional(),
  /** Its first picture, for a card — only when asked with `?pictures=1`,
   *  and only one the reader may open. */
  picture: TaskPicture.optional(),
  /** The start of its description as plain words — text, `@Name` for a
   *  person named, a chip's handle and title — spaces folded, at most 160
   *  characters with an ellipsis when cut; null when it has none.
   *  */
  excerpt: z.string().nullable().optional(),
  /** The handles of what it waits on that is still open and the reader can
   *  see, oldest relation first. */
  waiting_on: z.array(z.string()).optional(),
  /** How it repeats, or null. */
  repeat: Repeat.nullable().optional(),
  /** Whether the next one opens on its date, and the day it does. */
  repeat_on_date: z.boolean().optional(),
  repeat_opens_on: z.string().nullable().optional(),
  /** The time on its repeat, who set it and the next run. */
  repeat_at: RepeatAt.nullable().optional(),
  repeat_by: Uuid.nullable().optional(),
  repeat_run_at: z.string().nullable().optional(),
  ...TaskVoteFields,
})
/** One *blocked by* between two tasks of a project: `task_id` waits on
 *  `blocked_by`. */
export const BlockPair = z.object({
  task_id: Uuid,
  blocked_by: Uuid,
})
/** `GET /api/projects/:id/blocks` — the project's pairs, for the
 *  timeline's arrows, both tasks the project's and readable. */
export const BlockPairs = z.object({
  pairs: z.array(BlockPair),
  next_cursor: z.string().nullable(),
})
/** Where one list stands in a read by list — `?by=list`,
 *  */
export const ListPage = z.object({
  id: Uuid,
  /** How many tasks the list holds, parts left out. */
  total: z.number().int(),
  /** Where the rest of it is read from with `?list=`, or null for none. */
  next_cursor: z.string().nullable(),
})
export const TaskPage = z.object({
  tasks: z.array(TaskInProject),
  next_cursor: z.string().nullable().optional(),
  /** With `?list=`: how many tasks the list holds, parts left out. */
  total: z.number().int().optional(),
  /** With `?by=list`: every list, in order, and where each stopped. */
  lists: z.array(ListPage).optional(),
  /** With `?dated=1`, on the first page: how many of the project's tasks
   *  have neither a start nor a due date, parts left out. */
  undated: z.number().int().optional(),
})

/** A row of My tasks — `GET /api/my/tasks?tab=`. */
export const MyTask = z.object({
  id: Uuid,
  number: z.number().int(),
  title: z.string(),
  due_on: z.string().nullable().optional(),
  /** The day it starts, or null. */
  starts_on: z.string().nullable().optional(),
  completed_at: z.string().nullable().optional(),
  project_id: Uuid,
  project_name: z.string(),
  project_key: z.string(),
  project_slug: z.string().optional(),
  /** The mark and colour of the list it is in. */
  icon: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
  list_name: z.string().nullable().optional(),
  /** When **you** asked to be reminded of it, or null. */
  reminder_at: z.string().nullable().optional(),
  /** How it repeats, or null. */
  repeat: Repeat.nullable().optional(),
  /** Whether any task it is blocked by is not done yet, of those the reader
      can see. */
  blocked: z.boolean().optional(),
  /** To an agent reading its own: a person asked it to stop working on this
      task — leave it until somebody wakes it here again.
      Absent otherwise. */
  stopped: StoppedHere.optional(),
  /** To an agent reading its own: the IANA zone its work on the task is
      given in, or null for not known, which is UTC.
      Absent for a person. */
  work_zone: z.string().nullable().optional(),
})
export const MyTaskList = z.object({
  tasks: z.array(MyTask),
  /** With `?from=&to=`, the calendar's read: where the next page starts,
   *  or null. */
  next_cursor: z.string().nullable().optional(),
})

/** A room as the sidebar reads it — `GET /api/conversations`. */
export const ConversationInList = z.object({
  id: Uuid,
  project_id: Uuid.nullable(),
  /** A channel's name; null for a direct conversation, which is its people. */
  name: z.string().nullable(),
  created_at: z.string().optional(),
  channel: z.boolean().optional(),
  project_slug: z.string().nullable().optional(),
  project_archived: z.boolean().optional(),
  hidden: z.boolean().optional(),
  /** How loud the room is for this reader now: `all`, `mentions` or `none`. */
  notify: z.string().optional(),
  /** When this reader's mute ends and the room is `all` again; null for good, or when no mute is running — "For a while". */
  muted_until: z.string().nullable().optional(),
  /** Unread, counted to 100 — a client draws 99+ past it. */
  unread: Count.optional(),
  /** Unread times this person was named. */
  mentions: Count.optional(),
  read_through: z.string().nullable().optional(),
  /** A direct conversation's other people, by name, and the one face it shows. */
  others: z.string().nullable().optional(),
  other_id: Uuid.nullable().optional(),
  other_presence: z.string().nullable().optional(),
  /** A direct conversation whose everybody else was removed from the workspace: readable, and it takes no more — `docs/specs/removing-someone.md`. */
  others_gone: z.boolean().nullable().optional(),
  other_avatar_url: SignedLink.nullable().optional(),
  /** A project's channel open only to the people in it, rather than to everybody on the project. Leaving one ends your place in it; leaving an open one puts it away muted. */
  chosen: z.boolean().optional(),
  /** An open channel this reader left: put away and muted, and it does not come back out when somebody speaks in it. */
  left: z.boolean().optional(),
  /** What this reader may do to it: `edit`, `delete`, `hooks`, `leave`. */
  can: z.array(z.string()).optional(),
})
export const ConversationList = z.object({ conversations: z.array(ConversationInList) })

/** `GET /api/conversations/:id/messages`, oldest first; `next_cursor` reads older. */
export const MessagePage = z.object({
  messages: z.array(MessageInRoom),
  next_cursor: z.string().nullable().optional(),
  /** Asked `from=` or `at=`: the message the window opens on, null when it fell back to the newest page. */
  at: Uuid.nullable().optional(),
  /** Asked `from=`, `at=` or `after=`: where the page after it starts, null once the newest message is in. */
  newer_cursor: z.string().nullable().optional(),
})

/**
 * `GET /api/conversations/:id/shared?kind=media|files|links` — what was
 * shared in a room, newest first: its pictures and videos, its other
 * files, or the addresses said in it. Each
 * item says the message it came in, so a client can open the room there.
 */
export const SharedInRoom = z.object({
  /** The file's id, or for a link the message's and where in it: `<message>:<n>`. */
  id: z.string(),
  message_id: Uuid,
  /** The message a reply hangs from, when it was said in a thread. */
  parent_id: Uuid.nullable(),
  /** When the message was said. */
  created_at: z.string(),
  /** Null for somebody brought across from Slack by name — `said_as`. */
  author_id: Uuid.nullable(),
  author_name: z.string(),
  author_avatar_url: SignedLink.nullable().optional(),
  /** Media and Files: the file. */
  file: z
    .object({
      id: Uuid,
      name: z.string(),
      content_type: z.string().nullable(),
      size_bytes: z.number().nullable(),
      pixel_width: z.number().nullable(),
      pixel_height: z.number().nullable(),
      /** A picture's copy for showing, signed for this reader; null for a video or another file. */
      thumb_url: SignedLink.nullable(),
    })
    .optional(),
  /** Links: the address, and its card's title or the words it was put on. */
  link: z.object({ url: z.string(), title: z.string().nullable() }).optional(),
})
export const SharedInRoomPage = z.object({
  items: z.array(SharedInRoom),
  next_cursor: z.string().nullable(),
})
export type SharedInRoom = z.infer<typeof SharedInRoom>

/**
 * What a socket says — `{ topic, kind, payload }`, the fact and the ids,
 * never the row: whoever hears it reads again through the endpoint they
 * would have used anyway. `tick` frames are not JSON and not this.
 */
export const RealtimeEvent = z.object({
  topic: z.string(),
  kind: z.string(),
  payload: z
    .object({
      id: z.string().optional(),
      conversation_id: z.string().optional(),
      project_id: z.string().optional(),
      /** On a project's socket: what changed, and who changed it. */
      object_type: z.string().nullable().optional(),
      object_id: z.string().nullable().optional(),
      actor_id: z.string().nullable().optional(),
      /** On `/ws/me`, why a notification arrived: `mentioned`, `assigned`… */
      reason: z.string().nullable().optional(),
      /** The `x-tab` of the request that caused it, so its maker can skip the echo. */
      tab: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
})

/**
 * `push` on `/ws/me`: what the worker would have pushed to this person,
 * said to the Mac app, which has no push service.
 * The same words a push carries: the title, a line, the
 * address it opens, the tag several about one thing share, why it arrived,
 * and the unread count for the icon. Never what anybody wrote. Its own
 * shape rather than more of `RealtimeEvent`'s payload, which a client
 * builds by hand in its tests.
 */
export const DesktopPush = z.object({
  workspace_id: Uuid,
  title: z.string(),
  body: z.string(),
  url: z.string(),
  tag: z.string().nullable(),
  reason: z.string().nullable(),
  unread: z.number().int().nullable(),
  /** Where to join, on a reminder that an event starts. */
  join: z.string().nullable().optional(),
})
export type DesktopPush = z.infer<typeof DesktopPush>

/* ------------------------------------------------------------------------
 * The task read whole, the inbox, the search and the people,
 * the second step.
 * ---------------------------------------------------------------------- */

/** A label as a task carries it: its word and its colour. */
export const LabelOnTask = z.object({ id: Uuid, name: z.string(), color: z.string().nullable().optional() })

/** A part of a task, as its checklist reads it. */
export const Step = z.object({
  id: Uuid,
  title: z.string(),
  done_at: z.string().nullable().optional(),
  sort_key: z.string().nullable().optional(),
  assignee_ids: z.array(Uuid).optional(),
  assignee_id: Uuid.nullable().optional(),
  due_on: z.string().nullable().optional(),
  icon: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
})

/**
 * A reminder somebody set for themselves on a task.
 * `PUT /api/tasks/:id/reminder` answers `{ reminder }`.
 */
export const TaskReminder = z.object({
  /** The moment, as an ISO instant. */
  at: z.string(),
})
export const TaskReminderSet = z.object({ reminder: TaskReminder })

/**
 * A message written now that goes out later.
 * Its author's alone until it is sent, when it becomes a `Message` with a
 * new id and this row is gone.
 */
export const ScheduledMessage = z.object({
  id: Uuid,
  conversation_id: Uuid,
  /** The message it answers, for a reply in a thread; null in the room. */
  parent_id: Uuid.nullable(),
  /** A reply said in the room as well, as `POST …/messages` takes it. */
  also_in_room: z.boolean(),
  body: RichText,
  /** When it goes, as an ISO instant. */
  send_at: z.string(),
  /**
   * Null while it waits. Otherwise why it was not sent, and it waits no
   * more: `room` — the room is not one its author may write in now;
   * `thread` — the message it answers is gone; `error` — it failed five
   * times. Its words are kept until it is deleted or given a new time.
   */
  unsent: z.enum(['room', 'thread', 'error']).nullable(),
  created_at: z.string(),
  updated_at: z.string(),
})
export const ScheduledMessagePage = z.object({
  scheduled_messages: z.array(ScheduledMessage),
  next_cursor: z.string().nullable(),
})
export const ScheduledMessageSaved = z.object({ scheduled_message: ScheduledMessage })
/** Sent now: the id of the message it became. */
export const ScheduledMessageSent = z.object({ id: Uuid })
export type ScheduledMessage = z.infer<typeof ScheduledMessage>

/**
 * One end of "blocked by", as the task's screen draws it.
 * Only ever a task the reader can see.
 */
export const TaskRelated = z.object({
  id: Uuid,
  number: z.number().int(),
  title: z.string(),
  project_id: Uuid,
  project_key: z.string(),
  project_slug: z.string().nullable().optional(),
  completed_at: z.string().nullable().optional(),
  /** The mark and colour of the list it is in. */
  list_icon: z.string().nullable().optional(),
  list_color: z.string().nullable().optional(),
})
/** `POST /api/tasks/:id/blocked-by` answers the blocker as the screen draws it. */
export const BlockerAdded = z.object({ blocker: TaskRelated })

/** The task itself as `GET /api/tasks/:id` answers it. */
export const TaskInDetail = Task.partial({
  created_at: true,
  updated_at: true,
  deleted_at: true,
  workspace_id: true,
}).extend({
  author_name: z.string().optional(),
  labels: z.array(LabelOnTask).optional(),
  /** The tasks it is a part of, outermost first. */
  ancestors: z.array(z.object({ id: Uuid, title: z.string(), number: z.number().int().optional() })).optional(),
  /** Whether the reader follows it. */
  subscribed: z.boolean().optional(),
  /** The reader's own reminder on it, or null — nobody else's is ever said. */
  my_reminder: TaskReminder.nullable().optional(),
  /** What it waits on, and what waits on it — readable ones only. */
  blocked_by: z.array(TaskRelated).optional(),
  blocks: z.array(TaskRelated).optional(),
  /** Whether any of `blocked_by` is not done yet. */
  blocked: z.boolean().optional(),
  priority: z.string().nullable().optional(),
  /** The sprint it is in. */
  cycle_id: Uuid.nullable().optional(),
  decided_at: z.string().nullable().optional(),
  ...TaskVoteFields,
  /** Each emoji on it once, with who put it there and their names in the
      same order, in the order they first arrived — a comment's reactions,
      on the task. The plain 👍 among them is its vote, read from the same
      rows as `votes`. On `GET /api/tasks/:id`; absent from a server before
      migration 493. */
  reactions: z
    .array(z.object({ emoji: z.string(), actors: z.array(z.string()), names: z.array(z.string()).optional() }))
    .optional(),
})

/** Time logged on something, with who logged it. */
export const TimeOnObject = z.object({
  id: Uuid,
  actor_id: Uuid,
  actor_name: z.string().nullable().optional(),
  minutes: z.number().int(),
  spent_on: z.string(),
  note: z.string().nullable().optional(),
})

/** What an AI tool spent on a task, sent by its client. */
export const SpendOnTask = z.object({
  id: Uuid,
  actor_id: Uuid,
  actor_name: z.string().nullable().optional(),
  /** What spent it, as a person reads it: `Claude Code`, `Cursor`. */
  client: z.string(),
  model: z.string().nullable().optional(),
  /** Every token read or written, cache reads included. */
  tokens: z.number(),
  /** US dollars; null when the client did not say. */
  cost_usd: z.number().nullable().optional(),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
})

/**
 * `GET /api/projects/:id/ai-budget`: a project's monthly AI budget and what
 * this month has spent against it.
 */
export const AiBudget = z.object({
  /** Null when the project has none — every project until somebody sets one. */
  budget: z
    .object({
      tokens: z.number().nullable(),
      cost_usd: z.number().nullable(),
    })
    .nullable(),
  /** The month counted, `2026-12`: from its first day in UTC. */
  month: z.string(),
  spent: z.object({ tokens: z.number(), cost_usd: z.number() }),
  /** Spent over budget, 1 at the limit, the larger of tokens' and dollars'. Null without a budget. */
  used: z.number().nullable(),
  /** At or past the limit: agents on the project start no new runs. */
  reached: z.boolean(),
  /** This month's spend by who sent it — a person, or an agent and whoever connected it. */
  by_actor: z.array(
    z.object({
      actor_id: Uuid,
      name: z.string(),
      agent: z.boolean(),
      connector_name: z.string().nullable().optional(),
      tokens: z.number(),
      cost_usd: z.number().nullable().optional(),
    }),
  ),
  /** And by the tool that reported it: `Claude Code`, `Codex`. */
  by_client: z.array(z.object({ client: z.string(), tokens: z.number(), cost_usd: z.number().nullable().optional() })),
  /** Whether the reader may set it (`project.budget`). */
  can_change: z.boolean(),
})

/* ------------------------------------------------------------ the runner */

/** What a run did, one line of it. A title of at
    most 200 characters, a detail of at most 4 096. */
export const RunStep = z.object({
  seq: z.number().int(),
  kind: z.enum(['thought', 'tool', 'text', 'error']),
  title: z.string(),
  detail: z.string().nullable().optional(),
  at: z.string(),
  /**
   * For a tool: its own name (`Bash`, `Edit`, `mcp__tuff__comment`), what
   * it did — `command`, `edit` (a file changed) or `read` — and the file's
   * path relative to the run's working folder. A string, so a kind of act
   * added later decodes. Each null when the runner
   * could not tell or is from before them; absent from a server from before
   * them, and from the latest step on a run.
   */
  tool: z.string().nullable().optional(),
  act: z.string().nullable().optional(),
  path: z.string().nullable().optional(),
})

/**
 * A run — a wake of an agent reached by runner, taken by its runner and run
 * on its connector's machine; or, with `via`
 * `hooks`, the work of an agent somebody started in a terminal, said by its
 * CLI's hooks. A service record of the task,
 * room, announcement or document it is about; read as that thing.
 */
export const RunRow = z.object({
  id: Uuid,
  agent_id: Uuid,
  agent_name: z.string(),
  agent_avatar_url: z.string().nullable().optional(),
  object_type: z.enum(['task', 'conversation', 'post', 'file']),
  object_id: Uuid,
  project_id: Uuid.nullable(),
  /**` for a task. */
  handle: z.string().nullable().optional(),
  title: z.string().nullable().optional(),
  /**
   * Why it ran. A run with `via` `hooks` says `assigned` here: nobody woke
   * it — the agent took the task up in a session somebody started — and
   * the apps already out decode these three words and no fourth, so what
   * it is is said by `via`.
   */
  reason: z.enum(['assigned', 'mentioned', 'answered']),
  /**
   * `runner` — queued, taken and finished by its agent's runner — or
   * `hooks`: opened and closed by the server from what an agent's CLI hooks
   * said, in a terminal somebody started.
   * Absent from a server from before it, which had only the first. A
   * string, so a value added later decodes.
   */
  via: z.string().optional(),
  /**
   * What the note that queued it said beyond `reason`: `passed` — a task
   * moved into the agent's list — or
   * `unblocked` — its last blocker finished; `continue` for the run a
   * person's Continue queued after a pause, whose `reason` says `assigned`.
   * Null otherwise; absent from a server from
   * before it. A string, so a value added
   * later decodes.
   */
  why: z.string().nullable().optional(),
  by_name: z.string().nullable().optional(),
  /**
   * Woken by the task's time: the moment it was for — or, with `run_now`,
   * by somebody's Run now. Null for any
   * other wake.
   */
  scheduled_for: z.string().nullable().optional(),
  run_now: z.boolean().optional(),
  /**
   * A trial: a person pressed Try run, and the run read and changed nothing.
   * Absent from a server from before it.
   */
  trial: z.boolean().optional(),
  /**
   * A trial's last message — what the agent would have done — as plain
   * text, at most 8 000 characters. Null until a trial finishes with one,
   * and on every other run. Agent text: drawn as text, never as Markdown.
   */
  answer: z.string().nullable().optional(),
  state: z.enum(['queued', 'running', 'done', 'failed', 'stopped']),
  queued_at: z.string(),
  started_at: z.string().nullable().optional(),
  finished_at: z.string().nullable().optional(),
  machine: z.string().nullable().optional(),
  /** `claude` or `codex`. */
  cli: z.string().nullable().optional(),
  cli_version: z.string().nullable().optional(),
  /**
   * The CLI's session id, a UUID, once the run has finished with one — what
   * continues that conversation on the machine that ran it. Null
   * otherwise; absent from a server from before it.
   */
  session_id: z.string().nullable().optional(),
  model: z.string().nullable().optional(),
  tokens: z
    .object({ input: z.number(), output: z.number(), cache_read: z.number().optional(), cache_write: z.number().optional() })
    .nullable()
    .optional(),
  cost_usd: z.number().nullable().optional(),
  /** Why it failed: `runner_lost`, `reach_changed`, `disconnected`, `missed` (a scheduled run its runner never took in time), or what the runner said. */
  error_code: z.string().nullable().optional(),
  /**
   * Queued and not taken, and why: `budget` while its project's AI budget
   * for the month is spent. Null otherwise;
   * absent from a server from before it.
   */
  held: z.string().nullable().optional(),
  /** Who pressed Stop, once somebody did. */
  stopped_by_name: z.string().nullable().optional(),
  /** Stop was pressed and the runner has not finished it yet. */
  stop_asked: z.boolean().optional(),
  /**
   * Queued while its agent already runs as many runs as it may at once: its
   * place in line, 1 for the next to be taken. Null while its runner has
   * room for it, and for a run not queued; absent from a server from before
   * it.
   */
  place: z.number().int().nullable().optional(),
  /** The step it is on, or ended on. */
  step: RunStep.nullable().optional(),
  steps_count: Count.optional(),
  /**
   * Whether the reader may stop it: `agent.give` on its thing, while it is
   * queued or running — or while a pause it ended stands, when Stop ends
   * the pause. The same answer is whether they
   * may pause it or let it continue (`agent.pause`).
   */
  can_stop: z.boolean().optional(),
  /** In a room: the thread the message that woke it is in, null for the room's own line. Absent on any other thing. */
  thread_id: Uuid.nullable().optional(),
  /** In a room: the message that woke it, when one is found. Absent on any other thing. */
  message_id: Uuid.nullable().optional(),
  /**
   * In a room, while it runs: the last message handed to it as it works and
   * not answered yet — its CLI reads it between steps rather than a new run
   * starting after this one. `thread_id` the thread that message is in, null for the room's
   * own line; `taken` once its runner gave it to the CLI. Null when there is
   * none; absent on any other thing.
   */
  handed: z.object({ message_id: Uuid, thread_id: Uuid.nullable(), taken: z.boolean() }).nullable().optional(),
  /**
   * While it runs: its CLI takes a message now, so one written to it goes
   * into this run — what the reply field's Add to current work is offered
   * on. Absent from a server from before it.
   */
  listening: z.boolean().optional(),
  /**
   * A person paused it, and the pause stands: who and when. The run itself
   * is `stopped` — its session kept for the run Continue queues — and an
   * app that does not know this field draws a stopped run.
   * Null otherwise; absent from a server from
   * before it.
   */
  paused: z.object({ by_name: z.string().nullable(), at: z.string() }).nullable().optional(),
})
/**
 * An agent a person paused on a task. The run
 * the pause ended, who paused it and when, and whether the reader may let
 * it continue (`agent.pause`, asked as Stop is).
 */
export const AgentPauseOnTask = z.object({
  agent_id: Uuid,
  agent_name: z.string(),
  run_id: Uuid,
  by_name: z.string().nullable(),
  at: z.string(),
  can_continue: z.boolean(),
})
/** `POST /api/runs/:id/pause`, `POST /api/runs/:id/continue` — the task's runs and pauses after it, as its read carries them. */
export const RunHeld = z.object({ ok: z.literal(true), runs: z.array(RunRow), pauses: z.array(AgentPauseOnTask) })
/** How a message reaches an agent at work: into its run, its next run, or a restart — `agent_delivery`. */
export const AgentDeliveryMode = z.enum(['now', 'next', 'restart'])
/**
 * A message or comment written to an agent while it worked.
 * Exactly one of `message_id`
 * and `comment_id`. `mode`: `now` into the run going, `next` waiting for
 * the run after it, `restart` carried by the run its writer restarted.
 * `state`: `waiting` (a next run's, not taken yet), `handed` (with its run,
 * not given over yet), `taken` (its runner gave it over: *got it*),
 * `removed` (its writer took it out of the queue), `returned` (its run
 * ended first; it went to the next run's queue as a row of its own),
 * `dropped` (its run ended without it).
 */
export const AgentMessage = z.object({
  id: Uuid,
  run_id: Uuid,
  agent_id: Uuid,
  agent_name: z.string(),
  message_id: Uuid.nullable(),
  comment_id: Uuid.nullable(),
  /** In a room: the thread the message is in, null for the room's own line. */
  thread_id: Uuid.nullable().optional(),
  by_id: Uuid.nullable(),
  by_name: z.string().nullable(),
  mode: AgentDeliveryMode,
  state: z.enum(['waiting', 'handed', 'taken', 'removed', 'returned', 'dropped']),
  /** The start of its words while it waits, at most 200 characters; null otherwise. */
  excerpt: z.string().nullable(),
  handed_at: z.string(),
  taken_at: z.string().nullable(),
  /** Its writer, while it waits. */
  can_remove: z.boolean(),
})
/** `GET /api/tasks/:id/agent-messages`, `GET /api/conversations/:id/agent-messages` — newest first, by cursor. */
export const AgentMessageList = z.object({ messages: z.array(AgentMessage), next_cursor: z.string().nullable().optional() })
/** `GET /api/tasks/:id/runs`, `GET /api/conversations/:id/runs`, `GET /api/agents/:id/runs` — newest first, by cursor. */
export const RunList = z.object({ runs: z.array(RunRow), next_cursor: z.string().nullable().optional() })
/**
 * A run under way on a task, as the project's board and list draw it under
 * the task — `GET /api/projects/:id/runs?state=open`. The agent, the state, the step it is on and since when.
 */
export const OpenRun = z.object({
  run_id: Uuid,
  task_id: Uuid,
  agent_id: Uuid,
  agent_name: z.string(),
  state: z.enum(['queued', 'running']),
  /** The latest step's title, as the runner said it (Markdown marks and all); null before the first. */
  step_title: z.string().nullable(),
  /** Null while it is queued. */
  started_at: z.string().nullable(),
  queued_at: z.string(),
})
/** A task an agent is paused on, as the board and the list say it. */
export const PausedRun = z.object({ task_id: Uuid, agent_id: Uuid, agent_name: z.string(), run_id: Uuid, at: z.string() })
/**
 * `GET /api/projects/:id/runs?state=open` — newest first, by cursor; and
 * the tasks an agent is paused on, in the same order by when it was paused,
 * each on the page it falls in (absent from a server from before it).
 */
export const OpenRunList = z.object({
  runs: z.array(OpenRun),
  paused: z.array(PausedRun).optional(),
  next_cursor: z.string().nullable().optional(),
})
/** `GET /api/runs/:id` — the run and its steps in order (after `?after=` when given). */
export const RunDetail = z.object({ run: RunRow, steps: z.array(RunStep) })
/** `POST /api/runs/:id/stop` — the run's state after: `stopped` for one that was queued, `running` until its runner hears. */
export const RunStopped = z.object({ ok: z.literal(true), state: RunRow.shape.state })

/** A CLI the runner found on its machine, as its hello said. `path` and `others` to whoever manages the agent. */
export const RunnerCli = z.object({
  name: z.string(),
  version: z.string().nullable().optional(),
  path: z.string().optional(),
  outdated: z.boolean(),
  /**
   * True when the CLI is there and the system will not start it — a
   * self-update cut off halfway, a signature macOS refuses. Such
   * a copy is also `outdated`, with no version: it takes no run. Absent
   * otherwise, and from a runner from before it.
   */
  broken: z.boolean().optional(),
  others: z.array(z.string()).optional(),
  /**
   * The models the CLI offers on that machine, as the runner read them —
   * an id its `--model` takes and a name to show, in the CLI's own order, at
   * most 40. Absent from a runner from before them and for a CLI that offers
   * no list.
   */
  models: z.array(z.object({ id: z.string(), name: z.string() })).optional(),
})
/** An agent's runner, as its last hello said — on air within 90 seconds of it, unless it said goodbye since (`POST /api/runner/bye`). */
export const RunnerPresence = z.object({
  on_air: z.boolean(),
  machine: z.string(),
  version: z.string(),
  last_seen: z.string(),
  clis: z.array(RunnerCli),
  /**
   * To whoever manages it: the skills each CLI has on the machine, keyed by
   * the CLI — names and where they come from, never their configuration.
   */
  skills: z.record(z.string(), z.array(z.object({ name: z.string(), source: z.string() }))).optional(),
  /** To whoever manages it: the MCP servers each CLI has, keyed by the CLI; `ours` for one that reaches this Tuff, which a run turns off. */
  mcp: z
    .record(z.string(), z.array(z.object({ name: z.string(), transport: z.string(), source: z.string(), ours: z.boolean() })))
    .optional(),
})
/**
 * `POST /api/runner/hello` — the runs somebody asked to stop, and the
 * messages handed to its runs that take one while they work (`listening`
 * in the hello): written by people, passed to the CLI as data. `link`
 * where the message opens. Absent from a server from before them.
 */
export const RunnerHelloAnswer = z.object({
  stop: z.array(Uuid),
  /* The agent's switch to push, merge and delete branches without asking, as it is now: off, a run started with it on is held again. */
  git_without_asking: z.boolean().optional(),
  messages: z
    .array(z.object({ id: Uuid, run_id: Uuid, by_name: z.string(), text: z.string(), link: z.string().nullable() }))
    .optional(),
})
/** A message waiting for a run, as its claim carries it into the prompt. */
export const RunnerWaitingMessage = z.object({
  id: Uuid,
  by_name: z.string(),
  text: z.string(),
  link: z.string().nullable(),
  restart: z.boolean(),
})
/**
 * The incoming webhook that made a task:
 * its name and source as they were when it made
 * the task (`source` a string, so a source added later decodes), and the
 * person it is made for, who answers for the hook. Its title and
 * description are what an outside tool reported.
 */
export const TaskFromHook = z.object({ name: z.string(), source: z.string(), for_name: z.string().nullable() })
export type TaskFromHook = z.infer<typeof TaskFromHook>

/** A run as the runner takes it — `POST /api/runner/claim`. */
export const RunnerRun = z.object({
  id: Uuid,
  /** `continue`: a person pressed Continue on the run a pause ended, whose session this resumes. */
  reason: z.enum(['assigned', 'mentioned', 'answered', 'continue']),
  object_type: z.enum(['task', 'conversation', 'post', 'file']),
  object_id: Uuid,
  handle: z.string().nullable(),
  title: z.string(),
  by_name: z.string(),
  /** Where it opens, whole: `https://usetuff.com/acme/site/tasks/41`. */
  link: z.string(),
  path: z.string(),
  /** The last finished run's session on the same thing, to continue it. */
  session_id: z.string().nullable(),
  /**
   * The moment a scheduled run was for, or null for any other wake: the
   * task runs on a schedule and this is its next time, so the prompt says
   * so and the session starts fresh.
   * Absent from a server from before it.
   */
  scheduled_for: z.string().nullable().optional(),
  /**
   * The IANA zone its work is given in — a scheduled run's own, or the
   * account's of whoever woke it — or null for not known, which is UTC.
   * The runner's prompt says the date and the hour in it.
   * Absent from a server from before it.
   */
  zone: z.string().nullable().optional(),
  /**
   * How to run it, as the agent's manager set it.
   * Values, never flags: `cli` one of the server's list (a runner without it
   * fails the run with `cli_missing`), `model` a model's id or null for the
   * CLI's own, `thinking` `low` to `max` or null for the CLI's own.
   */
  agent: z.object({ cli: z.string(), model: z.string().nullable(), thinking: z.string().nullable() }),
  /**
   * What this run may do that the runner otherwise refuses — kinds from
   * `RUNNER_HELD_KINDS`, opened by a person's approval on this task (used
   * by this run) or a standing one in its project.
   * Absent from a server from before it.
   */
  allowed: z.array(z.string()).optional(),
  /**
   * Whether the agent's switch lets this run push, merge pull requests
   * and delete branches without asking — the runner starts it as one a
   * person approved all three for. Read from the agent's own row as the
   * run is taken; false on a trial. Absent from
   * a server before migration 504.
   */
  git_without_asking: z.boolean().optional(),
  /**
   * What the agent is told to read, read when the run is taken:
   * its own
   * instructions (null for none), the project's first document for agents
   * (null for none, or a room outside every project) and its skills, each
   * with where it opens. Absent from a server before migration 391.
   */
  instructions: z.string().nullable().optional(),
  for_agents: z.object({ id: Uuid, name: z.string(), link: z.string() }).nullable().optional(),
  agent_skills: z
    .array(z.object({ id: Uuid, name: z.string(), about: z.string().nullable(), link: z.string() }))
    .optional(),
  /**
   * Its memory on the project: the document
   * with where it opens, or null for none yet; `may_remember` whether it
   * may add to it (on the project, not read-only). Absent from a server
   * before migration 420.
   */
  memory: z.object({ id: Uuid, name: z.string(), link: z.string() }).nullable().optional(),
  may_remember: z.boolean().optional(),
  /**
   * Messages written to the agent while its last run on this thing worked,
   * waiting for this one. People's words,
   * which the runner puts in the prompt as data and says it took in its
   * next hello. `restart` on one whose writer stopped the run before. At
   * most ten, oldest first. Absent from a server from before migration 430.
   */
  messages: z.array(RunnerWaitingMessage).optional(),
  /** Its task's incoming webhook, or null. Absent from a server before migration 454. */
  from_hook: TaskFromHook.nullable().optional(),
  /**
   * A trial: the runner starts the CLI in its
   * no-change mode and gives it `trial_token`, made for this run alone,
   * which only reads and stops working when the run ends — never the
   * agent's own. Only to a claim that named the CLI among those it runs a
   * trial for; absent on every other run.
   */
  trial: z.literal(true).optional(),
  trial_token: z.string().optional(),
})
export const RunnerClaimed = z.object({ run: RunnerRun })
/** `POST /api/runner/runs/:id/steps` — and whether somebody asked to stop it. */
export const RunnerStepsAnswer = z.object({ ok: z.literal(true), stop: z.boolean() })
/**
 * `POST /api/hooks/steps`, `GET /api/hooks/stop` — whether a person pressed
 * Stop on the task the hooked session said it is at.
 * `stop` alone while nobody did; with it,
 * who and when, and `words`: what the agent is told, which the hook says
 * as it refuses a tool.
 */
export const HookAnswer = z.object({
  stop: z.boolean(),
  by_name: z.string().nullable().optional(),
  at: z.string().optional(),
  words: z.string().optional(),
})
export type RunStep = z.infer<typeof RunStep>
export type RunRow = z.infer<typeof RunRow>
export type AgentDeliveryMode = z.infer<typeof AgentDeliveryMode>
export type AgentMessage = z.infer<typeof AgentMessage>
export type AgentMessageList = z.infer<typeof AgentMessageList>
export type AiBudget = z.infer<typeof AiBudget>
export type OpenRun = z.infer<typeof OpenRun>
export type PausedRun = z.infer<typeof PausedRun>
export type AgentPauseOnTask = z.infer<typeof AgentPauseOnTask>
export type RunHeld = z.infer<typeof RunHeld>
export type RunnerPresence = z.infer<typeof RunnerPresence>
export type RunnerCli = z.infer<typeof RunnerCli>

/** `GET /api/tasks/:id`: the task, its parts, its hours and what was said on it. */
export const TaskRead = z.object({
  task: TaskInDetail,
  steps: z.array(Step).optional(),
  time: z.array(TimeOnObject).optional(),
  /** What AI tools spent on it. */
  spend: z.array(SpendOnTask).optional(),
  /** The agents saying they are at it now. */
  working: z.array(AgentStatus).optional(),
  /** Its latest runs, newest first, up to five. */
  runs: z.array(RunRow).optional(),
  /** The agents a person stopped on it, and who. */
  stops: z.array(AgentStopOnTask).optional(),
  /** The agents a person paused on it. Absent from a server from before it. */
  pauses: z.array(AgentPauseOnTask).optional(),
  /** The agents given it that wait for it to be quiet before they start. */
  waking: z.array(AgentWaking).optional(),
  /** To an agent reading it: a person asked it to stop working on this task. Absent otherwise. */
  stopped: StoppedHere.optional(),
  /** To an agent reading it: the IANA zone its work on this task is given
      in — whoever its newest wake here came from, or the task's schedule —
      or null for not known, which is UTC.
      Absent for a person. */
  work_zone: z.string().nullable().optional(),
  comments: z.array(CommentOnObject).optional(),
  /** Where the comments this answer did not carry start: the newest 200, and no more than 4 MB of them, are here; `GET …/comments?before=` with this answers the ones before. Null when all are here. */
  comments_earlier: z.string().nullable().optional(),
  /** The pictures in its body and comments, by file id: the link to the original, the copy to draw, and the size. */
  files: z.record(z.string(), SignedLink).optional(),
  displays: z.record(z.string(), SignedLink).optional(),
  sizes: z.record(z.string(), z.number()).optional(),
  /**
   * Asked for on the project's feedback page.
   * Null for every other task; `email` only for whoever may change the
   * task, and never through a token.
   */
  feedback: z.object({ email: z.string().nullable() }).nullable().optional(),
  /** What GitHub says about it. */
  github: z
    .object({
      pulls: z.array(z.lazy(() => PullOnTask)),
      /** The issue it is, where its project keeps issues in sync. */
      issue: z.object({ number: z.number().int(), repo_name: z.string(), url: z.string() }).nullable().optional(),
    })
    .optional(),
  /** The incoming webhook that made it, or null. Absent from a server before migration 454. */
  from_hook: TaskFromHook.nullable().optional(),
  /** What GitLab or Gitea says about it. Absent from a server before migration 489. */
  forge: z.object({ changes: z.array(z.lazy(() => ChangeOnTask)) }).optional(),
})

/** A pull request that names a task, as GitHub last said it stands. */
export const PullOnTask = z.object({
  number: z.number().int(),
  title: z.string(),
  url: z.string(),
  /** `open`, `closed` or `merged`. */
  state: z.string(),
  draft: z.boolean(),
  /** `requested`, `approved`, `changes`, or none yet. */
  review: z.string().nullable(),
  /** `pending`, `success`, `failure`, or none reported. */
  checks: z.string().nullable(),
  author_login: z.string().nullable(),
  author_avatar: z.string().nullable(),
  head_ref: z.string().nullable(),
  /** Whether it says it closes the task — "Fixes RED-12". */
  closes: z.boolean(),
  repo_name: z.string(),
  /**
   * What it goes into, its size, and whether it conflicts — GitHub's own
   * counts, never the code. `mergeable` false is a conflict, null not yet
   * known.
   */
  base_ref: z.string().nullable().optional(),
  additions: z.number().int().nullable().optional(),
  deletions: z.number().int().nullable().optional(),
  changed_files: z.number().int().nullable().optional(),
  mergeable: z.boolean().nullable().optional(),
  /** When it was merged; who, by name when it was pressed here, by GitHub login otherwise. */
  merged_at: z.string().nullable().optional(),
  merged_by_name: z.string().nullable().optional(),
  merged_login: z.string().nullable().optional(),
  /** Whether it is into the project's repository as linked now — a merge from Tuff needs it. */
  linked: z.boolean().optional(),
  /** Whose branch it is — GitHub's `owner:branch` — and whether a fork's, which is never merged from Tuff. */
  head_label: z.string().nullable().optional(),
  from_fork: z.boolean().nullable().optional(),
  /**
   * After the merge into the default branch, the latest deploy GitHub
   * reported carrying it in each environment, newest first.
   * Absent from a server from before it.
   */
  deploys: z.array(z.lazy(() => PullDeploy)).optional(),
})
export type PullOnTask = z.infer<typeof PullOnTask>

/**
 * A merge request (GitLab) or pull request (Gitea) that names a task, as
 * the host last said it stands. Its words are
 * strings, so a host or a state added later decodes.
 */
export const ChangeOnTask = z.object({
  /** `gitlab` or `gitea`. */
  host: z.string(),
  /** GitLab's `!7`, Gitea's `#7`: the number, without its mark. */
  number: z.number().int(),
  title: z.string(),
  url: z.string(),
  /** `open`, `closed` or `merged`. */
  state: z.string(),
  draft: z.boolean(),
  /** `requested`, `approved`, `changes`, or none yet. */
  review: z.string().nullable(),
  /** `pending`, `success`, `failure`, or none reported. */
  checks: z.string().nullable(),
  author_login: z.string().nullable(),
  head_ref: z.string().nullable(),
  /** Whether it says it closes the task — "Fixes RED-12". */
  closes: z.boolean(),
  repo_name: z.string(),
})
export type ChangeOnTask = z.infer<typeof ChangeOnTask>

/** One environment's latest deploy of a merged pull request. */
export const PullDeploy = z.object({
  /** GitHub's name for where it went: `production`, `staging`. */
  environment: z.string(),
  /** `deploying`, `deployed` or `failed`. A string, so a word added later decodes. */
  state: z.string(),
  /** Where it is (deployed), or its log (deploying, failed); an http(s) address or null. */
  url: z.string().nullable(),
  /** When GitHub last said how it stands. */
  at: z.string(),
})
export type PullDeploy = z.infer<typeof PullDeploy>

/**
 * A pull request as GitHub has it now, read as the person for the merge
 * window — `GET /api/tasks/:id/pulls/:number/merge`,
 * `may` when it can be merged from here;
 * otherwise `why_not` says why: `merged`, `closed`, `draft`, `conflict`,
 * `fork`, `checks_failed`, `checks_running`, `checking`,
 * `behind` or `blocked`.
 */
export const PullToMerge = z.object({
  number: z.number().int(),
  title: z.string(),
  url: z.string(),
  /** Its Files changed tab on GitHub: the diff stays there. */
  files_url: z.string(),
  head_ref: z.string(),
  /** GitHub's `owner:branch`: whose branch it is. */
  head_label: z.string(),
  author_login: z.string().nullable(),
  base_ref: z.string(),
  /** The commit the window shows, sent back with the press. */
  head_sha: z.string(),
  state: z.string(),
  draft: z.boolean(),
  mergeable: z.boolean().nullable(),
  /** `success`, `pending`, `failure`, or none reported. */
  checks: z.string().nullable(),
  additions: z.number().int().nullable(),
  deletions: z.number().int().nullable(),
  changed_files: z.number().int().nullable(),
  /** The ways the repository allows, of `squash`, `merge` and `rebase`, in that order. */
  methods: z.array(z.string()),
  may: z.boolean(),
  why_not: z.string().nullable(),
})
export type PullToMerge = z.infer<typeof PullToMerge>

/** `POST /api/tasks/:id/pulls/:number/merge` — merged, and what followed. */
export const PullMerged = z.object({
  ok: z.boolean(),
  merged: z.boolean(),
  /** The commit GitHub made of it. */
  sha: z.string().nullable(),
  /** Whether the task went to the project's done list. */
  moved: z.boolean(),
  /** How many open merge approvals on the task the merge folded. */
  folded: z.number().int(),
})
export type PullMerged = z.infer<typeof PullMerged>

/**
 * A note in the inbox — `GET /api/inbox`, `docs/specs/inbox.md`. Said with
 * what it is about and where, so a row can be drawn and opened without a
 * second read: the task's handle, the room's name, the line that named you.
 */
export const NotificationInInbox = z.object({
  id: Uuid,
  /** Why it is here: `mentioned`, `assigned`, `subscribed`, `due`, `replied`, `posted`, `joined`, `added`, `shared`, `reminder`, `unblocked`, `asked`, `unsent`, `deploy_failed`, `signed_in`, `calendar_link_made`, `calendar_link_stopped`. */
  reason: z.string(),
  object_type: z.string(),
  object_id: Uuid,
  read_at: z.string().nullable(),
  created_at: z.string(),
  /** The sentence it says: "Sam Carter assigned you". */
  what: z.string().nullable().optional(),
  title: z.string().nullable().optional(),
  project_id: Uuid.nullable().optional(),
  project_name: z.string().nullable().optional(),
  project_key: z.string().nullable().optional(),
  project_slug: z.string().nullable().optional(),
  task_number: z.number().int().nullable().optional(),
  room_name: z.string().nullable().optional(),
  room_channel: z.boolean().nullable().optional(),
  room_others: z.string().nullable().optional(),
  said_by: z.string().nullable().optional(),
  said: z.string().nullable().optional(),
  /** For a mention in a room: the message and the thread it is in, to answer there. */
  said_id: z.string().nullable().optional(),
  said_thread: z.string().nullable().optional(),
  /** The files that message shows, by id — for an agent to ask links for (`GET /api/file-links`). */
  said_files: z.array(z.string()).nullable().optional(),
  /**
   * What was done, for the glyph a row wears: `commented`, `posted`,
   * `added`, `replied`, `finished`, `reopened`, `moved`, `gave`, `took_off`,
   * `dated`, `undated`, `wrote`, `due`, `overdue` — or none, for a note
   * written before it was kept. `docs/specs/inbox.md`.
   */
  kind: z.string().nullable().optional(),
  /** Who did it — a person or an agent — and their face; none for a reminder. */
  by_id: Uuid.nullable().optional(),
  by_name: z.string().nullable().optional(),
  by_avatar_url: z.string().nullable().optional(),
  /** What a comment said, for a note about one. */
  excerpt: z.string().nullable().optional(),
  /**
   * Put back to unread by hand (`POST /api/inbox/unread`): the panel's
   * opening (`POST /api/inbox/read` with `{}`) passes over it, and only
   * reading it by its id, or `{ all: true }`, reads it. `docs/specs/inbox.md`.
   */
  kept_unread: z.boolean().optional(),
  /**
   * Whether the asking session may mark it read: false only on a
   * `signed_in` note it may not clear — the sign-in's own, or one before a
   * browser nobody had known — `docs/specs/new-sign-in.md`. Absent on
   * older servers, where every note may be.
   */
  may_read: z.boolean().optional(),
  /**
   * The room, for a note about a room or about one message in it. A
   * reminder on a message (`object_type` `message`)
   * opens at `/chat/:conversation_id/:said_id`, or in its thread —
   * `/chat/:conversation_id/:said_thread/:said_id` — when the two differ.
   */
  conversation_id: Uuid.nullable().optional(),
})
export const Inbox = z.object({
  notifications: z.array(NotificationInInbox),
  /** Needs you: the open questions asked of the reader, at most fifty, on the first page only. */
  questions: z.array(QuestionInInbox).optional(),
  /** Unread, by why. */
  unread: z.record(z.string(), Count).optional(),
  next_cursor: z.string().nullable().optional(),
})

/** One thing found — `GET /api/search?q=`: a task, an announcement, a document or a message. */
export const SearchResult = z.object({
  type: z.string(),
  id: Uuid,
  number: z.number().int().nullable().optional(),
  project_id: Uuid.nullable().optional(),
  title: z.string().nullable().optional(),
  created_at: z.string().optional(),
  snippet: z.string().nullable().optional(),
  /** A message's room, the message its thread started from, and who said it. */
  conversation_id: Uuid.optional(),
  parent_id: Uuid.nullable().optional(),
  author_name: z.string().nullable().optional(),
  /** A document's mark, as its row carries it — `docs/specs/docs.md`, "A document's mark". A folder's colour is `mark_tint` too. */
  mark_icon: z.string().nullable().optional(),
  mark_tint: z.number().int().nullable().optional(),
  /** True for a found file that is a folder, drawn with the folder's glyph in its colour; absent otherwise. */
  is_folder: z.boolean().optional(),
})
export const SearchResults = z.object({ results: z.array(SearchResult) })

/** `GET /api/people`. */
export const PeopleList = z.object({ people: z.array(PersonInWorkspace) })
/** `GET /api/projects/:id/members`: who is on it, and what each may do there. */
export const ProjectMembers = z.object({ members: z.array(PersonInProject) })

/** What making something answers: its id, and a task's number beside it. */
export const Created = z.object({ id: Uuid, number: z.number().int().optional() })

/** A project's label as its settings and its pickers read it — `GET
    /api/projects/:id/labels`, with how many of its tasks carry it. */
export const LabelInProject = z.object({
  id: Uuid,
  project_id: Uuid,
  name: z.string(),
  color: z.string().nullable().optional(),
  used: Count.optional(),
})
export const LabelsInProject = z.object({ labels: z.array(LabelInProject) })

/** `GET /api/activity`: the log, newest first, by its cursor. */
export const ActivityPage = z.object({
  events: z.array(ActivityLine),
  next_cursor: z.string().nullable().optional(),
})

/** `GET /api/tasks/:id/prompt`: the task as a prompt for an agent. */
export const TaskPrompt = z.object({ text: z.string() })

/** `GET /api/files/:id/url`: where a file can be read for the next hour,
    and the copy made for showing a picture. */
export const FileLink = z.object({
  url: z.string(),
  display_url: z.string().nullable().optional(),
  name: z.string().optional(),
  size: z.number().nullable().optional(),
  expires_in: z.number().optional(),
})

/** `GET /api/conversations/:id/members`: who is in a room. */
export const RoomPerson = z.object({
  actor_id: Uuid,
  name: z.string(),
  title: z.string().nullable().optional(),
  presence: z.string().nullable().optional(),
  role: z.string().nullable().optional(),
  avatar_url: SignedLink.nullable().optional(),
  /** For an agent: whose it is, whom it takes work from, and whether the
      reader may give it work. */
  connected_by_name: z.string().nullable().optional(),
  takes_work_from: z.enum(['connector', 'project']).optional(),
  /** For Chosen people, how many besides its connector, as in `PersonInWorkspace`. */
  chosen_others: z.number().int().optional(),
  may_give_work: z.boolean().optional(),
})
export const RoomPeople = z.object({
  members: z.array(RoomPerson),
  /** Whether these people were chosen for the room, or are simply the project's. */
  chosen: z.boolean().optional(),
})

/** A document shared to the web, or taken back — `PUT /api/files/:id/public`; `token` null when off. */
export const PublicShare = z.object({ token: z.string().nullable().optional() })

/**
 * A row of a project's Docs — `GET /api/projects/:id/files`, pinned first
 * and then the latest change (a page) or the newest (the whole list): a
 * document, an upload or a link, where it was first put,
 * and a picture's copy for showing signed for this reader. `docs/specs/docs.md`.
 */
export const FileInList = z.object({
  id: Uuid,
  number: z.number().int().nullable().optional(),
  name: z.string(),
  /** `document`, `upload`, `link` or `folder`. */
  kind: z.string(),
  /** The folder it is filed in, or null at the top level. */
  folder_id: Uuid.nullable().optional(),
  content_type: z.string().nullable().optional(),
  size_bytes: CountOrNone.optional(),
  version: z.number().int().optional(),
  author_id: Uuid.nullable().optional(),
  author_name: z.string().nullable().optional(),
  url: z.string().nullable().optional(),
  is_document: z.boolean().optional(),
  pinned_at: z.string().nullable().optional(),
  created_at: z.string().optional(),
  updated_at: z.string().nullable().optional(),
  origin_type: z.string().nullable().optional(),
  origin_id: Uuid.nullable().optional(),
  origin_room: Uuid.nullable().optional(),
  origin_room_name: z.string().nullable().optional(),
  origin_room_channel: z.boolean().nullable().optional(),
  origin_task_number: z.number().int().nullable().optional(),
  origin_task_title: z.string().nullable().optional(),
  origin_task_key: z.string().nullable().optional(),
  origin_post_title: z.string().nullable().optional(),
  /** The project the room it was first put in belongs to, by its address. */
  origin_room_project_slug: z.string().nullable().optional(),
  thumb_url: SignedLink.nullable().optional(),
  /** Shared to the web. */
  is_public: z.boolean().optional(),
  /** When it was saved as a template, or null. */
  template_at: z.string().nullable().optional(),
  /** Who it is for: `author` (a draft), `chosen` or `project`. Absent from a server before it. */
  audience: z.string().optional(),
  /** Who may change it: `all` (everyone who can see it), `author` or `chosen`. Absent from a server before migration 450. */
  editors: z.string().optional(),
  /** Whether it is the project's instructions for agents. Absent from a server before it. */
  for_agents: z.boolean().optional(),
  /** Marked for agents and the first of them, the project's instructions; false for a skill or a document not marked. Absent from a server before migration 390. */
  for_agents_main: z.boolean().optional(),
  /** What a written document wears, or null for its own look: one of `MarkIcon`, and an index into the ten tints — `docs/specs/docs.md`, "A document's mark" (migration 276). A folder wears a tint only. */
  mark_icon: z.string().nullable().optional(),
  mark_tint: z.number().int().nullable().optional(),
  /** A pinned written document's first lines and first picture, for the page its card draws — at most six lines and 600 characters; absent on any other row. `docs/specs/docs.md`, "A pinned document is a page". */
  preview: z
    .object({
      /** `h` is the heading level, 1–3, or 0 for a line of text. */
      lines: z.array(z.object({ h: z.number().int(), t: z.string() })),
      /** The file id of the first picture in it, or null. */
      picture: Uuid.nullable(),
      /** That picture's copy for showing, signed for this reader — null when there is none or it is not theirs to open; absent from a server before pages. */
      picture_url: SignedLink.nullable().optional(),
    })
    .optional(),
})
/** A folder of Files, as a step of the path above another. */
export const FolderStep = z.object({
  id: Uuid,
  number: z.number().int().nullable().optional(),
  name: z.string(),
  /** Its colour, an index into the ten tints, or null for a folder's own. Absent from a server before it. */
  mark_tint: z.number().int().nullable().optional(),
})
/**
 * The folder a page of `GET /api/projects/:id/files?folder=<id>` is of: its
 * name, the folder it is in (null at the top level), and `path`, the
 * folders above it from the top down, for the path at the head of its
 * page.
 */
export const FolderPlace = FolderStep.extend({
  folder_id: Uuid.nullable(),
  path: z.array(FolderStep),
})
/**
 * A project's Files — `GET /api/projects/:id/files`. Asked with `limit` or
 * `cursor`, a page (`next_cursor` for the rest, `kinds` on the first);
 * asked with neither, every row, for the apps installed before pages.
 * With `folder=<id>`, that folder's rows,
 * its folders first, and `folder` beside them.
 */
export const FilesInProject = z.object({
  files: z.array(FileInList),
  /** Opaque: hand it back as `?cursor=` for the page after; null on the last page and on the whole list. Absent from a server before pages. */
  next_cursor: z.string().nullable().optional(),
  /** On a first page only: which of `docs`, `images`, `uploads`, `links` hold anything this reader may see, whoever's. */
  kinds: z.array(z.string()).optional(),
  /** Asked with `folder=<id>`: the folder these rows are in. Absent otherwise. */
  folder: FolderPlace.optional(),
})

/**
 * A row in a project's Recently Deleted — `GET /api/projects/:id/files/deleted`,
 * newest deleted first: what was deleted in the last thirty days that the
 * asker may put back. `purge_at` is when the clear-out takes it for good;
 * `deleted_by_name` null when that person's account is gone.
 */
export const DeletedFile = z.object({
  id: Uuid,
  number: z.number().int().nullable().optional(),
  name: z.string(),
  /** `document`, `upload`, `link` or `folder`. */
  kind: z.string(),
  url: z.string().nullable().optional(),
  content_type: z.string().nullable().optional(),
  size_bytes: CountOrNone.optional(),
  mark_icon: z.string().nullable().optional(),
  mark_tint: z.number().int().nullable().optional(),
  author_id: Uuid.nullable().optional(),
  author_name: z.string().nullable().optional(),
  deleted_at: z.string(),
  deleted_by: Uuid.nullable(),
  deleted_by_name: z.string().nullable(),
  purge_at: z.string(),
  /** The files a document kept from the project holds, which Delete forever takes with it. */
  held_files: z.number().int().optional(),
  /** For a folder, how many rows went with it — restored with it, and taken with it by Delete forever; null for anything else. */
  inside: z.number().int().nullable().optional(),
  thumb_url: SignedLink.nullable().optional(),
})
export const DeletedFilesPage = z.object({
  files: z.array(DeletedFile),
  /** Opaque: hand it back as `?cursor=` for the page after. */
  next_cursor: z.string().nullable(),
  /** How many days a deleted row is kept before the clear-out — the server's `PURGE_AFTER_DAYS`. */
  kept_days: z.number().int().positive(),
})

/**
 * The documents saved as templates that the asker can read, across the
 * workspace — `GET /api/doc-templates`, newest first. The built-in four
 * are not in it: they are `DocTemplate`'s keys.
 */
export const SavedTemplate = z.object({
  id: Uuid,
  name: z.string(),
  project_id: Uuid,
  project_name: z.string(),
  template_at: z.string(),
})
export const SavedTemplates = z.object({ templates: z.array(SavedTemplate) })
/** Who a written document is for, after `PUT /api/files/:id/audience`. */
export const AudienceChanged = z.object({
  ok: z.boolean(),
  audience: z.string(),
  /** Its chosen people now: empty for the project. */
  reader_ids: z.array(Uuid),
})
/** Who may change a written document, after `PUT /api/files/:id/editors`. */
export const EditorsChanged = z.object({
  ok: z.boolean(),
  editors: z.string(),
  /** Its chosen editors now: empty unless `chosen`. */
  editor_ids: z.array(Uuid),
})
/** What saving a document as a template, or taking it back, answers. */
export const TemplateChanged = z.object({ ok: z.boolean(), template_at: z.string().nullable() })
/** What marking a document for agents, or taking the mark off, answers. */
export const ForAgentsChanged = z.object({
  ok: z.boolean(),
  for_agents: z.boolean(),
  /** Always null since migration 390: marking another no longer takes the mark off the first. */
  replaced: Uuid.nullable().optional(),
  /** Whether this document is now the first of the project's documents for agents — its instructions — rather than a skill. Absent from a server before migration 390. */
  main: z.boolean().optional(),
  /** Who may change it now: marking a document on the default sets it to `author`. Absent from a server before migration 450. */
  editors: z.string().optional(),
})

/**
 * Who has been shown an announcement or a published document, and who of
 * the people who can see it has not. People only,
 * never an agent, never its author; each asked whether they may read it.
 * `by` in the order the marks were made, `not_yet` by name.
 */
export const SeenPerson = z.object({
  actor_id: Uuid,
  name: z.string(),
  avatar_url: SignedLink.nullable().optional(),
  /** The first time they were shown it. Not on `not_yet`. */
  seen_at: z.string().optional(),
})
export const Seen = z.object({
  by: z.array(SeenPerson),
  not_yet: z.array(SeenPerson),
})
/** `GET /api/{posts,files}/:id/seen`: the same as the read carries; null where nothing is marked (a draft, an upload). */
export const SeenRead = z.object({ seen: Seen.nullable() })
/** `POST /api/{posts,files}/:id/seen`: marked, or marked already, and the lists now. */
export const SeenMarked = z.object({ ok: z.boolean(), seen: Seen.nullable() })

/**
 * Who of the people who can see a room has read past a message, and who
 * has not. Its author's question alone.
 * People and agents, never its author; no moments, since a read mark says
 * how far, not when. Both lists by name, the first 100 of each, with the
 * counts exact.
 */
export const MessageReader = z.object({
  actor_id: Uuid,
  name: z.string(),
  avatar_url: SignedLink.nullable().optional(),
  /** An agent rather than a person. */
  agent: z.boolean(),
})
/** `GET /api/messages/:id/seen`. */
export const MessageSeen = z.object({
  seen: z.array(MessageReader),
  seen_count: z.number().int(),
  not_yet: z.array(MessageReader),
  not_yet_count: z.number().int(),
})
export type MessageSeen = z.infer<typeof MessageSeen>
export type MessageReader = z.infer<typeof MessageReader>

/** `POST /api/messages/:id/unread` — the room it moved the reader's mark back in; absent when a token asked and nothing moved. */
export const MessageUnread = z.object({ ok: z.literal(true), conversation_id: Uuid.optional() })

/** A file read whole — `GET /api/files/:id`: a document's body, or what an
    upload or a link is, and what was said on it. */
export const FileInDetail = z.object({
  id: Uuid,
  /** Whether the reader follows it. */
  subscribed: z.boolean().optional(),
  project_id: Uuid.nullable().optional(),
  number: z.number().int().nullable().optional(),
  name: z.string(),
  body: z.record(z.string(), z.unknown()).nullable().optional(),
  upload: z.boolean().optional(),
  url: z.string().nullable().optional(),
  content_type: z.string().nullable().optional(),
  size_bytes: CountOrNone.optional(),
  pixel_width: z.number().int().nullable().optional(),
  pixel_height: z.number().int().nullable().optional(),
  version: z.number().int().optional(),
  author_id: Uuid.nullable().optional(),
  author_name: z.string().nullable().optional(),
  pinned_at: z.string().nullable().optional(),
  created_at: z.string().optional(),
  updated_at: z.string().nullable().optional(),
  /** Where it was first put, and the room it is a file of. */
  origin_type: z.string().nullable().optional(),
  origin_id: Uuid.nullable().optional(),
  conversation_id: Uuid.nullable().optional(),
  /** The token of its page on the web, when it is shared there. */
  public_token: z.string().nullable().optional(),
  /** When it was saved as a template, or null. */
  template_at: z.string().nullable().optional(),
  /** Who it is for: `author` (a draft, its author's alone), `chosen` (its author and `reader_ids`) or `project`. */
  audience: z.string().optional(),
  /** Its chosen people, empty unless `audience` is `chosen`. Never the author. */
  reader_ids: z.array(Uuid).optional(),
  /** Who may change it: `all` (everyone who can see it, as far as each may edit somebody else's document — the default), `author` (its author), or `chosen` (its author and `editor_ids`); under the last two the owner and whoever runs the project may too, in person. Absent from a server before migration 450. */
  editors: z.string().optional(),
  /** Its chosen editors, empty unless `editors` is `chosen`. Never the author. */
  editor_ids: z.array(Uuid).optional(),
  /** Whether the reader may say who changes it (`file.editors`): its author, the owner, or whoever runs the project, in person. */
  may_choose_editors: z.boolean().optional(),
  /** Whether the reader may change it (`content.edit.own` / `content.edit.any`, as a PATCH asks). */
  may_edit: z.boolean().optional(),
  /** Whether the reader may say who it is for (`file.share`): publish a draft, choose its people. */
  may_share: z.boolean().optional(),
  /** Whether it is the project's instructions for agents. */
  for_agents: z.boolean().optional(),
  /** Marked for agents and the first of them, the project's instructions, rather than a skill. */
  for_agents_main: z.boolean().optional(),
  /** Whether the reader may mark it so, or take the mark off (`file.for_agents`). */
  may_for_agents: z.boolean().optional(),
  /** How many pictures and files its body shows that it does not hold — put in before it was private, they stay the project's. A written document only. */
  loose_files: z.number().int().nullable().optional(),
  /** What a written document wears, or null for its own look: one of `MarkIcon`, and an index into the ten tints — `docs/specs/docs.md`, "A document's mark" (migration 276). A folder wears a tint only. */
  mark_icon: z.string().nullable().optional(),
  mark_tint: z.number().int().nullable().optional(),
  /** Seen by, for a project's written document once published, or null. */
  seen: Seen.nullable().optional(),
})
export const FileRead = z.object({
  file: FileInDetail,
  comments: z.array(CommentOnObject).optional(),
  /** Where the comments this answer did not carry start: the newest 200, and no more than 4 MB of them, are here; `GET …/comments?before=` with this answers the ones before. Null when all are here. */
  comments_earlier: z.string().nullable().optional(),
})

/** What changing a file answers: and the version a body edit made. */
export const FileChanged = z.object({
  ok: z.boolean(),
  version: z.number().int().optional(),
  /** The body's revision now: what to send as `base_rev` next. */
  rev: z.number().int().optional(),
  /** Stretches the people changed too, left as they had them. */
  conflicts: z.number().int().optional(),
})

/** Somebody who wrote in a document's version. */
export const VersionContributor = z.object({
  actor_id: Uuid,
  name: z.string(),
  avatar_url: z.string().nullable(),
})
/**
 * A version a written document kept — `GET /api/files/:id/versions`, newest
 * first. `version` is the number the document carried; `contributors` who
 * wrote in it since the version before (none for the body it had before
 * history began); `restored_version` the number a restore put back.
 */
export const DocVersion = z.object({
  id: Uuid,
  version: z.number().int().positive(),
  created_at: z.string(),
  contributors: z.array(VersionContributor),
  restored_version: z.number().int().positive().nullable(),
})
export const DocVersionPage = z.object({
  versions: z.array(DocVersion),
  next_cursor: z.string().nullable(),
})
/** `GET /api/files/:id/versions/:versionId`: one, with what it said. */
export const DocVersionRead = z.object({
  version: DocVersion.extend({ body: RichText }),
})
/** `POST /api/files/:id/versions/:versionId/restore`: the document's version now. */
export const DocVersionRestored = z.object({
  ok: z.boolean(),
  version: z.number().int().positive(),
})
export type DocVersion = z.infer<typeof DocVersion>
export type DocVersionRead = z.infer<typeof DocVersionRead>

/** What points at something, by name — `GET /api/links/:type/:id`. */
export const LinkBack = z.object({
  type: z.string(),
  id: Uuid,
  title: z.string(),
  project_id: Uuid.nullable().optional(),
})
export const LinksBack = z.object({ links: z.array(LinkBack) })

/**
 * An announcement as a project's list reads it — `GET /api/projects/:id/posts`,
 * newest first: the whole body, since the list is the reading screen, and
 * how many replies are behind the door.
 */
export const PostInProject = z.object({
  id: Uuid,
  number: z.number().int().nullable().optional(),
  title: z.string(),
  body: z.record(z.string(), z.unknown()).nullable().optional(),
  category: z.string().nullable().optional(),
  /** Asked again on a schedule, in words — "Every Monday". */
  schedule: z.string().nullable().optional(),
  published_at: z.string().nullable().optional(),
  author_id: Uuid.nullable().optional(),
  author_name: z.string().nullable().optional(),
  author_avatar_url: SignedLink.nullable().optional(),
  created_at: z.string(),
  updated_at: z.string().nullable().optional(),
  project_id: Uuid.nullable().optional(),
  reply_count: Count.optional(),
  /** Who it is said to: `author` while it is its author's draft, `project`
      once published. A string, so a client
      reads an answer it does not know rather than failing on it. */
  audience: z.string().optional(),
})
export const PostPage = z.object({
  /** Published announcements only, the asker's own included. */
  posts: z.array(PostInProject),
  next_cursor: z.string().nullable().optional(),
  /** The asker's own drafts in the project, newest first, at most fifty —
      only on a first page asked with `drafts=1`, never otherwise. */
  drafts: z.array(PostInProject).optional(),
})
/** An announcement published, after `PUT /api/posts/:id/audience`. */
export const PostPublished = z.object({
  ok: z.boolean(),
  audience: z.string(),
  /** The moment it was published, which is its `created_at` now too. */
  published_at: z.string().nullable(),
})
/** `GET /api/posts/:id`: the announcement and its replies. */
export const PostRead = z.object({
  /** And whether the reader follows it. */
  post: PostInProject.extend({
    subscribed: z.boolean().optional(),
    /** Whether an agent wrote it — the screen offers Edit on an agent's to
        whoever may change it, on a person's to its author alone. */
    author_agent: z.boolean().optional(),
    /** Whether the reader may change it, as `PATCH` asks: its author, the
        owner, whoever runs the project, and an agent's connector while on
        the project — somebody else's never through a token. */
    may_edit: z.boolean().optional(),
    /** Whether the reader may take it away, as `DELETE` asks: the same
        people, and never through a token at all. */
    may_delete: z.boolean().optional(),
    /** The reader's own reminder on it, or null — nobody else's is ever
        said. */
    my_reminder: TaskReminder.nullable().optional(),
    /** Seen by, once published; null on a draft. */
    seen: Seen.nullable().optional(),
  }),
  comments: z.array(CommentOnObject).optional(),
  /** Where the comments this answer did not carry start: the newest 200, and no more than 4 MB of them, are here; `GET …/comments?before=` with this answers the ones before. Null when all are here. */
  comments_earlier: z.string().nullable().optional(),
})
/** `GET /api/{tasks,posts,files}/:id/comments?before=`: comments older than a read carried, oldest first. */
export const CommentsPage = z.object({
  comments: z.array(CommentOnObject),
  next_cursor: z.string().nullable().optional(),
})

/** `GET /api/messages/:id`: one message as the reader may see it. */
export const MessageRead = z.object({
  message: Message.pick({ id: true, conversation_id: true, parent_id: true, body: true, created_at: true, edited_at: true }).extend({
    /** Null for a message brought in from another tool, said as somebody
        who is not a member here — never the person who brought it in. */
    author_id: Uuid.nullable(),
  }),
})
/** `GET /api/comments/:id`: one comment as the reader may see it. */
export const CommentRead = z.object({
  comment: Comment.pick({ id: true, object_type: true, object_id: true, body: true, created_at: true, updated_at: true }).extend({
    project_id: Uuid.nullable(),
    parent_id: Uuid.nullable(),
    /** Null for an imported comment said as somebody who is not a member. */
    author_id: Uuid.nullable(),
  }),
})
export type MessageRead = z.infer<typeof MessageRead>
export type CommentRead = z.infer<typeof CommentRead>

/** Hours logged, summed by project and person — `GET /api/time`, or one
    project's with `?project=`. */
export const HoursByPerson = z.object({
  project_id: Uuid,
  project_name: z.string().nullable().optional(),
  actor_id: Uuid,
  actor_name: z.string().nullable().optional(),
  minutes: z.number().int(),
})
export const HoursList = z.object({ time: z.array(HoursByPerson) })

/** One entry in a project's time log — `GET /api/time/entries`,
    `task_id` is the task it was logged on, null
    for an hour on the project itself; `task_title` and `task_number` are
    null when that task is in the bin or out of the reader's sight. */
export const TimeLogEntry = z.object({
  id: Uuid,
  actor_id: Uuid,
  actor_name: z.string().nullable().optional(),
  minutes: z.number().int(),
  /** The day it was for, `YYYY-MM-DD`. */
  spent_on: z.string(),
  note: z.string().nullable().optional(),
  task_id: Uuid.nullable().optional(),
  task_number: z.number().int().nullable().optional(),
  task_title: z.string().nullable().optional(),
})
/** A person's sum over the time log's whole stretch. */
export const TimeLogPerson = z.object({
  actor_id: Uuid,
  actor_name: z.string().nullable().optional(),
  minutes: z.number().int(),
})
/** A page of a project's time log, newest day first; the first page (no
    `cursor`) also carries `people` and `minutes`, the stretch's sums. */
export const TimeLogPage = z.object({
  entries: z.array(TimeLogEntry),
  next_cursor: z.string().nullable().optional(),
  people: z.array(TimeLogPerson).optional(),
  minutes: z.number().int().optional(),
})
export type TimeLogEntry = z.infer<typeof TimeLogEntry>
export type TimeLogPage = z.infer<typeof TimeLogPage>

/**
 * Reports — `GET /api/overview`. The dashboard
 * (`?view=dashboard`, the default) is one answer for the whole page: the
 * five numbers, the workload, the weeks, the projects and the next two
 * weeks. Every other view is a list of tasks, a page at a time.
 */
/** Open work split by when it is due, as the workload bar draws it. */
const ReportLoad = {
  /** Open and due before the reader's today. */
  overdue: z.number().int(),
  /** Due from today to the end of the reader's week (Monday first). */
  this_week: z.number().int(),
  /** Due after this week. */
  later: z.number().int(),
  /** No due date. */
  undated: z.number().int(),
}
/** One person's open work across every project the reader can see. */
export const ReportPerson = z.object({
  actor_id: Uuid,
  name: z.string(),
  /** An agent, listed only while it holds open work. */
  agent: z.boolean(),
  /** Everything open on them: the four parts below added up. */
  open: z.number().int(),
  ...ReportLoad,
})
/** One open task in a list. */
export const ReportTask = z.object({
  id: Uuid,
  number: z.number().int(),
  title: z.string(),
  /** `YYYY-MM-DD`, or null for undated. */
  due_on: z.string().nullable(),
  /** `YYYY-MM-DD` in the reader's zone — only in `done`. */
  done_on: z.string().nullable().optional(),
  project_id: Uuid,
  project_name: z.string(),
  project_key: z.string(),
  assignee_ids: z.array(Uuid),
  /** The mark of the list it is in. */
  icon: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
  /** Whether the reader may give it to somebody — editing it, decided in
      `can()` as `PATCH /tasks/:id` decides it. Reports' queue drags only
      what this says yes to. */
  may_assign: z.boolean().optional(),
})
/** Who a task in a project on this page may be given to: its people who
    joined, and the owner, who is on every project — as `PATCH /tasks/:id`
    asks of an assignee. */
export const ReportProjectPeople = z.object({
  project_id: Uuid,
  actor_ids: z.array(Uuid),
})
/** How much is on one person, for the assign menu: open tasks and how many
    of them are late. Only somebody with anything open is listed. */
export const ReportLoadOf = z.object({
  actor_id: Uuid,
  open: z.number().int(),
  overdue: z.number().int(),
})
/** A week of the last eight: the seven days ending `to`, oldest first. */
export const ReportWeek = z.object({
  from: z.string(),
  to: z.string(),
  /** Tasks finished in it. */
  done: z.number().int(),
  /** Tasks made in it, and still there. */
  added: z.number().int(),
})
/** An active project: how far it has got, and what is late in it. */
export const ReportProject = z.object({
  id: Uuid,
  name: z.string(),
  key: z.string(),
  /** Every task in it, finished or not. */
  total: z.number().int(),
  done: z.number().int(),
  /** Open and due before today. */
  late: z.number().int(),
})
/** A deadline in the next two weeks. */
export const ReportDeadline = z.object({
  id: Uuid,
  number: z.number().int(),
  title: z.string(),
  project_id: Uuid,
})
export const ReportDay = z.object({
  day: z.string(),
  /** Every open task due that day; `tasks` names at most eight of them,
      by project and number — `?view=day&on=` lists them all. */
  count: z.number().int(),
  tasks: z.array(ReportDeadline),
})
export const ReportDashboard = z.object({
  /** The reader's today, and the last day of their week. */
  today: z.string(),
  week_ends: z.string(),
  numbers: z.object({
    open: z.number().int(),
    overdue: z.number().int(),
    /** Days since the oldest overdue task was due; null with none. */
    oldest_overdue_days: z.number().int().nullable(),
    this_week: z.number().int(),
    /** Of this week's, the ones nobody is assigned to. */
    this_week_unassigned: z.number().int(),
    unassigned: z.number().int(),
    /** Of the unassigned, the ones with a due date. */
    unassigned_dated: z.number().int(),
    /** Finished in the last seven days, today among them. */
    done: z.number().int(),
    /** Finished in the seven days before those. */
    done_before: z.number().int(),
  }),
  /** Everybody, the most open work first. */
  people: z.array(ReportPerson),
  /** The open work nobody has, split as a person's is. */
  unassigned: z.object({ open: z.number().int(), ...ReportLoad }),
  weeks: z.array(ReportWeek),
  /** `YYYY-MM-DD`, the reader's day the first of the counted tasks was
      made; null with none. The weeks are drawn from the one it is in. */
  started_on: z.string().nullable(),
  /** Active projects with tasks, the most late first, then the most open. */
  projects: z.array(ReportProject),
  /** Today and the thirteen days after it. */
  days: z.array(ReportDay),
})
export const REPORT_VIEWS = [
  'dashboard',
  'open',
  'overdue',
  'week',
  'later',
  'undated',
  'upcoming',
  'unassigned',
  'done',
  'day',
  'load',
] as const
export const Report = z.object({
  view: z.enum(REPORT_VIEWS),
  dashboard: ReportDashboard.optional(),
  tasks: z.array(ReportTask).optional(),
  /** A list's: who each of its tasks' projects may give them to. */
  project_people: z.array(ReportProjectPeople).optional(),
  next_cursor: z.string().nullable().optional(),
  /** `view=load`: everybody's open work, for the assign menu. */
  load: z.array(ReportLoadOf).optional(),
})
export type ReportPerson = z.infer<typeof ReportPerson>
export type ReportTask = z.infer<typeof ReportTask>
export type ReportLoadOf = z.infer<typeof ReportLoadOf>
export type ReportProjectPeople = z.infer<typeof ReportProjectPeople>
export type ReportWeek = z.infer<typeof ReportWeek>
export type ReportProject = z.infer<typeof ReportProject>
export type ReportDay = z.infer<typeof ReportDay>
export type ReportDashboard = z.infer<typeof ReportDashboard>
export type Report = z.infer<typeof Report>

/** AI spend summed by project, person and client — `GET /api/spend`, or one
    project's with `?project=`. */
export const SpendByPerson = z.object({
  project_id: Uuid,
  project_name: z.string().nullable().optional(),
  actor_id: Uuid,
  actor_name: z.string().nullable().optional(),
  client: z.string(),
  tokens: z.number(),
  cost_usd: z.number().nullable().optional(),
})
export const SpendList = z.object({ spend: z.array(SpendByPerson) })

/** A project in the bin — `GET /api/projects/deleted`, latest first. */
export const ProjectInBin = z.object({
  id: Uuid,
  name: z.string(),
  description: z.string().nullable().optional(),
  deleted_at: z.string(),
})
export const ProjectBin = z.object({ projects: z.array(ProjectInBin) })

/**
 * A person's page — `GET /api/people/:id`: who they are, what is open on
 * them, the projects they share with the reader and how those are going,
 * and, for a reader who may see the Members screen, their weeks, days and
 * hours. Everything counted under the reader's own sight.
 */
export const PersonOnPage = z.object({
  actor_id: Uuid,
  name: z.string(),
  avatar_url: SignedLink.nullable().optional(),
  title: z.string().nullable().optional(),
  role: z.string().nullable().optional(),
  joined_at: z.string().nullable().optional(),
  presence: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
  timezone: z.string().nullable().optional(),
})
export const OpenOnPerson = z.object({
  id: Uuid,
  number: z.number().int().nullable().optional(),
  title: z.string(),
  due_on: z.string().nullable().optional(),
  project_id: Uuid,
  project_name: z.string().nullable().optional(),
  project_key: z.string().nullable().optional(),
  project_slug: z.string().nullable().optional(),
  overdue: z.boolean().nullable().optional(),
  icon: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
})
export const SharedProject = z.object({
  id: Uuid,
  name: z.string(),
  slug: z.string().nullable().optional(),
  key: z.string().nullable().optional(),
  open: Count.optional(),
  overdue: Count.optional(),
  done: Count.optional(),
})
export const PersonWeek = z.object({ week: z.string(), done: Count, said: Count })
export const PersonDay = z.object({ day: z.string(), n: Count })
export const PersonHours = z.object({
  project_id: Uuid,
  project_name: z.string().nullable().optional(),
  task_id: Uuid.nullable().optional(),
  title: z.string().nullable().optional(),
  number: z.number().int().nullable().optional(),
  minutes: z.number().int(),
})
export const PersonPage = z.object({
  person: PersonOnPage,
  open: z.array(OpenOnPerson).optional(),
  shared: z.array(SharedProject).optional(),
  projects: z.array(z.object({ id: Uuid, name: z.string(), slug: z.string().nullable().optional(), key: z.string().nullable().optional() })).optional(),
  weeks: z.array(PersonWeek).optional(),
  days: z.array(PersonDay).optional(),
  hours: z.array(PersonHours).optional(),
})

/**
 * What an agent did this week or this month — `GET /api/agents/:id/work`:
 * the tasks it took, finished and holds, the questions it asked and how
 * many were answered, what its clients said it spent, and its latest ten
 * lines in the feed in the period. Counted under the reader's own sight.
 */
export const AgentWork = z.object({
  period: z.enum(['week', 'month']),
  /** Where the period began, on the reader's calendar. */
  since: z.string(),
  took: Count,
  finished: Count,
  open: Count,
  asked: Count,
  answered: Count,
  tokens: z.number(),
  cost_usd: z.number().nullable().optional(),
  /** How many tasks the spend was on. */
  spent_on: Count,
  events: z.array(ActivityLine),
})
/** One of its numbers' tasks — `GET /api/agents/:id/work/tasks?of=`. */
export const AgentWorkTask = z.object({
  id: Uuid,
  number: z.number().int().nullable().optional(),
  title: z.string(),
  due_on: z.string().nullable().optional(),
  completed_at: z.string().nullable().optional(),
  project_id: Uuid,
  project_name: z.string().nullable().optional(),
  project_key: z.string().nullable().optional(),
  project_slug: z.string().nullable().optional(),
  overdue: z.boolean().nullable().optional(),
  icon: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
  /** `of=spend`: what it spent on this task in the period. */
  tokens: z.number().nullable().optional(),
  cost_usd: z.number().nullable().optional(),
  /** `of=asked` or `answered`: how many of its questions on this task. */
  questions: Count.optional(),
})
export const AgentWorkTasks = z.object({
  tasks: z.array(AgentWorkTask),
  next_cursor: z.string().nullable().optional(),
})

/** An invitation still out, used or revoked — `GET /api/invites`. */
export const InviteRow = z.object({
  id: Uuid,
  role: z.string(),
  project_ids: z.array(Uuid),
  email: z.string().nullable().optional(),
  rights: z.array(z.string()),
  created_at: z.string(),
  expires_at: z.string(),
  used_at: z.string().nullable().optional(),
  used_by: Uuid.nullable().optional(),
  deleted_at: z.string().nullable().optional(),
  /** Mailed to the workspace's own domain, which no longer opens it: it can
      be taken nowhere, and must be sent again. */
  send_again: z.boolean().optional(),
  /** What it says about the person, as the owner says it on their page;
      null is the workspace's default — `docs/specs/member-rights.md`,
      "Said on the invitation". */
  may_create_projects: z.boolean().nullable().optional(),
  may_create_channels: z.boolean().nullable().optional(),
  may_see_members: z.boolean().nullable().optional(),
  may_invite_people: z.boolean().nullable().optional(),
  may_see_reports: z.boolean().nullable().optional(),
  may_connect_agents: z.boolean().nullable().optional(),
  /** True when the person arrives as a client; null says nothing. */
  client: z.boolean().nullable().optional(),
})
export const InviteList = z.object({ invites: z.array(InviteRow) })
/**
 * What sending one answers: whether mail went, and the link's secret, once.
 *
 * `token` is the secret for a link with no address, and for an invitation
 * to an address only when the server sends no mail and the inviter hands
 * the link over themselves.
 * Otherwise it is empty: the link went to the address, and only there.
 * Empty rather than absent, so every client that decodes it as a string
 * still does.
 */
export const InviteMade = z.object({ id: Uuid, token: z.string(), mailed: z.boolean() })
export type InviteMade = z.infer<typeof InviteMade>


/** A webhook — `GET /api/webhooks`. Its secret is said once, when it is made. */
export const WebhookRow = z.object({
  id: Uuid,
  url: z.string(),
  events: z.array(z.string()),
  enabled: z.boolean(),
  /** Whether it sends the receiver's own key as `Authorization` — never the key. */
  authorization_set: z.boolean().optional(),
  last_status: z.number().int().nullable().optional(),
  last_at: z.string().nullable().optional(),
  created_at: z.string(),
  /** Turned off because the account that made it changed hands — its maker
      was the account's previous holder. Turning it on gives it a new secret. */
  stopped_at: z.string().nullable().optional(),
})
export const Webhooks = z.object({ webhooks: z.array(WebhookRow) })
export const WebhookMade = z.object({ id: Uuid, secret: z.string() })
/** A webhook changed — `PATCH /api/webhooks/:id`; `secret`, said once, when
    turning on one its maker's previous holder made gave it a new one. */
export const WebhookChanged = z.object({ ok: z.literal(true), secret: z.string().optional() })

/**
 * GitHub, as the server holds it for this workspace — `GET /api/github`,
 * Whether this server has the app's keys, the
 * installation the owner made, and whether the reader may make one.
 */
export const GithubHello = z.object({
  configured: z.boolean(),
  install: z.object({ account_login: z.string(), account_type: z.string().optional() }).nullable(),
  can_install: z.boolean(),
})
/** A repository the installation was given, and the project it is linked to — `GET /api/github/repos`. */
export const GithubRepo = z.object({ id: z.number().int(), name: z.string(), private: z.boolean(), project_id: Uuid.nullable() })
export const GithubRepos = z.object({ repos: z.array(GithubRepo) })
/**
 * A project's repository — `GET /api/projects/:id/github`: who linked it,
 * whether issues sync, and when it stopped (its linker can no longer act).
 */
export const GithubLink = z.object({
  repo_id: z.string(),
  repo_name: z.string(),
  private: z.boolean(),
  issues: z.boolean(),
  linked_by: Uuid,
  linked_by_name: z.string(),
  stopped_at: z.string().nullable(),
})
export const ProjectGithub = z.object({ link: GithubLink.nullable() })

/**
 * A project's repository on GitLab or Gitea — `GET /api/projects/:id/forge`,
 * Which host and repository, who connected it, and
 * when it stopped (its person can no longer act there). Never the token.
 * `github` is whether the project has a GitHub repository instead.
 */
export const ForgeLink = z.object({
  host: z.string(),
  base_url: z.string(),
  repo_name: z.string(),
  web_url: z.string(),
  private: z.boolean(),
  linked_by: Uuid,
  linked_by_name: z.string(),
  created_at: z.string(),
  stopped_at: z.string().nullable(),
})
export const ProjectForge = z.object({ link: ForgeLink.nullable(), github: z.boolean() })
/** `PUT /api/projects/:id/forge` — connected. */
export const ForgeConnected = z.object({ host: z.string(), repo_name: z.string(), web_url: z.string() })

/**
 * Slack, as the server holds it for this workspace — `GET /api/slack`,
 * Whether it is set up here, the connection and
 * whether Slack still accepts it, and whether the reader may connect it.
 */
export const SlackHello = z.object({
  configured: z.boolean(),
  connection: z.object({ team_name: z.string(), broken: z.boolean(), previews: z.boolean() }).nullable(),
  can_connect: z.boolean(),
})
/** A channel a project may post to — `GET /api/slack/channels`; private ones are the owner's to see. */
export const SlackChannel = z.object({ id: z.string(), name: z.string(), private: z.boolean() })
export const SlackChannels = z.object({ channels: z.array(SlackChannel) })
/**
 * The channel a project posts to — `GET /api/projects/:id/slack`. A
 * private channel's name is empty for anybody but the owner.
 */
export const SlackLink = z.object({
  channel_id: z.string(),
  channel_name: z.string(),
  private: z.boolean(),
  linked_by_name: z.string(),
  stopped_at: z.string().nullable(),
  stopped: z.string().nullable(),
})
export const ProjectSlack = z.object({ link: SlackLink.nullable() })

/** A page of a spreadsheet's tasks written — `POST /api/projects/:id/import/tasks`. */
export const TasksImported = z.object({ written: z.number().int() })

/**
 * A Linear team, a Jira project or an Asana project an import can bring —
 * `POST /api/import/:source/teams|projects`.
 */
export const ImportTeam = z.object({ id: z.string(), key: z.string(), name: z.string(), issues: z.number().int() })
export const ImportTeams = z.object({ teams: z.array(ImportTeam) })
/** How far one team of an import has got. */
export const ImportProgress = z.object({
  project_id: Uuid.optional(),
  issues: z.number().int().optional(),
  reading: z.number().int().optional(),
  done: z.boolean().optional(),
})
/** Where an import comes from — all eight. */
export const ImportSource = z.enum(['linear', 'jira', 'asana', 'plane', 'clickup', 'trello', 'notion', 'confluence'])
/**
 * What came and what stayed behind, each a count — `more-imports.md`,
 * "The report". A key not counted yet is absent.
 */
export const ImportReport = z.record(z.string(), z.number().int())
/**
 * One of the person's imports — `GET /api/import/linear`, never the key.
 * Closed as the apps in people's hands decode it: the three sources it
 * always had, and only those fields. Every source is `ImportRun`'s.
 */
/* Named, so the apps' generated type keeps the name it shipped with. */
export const WorkspaceImportState = z.enum(['running', 'done', 'failed'])
export const WorkspaceImport = z.object({
  id: Uuid,
  source: z.enum(['linear', 'jira', 'asana']),
  teams: z.array(ImportTeam),
  progress: z.record(z.string(), ImportProgress),
  state: WorkspaceImportState,
  error: z.string().nullable(),
  created_at: z.string(),
  finished_at: z.string().nullable(),
})
export const WorkspaceImports = z.object({ imports: z.array(WorkspaceImport) })
/** An import from any source — `GET /api/import`, never the key. */
export const ImportRun = WorkspaceImport.extend({
  source: ImportSource,
  report: ImportReport,
  /** *Bring attachments*, *Bring archived cards*, as chosen on the start. */
  options: z.object({ attachments: z.boolean().optional(), archived: z.boolean().optional() }),
  /** A file import with no page for ten minutes: its owner presses Go on with the same file. */
  paused: z.boolean(),
  /** Numbers the source's tasks had that a task here already had, so they stayed behind. */
  taken: z.array(z.number().int()),
  /** Who's who, the source's key → an actor here; the person's own imports only. */
  people: z.record(z.string(), Uuid),
  /** Started by the person asking; an owner sees another's running one, to stop it. */
  mine: z.boolean(),
})
export const ImportRuns = z.object({ imports: z.array(ImportRun) })

/**
 * What another Tuff's archive would add, and whom it puts on which project
 * with which rights — shown before the press.
 */
export const TuffPreview = z.object({
  /** The archive's workspace: its name and the address it had there. */
  from: z.string(),
  from_slug: z.string(),
  exported_at: z.string(),
  projects: z.array(
    z.object({
      ref: z.string(),
      name: z.string(),
      /** The address it will have here: its own when it is free, otherwise the one given. */
      slug: z.string(),
      tasks: z.number().int(),
      posts: z.number().int(),
      docs: z.number().int(),
      events: z.number().int(),
      messages: z.number().int(),
      people: z.array(z.object({ name: z.string(), email: z.string(), rights: z.array(z.string()) })),
      /** Already here from an import of the same archive: this one adds to it. */
      exists: z.boolean(),
    }),
  ),
  /** Too much to read through: whom its tasks assign is at least the people listed. */
  partial: z.boolean(),
  channels: z.number().int(),
  /** People of the archive who are in this workspace, by email. */
  matched: z.number().int(),
  /** And those who are not, with the projects they were on — at most 500 listed. */
  absent: z.array(z.object({ name: z.string(), email: z.string(), projects: z.array(z.string()) })),
  unmatched: z.number().int(),
  /** What the archive's workspace had that never travels — agents, webhooks, integrations — each a count. */
  left_behind: z.record(z.string(), z.number().int()),
})
/**
 * One of the person's imports of a Tuff archive — `GET /api/import/tuff`.
 * Its own door, so `ImportRun`'s sources and states stay what the apps decode.
 */
export const TuffImport = z.object({
  id: Uuid,
  state: z.enum(['waiting', 'running', 'done', 'failed']),
  error: z.string().nullable(),
  created_at: z.string(),
  finished_at: z.string().nullable(),
  /** Null until the worker has read the archive through; then what the screen shows before the press. */
  preview: TuffPreview.nullable(),
  /** Projects brought whole, of how many. */
  done: z.number().int(),
  of: z.number().int(),
  report: ImportReport,
  /** People of the archive invited after it came, by the press that does that. */
  invited: z.number().int(),
})
export const TuffImports = z.object({ imports: z.array(TuffImport) })
/** An archive uploaded and checked, waiting for the worker's reading and then for its press. */
export const ImportWaiting = z.object({ id: Uuid })
/** Invitations sent to the archive's people who are not here — `POST /api/import/tuff/:id/invite`. */
export const TuffInvited = z.object({
  /** Invited and mailed. */
  invited: z.number().int(),
  skipped: z.number().int(),
  /** Invitations made past what the mail may send now: on the Members screen to send again, not counted as invited. */
  not_sent: z.number().int(),
})

/** A file an export could not hold. */
export const ExportLeftOut = z.object({
  ref: z.string(),
  name: z.string(),
  size: z.number().nullable(),
  why: z.enum(['too_large', 'missing']),
})
/**
 * One of the owner's exports of the whole workspace — `GET /api/workspace/exports`.
 * Never the archive's key: a link to it is `POST /api/workspace/exports/:id/link`.
 */
export const WorkspaceExport = z.object({
  id: Uuid,
  state: z.enum(['running', 'ready', 'failed', 'expired']),
  size: z.number().nullable(),
  counts: z.record(z.string(), z.number()),
  left_out: z.array(ExportLeftOut),
  error: z.string().nullable(),
  created_at: z.string(),
  finished_at: z.string().nullable(),
  expires_at: z.string().nullable(),
})
export const WorkspaceExports = z.object({ exports: z.array(WorkspaceExport) })
/** What an export would hold, and what the owner proves it with — `POST /api/workspace/export { dry: true }`. */
export const WorkspaceExportFacts = z.object({
  projects: z.number().int(),
  people: z.number().int(),
  asks: z.enum(['password', 'password_and_code', 'code', 'email']),
})
/** A link to an export's archive, good for ten minutes and only for its reader. */
export const WorkspaceExportLink = z.object({ url: z.string(), expires_in: z.number().int() })
/** An export or an import started — `202 { id }`. */
export const MoveStarted = z.object({ id: Uuid })

/**
 * A room's history brought from Slack — `POST /api/conversations/:id/import`,
 * Each message's key and the id it was given.
 */
export const MessagesImported = z.object({ ids: z.record(z.string(), Uuid) })
/** A file a Slack message carried, fetched and kept — `POST /api/conversations/:id/import/file`. */
export const FileImported = z.object({ id: Uuid, name: z.string(), content_type: z.string(), size: z.number().int() })

/**
 * The glazes a premade face can be drawn in.
 * Twelve, by name; none chosen is the face's own. Kept with the face, and
 * said in its address: `/faces/<id>-<tint>.png`.
 */
export const AgentTint = z.enum([
  'porcelain', 'graphite', 'red', 'orange', 'yellow', 'green', 'mint', 'teal', 'blue', 'indigo', 'purple', 'pink',
])
export type AgentTint = z.infer<typeof AgentTint>
/**
 * An agent in the workspace — `GET /api/agents`, the agents spec and
 * `agent-page.md`: how it is reached (`mcp`, `webhook` or `runner`), who connected it,
 * where it works, where the reader could put it, its last visit, and whether
 * the reader manages it (`can_manage`, `agent.manage`: whoever connected it)
 * and may take it away (`can_disconnect`, `agent.remove`: the owner too).
 */
export const AgentRow = z.object({
  actor_id: Uuid,
  name: z.string(),
  ...picture,
  /** The glaze its premade face wears — one of `AgentTint` — or null for
      the face's own; also in `avatar_url` (`/faces/<id>-<tint>.png`). A
      string rather than the enum, so a thirteenth glaze one day does not
      stop an app built before it from reading the list; optional, so an
      answer from before it still decodes. */
  avatar_tint: z.string().nullable().optional(),
  reach: z.string(),
  created_by: Uuid,
  created_by_name: z.string(),
  created_at: z.string(),
  project_ids: z.array(Uuid),
  offered_project_ids: z.array(Uuid),
  active_at: z.string().nullable(),
  can_disconnect: z.boolean(),
  can_manage: z.boolean(),
  /** Whom it takes work from — `connector` or `project`; changed by whoever
      manages it with `PATCH /api/agents/:id`.
      Optional, so an answer from before it still decodes. */
  takes_work_from: z.enum(['connector', 'project']).optional(),
  /** Whether the reader may give it work (`agent.give`). */
  may_give_work: z.boolean().optional(),
  /** To whoever manages an agent reached by webhook: whether its webhook
      sends the receiver's own key as `Authorization` — never the key. */
  authorization_set: z.boolean().optional(),
  /** To whoever manages it: `tuff`, signed JSON, or `claude_routine`, a
      Claude Code routine's trigger. */
  webhook_shape: z.string().optional(),
  /** To whoever manages it: where its webhook is sent, so its page can
      change it, migration 268. */
  webhook_url: z.string().optional(),
  /** To whoever manages it: its webhook was turned off when whoever
      connected it was put out of the account. Its address is not said, and
      nothing is sent until its reach is set again, with a new secret. */
  webhook_stopped: z.boolean().optional(),
  /** To whoever manages it: the connections Tuff's remote MCP connector
      signed in as it, still alive — which client, when, by whom. */
  connections: z
    .array(z.object({ id: Uuid, client: z.string(), created_at: z.string(), linked_by_name: z.string() }))
    .optional(),
  /** What it says it is doing now. */
  status: AgentStatus.nullable().optional(),
  /** Stopped because whoever connected it was put out of the account: its
      tokens revoked, its webhook off, until its connector gives it a new
      token. */
  stopped: z.boolean().optional(),
  /** Reached by runner: what its runner said in its last hello, or null
      when it never said one. */
  runner: RunnerPresence.nullable().optional(),
  /**
   * Present when it takes work from chosen people, and then the people
   * picked, still in the workspace (`takes_work_from` says `connector` for
   * it, so a decoder that knows two values still reads it).
   */
  chosen_people: z.array(z.object({ actor_id: Uuid, name: z.string() })).optional(),
  /** What it is for, up to 255 characters, or null. */
  description: z.string().nullable().optional(),
  /** The CLI its runner starts — one of `claude`, `codex`, `agy`, `gemini`. */
  cli: z.string().optional(),
  /** The model its CLI is told, or null for the CLI's own. */
  model: z.string().nullable().optional(),
  /** How hard it thinks — `low`, `medium`, `high`, `max` — or null for the CLI's own. */
  thinking: z.string().nullable().optional(),
  /** How many runs it takes at once, 1 to 8. */
  concurrency: z.int().optional(),
  /** How it works, as whoever connected it wrote them — Markdown, up to
      4 000 characters — or null; handed to it with every task.
      Absent from a server
      before migration 391. */
  instructions: z.string().nullable().optional(),
  /** Whether every token of it only reads.
      Changed with `PUT /api/agents/:id/access`. Optional: absent is full access. */
  read_only: z.boolean().optional(),
  /** Its memory on each of its projects, the documents the reader can read.
      Absent from a server before migration 420. */
  memory: z.array(AgentMemoryDoc).optional(),
  /** Whether it pushes, merges and deletes branches without asking.
      Read by everybody who reads the agent; changed with
      `PUT /api/agents/:id/git-without-asking`. Absent from a server before migration
      504, which is off. */
  git_without_asking: z.boolean().optional(),
  /** Whether the reader may turn that on (`agent.git_without_asking`: whoever
      connected it or the owner, in person; an agent reached by runner) and
      off (`agent.git_without_asking.off`, which an unproved address and a session on
      a workspace's own domain may too). Absent is no. */
  can_git_without_asking: z.boolean().optional(),
  can_git_without_asking_off: z.boolean().optional(),
})
export const AgentList = z.object({ agents: z.array(AgentRow) })
/** A new token for an agent, the old one ended — `POST /api/agents/:id/token`. Said once. */
export const AgentTokenMade = z.object({ token: z.string() })
/**
 * How an agent is reached, changed — `PUT /api/agents/:id/reach`. Whether
 * the stored `Authorization` value was taken off (a new address or shape),
 * and a webhook's secret, said once, when this made its webhook.
 */
export const AgentReachChanged = z.object({ ok: z.literal(true), authorization_cleared: z.boolean(), secret: z.string().optional() })
/** An agent connected — `POST /api/agents`: its token, and a webhook's secret, said once. */
export const AgentMade = z.object({ agent_id: Uuid, token: z.string(), secret: z.string().optional() })

/**
 * The premade faces an agent can wear instead of a picture.
 * Ten robots, and four each of soft blobs and
 * one-eyed shapes. The server takes only these; the face comes back as the
 * agent's `avatar_url`, `/faces/<id>.png`, so a client that draws pictures
 * draws it with nothing new.
 */
export const AgentFace = z.enum([
  'bot-1', 'bot-2', 'bot-3', 'bot-4', 'bot-5', 'bot-6', 'bot-7', 'bot-8', 'bot-9', 'bot-10',
  'blob-1', 'blob-2', 'blob-3', 'blob-4',
  'geo-1', 'geo-2', 'geo-3', 'geo-4',
])
/** `PUT /api/agents/:id/avatar`: wear one of them, in its own glaze or one of the twelve. */
export const AgentFacePick = z.object({ preset: AgentFace, tint: AgentTint.nullish() })
export type AgentFace = z.infer<typeof AgentFace>

/**
 * What deleting the workspace would take — `POST /api/workspace/delete
 * { dry: true }`, the deleting a workspace spec — and what it must be
 * proved with: `password`, `password_and_code`, `code` or `email`.
 */
export const WorkspaceErasing = z.object({
  name: z.string(),
  projects: z.number().int(),
  people: z.number().int(),
  agents: z.number().int(),
  paid: z.boolean(),
  asks: z.string(),
})

/**
 * Which kinds of line the audit log is narrowed to — `GET /api/audit?type=`,
 * Each names the codes it holds: `security_event`'s
 * kinds and the workspace's own actions in `activity_event`. The activity
 * actions are listed again in `183_the_owner_reads_who_did_what.sql`, which
 * is the index's predicate; one added here and not there is never shown.
 */
export const AUDIT_TYPES = {
  sign_ins: [
    'login', 'register', 'password_changed', 'password_reset', 'email_changed', 'token_issued', 'token_revoked',
    /* A calendar link made, replaced or turned off. */
    'calendar_feed_on', 'calendar_feed_off',
  ],
  people: [
    'invite_created', 'invite_accepted', 'workspace_created', 'people.remove', 'people.leave',
    'project.member.add', 'project.member.remove', 'project.leave',
  ],
  rights: ['people.rights', 'project.member.rights', 'ownership_transferred'],
  /* And a board put on the web, taken off, or its password. */
  settings: ['workspace.settings', 'project.public.on', 'project.public.off', 'project.public.password'],
  deletions: ['project.delete', 'project.restore', 'project.purged', 'workspace.delete', 'workspace.restore'],
  integrations: [
    'slack.connect', 'slack.disconnect', 'github.install', 'github.remove',
    'agent.connect', 'agent.disconnect', 'webhook.create', 'webhook.remove', 'webhook.update', 'agent.reach',
    /* An agent's switch to push, merge and delete branches without asking. */
    'agent.git_without_asking',
    'agent_linked', 'agent_unlinked',
    'import.start', 'import.stop', 'import.end',
  ],
  /* The whole workspace out, and an archive in. */
  data: ['workspace.export', 'workspace.export.download', 'workspace.import'],
} as const satisfies Record<string, readonly string[]>
export type AuditType = keyof typeof AUDIT_TYPES
export const AuditTypeKey = z.enum(Object.keys(AUDIT_TYPES) as [AuditType, ...AuditType[]])

/** A line of the audit log — `GET /api/audit`. */
export const AuditEvent = z.object({
  id: Uuid,
  kind: z.string(),
  ip: z.string().nullable().optional(),
  user_agent: z.string().nullable().optional(),
  at: z.string(),
  meta: z.unknown().optional(),
  /** `web`, `mcp` or `github` for a line of the feed; absent for a security event. */
  origin: z.string().nullable().optional(),
  actor_id: Uuid.nullable().optional(),
  actor_name: z.string().nullable().optional(),
  /** Whom it was done to: removed, given rights, handed the workspace. */
  subject_id: Uuid.nullable().optional(),
  subject_name: z.string().nullable().optional(),
  /** The same as `subject_name`, kept for the clients that read it. */
  to_name: z.string().nullable().optional(),
  /** The project it was on, by its name now — one in the bin included. */
  project_id: Uuid.nullable().optional(),
  project_name: z.string().nullable().optional(),
})
export const AuditPage = z.object({ events: z.array(AuditEvent), next_cursor: z.string().nullable().optional() })
/** Everybody the log can be narrowed to: who is here, and who was — `GET /api/audit/people`. */
export const AuditPerson = z.object({ actor_id: Uuid, name: z.string(), here: z.boolean() })
export const AuditPeople = z.object({ people: z.array(AuditPerson) })

/** The account's address, a change of it on its way, and what a change of
    anything that matters must be proved with — `GET /api/me/email`. */
export const MeEmail = z.object({
  email: z.string(),
  /** A change waiting on its link: the new address, and whether the old one's yes is what it waits for. */
  pending: z.object({ email: z.string(), approve: z.boolean() }).nullable().optional(),
  asks: z.object({ password: z.boolean(), code: z.boolean(), inbox: z.boolean().optional() }),
})

/** Whether a workspace's address is free — `GET /api/workspaces/address`. */
export const WorkspaceAddress = z.object({ slug: z.string(), free: z.boolean(), suggestion: z.string().nullable().optional() })

/** A workspace made: a session in it, and its address. */
export const WorkspaceMade = Session.extend({ slug: z.string() })

/**
 * Two-factor sign-in, on or off, how many recovery codes are left, and
 * `proof`: what turning it on or off asks beside the factor's own code —
 * `GET /api/2fa`. The password, or for an account with none six digits from
 * `POST /api/me/inbox-code` (`{ for: 'twofa' }` to turn it on,
 * `{ for: 'twofa-off' }` to turn it off).
 */
export const TwoFactor = z.object({
  enabled: z.boolean(),
  recovery_left: z.number().int().optional(),
  proof: z.enum(['password', 'email']).optional(),
})
/** A factor being set up: its secret, and the `otpauth://` address a phone's authenticator reads. */
export const TwoFactorBegun = z.object({ secret: z.string(), url: z.string() })
/** The recovery codes, said once — when the factor is turned on. */
export const RecoveryCodes = z.object({ recovery_codes: z.array(z.string()) })

/** How the inbox reaches this person — `GET /api/inbox/settings`. */
export const InboxSettings = z.object({
  notify_chat: z.boolean(),
  email_digest: z.boolean(),
  quiet_from: z.string().nullable().optional(),
  quiet_to: z.string().nullable().optional(),
  timezone: z.string().nullable().optional(),
})

/** Where this account is signed in, one row a device — `GET /api/sessions`. */
export const SessionRow = z.object({
  id: Uuid,
  user_agent: z.string().nullable().optional(),
  ip: z.string().nullable().optional(),
  created_at: z.string(),
  last_used_at: z.string().nullable().optional(),
  expires_at: z.string().nullable().optional(),
  sessions: Count.optional(),
  current: z.boolean().optional(),
  /** The workspace's own domain the session was made on — "Safari on iPhone · projects.agency.com". */
  host: z.string().nullable().optional(),
  /** A sign-in on this device was told to the others as new in the last week — `docs/specs/new-sign-in.md`. Drawn first, marked. */
  new_sign_in: z.boolean().optional(),
})
export const Sessions = z.object({
  sessions: z.array(SessionRow),
  /** How many calendar links this person has, in every workspace — what signing the others out ends too, asked first when there are any. */
  calendar_links: z.number().int().optional(),
})

/** An agent's token — `GET /api/tokens`. Its value is said once, when it is made. */
export const TokenRow = z.object({
  id: Uuid,
  name: z.string(),
  project_ids: z.array(Uuid).optional(),
  created_at: z.string(),
  last_used_at: z.string().nullable().optional(),
  expires_at: z.string().nullable().optional(),
  revoked_at: z.string().nullable().optional(),
  /** It reads and never writes. Absent is full access. */
  read_only: z.boolean().optional(),
})
export const Tokens = z.object({ tokens: z.array(TokenRow) })
export const TokenMade = z.object({ token: z.string() })

/**
 * A task as a card — `GET /api/tasks/:id/card`, what a message that names
 * the task draws under itself. The three
 * `assignee_*` fields are the first of `assignees`, for a client that draws
 * one face. Loose where the server is: every join may come back null.
 */
export const TaskCardFace = z.object({
  id: Uuid,
  number: z.number(),
  title: z.string(),
  project_id: Uuid,
  project_key: z.string().nullable().optional(),
  project_slug: z.string().nullable().optional(),
  project_name: z.string().nullable().optional(),
  list_name: z.string().nullable().optional(),
  list_icon: z.string().nullable().optional(),
  list_color: z.string().nullable().optional(),
  completed_at: z.string().nullable().optional(),
  created_at: z.string(),
  decided_at: z.string().nullable().optional(),
  due_on: z.string().nullable().optional(),
  /** How it repeats, or null. */
  repeat: Repeat.nullable().optional(),
  priority: z.string().nullable().optional(),
  assignee_id: Uuid.nullable().optional(),
  assignee_name: z.string().nullable().optional(),
  assignee_avatar_url: z.string().nullable().optional(),
  assignees: z.array(z.object({ id: Uuid, name: z.string(), avatar_url: z.string().nullable() })),
  cycle_name: z.string().nullable().optional(),
  labels: z.array(z.object({ id: Uuid, name: z.string(), color: z.string().nullable() })),
})
export const TaskCard = z.object({ card: TaskCardFace })

/**
 * A link's card, as `GET /api/preview?url=` reads it from the page — the
 * same shape a body carries as its `preview` node. `image` is this
 * server's own signed address for the picture, never the site's.
 */
export const LinkPreview = z.object({
  url: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  image: z.string().nullable(),
  site: z.string().nullable(),
})

/**
 * The devices notifications go to, and what this deployment can push to.
 * `key` is the VAPID public key a browser subscribes
 * with, null without one; `apns` is whether the Apple apps can be, `fcm`
 * the Android app; `desktop` is the Mac app, told on its socket. `kind` is a word rather than an enum to a client, so a
 * kind of device it has not heard of does not stop it reading the list.
 */
export const PushDevice = z.object({
  id: Uuid,
  kind: z.enum(['web', 'apns', 'fcm', 'desktop']).or(z.string()),
  said: z.string().nullable(),
  created_at: z.string(),
  last_used_at: z.string().nullable(),
})
export const PushDevices = z.object({
  key: z.string().nullable(),
  apns: z.boolean(),
  fcm: z.boolean().optional(),
  devices: z.array(PushDevice),
})

/**
 * A notification sent to one's own devices to see that it arrives — `POST
 * /api/push/test`. Each device and what its service answered: `status` 2xx
 * is taken, `0` is not tried (`reason` `Unconfigured`) or not reached
 * (`Unreachable`), anything else refused, with Apple's `reason` where it
 * gave one — `BadDeviceToken`, `InvalidProviderToken`.
 */
export const PushTriedDevice = z.object({
  id: Uuid,
  kind: z.enum(['web', 'apns', 'fcm', 'desktop']).or(z.string()),
  said: z.string().nullable(),
  status: z.number().int(),
  reason: z.string().nullable(),
})
export const PushTried = z.object({ devices: z.array(PushTriedDevice) })

/** Six digits sent to the account's address — `POST /api/me/inbox-code`; the address masked. */
export const InboxCodeSent = z.object({ sent_to: z.string() })

/** A sign-in code asked for on a workspace's own domain — `POST /auth/code`.
    The same answer whoever the address is. */
export const SignInCodeAsked = z.object({ sent: z.boolean() })


/** A direct conversation made, or the one these people already had — `POST /api/conversations/direct`. */
export const DirectMade = z.object({ id: Uuid })

/** What changing the password did: every other session ended. */
export const PasswordChanged = z.object({ ok: z.boolean(), signed_out: z.number().int().optional() })

/**
 * A password set from a mailed link — `POST /auth/password/reset`. The
 * first password of an address nobody had proved, chosen in the browser
 * that signed up, signs in: a session in the account's first workspace
 * beside `ok`. Otherwise `ok` alone.
 */
export const PasswordSet = PasswordChanged.extend(Session.partial().shape)

/**
 * What deleting the account would do, asked before it is done — `POST
 * /api/me/delete { dry: true }`: the workspaces that go with it, the ones
 * that stop it, the ones it only leaves, and what it must be proved with.
 */
export const DeletionPlan = z.object({
  ok: z.boolean(),
  why: z.string().nullable().optional(),
  alone: z.array(z.object({ name: z.string() })).optional(),
  blocked: z.array(z.object({ name: z.string(), people: z.number().int() })).optional(),
  leaves: z.array(z.object({ name: z.string() })).optional(),
  /** `email`, `password` or `password_and_code`. */
  asks: z.string().optional(),
})

/** An invitation as a stranger sees it — `GET /auth/invite/:token`: which
    workspace, for whom, and whether it can still be used. */
export const InvitePreview = z.object({
  state: z.string(),
  workspace_name: z.string().nullable().optional(),
  role: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
  /** The workspace's mark above "Join", where its plan wears one and the
      invitation is still `open`. */
  brand: Brand.nullable().optional(),
  /** The workspace's own domain this invitation was mailed to and is taken
      on, read anywhere else: go there. */
  host: z.string().optional(),
})
export type InvitePreview = z.infer<typeof InvitePreview>
/** The same invitation, seen while signed in — `GET /api/invite/:token`. */
export const InviteForMe = InvitePreview.extend({
  you: z.object({ name: z.string(), email: z.string().nullable().optional() }).optional(),
  member: z.boolean().optional(),
  workspace_id: Uuid.nullable().optional(),
})

/** A link from an email followed — `POST /auth/verify`: a session, or what
    it confirmed when it cannot hand one over. */
export const Verified = Session.partial().extend({
  confirmed: z.boolean().optional(),
  approved: z.boolean().optional(),
  changed: z.boolean().optional(),
  email: z.string().nullable().optional(),
  /** Confirming took the password the account had, chosen before the
      address was proved (migration 212): a reset token of a day to choose
      one with (`POST /auth/password/reset`). */
  choose_password: z.string().optional(),
})

/**
 * What a change of address's link is about, read before anything is
 * pressed — `POST /auth/verify/peek`. `approve` is the old address's yes; `email` the new
 * address's link, confirmed only from a session of `account`
 * (`POST /api/me/email/confirm`). The account's address is masked.
 */
export const AddressLinkKind = z.enum(['approve', 'email'])
/** The account a change of address moves: its name, and its address masked. */
export const AddressLinkAccount = z.object({ id: Uuid, name: z.string(), email: z.string() })
export const AddressLink = z.object({
  kind: AddressLinkKind,
  email: z.string(),
  account: AddressLinkAccount,
  /** Whether confirming takes a session of `account`. False for an account
      whose address was never proved: it has no way to sign in on another
      device, and confirming puts out
      whoever held it, so the press alone confirms. False for
      `approve` too, whose press asks for no session. */
  needs_session: z.boolean(),
})

/**
 * An account asked for, waiting on its email — `POST /auth/register`.
 *
 * `email` and `approve` are there for the iPhone and Android builds from
 * before the password came after the proof, whose generated types named this answer after another
 * `{ email, approve }` and decoded it as that: without them the sign-up
 * said it had failed although the letter had gone.
 */
export const Pending = z.object({
  pending: z.boolean(),
  /** The address as it was typed, lowercased. */
  email: z.string().optional(),
  /** Always false. */
  approve: z.boolean().optional(),
})

/** A task or a document that can be named with `#` — `GET
    /api/conversations/:id/tasks?q=`, `GET /api/projects/:id/nameable?q=`.
    A document says `kind: "doc"`. */
export const Nameable = z.object({
  id: Uuid,
  number: z.number().int().nullable().optional(),
  title: z.string(),
  project_id: Uuid,
  project_key: z.string().nullable().optional(),
  completed_at: z.string().nullable().optional(),
  kind: z.string().nullable().optional(),
})
export const Nameables = z.object({ tasks: z.array(Nameable) })

/** The key a client searches GIFs with, or null where none is set — `GET /api/gifs/key`. */
export const GifKey = z.object({ key: z.string().nullable() })

/** A sprint — `GET /api/projects/:id/cycles`, latest first. */
export const CycleInProject = z.object({
  id: Uuid,
  name: z.string(),
  starts_on: z.string().nullable().optional(),
  ends_on: z.string().nullable().optional(),
  tasks: Count.optional(),
})
export const CyclesInProject = z.object({ cycles: z.array(CycleInProject) })

/** A task waiting on others, and the handles it waits on now. */
export const Rewait = z.object({ id: Uuid, waiting_on: z.array(z.string()) })

/**
 * What changing a task answers: the key a move gave it, and what finishing
 * or reopening did to its series — the next one
 * made, as a row of the project's list, or the id of the one taken back.
 */
export const TaskChanged = z.object({
  ok: z.boolean(),
  sort_key: z.string().nullable().optional(),
  next: TaskInProject.nullable().optional(),
  withdrawn: Uuid.nullable().optional(),
  /** The parts of `next`, as the list draws them. */
  next_parts: z.array(TaskInProject).optional(),
  /** How the moved task repeats now, when a next was made or withdrawn. */
  repeat: Repeat.nullable().optional(),
  /** Finished or reopened just now: the tasks it blocks that the caller can
   *  see, each with what it waits on now. */
  rewaits: z.array(Rewait).optional(),
  /** The task itself as the project's list draws it, after the change —
   *  so the list behind the task's own screen puts that row in place
   *  rather than reading the project again. */
  task: TaskInProject.optional(),
  /** The agents given it that wait for it to be quiet before they start,
   *  as `GET /api/tasks/:id` says them. */
  waking: z.array(AgentWaking).optional(),
  /** Its parts, when it moved to another list and took them along. */
  parts: z.array(TaskInProject).optional(),
})

/** `PUT` and `DELETE /api/tasks/:id/vote`: the task's 👍 after yours went on
    or came off, and the task as the project's list draws it. */
export const TaskVoted = z.object({
  votes: z.number().int(),
  voter_ids: z.array(Uuid),
  voter_names: z.array(z.string()),
  task: TaskInProject.optional(),
})

/** `POST /api/tasks/:id/run`: the agents on a task with a time woken now,
    and its next run after. */
export const TaskRunNow = z.object({ ok: z.literal(true), next_run_at: z.string().nullable() })
/** `POST /api/tasks/:id/try` — a trial queued for the task's agents. */
export const TaskTryRun = z.object({ ok: z.literal(true) })

/** `POST /api/tasks/:id/duplicate`: the copy, and it and its parts as the
    project's list draws them. */
export const TaskDuplicated = z.object({ id: Uuid, tasks: z.array(TaskInProject).optional() })

/** `POST /api/tasks/:id/steps`: the part, as the project's list draws it. */
export const StepMade = z.object({ id: Uuid, task: TaskInProject.optional() })

/** `PATCH /api/steps/:id`: the part as the list draws it after the tick, and
    the tasks it blocks as they wait now. */
export const StepChanged = z.object({
  ok: z.boolean(),
  task: TaskInProject.optional(),
  rewaits: z.array(Rewait).optional(),
})

/** `DELETE /api/tasks/:id`: and, for one of a series skipped, the next one it
    made and its parts, as the list draws them. */
export const TaskDeleted = z.object({
  ok: z.boolean(),
  next: TaskInProject.optional(),
  next_parts: z.array(TaskInProject).optional(),
})

/** What a number is in a project — `GET /api/projects/:id/at/:number`, the
    way an address's `STU-41` becomes the task it names. */
export const AtNumber = z.object({ id: Uuid, kind: z.string() })

/**
 * A task copied to a project, or what the copy would be — `POST
 * /api/tasks/:id/copy`, `{ dry: true }` for the second, when `id` and
 * `number` are null.
 */
export const TaskCopied = z.object({
  id: Uuid.nullable(),
  from_project_id: Uuid,
  project_id: Uuid,
  number: z.number().int().nullable(),
  list_id: Uuid.nullable(),
  list_name: z.string().nullable(),
  /** Its parts, copied with it, each as finished as it was. */
  subtasks: z.number().int(),
  labels_kept: z.array(z.string()),
  labels_dropped: z.array(z.string()),
  /** The original's sprint, by name, which the copy is not in. */
  cycle: z.string().nullable(),
  /** Whoever has the original and is not on that project: not given the copy. */
  assignees_dropped: z.array(z.object({ actor_id: Uuid, name: z.string() })),
  /** Files of the original's own project its words show, each copied as a
      file of the target; any other file it names keeps its id. */
  files: z.number().int(),
  /** Whether that project keeps its tasks as GitHub issues, so the copy becomes one. */
  github_to: z.boolean(),
  /** The comments on it and its parts the copy can take with `comments: true` —
      every one the copier reads but an agent's question or approval, one
      whose words somebody other than its author changed last, and the
      replies under those. Absent from a server before migration 503. */
  comments: z.number().int().optional(),
  /** Comments it cannot take because somebody other than their author
      changed their words last: they stay with the original. */
  comments_edited: z.number().int().optional(),
  /** Files of the original's own project those comments show beyond the
      description's, copied with them. */
  comment_files: z.number().int().optional(),
  /** How many comments were copied: 0 unless asked, and for `dry`. */
  comments_copied: z.number().int().optional(),
  /** The repeat rule the copy carries — the original's — or null. */
  repeat: Repeat.nullable().optional(),
  /** The original repeats and the copy will not: it lands finished, in a
      list that finishes its tasks. */
  repeat_dropped: z.boolean().optional(),
  /** The original's repeat has a time (`repeat_at`), which stays with it. */
  repeat_time_left: z.boolean().optional(),
  /** The copy and its parts as that project's list draws them; absent for
      `dry`. */
  tasks: z.array(TaskInProject).optional(),
})
export type TaskCopied = z.infer<typeof TaskCopied>

/**
 * A task kept as its project's template.
 * What `POST /api/tasks/:id/template` saved, `PATCH
 * /api/task-templates/:id` renamed, and each of `GET
 * /api/projects/:id/task-templates`. The plan only: nobody on it, no
 * dates. `subtasks` are its parts, in order, by their titles — made under
 * the task `POST /api/projects/:id/tasks` makes with `template_id`.
 */
export const TaskTemplate = z.object({
  id: Uuid,
  project_id: Uuid,
  number: z.number().int(),
  title: z.string(),
  body: RichText.nullable(),
  priority: Priority.nullable(),
  list_id: Uuid.nullable(),
  author_id: Uuid,
  template_at: z.string(),
  labels: z.array(LabelOnTask),
  subtasks: z.array(z.lazy(() => TaskTemplatePart)),
  /** What the one asking may do with it: `rename` (their own, or with
      `content.edit.any`) and `delete` (their own, or with `task.delete`). */
  can: z.array(z.string()),
})
/** One of a template's subtasks, by its title. */
export const TaskTemplatePart = z.object({ title: z.string() })
export type TaskTemplate = z.infer<typeof TaskTemplate>
/** A project's templates, newest first, a hundred at most. */
export const TaskTemplates = z.object({ templates: z.array(TaskTemplate) })
export type TaskTemplates = z.infer<typeof TaskTemplates>

/**
 * A project's feedback page, as its settings section reads it — `GET
 * /api/projects/:id/feedback`. `page` is null until
 * somebody turns it on; `may` is `feedback.manage` (whoever runs the
 * project, on a paid plan); `paid` says which of the two refused it.
 */
export const FeedbackSettings = z.object({
  page: z
    .object({
      id: Uuid,
      slug: z.string(),
      name: z.string(),
      intro: z.string().nullable(),
      live: z.boolean(),
    })
    .nullable(),
  /** What the address field offers before there is a page. */
  suggested_slug: z.string(),
  /** Whether the reader hears of new requests. */
  following: z.boolean(),
  may: z.boolean(),
  paid: z.boolean(),
  /** Whether the project has a Triage for requests to land in. */
  triage: z.boolean(),
})
export type FeedbackSettings = z.infer<typeof FeedbackSettings>

/**
 * The public page, read with no session — `GET /api/f/:slug`. Nothing about
 * the workspace, the project or anybody in it: the page's own name and
 * line, and the mark it wears. `available` false is a page that is off, or
 * on a plan that has no page; `moved_to` is the slug a given-up one became.
 */
export const FeedbackPublic = z.object({
  slug: z.string(),
  name: z.string(),
  intro: z.string().nullable(),
  mark: z.object({ icon: z.string(), tint: z.number().int(), url: z.string().nullable() }),
  available: z.boolean(),
  /** Turnstile's site key, or null where this deployment has none. */
  turnstile_site_key: z.string().nullable(),
  moved_to: z.string().optional(),
  /** The workspace's name and mark at the foot in place of "Made with
      Tuff", where its plan wears them and the page is `available`; null,
      and nothing about the workspace, anywhere else. */
  brand: Brand.nullable().optional(),
})
export type FeedbackPublic = z.infer<typeof FeedbackPublic>

/**
 * A document shared to the web, read with no session —
 * `GET /api/public/docs/:token`. Its title,
 * its body without what belongs to the people on the project, when it last
 * changed, a link for each picture it names, and the workspace's brand
 * where its plan wears one — otherwise null, and nothing about who.
 */
export const PublicDocument = z.object({
  name: z.string(),
  body: z.record(z.string(), z.unknown()).nullable(),
  updated_at: z.string(),
  pictures: z.record(z.string(), z.object({ url: SignedLink, display_url: SignedLink.nullable() })),
  brand: Brand.nullable().optional(),
})
export type PublicDocument = z.infer<typeof PublicDocument>

/**
 * A project's board on the web, read with no session —
 * `GET /api/public/boards/:token`. A card
 * is what the board draws and nothing that belongs to the people around
 * it: no comments, votes, time or anybody's email.
 */
/** A person and a label by name: no id of anybody's or anything's reaches a stranger. */
export const PublicBoardPerson = z.object({ name: z.string(), avatar_url: SignedLink.nullable() })
export const PublicBoardLabel = z.object({ name: z.string(), color: z.string().nullable() })
/**
 * What a row draws, a card's or a step's — what the app's List, Board and
 * Timeline order, group and narrow by (migration 511): its place in its
 * column (`sort_key`, the cursor's half), its priority and its two dates.
 */
const PublicBoardRow = z.object({
  number: z.number().int(),
  title: z.string(),
  list_id: Uuid,
  sort_key: z.string(),
  due_on: z.string().nullable(),
  starts_on: z.string().nullable(),
  completed_at: z.string().nullable(),
  priority: z.enum(['urgent', 'high', 'medium', 'low']).nullable(),
  created_at: z.string(),
  decided_at: z.string(),
  labels: z.array(PublicBoardLabel),
  assignees: z.array(PublicBoardPerson),
})
export const PublicBoardCard = PublicBoardRow.extend({
  /** How many steps it has, and how many of them are done. */
  steps: z.number().int(),
  steps_done: z.number().int(),
})
/** A card's step as a row of its own, under its card's number — `parent`. */
export const PublicBoardStep = PublicBoardRow.extend({ parent: z.number().int() })
/**
 * A column: a list, how many cards it holds, and where its next page
 * starts — `sort_key|number`, the card at the cut by its number. The
 * list's id is kept: it is what the next page is asked by.
 */
export const PublicBoardList = z.object({
  id: Uuid,
  name: z.string(),
  icon: z.string().nullable(),
  color: z.string().nullable(),
  finishes: z.boolean(),
  /** Drawn narrowed until somebody opens it — Canceled, in a new project. */
  narrow: z.boolean(),
  total: z.number().int(),
  next_cursor: z.string().nullable(),
})
export const PublicBoard = z.object({
  name: z.string(),
  /** The project's short name, for a card's handle: `WEB` for `WEB-41`. */
  key: z.string(),
  /** The project's week: the ISO day it starts on and its weekend's days. */
  week: z.object({ starts: z.number().int(), weekend: z.array(z.number().int()) }),
  /**
   * The project's mark as the sidebar draws it: its picture as a signed
   * link, else the glyph and the tint (0–9) it chose or its id works out —
   * worked out on the server, so the id is never sent.
   */
  mark: z.object({ icon: z.string(), tint: z.number().int(), url: SignedLink.nullable() }),
  lists: z.array(PublicBoardList),
  /** The first page of every column, in the board's order. */
  tasks: z.array(PublicBoardCard),
  /** Those cards' steps. */
  steps: z.array(PublicBoardStep),
  /** Everybody on a card or a step of the board, and every label on one — what its filters choose from. */
  people: z.array(PublicBoardPerson),
  labels: z.array(PublicBoardLabel),
  /** The workspace's brand where its plan wears one, else null. */
  brand: Brand.nullable(),
})
/** One column's next page — `?list=<id>&cursor=` and, up to 200, `limit` — with its cards' steps. */
export const PublicBoardPage = z.object({
  tasks: z.array(PublicBoardCard),
  steps: z.array(PublicBoardStep),
  next_cursor: z.string().nullable(),
})
/** A card's window: the card, its description for strangers, its steps, and a link for each picture it names. */
export const PublicBoardTask = z.object({
  task: PublicBoardCard.omit({
    steps: true,
    steps_done: true,
    sort_key: true,
    created_at: true,
    decided_at: true,
  }).extend({
    body: z.record(z.string(), z.unknown()).nullable(),
    list_name: z.string(),
    steps: z.array(z.object({ title: z.string(), done: z.boolean() })),
  }),
  pictures: z.record(z.string(), z.object({ url: SignedLink, display_url: SignedLink.nullable() })),
})
/** `PUT /api/projects/:id/public` and `…/public/password`. */
export const PublicBoardShared = z.object({ token: z.string().nullable() })
export const PublicBoardPassword = z.object({ password: z.boolean() })
export type PublicBoardPerson = z.infer<typeof PublicBoardPerson>
export type PublicBoardCard = z.infer<typeof PublicBoardCard>
export type PublicBoardStep = z.infer<typeof PublicBoardStep>
export type PublicBoardLabel = z.infer<typeof PublicBoardLabel>
export type PublicBoardList = z.infer<typeof PublicBoardList>
export type PublicBoard = z.infer<typeof PublicBoard>
export type PublicBoardPage = z.infer<typeof PublicBoardPage>
export type PublicBoardTask = z.infer<typeof PublicBoardTask>
export type PublicBoardShared = z.infer<typeof PublicBoardShared>
export type PublicBoardPassword = z.infer<typeof PublicBoardPassword>

/**
 * A room's incoming webhook, as its settings list it — never its secret,
 * which nothing can show again.
 */
export const RoomHook = z.object({
  id: Uuid,
  name: z.string(),
  created_by: Uuid,
  created_by_name: z.string(),
  created_at: z.string(),
  turned_at: z.string().nullable(),
  last_used_at: z.string().nullable(),
  /** Stopped because its maker's account changed hands: it takes nothing
      until somebody gives it a new URL. */
  stopped_at: z.string().nullable().optional(),
  /** `room` posts in the room; `task` makes tasks in `list_id`.
      Absent from a server before it: `room`.
      A string, so a mode added later decodes; one a client does not know
      is a hook it lists and leaves alone. */
  mode: z.string().optional(),
  /** What sends to it: `slack` for a room hook; `sentry`, `vercel`,
      `github` or `generic` for a task hook. A string, so a source added
      later decodes. */
  source: z.string().optional(),
  list_id: Uuid.nullable().optional(),
  /** Null when the list was removed since. */
  list_name: z.string().nullable().optional(),
  /** Whether its list finishes tasks now — it makes nothing until it doesn't. */
  list_finishes: z.boolean().optional(),
  /** Whether its tool's signing secret is in — a Sentry or Vercel hook
      takes nothing until it is. */
  signed: z.boolean().optional(),
})
export type RoomHook = z.infer<typeof RoomHook>
/** A list a task hook in this room may name, with the agent that takes it. */
export const RoomHookList = z.object({ id: Uuid, name: z.string(), agent_name: z.string().nullable() })
export type RoomHookList = z.infer<typeof RoomHookList>
export const RoomHooks = z.object({
  hooks: z.array(RoomHook),
  /** Null in a room outside every project, or for somebody who may not
      make tasks on its project. */
  lists: z.array(RoomHookList).nullable().optional(),
})
export type RoomHooks = z.infer<typeof RoomHooks>
/** Made or turned over: the address, once, with the secret in it — and a
    GitHub hook's signing secret, once, beside it. */
export const RoomHookAddress = z.object({ id: Uuid, name: z.string(), url: z.string(), signing_secret: z.string().optional() })
export type RoomHookAddress = z.infer<typeof RoomHookAddress>

/* ---------------------------------------------------------------- events
 * The fifth entity. */

/** One time an event happens: its moments, or its days when it is all day. */
export const EventOccurrence = z.object({
  starts_at: z.string().nullable(),
  ends_at: z.string().nullable(),
  starts_on: z.string().nullable(),
  ends_on: z.string().nullable(),
})
export type EventOccurrence = z.infer<typeof EventOccurrence>

/**
 * An event as the calendar reads it — `GET /api/projects/:id/events?from=&to=`
 * and `GET /api/my/events?from=&to=`: without its notes, with the times it
 * happens in the days asked for (`occurrences`, worked out from its rule,
 * one for an event that does not repeat), and its project's names for My
 * Tasks.
 */
export const EventInList = z.object({
  id: Uuid,
  number: z.number().int(),
  project_id: Uuid,
  author_id: Uuid,
  title: z.string(),
  all_day: z.boolean(),
  starts_at: z.string().nullable(),
  ends_at: z.string().nullable(),
  starts_on: z.string().nullable(),
  ends_on: z.string().nullable(),
  time_zone: z.string(),
  link: z.string().nullable(),
  participant_ids: z.array(Uuid),
  repeat: Repeat.nullable(),
  /**
   * How long before the start its people are reminded, in minutes — 0, 5,
   * 10, 30, 60 or 1440; null for none. An all-day event's is 0, the morning
   * of its day, or 1440, the morning before. Optional, for an answer from
   * before it was kept.
   */
  reminder_minutes: z.number().int().nullable().optional(),
  occurrences: z.array(EventOccurrence),
  /** Whether the reader may change it and delete it, asked of `can()`. */
  may_edit: z.boolean(),
  may_delete: z.boolean(),
  project_slug: z.string().nullable().optional(),
  project_name: z.string().nullable().optional(),
})
export type EventInList = z.infer<typeof EventInList>

/** A page of them, in the order of their first day and then id. */
export const EventPage = z.object({ events: z.array(EventInList), next_cursor: z.string().nullable() })
export type EventPage = z.infer<typeof EventPage>

/* ------------------------------------------------------------ the home
 * A project's home. */

/** Somebody who did something in the project in the last thirty days. */
export const HomeFace = z.object({ id: Uuid, name: z.string(), avatar_url: SignedLink.nullable() })
/** A list on the Tasks card, with how many open top-level tasks are in it. */
export const HomeList = z.object({
  id: Uuid,
  name: z.string(),
  icon: z.string().nullable(),
  color: z.string().nullable(),
  finishes: z.boolean(),
  tasks: Count,
})
/** An open task on the Tasks card. */
export const HomeTask = z.object({
  id: Uuid,
  number: z.number().int().nullable(),
  title: z.string(),
  list_id: Uuid.nullable(),
  due_on: z.string().nullable(),
  assignee_ids: z.array(Uuid),
})
/** A message on the Chat card: who said it and its first words, null when
    it said none (a picture, a file). */
export const HomeMessage = z.object({
  id: Uuid,
  author_id: Uuid.nullable(),
  author_name: z.string().nullable(),
  author_avatar_url: SignedLink.nullable(),
  excerpt: z.string().nullable(),
  created_at: z.string(),
})
/** A row on the Files card: a folder, a document, an upload or a link. */
export const HomeFile = z.object({
  id: Uuid,
  number: z.number().int().nullable(),
  name: z.string(),
  kind: z.string(),
  content_type: z.string().nullable(),
  mark_icon: z.string().nullable(),
  mark_tint: z.number().int().nullable(),
  updated_at: z.string(),
  /** A picture's copy for showing, signed for this reader; null for anything else, absent from a server before it. */
  thumb_url: SignedLink.nullable().optional(),
})
/** An announcement on its card: who wrote it, when, and its first words. */
export const HomePost = z.object({
  id: Uuid,
  number: z.number().int().nullable(),
  title: z.string(),
  excerpt: z.string().nullable(),
  author_id: Uuid.nullable(),
  author_name: z.string().nullable(),
  author_avatar_url: SignedLink.nullable(),
  created_at: z.string(),
})
/** A day with open tasks due on it, and how many. */
export const HomeDueDay = z.object({ day: z.string(), tasks: Count })

/**
 * Everything a project's home draws, in one read —
 * `GET /api/projects/:id/home?from=&to=`. A part is null when its tool is
 * off; every part is bounded and read as the reader reads the tool.
 * `faces` is empty unless the reader may read the project's Activity.
 */
/** The Tasks card: its lists and the next open tasks. */
export const HomeTasks = z.object({ lists: z.array(HomeList), next: z.array(HomeTask) })
/** The room the Chat card is about, as the reader sees it. */
export const HomeRoom = z.object({ id: Uuid, name: z.string().nullable() })
/** The Chat card: the project's own room, null when the reader sees none, and its newest lines. */
export const HomeChat = z.object({ room: HomeRoom.nullable(), messages: z.array(HomeMessage) })
/** The Calendar card: the days with open tasks due, and the events on the days asked. */
export const HomeCalendar = z.object({ due: z.array(HomeDueDay), events: z.array(EventInList) })
export const ProjectHome = z.object({
  from: z.string(),
  to: z.string(),
  faces: z.array(HomeFace),
  tasks: HomeTasks.nullable(),
  messages: HomeChat.nullable(),
  calendar: HomeCalendar.nullable(),
  files: z.array(HomeFile).nullable(),
  posts: z.array(HomePost).nullable(),
})
export type ProjectHome = z.infer<typeof ProjectHome>

/** One event whole — `GET /api/events/:id`: its notes and who made it. */
export const EventInDetail = EventInList.omit({ occurrences: true }).extend({
  body: RichText.nullable(),
  author_name: z.string().nullable().optional(),
  created_at: z.string(),
  updated_at: z.string(),
})
export type EventInDetail = z.infer<typeof EventInDetail>
export const EventRead = z.object({ event: EventInDetail })
export type EventRead = z.infer<typeof EventRead>

/** A change written — `PATCH /api/events/:id`: the event after it. */
export const EventChanged = z.object({ ok: z.boolean(), event: EventInDetail })
export type EventChanged = z.infer<typeof EventChanged>

/**
 * Your calendar link in this workspace, as Settings › Calendar reads it —
 * `GET /api/me/calendar-feed`. `feed` is
 * null while there is none; the link itself is never here — it is shown
 * once, in `CalendarFeedMade`, and only its hash is kept.
 */
export const CalendarFeed = z.object({
  feed: z
    .object({
      created_at: z.string(),
      /** When a calendar app last read it, to fifteen minutes; null until one has. */
      last_read_at: z.string().nullable(),
    })
    .nullable(),
})
export type CalendarFeed = z.infer<typeof CalendarFeed>

/**
 * A link just made or replaced — `POST /api/me/calendar-feed`. `url` is the
 * `https` address a calendar app subscribes to; `webcal` the same address
 * for the button that hands it to the device's own calendar. Shown once.
 */
export const CalendarFeedMade = z.object({
  url: z.string(),
  webcal: z.string(),
  created_at: z.string(),
})
export type CalendarFeedMade = z.infer<typeof CalendarFeedMade>

import { z } from 'zod'

/**
 * A Tuff archive's shape, version 1.
 * What the export writes and the import reads, in one place:
 * two copies of a format are two formats.
 *
 * Read with care. An archive is a file anybody can edit before importing,
 * so every line is parsed here against its shape, with a ceiling on every
 * string and list, before the import does anything with it. No shape here
 * has a workspace, an author's id or any id of the server reading it: a
 * `ref` is the row's id where it came from, and the import writes nothing
 * under it.
 */

export const FORMAT = 'tuff-export'
export const VERSION = 1

/*
 * The most an entry read whole may weigh, inflated. Read whole is parsed
 * whole, on a thread somebody else is waiting for: a 64 MB list of empty
 * arrays, a few hundred kilobytes zipped, held the API's one thread for
 * five seconds and took the heap to a gigabyte. The manifest is small by
 * its shape — five thousand projects' names, two hundred files named —
 * and the people, a project and the channels outside every project hold
 * their ceilings below in far less than this.
 */
export const WHOLE_MOST = { manifest: 2 * 1024 * 1024, entry: 16 * 1024 * 1024 } as const
/** Files the manifest names as left out; the rest are counted (`counts.left_out`). */
export const LEFT_OUT_NAMED = 200

const REF = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}'
/** Every name an entry may have; anything else refuses the archive. */
export const ENTRY_NAMES = new RegExp(
  `^(tuff-export\\.json|people\\.json|channels\\.json|channel-files\\.ndjson|channels/${REF}\\.ndjson|` +
    `projects/${REF}/(project\\.json|tasks\\.ndjson|posts\\.ndjson|docs\\.ndjson|events\\.ndjson|messages/${REF}\\.ndjson)|files/${REF})$`,
)

export const Ref = z.uuid()
const Email = z.string().max(254).nullable()
/** Who wrote a row, as the archive says — a claim, never an account. */
export const Who = z.object({ name: z.string().max(200).nullable(), email: Email }).nullable()
const When = z.string().max(40).nullable()
/* The editor's own document. Its size and depth are asked by the import. */
const Body = z.record(z.string(), z.unknown()).nullable()
/* A thing's number in its project, as the address carries it. */
const Number_ = z.number().int().min(1).max(10_000_000).nullable()
const Emails = z.array(z.string().max(254)).max(10_000)

export const Manifest = z.object({
  format: z.literal(FORMAT),
  version: z.number().int(),
  exported_at: z.string().max(40),
  server_version: z.string().max(40).optional(),
  workspace: z.object({ name: z.string().max(200), slug: z.string().max(100) }),
  projects: z
    .array(
      z.object({
        ref: Ref,
        name: z.string().min(1).max(200),
        tasks: z.number().int().min(0),
        posts: z.number().int().min(0),
        docs: z.number().int().min(0),
        events: z.number().int().min(0).default(0),
        messages: z.number().int().min(0),
      }),
    )
    .max(5000),
  counts: z.record(z.string().max(40), z.number()).refine((c) => Object.keys(c).length <= 100),
  left_out: z
    .array(z.object({ ref: Ref, name: z.string().max(500), size: z.number().nullable(), why: z.enum(['too_large', 'missing']) }))
    .max(LEFT_OUT_NAMED),
  /** What the workspace had that never travels — agents, webhooks, integrations — each a count. */
  left_behind: z.record(z.string().max(40), z.number().int().min(0).max(1_000_000)).default({}),
})
export type Manifest = z.infer<typeof Manifest>

export const Person = z.object({ ref: Ref, name: z.string().max(200), email: Email, role: z.string().max(20) })
export const People = z.array(Person).max(20_000)

const Channel = z.object({
  ref: Ref,
  name: z.string().max(200).nullable(),
  /** Its chosen people by email — none is the whole project. */
  chosen: z.array(z.string().max(254)).max(1000),
  created_at: When,
})
export type Channel = z.infer<typeof Channel>

export const Project = z.object({
  ref: Ref,
  name: z.string().min(1).max(200),
  /** Its address, `/:ws/:slug/…` — kept when it is free here. */
  slug: z.string().max(100).nullable().default(null),
  key: z.string().max(10).nullable(),
  description: z.string().max(20_000).nullable(),
  tools: z.array(z.enum(['posts', 'tasks', 'files', 'messages'])).max(4),
  tool_order: z.array(z.string().max(20)).max(5).nullable().default(null),
  calendar: z.boolean().default(true),
  /** Whether it opens on its home. */
  home: z.boolean().default(false),
  several_assignees: z.boolean().default(false),
  week_starts: z.number().int().min(1).max(7).default(1),
  weekend: z.array(z.number().int().min(1).max(7)).max(7).default([6, 7]),
  archived: z.boolean(),
  mark_icon: z.string().max(40).nullable(),
  mark_tint: z.number().int().min(0).max(32).nullable(),
  lists: z
    .array(
      z.object({
        ref: Ref,
        name: z.string().max(200),
        icon: z.string().max(40).nullable(),
        color: z.string().max(40).nullable(),
        finishes: z.boolean(),
        intake: z.boolean(),
        narrow: z.boolean(),
      }),
    )
    .max(200),
  labels: z.array(z.object({ ref: Ref, name: z.string().min(1).max(200), color: z.string().max(40).nullable() })).max(1000),
  cycles: z.array(z.object({ ref: Ref, name: z.string().max(200), starts_on: z.string().max(10), ends_on: z.string().max(10) })).max(2000),
  members: z.array(z.object({ email: z.string().max(254), rights: z.array(z.string().max(40)).max(20) })).max(10_000),
  channels: z.array(Channel).max(1000),
})
export type Project = z.infer<typeof Project>

export const Comment = z.object({
  ref: Ref,
  parent: Ref.nullable(),
  author: Who,
  body: Body,
  created_at: When,
  resolved: z.boolean().default(false),
})
export type Comment = z.infer<typeof Comment>

export const Task = z.object({
  ref: Ref,
  number: Number_,
  parent: Ref.nullable(),
  list: Ref.nullable(),
  title: z.string().min(1).max(1000),
  body: Body,
  priority: z.enum(['urgent', 'high', 'medium', 'low']).nullable(),
  due_on: z.string().max(10).nullable(),
  starts_on: z.string().max(10).nullable().default(null),
  starts_at: When,
  ends_at: When,
  completed_at: When,
  created_at: When,
  author: Who,
  assignees: z.array(z.string().max(254)).max(50),
  /** Names of those assigned, beside their emails — said in the first line when they are not here. */
  assignee_names: z.array(z.string().max(200)).max(50).default([]),
  labels: z.array(z.string().min(1).max(200)).max(100),
  cycle: Ref.nullable(),
  comments: z.array(Comment).max(5000),
})
export type Task = z.infer<typeof Task>

export const Post = z.object({
  ref: Ref,
  number: Number_.default(null),
  title: z.string().max(1000),
  body: Body,
  /** The owner's own draft — the only drafts an owner's export reads. */
  draft: z.boolean().default(false),
  published_at: When,
  created_at: When,
  author: Who,
  comments: z.array(Comment).max(5000),
})
export type Post = z.infer<typeof Post>

export const Version = z.object({ version: z.number().int().min(1).max(1_000_000), body: Body, created_at: When })

export const Doc = z.object({
  ref: Ref,
  number: Number_.default(null),
  /** What it is: a folder holds others; a document has words; an upload bytes; a link an address. */
  kind: z.enum(['folder', 'doc', 'upload', 'link']).default('doc'),
  /** The folder it is in. */
  folder: Ref.nullable().default(null),
  name: z.string().max(500),
  /** A written document's words; an upload and a link have none. */
  body: Body,
  /** A link's address. */
  url: z.string().max(4000).nullable(),
  /** An upload's bytes are `files/<ref>` when they are in the archive. */
  content_type: z.string().max(200).nullable(),
  size: z.number().nullable(),
  /** The room it was sent in, when it was. */
  channel: Ref.nullable(),
  pinned: z.boolean().default(false),
  mark_icon: z.string().max(40).nullable().default(null),
  mark_tint: z.number().int().min(0).max(32).nullable().default(null),
  /** Who reads it: the project, its author alone (a draft), or the people chosen, by email. */
  audience: z.enum(['project', 'author', 'chosen']).default('project'),
  readers: Emails.default([]),
  /** Who may change it: everybody who reads it, its author alone, or the people chosen. */
  editors: z.enum(['all', 'author', 'chosen']).default('all'),
  editor_emails: Emails.default([]),
  /** A document's earlier versions, oldest first; its body is the newest. */
  versions: z.array(Version).max(200).default([]),
  version: z.number().int().min(1).max(1_000_000).default(1),
  /** The document kept to some people that this file is in, when it is: it goes back into it. */
  held_by: Ref.nullable().default(null),
  /** The files a document kept to some people holds. */
  holds: z.array(Ref).max(10_000).default([]),
  created_at: When,
  author: Who,
  comments: z.array(Comment).max(5000),
})
export type Doc = z.infer<typeof Doc>

export const Event = z.object({
  ref: Ref,
  number: Number_,
  title: z.string().min(1).max(300),
  body: Body,
  all_day: z.boolean(),
  starts_at: When,
  ends_at: When,
  starts_on: z.string().max(10).nullable(),
  ends_on: z.string().max(10).nullable(),
  time_zone: z.string().max(64),
  link: z.string().max(2000).nullable(),
  people: z.array(z.string().max(254)).max(100),
  repeat: z.record(z.string(), z.unknown()).nullable(),
  reminder_minutes: z.number().int().nullable(),
  created_at: When,
  author: Who,
})
export type Event = z.infer<typeof Event>

export const Message = z.object({
  ref: Ref,
  parent: Ref.nullable(),
  author: Who,
  body: Body,
  created_at: When,
})
export type Message = z.infer<typeof Message>

export const Channels = z.array(Channel).max(1000)

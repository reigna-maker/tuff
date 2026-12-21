import type { z } from 'zod'
import { agentHere } from '../presence.js'
import { boardPool, sql, withActor, type Sql } from '../db.js'
import { Action, can, DEFAULT_SETTINGS, WorkspaceSettings, type Role, type PermissionInput } from '@tracker/shared-schema'
import { verifyAccessToken } from './tokens.js'
import { hashToken } from './crypto.js'
import { PER_PERSON, spend, workspaceAllowance } from '../http/limits.js'
import { edition } from '../edition.js'

/**
 * Who is asking, and with what.
 *
 * Built once per request. Everything downstream asks `allow`, never the role
 * directly: the design puts the decision in one function, and a handler that
 * reads `ctx.role` is a second place it gets decided.
 */
export type AuthContext = {
  actorId: string
  workspaceId: string
  role: Role
  settings: WorkspaceSettings
  /**
   * Which open tab made the call, if it said. Opaque, set by the client,
   * and used for one thing: handed back inside the realtime event so the
   * tab that caused a change can drop its own echo while every other tab
   * — including the same person's other device — refetches. Not trusted
   * for anything else, because anything can claim any value.
   */
  tab?: string
  /**
   * Whether the call arrived through a token rather than from a person.
   *
   * Read from the token, never from a header the caller sets: a tool that
   * wanted to skip a hard stop would simply claim to be the web app.
   */
  viaMcp: boolean
  /**
   * Whether the token only reads — its own word or its agent's.
   * From the token's row, never a
   * header; `can()` answers it from `READ_ONLY_MAY`.
   */
  readOnly?: boolean
  /**
   * The run a trial's token was made for. From
   * the token's row, never a header; `can()` answers it from
   * `ON_A_TRIAL_MAY`, and the gate lets none of its writes by.
   */
  trialRun?: string
  /**
   * A change a code host caused, made as the person who linked the
   * repository — GitHub, or GitLab or Gitea (`viaForge` says which):
   * every rule that holds for GitHub's changes holds for theirs.
   */
  viaGithub?: boolean
  /** Which code host, when it is not GitHub. */
  viaForge?: 'gitlab' | 'gitea'
  /**
   * A task an incoming webhook made, as whoever made the hook
   * — the hook's id. Set only by `hookContext`, which only the
   * hook's own outside route calls; a tool, not a person, for `can()`.
   */
  viaHook?: string
  /** Written by an import, for the import it names. */
  viaImport?: string
  /**
   * Whether this person is a guest rather than one of the team.
   *
   * Restricted on at least one project. Carried
   * on the context because every `allow` needs it and it is one `exists` on
   * a query that runs once per request anyway.
   */
  /**
   * What this person holds on each project — `project_member.rights`.
   *
   * Carried here rather than looked up per handler because it is a short
   * map, it comes off a query that runs once a request anyway, and a handler
   * that forgets to look it up is a handler that silently refuses somebody
   * who may.
   */
  rights: Record<string, string[]>
  /** What the owner said about this person — `docs/specs/member-rights.md`. */
  mayCreateProjects: boolean | null
  mayCreateChannels: boolean
  /** And about the Members screen and inviting — null follows the switch. */
  maySeeMembers: boolean | null
  mayInvitePeople: boolean | null
  /** And about Reports — null follows the Members screen's switch. */
  maySeeReports: boolean | null
  mayConnectAgents: boolean
  /** An agent, not a person. */
  agent: boolean
  /** Whether the deployment trusts this person to run the product. */
  operator: boolean
  /** Whether this person owns the server. */
  instanceOwner: boolean
  /** On a server of one's own, whether sign-up is closed. */
  signUpClosed?: boolean
  /** Whether this person's address is unproved — `can` gives them a
      member's rights and no more. */
  unproved?: boolean
  /** Whether that proof is only a link handed over — `can` hands no
      workspace over from it. */
  byHand?: boolean
  /** The plan the workspace is on — `can` reads it for `agent.use`. */
  plan: string
  /** Empty means every project the person is on. Otherwise the database
      shows only these (`bounded`, migration 191) and `can` refuses the
      rest. */
  tokenProjectIds: string[]
  tokenId?: string
  /** The sign-in this request came under, when its token says — which of
      the person's devices is asking. */
  sessionId?: string
  /**
   * Whether this request was inside its ceilings, when that was asked at
   * the same moment as who is asking — `http/limits.ts`. Unset, the limiter
   * asks itself.
   */
  within?: boolean
  /**
   * A board's link, not an account. Set
   * only by `boardContext`, which only the board's routes call; `can`
   * answers it from a closed list of its own.
   */
  board?: boolean
  /**
   * A feedback page's own actor, filing what a stranger asked for.
   * Set only from a token the server signs for
   * itself (`via: 'feedback'`); `can` answers it from a closed list.
   */
  feedbackPage?: boolean
  /** That page's project, the one place its actor may file into. */
  feedbackProjectId?: string
  /**
   * When the database checked who is asking — its own clock, in the
   * statement that checked. A session or a token this request makes is
   * dated no later than it, so an account put out between the check and
   * the write leaves it ended.
   */
  checkedAt?: Date
  /**
   * The workspace's own domain the session was made on.
   * From the signed token, never a header:
   * `can` refuses it `NEVER_ON_A_HOST` wherever it is used, and on a host
   * nothing else is let in (`host.ts`, `usableHere`).
   */
  host?: string
}

type Row = {
  role: Role
  settings: WorkspaceSettings
  rights: { p: string; r: string[] }[]
  may_create_projects: boolean | null
  may_create_channels: boolean | null
  may_see_members: boolean | null
  may_invite_people: boolean | null
  may_see_reports: boolean | null
  may_connect_agents: boolean | null
  agent: boolean | null
  operator: boolean
  instance_owner: boolean | null
  sign_up_closed: boolean | null
  plan: string
  live: boolean
  unproved: boolean
  by_hand: boolean | null
  checked_at: Date
}

async function load(
  actorId: string,
  workspaceId: string,
  viaMcp: boolean,
  tokenProjectIds: string[],
  sessionId: string | null = null,
  db: Sql = sql,
): Promise<AuthContext | null> {
  /* One statement and no transaction: `auth_context` answers for an actor
     and a workspace already verified above, so it needs none of the
     settings the policies read — four round trips a request became one.

     And whether the session the token came from was ended, in the same
     statement: asked on a connection of its own it was a third connection
     for every request, and a page asking six things at once held eighteen
     of the pool's twenty. */
  const [row] = await db<Row[]>`
    select c.*, (${sessionId}::uuid is null or auth_session_alive(${sessionId}::uuid)) as live,
           auth_email_confirmed(${actorId}) is false as unproved,
           auth_email_by_hand(${actorId}) as by_hand,
           statement_timestamp() as checked_at,
           /* Only where there are instance owners: the service never asks. */
           ${edition.instance ? db`instance_sign_up_open() is false` : db`false`} as sign_up_closed
    from auth_context(${actorId}, ${workspaceId}) c`
  if (!row || !row.live) return null
  return {
    actorId,
    workspaceId,
    role: row.role,
    settings: { ...DEFAULT_SETTINGS, ...row.settings },
    /* Only the token's projects, when it was made for some: what somebody
       holds elsewhere is not this request's to know. */
    rights: Object.fromEntries(
      (row.rights ?? []).filter((x) => tokenProjectIds.length === 0 || tokenProjectIds.includes(x.p)).map((x) => [x.p, x.r ?? []]),
    ),
    mayCreateProjects: row.may_create_projects ?? null,
    mayCreateChannels: row.may_create_channels !== false,
    maySeeMembers: row.may_see_members ?? null,
    mayInvitePeople: row.may_invite_people ?? null,
    maySeeReports: row.may_see_reports ?? null,
    mayConnectAgents: row.may_connect_agents === true,
    agent: row.agent === true,
    operator: row.operator === true,
    instanceOwner: row.instance_owner === true,
    signUpClosed: row.sign_up_closed === true,
    /* An agent has no address and is never unproved: `auth_email_confirmed`
       answers null for it. */
    unproved: row.unproved === true,
    byHand: row.by_hand === true,
    plan: row.plan,
    viaMcp,
    tokenProjectIds,
    checkedAt: row.checked_at,
  }
}

/**
 * Who a board's link acts as: its guest, or the actor an agent's name
 * stands for, in the board's own workspace.
 * The workspace and the actor come from `board_find` and `board_agent`,
 * which a secret's hash is the only way into; `authenticate` never makes
 * one of these, so a board's link reaches nothing but the board's routes.
 */
export async function boardContext(actorId: string, workspaceId: string): Promise<AuthContext | null> {
  /* On the boards' own pool, as everything a board's request asks is. */
  const ctx = await load(actorId, workspaceId, false, [], null, boardPool())
  return ctx ? { ...ctx, board: true } : null
}

/**
 * A feedback page's actor, in its own workspace — for the note its
 * followers get once the task it filed exists.
 */
export async function feedbackContext(actorId: string, workspaceId: string): Promise<AuthContext | null> {
  const [ctx, project] = await Promise.all([load(actorId, workspaceId, false, []), feedbackProjectOf(actorId)])
  return ctx && project ? { ...ctx, feedbackPage: true, feedbackProjectId: project } : null
}

/**
 * Whoever made an incoming webhook that makes tasks, as the hook writes.
 * Their own rights, read now; a tool's for
 * `can()` (`viaTool`), and counted as a token's hand-off when it gives an
 * agent work (`notify.ts`).
 */
export async function hookContext(actorId: string, workspaceId: string, hookId: string): Promise<AuthContext | null> {
  const ctx = await load(actorId, workspaceId, false, [])
  return ctx ? { ...ctx, viaHook: hookId } : null
}

/** The project a page's actor is the page of — none for anybody else. */
async function feedbackProjectOf(actorId: string): Promise<string | null> {
  const [row] = await sql<{ project: string | null }[]>`select feedback_actor_project(${actorId}) as project`
  return row?.project ?? null
}

/**
 * The same person, as they stand in another of their workspaces — for a
 * press that names a workspace other than the session's, where `can` still
 * decides. Only for a session's own person; null where they are not in it.
 */
export async function contextIn(ctx: AuthContext, workspaceId: string): Promise<AuthContext | null> {
  if (ctx.viaMcp || ctx.tokenProjectIds.length > 0) return null
  /* Nor a session made on a workspace's own domain: it is that workspace's
     and no other's, never the same person somewhere else — and a context
     made fresh would drop its host, and `NEVER_ON_A_HOST` with it (the
     eighth audit). Its own workspace it already is. */
  if (ctx.host) return null
  return load(ctx.actorId, workspaceId, false, [])
}

/**
 * The person who started a job, as they stand now — for the worker, asking
 * again before it builds a workspace's export whether they may still.
 * Never a token's context: a person's,
 * in the job's own workspace, or null where they are no longer in it.
 */
export async function personIn(actorId: string, workspaceId: string): Promise<AuthContext | null> {
  return load(actorId, workspaceId, false, [])
}

/**
 * `here: false` for a call that must not count as its agent being here —
 * the runner's goodbye, which says the opposite (`POST /api/runner/bye`).
 */
export async function authenticate(header: string | undefined, { here = true }: { here?: boolean } = {}): Promise<AuthContext | null> {
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return null

  if (token.startsWith('tok_')) {
    // The secrets table is not selectable by the application role for anyone,
    // so the lookup goes through a security definer function.
    // One statement, so no transaction around it.
    const [row] = await sql<
      {
        actor_id: string
        workspace_id: string
        token_id: string
        project_ids: string[]
        read_only: boolean | null
        run_id: string | null
      }[]
    >`select * from auth_lookup_api_token(${hashToken(token)})`
    if (!row) return null
    const ctx = await load(row.actor_id, row.workspace_id, true, row.project_ids ?? [])
    /* An agent calling with its token is an agent at work: its dot is green
       while it is — `presence.ts`, `agentHere`. Not awaited: a dot is never
       a reason for a request to wait. */
    if (ctx?.agent && here) void agentHere(row.actor_id, row.workspace_id)
    return ctx
      ? {
          ...ctx,
          tokenId: row.token_id,
          ...(row.read_only === true || row.run_id ? { readOnly: true } : {}),
          /* A trial run's own token. */
          ...(row.run_id ? { trialRun: row.run_id } : {}),
        }
      : null
  }

  const claims = await verifyAccessToken(token)
  if (!claims) return null
  /*
   * Who is asking and whether they are inside their ceilings, side by side.
   *
   * The ceiling is per person and per workspace, and a signed token already
   * says both, so the limiter need not wait for this answer to ask its own:
   * two statements on two connections, one round trip. A limiter that
   * cannot reach the database lets the request through, as it always has.
   */
  /*
   * And whether the session the token came from was ended — signed out,
   * ended from Account, a password reset. The token is signed for fifteen
   * minutes and nothing asked again, so an ended session went on working
   * until it ran out. Asked inside who is asking (`load`), so it costs no
   * round trip and no connection of its own. Migration 115,
   */
  const [ctx, within, feedbackProject] = await Promise.all([
    load(claims.sub, claims.workspace_id, false, [], claims.sid ?? null),
    spend(`a:${claims.sub}`, PER_PERSON, `w:${claims.workspace_id}`, workspaceAllowance(claims.workspace_id)).catch(() => true),
    /* A feedback page's actor is held to its page's project. */
    claims.via === 'feedback' ? feedbackProjectOf(claims.sub) : Promise.resolve(null),
  ])
  /* Signed for a page that is gone: it is nobody now. */
  if (claims.via === 'feedback' && !feedbackProject) return null
  /* Made on a workspace's own domain that no longer opens this workspace —
     removed, paused, taken: nobody, here as there. Its session was ended
     when the name stopped (migration 326); this holds before the worker
     has written so. */
  if (claims.host && !(edition.hosts && (await edition.hosts.answers(claims.host, claims.workspace_id).catch(() => false)))) return null
  return ctx
    ? {
        ...ctx,
        within,
        ...(claims.sid ? { sessionId: claims.sid } : {}),
        ...(claims.host ? { host: claims.host } : {}),
        ...(claims.via === 'github' ? { viaGithub: true } : {}),
        ...(claims.via === 'gitlab' || claims.via === 'gitea' ? { viaGithub: true, viaForge: claims.via } : {}),
        ...(claims.via === 'import' && claims.imp ? { viaImport: claims.imp } : {}),
        ...(claims.via === 'feedback' ? { feedbackPage: true, feedbackProjectId: feedbackProject! } : {}),
      }
    : null
}

/**
 * The same person, read again — what they hold now rather than when the
 * context was made. For a connection that outlives a request: a document's
 * socket asks it before an edit when its reading is more than a few seconds
 * old. Null when the session was ended or the
 * person is no longer in the workspace. Only what `load` reads is read
 * again; what the token said about how it came in is kept.
 */
export async function again(ctx: AuthContext): Promise<AuthContext | null> {
  if (ctx.board || ctx.feedbackPage) return null
  const fresh = await load(ctx.actorId, ctx.workspaceId, ctx.viaMcp, ctx.tokenProjectIds, ctx.sessionId ?? null)
  if (!fresh) return null
  /* And whether its token only reads now: an agent switched to Read only
     while a document's socket is open stops typing at the next edit.
     Never widened here: read-only once,
     read-only for the connection. Asked as the token's person, in their
     workspace: the function answers about the caller's own token alone. */
  if (ctx.tokenId && !ctx.readOnly) {
    const tokenId = ctx.tokenId
    const [r] = await withActor(ctx.actorId, ctx.workspaceId, (tx) => tx<{ ro: boolean }[]>`select auth_token_read_only(${tokenId}) as ro`)
    if (r?.ro === true) return { ...ctx, ...fresh, readOnly: true }
  }
  return { ...ctx, ...fresh }
}

/**
 * Somebody who is not asking: what they hold in a workspace, for the
 * server to act as them on their own earlier edit — a document's stored
 * body written from the state they left behind.
 * Not a session, and never handed to a request.
 */
export async function contextOf(actorId: string, workspaceId: string): Promise<AuthContext | null> {
  return load(actorId, workspaceId, false, [])
}

async function sessionAlive(sid: string): Promise<boolean> {
  const [r] = await sql<{ ok: boolean }[]>`select auth_session_alive(${sid}) as ok`
  return r?.ok === true
}

/**
 * Whether what a context was made from still stands: its session not ended,
 * its token not revoked. Asked again by a socket that has been open a while,
 * which otherwise went on hearing everything after its person signed out.
 */
export async function alive(ctx: AuthContext): Promise<boolean> {
  /* Made on a workspace's own domain that no longer opens this workspace —
     the plan dropped, the name removed or taken: the same question the API
     asks (`authenticate`), so a socket does not outlive what a request may
     not do. */
  if (ctx.host && !(edition.hosts && (await edition.hosts.answers(ctx.host, ctx.workspaceId).catch(() => false)))) return false
  /* And still in the workspace: removing somebody left a socket of theirs
     open as long as the session behind it lived —
     `docs/specs/removing-someone.md`. */
  const [m] = await sql<{ ok: boolean }[]>`select member_alive(${ctx.actorId}, ${ctx.workspaceId}) as ok`
  if (m?.ok !== true) return false
  if (ctx.tokenId) {
    const [r] = await sql<{ ok: boolean }[]>`select auth_token_alive(${ctx.tokenId}) as ok`
    return r?.ok === true
  }
  return ctx.sessionId ? sessionAlive(ctx.sessionId) : true
}

/** The refusal an unproved address hears. */
export const UNPROVED = {
  error: { code: 'email_unverified', message: 'Confirm your email first. Check your inbox for the link.' },
} as const

/**
 * The plan `can()` is told, as the edition says plans count — `edition.ts`.
 *
 * Where the edition has plans, the workspace's. On your own server,
 * nothing: a plan unsaid holds nothing back, so no plan refuses anything there.
 * Asked here and nowhere else, so every
 * question about a plan goes through the edition once.
 */
/** The channel a write came through, as `origin_kind` keeps it: a code host by name, a hook, a tool, or the web. */
export function originOf(ctx: Pick<AuthContext, 'viaGithub' | 'viaForge' | 'viaHook' | 'viaMcp'>): string {
  return ctx.viaForge ?? (ctx.viaGithub ? 'github' : ctx.viaHook ? 'system' : ctx.viaMcp ? 'mcp' : 'web')
}

export function planAsked(ctx: Pick<AuthContext, 'plan'>): string | undefined {
  return edition.plans ? ctx.plan : undefined
}

/** The same, as the part of `can()`'s input it is: absent when unsaid. */
export function planSaid(ctx: Pick<AuthContext, 'plan'>): { plan?: string } {
  const plan = planAsked(ctx)
  return plan === undefined ? {} : { plan }
}

/**
 * The one place access is decided on the server.
 *
 * It is the same function the client uses to decide which buttons to draw, fed
 * the same inputs. The client asking is a convenience; this is the answer.
 */
export function allow(ctx: AuthContext, action: z.infer<typeof Action>, about: Partial<PermissionInput> = {}): boolean {
  return can(action, {
    role: ctx.role,
    settings: ctx.settings,
    viaMcp: ctx.viaMcp,
    mayCreateProjects: ctx.mayCreateProjects,
    mayCreateChannels: ctx.mayCreateChannels,
    maySeeMembers: ctx.maySeeMembers,
    mayInvitePeople: ctx.mayInvitePeople,
    maySeeReports: ctx.maySeeReports,
    mayConnectAgents: ctx.mayConnectAgents,
    agent: ctx.agent,
    /* Only where the edition has operators at all: the table is in every
       database, and an edition without `/admin` reads nobody into it. */
    operator: edition.operators && ctx.operator,
    /* And only where the edition has instance owners: the service's
       database has the table and never anybody in it, but says so twice. */
    instanceOwner: edition.instance && ctx.instanceOwner,
    signUpClosed: edition.instance && ctx.signUpClosed === true,
    ...planSaid(ctx),
    tokenLimited: ctx.tokenProjectIds.length > 0,
    ...about,
    /* After what the handler says: nothing asked about an object turns a
       board's link back into a member. */
    board: ctx.board === true,
    feedbackPage: ctx.feedbackPage === true,
    /* Nor a tool a person: a token, GitHub, an import — whatever the
       handler passed. */
    viaTool: ctx.viaMcp || ctx.viaGithub === true || Boolean(ctx.viaImport) || Boolean(ctx.viaHook),
    /* And nothing a handler says makes an unproved address a proved one. */
    unproved: ctx.unproved === true,
    byHand: ctx.byHand === true,
    /* And nothing a handler says lifts what a host's session may not do. */
    onAHost: Boolean(ctx.host),
    /* Nor makes a connection that only reads one that writes. */
    readOnly: ctx.readOnly === true,
    /* Nor a trial's token one that writes anything at all. */
    trialRun: Boolean(ctx.trialRun),
  })
}

/**
 * The same question, asked about one project.
 *
 * Running a project is a flag on the membership of that project, so every
 * check about a project has to say which one. Written once so a handler
 * cannot pass the action and forget the project — which reads as the
 * permission simply not working for whoever was given it.
 */
export function allowIn(
  ctx: AuthContext,
  action: z.infer<typeof Action>,
  projectId: string | null | undefined,
  about: Partial<PermissionInput> = {},
): boolean {
  return allow(ctx, action, {
    inProject: true,
    rights: projectId ? (ctx.rights[projectId] ?? []) : [],
    /* No project at all is outside every list as well. */
    outsideToken: ctx.tokenProjectIds.length > 0 && !(projectId && ctx.tokenProjectIds.includes(projectId)),
    ...about,
    /* After what the handler says, as `board` is: a page's actor is on its
       page's project or nowhere. */
    onItsPage: Boolean(ctx.feedbackProjectId && projectId === ctx.feedbackProjectId),
  })
}

/** Everything this actor may do, for a client that wants to hide buttons. */
export function allowedActions(ctx: AuthContext, about: Partial<PermissionInput> = {}): z.infer<typeof Action>[] {
  return Action.options.filter((a) => allow(ctx, a, about))
}

/**
 * On a session made on a workspace's own domain, what the same person may
 * do at usetuff.com and this session may not — `NEVER_ON_A_HOST` and
 * nothing else, since `can()` is asked twice with every other input the
 * same. Empty off a host. For the app to point to usetuff.com where it
 * would otherwise hide a door; every endpoint still decides.
 */
export function offHostActions(ctx: AuthContext, about: Partial<PermissionInput> = {}): z.infer<typeof Action>[] {
  if (!ctx.host) return []
  const { host: _onIt, ...off } = ctx
  return Action.options.filter((a) => !allow(ctx, a, about) && allow(off, a, about))
}

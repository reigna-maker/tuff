import { v7 as uuidv7 } from 'uuid'
import { asWorker, withActor, withActorEverywhere } from './db.js'
import { emailOf } from './auth/address.js'
import { spendOn } from './http/limits.js'
import { letter, send } from './mail.js'
import { publicUrl } from './publicUrl.js'
import { publish } from './realtime.js'
import { sentIn } from './sent/index.js'
import { languageFor } from './words.js'

/**
 * A calendar link told about.
 *
 * Made, and stopped by itself (ninety days unread, or the person signing
 * out of every device): each is told once, the way a new sign-in is — a
 * note in the bell of the workspace the link is in, which the worker
 * pushes to the person's phones and browsers, and a letter, which is
 * security mail and goes whatever the day's email says. Turned off by the
 * person's own press on the Calendar section or in Security is not told:
 * they are looking at it.
 */

/** A link no calendar has read for this long is dead (`calendar_feed_find`). */
export const CALENDAR_LINK_UNREAD_DAYS = 90
/** Letters about calendar links, to one person, an hour. */
export const CALENDAR_LETTERS_AN_HOUR = 3

export type CalendarTold = 'made' | 'unread' | 'signed_out'

/**
 * The note, in that workspace's bell. A fault is logged and never takes
 * the change with it: the link is already made or gone when this is told.
 */
export async function noteCalendarLink(actorId: string, workspaceId: string, why: CalendarTold): Promise<boolean> {
  const reason = why === 'made' ? 'calendar_link_made' : 'calendar_link_stopped'
  /* What it says, in the person's language: the bell's line under the
     title, and the push's body. */
  const w = sentIn(await languageFor(actorId).catch(() => 'en' as const)).calendarLink
  const what = why === 'made' ? w.madeLine : why === 'unread' ? w.unreadLine : w.signedOutLine
  return withActor(actorId, workspaceId, async (tx) => {
    await tx`
      insert into notification (id, workspace_id, actor_id, reason, object_type, object_id, what, kind, deliver_after)
      values (${uuidv7()}, ${workspaceId}, ${actorId}, ${reason}::notify_reason, 'actor'::object_kind, ${actorId}, ${what}, ${why}, now())`
    await publish(`actor:${actorId}`, 'notification', { reason, object_type: 'actor', object_id: actorId, workspace_id: workspaceId }, tx)
    return true
  }).catch((e: unknown) => {
    console.error('calendar link: note not written', e)
    return false
  })
}

/**
 * The letter, in the person's language, with a button to the Calendar
 * section of the workspace given. Capped at three an hour a person, so
 * pressing Get new link again and again cannot fill somebody's inbox.
 */
export async function mailCalendarLink(
  actorId: string,
  workspaceSlug: string | null,
  why: CalendarTold,
  /* Given by the worker's sweep, which reads it as `digest_due` does; asked otherwise. */
  address?: string | null,
): Promise<boolean> {
  try {
    if (!(await spendOn(`cal-letter:${actorId}`, CALENDAR_LETTERS_AN_HOUR, 3600))) return false
    const email = address ?? (await emailOf(actorId)).email
    if (!email) return false
    const language = await languageFor(actorId)
    const w = sentIn(language).calendarLink
    const base = publicUrl()
    const url = workspaceSlug ? `${base}/${workspaceSlug}/settings/calendar` : `${base}/`
    const lines = why === 'made' ? [w.madeWhat, w.madeThen] : [why === 'unread' ? w.stoppedUnread : w.stoppedSignedOut, w.stoppedThen]
    return await send({
      to: email,
      subject: why === 'made' ? w.madeSubject : w.stoppedSubject,
      ...letter(lines, { label: w.open, url }, language),
    })
  } catch (e) {
    console.error('calendar link: letter not sent', e)
    return false
  }
}

/** A workspace's slug, read as the person, for the letter's button. */
async function slugOf(actorId: string, workspaceId: string): Promise<string | null> {
  const [row] = await withActor(
    actorId,
    workspaceId,
    (tx) => tx<{ slug: string }[]>`select slug::text from workspace where id = ${workspaceId}`,
  ).catch(() => [])
  return row?.slug ?? null
}

/**
 * Told: a note in each workspace, and one letter, for the first of them.
 * The notes are written before this returns; the letter is not waited for,
 * as a new sign-in's is not (`newSignIn.ts`) — nobody's answer holds on a
 * mail server. `mailCalendarLink` logs its own failures.
 */
export async function tellCalendarLink(actorId: string, workspaceIds: string[], why: CalendarTold, address?: string | null): Promise<void> {
  if (workspaceIds.length === 0) return
  for (const ws of workspaceIds) await noteCalendarLink(actorId, ws, why)
  void slugOf(actorId, workspaceIds[0]!).then((slug) => mailCalendarLink(actorId, slug, why, address))
}

/** How many calendar links the person has, in every workspace. */
export async function calendarLinksOf(actorId: string): Promise<number> {
  const [r] = await withActorEverywhere(
    actorId,
    (tx) => tx<{ n: number }[]>`select count(*)::int as n from calendar_feed where actor_id = ${actorId}`,
  )
  return r?.n ?? 0
}

/**
 * Signing out of every device ended every calendar link of the person's,
 * in every workspace (`auth_calendar_links_end`, in the transaction that
 * ended the sessions): sessions are the account's, not a workspace's, and
 * so is the press that throws everybody else out. Each is logged in its
 * workspace's audit log and told. A password changed or reset does not
 * come here.
 */
export async function calendarLinksEnded(
  actorId: string,
  ended: string[],
  meta: { ip: string | null; userAgent: string | null },
): Promise<void> {
  for (const ws of ended) {
    await withActor(
      actorId,
      ws,
      (tx) => tx`
        insert into security_event (id, workspace_id, actor_id, kind, ip, user_agent, meta)
        values (${uuidv7()}, ${ws}, ${actorId}, 'calendar_feed_off', ${meta.ip}, ${meta.userAgent}, ${tx.json({ signed_out: true })})`,
    ).catch((e: unknown) => console.error('calendar link: audit line not written', e))
  }
  await tellCalendarLink(actorId, ended, 'signed_out')
}

/**
 * The worker's, once an hour: the links no calendar has read for ninety
 * days, taken, and each person told once — one note a link, one letter a
 * person.
 */
export async function sweepCalendarLinks(): Promise<number> {
  const gone = await asWorker(
    (tx) => tx<{ feed_workspace: string; feed_actor: string; feed_email: string | null }[]>`select * from calendar_feed_sweep()`,
  )
  const byPerson = new Map<string, { places: string[]; email: string | null }>()
  for (const g of gone) {
    const had = byPerson.get(g.feed_actor)
    byPerson.set(g.feed_actor, { places: [...(had?.places ?? []), g.feed_workspace], email: g.feed_email })
  }
  for (const [actor, { places, email }] of byPerson) await tellCalendarLink(actor, places, 'unread', email ?? '')
  return gone.length
}

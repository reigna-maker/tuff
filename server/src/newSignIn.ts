import { v7 as uuidv7 } from 'uuid'
import { type Tx, withActor } from './db.js'
import { hashToken } from './auth/crypto.js'
import type { Meta } from './auth/flows.js'
import { letter, send } from './mail.js'
import { publicUrl } from './publicUrl.js'
import { publish } from './realtime.js'
import { LOCALES, tongueOf, type Tongue } from './words.js'
import { sentIn } from './sent/index.js'

/**
 * A sign-in on a new browser, told to the person's other devices, `docs/specs/new-sign-in.md`.
 *
 * Known is decided by the database (`auth_new_sign_in`, migration 476): a
 * browser that showed its own secret (`x-device-key`) at an earlier sign-in
 * of this person, or with a live session of theirs, is not new. Nothing the
 * client says about itself makes it known — the secret is only ever kept as
 * its hash, and a browser that has not shown it before is new whatever its
 * `x-device` says.
 *
 * New: a note in each workspace the person has another live session in
 * (the bell, the banner, a push through the worker), and a mail — security
 * mail, sent whatever the day's email says — capped in the database, ten
 * notices and three mails an hour. The notice only says; signing anything out is a press of the
 * person's own, in Account.
 */

/* The words, in the reader's language. */
export const signInWords = (language: Tongue) => sentIn(language).signIn

/**
 * The device, said as a person names it — "Chrome on Mac" — from the
 * browser's own name for itself, which is whatever the sender wrote. Only
 * words from the lists below come out of it, so nothing of the User-Agent
 * itself ever reaches a note, a lock screen or a mail.
 */
export function deviceName(ua: string | null | undefined, language: Tongue = 'en'): string {
  const w = signInWords(language)
  const said = (ua ?? '').slice(0, 400)
  if (!said) return w.unknownDevice
  const app = /^Compound\b|\bTuff\/|CFNetwork\/|okhttp\/|\bElectron\//i.test(said)
  const browser = app
    ? w.app
    : /Edg(e|A|iOS)?\//.test(said)
      ? 'Edge'
      : /OPR\/|Opera/.test(said)
        ? 'Opera'
        : /SamsungBrowser\//.test(said)
          ? 'Samsung Internet'
          : /Firefox\/|FxiOS/.test(said)
            ? 'Firefox'
            : /Chrome\/|CriOS/.test(said)
              ? 'Chrome'
              : /Safari\//.test(said)
                ? 'Safari'
                : null
  const system = /iPhone/.test(said)
    ? 'iPhone'
    : /iPad/.test(said)
      ? 'iPad'
      : /Android|okhttp\//.test(said)
        ? 'Android'
        : /Mac OS X|Macintosh|Darwin\//.test(said)
          ? 'Mac'
          : /Windows/.test(said)
            ? 'Windows'
            : /CrOS/.test(said)
              ? 'ChromeOS'
              : /Linux/.test(said)
                ? 'Linux'
                : null
  if (browser && system) return w.on(browser, system)
  return browser ?? system ?? w.unknownDevice
}

/** A country's name in the reader's language, from its two letters — no lookup anywhere. */
export function placeName(country: string | null | undefined, language: Tongue = 'en'): string | null {
  if (!country || !/^[A-Z]{2}$/.test(country)) return null
  try {
    const name = new Intl.DisplayNames([LOCALES[language]], { type: 'region', fallback: 'none' }).of(country)
    return name ? name.slice(0, 60) : null
  } catch {
    return null
  }
}

/** What a note about it says: the device, and where when it is known. */
export function signInLine(meta: Pick<Meta, 'userAgent' | 'country'>, language: Tongue): string {
  return [deviceName(meta.userAgent, language), placeName(meta.country, language)].filter(Boolean).join(' · ')
}

/** The moment, in the person's own zone, as a mail says it. */
export function momentIn(at: Date, zone: string | null, language: Tongue): string {
  const say = (timeZone: string) =>
    at.toLocaleString(LOCALES[language], {
      timeZone,
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short',
      /* Node's ICU writes a Korean afternoon as `PM 06:05`, which no Korean
         letter says; the twenty-four-hour clock is what Korean mail uses. */
      ...(language === 'ko' ? { hourCycle: 'h23' as const } : {}),
    })
  try {
    return say(zone || 'UTC')
  } catch {
    return say('UTC')
  }
}

/** What the database decided, for the tests to read. */
export type Told = { told: boolean; rooms: string[]; mailed: boolean }

/** A new sign-in as `auth_new_sign_in` decided it: who to tell, and how. */
export type Decided = { told: boolean; rooms: string[]; email: string | null; language: string | null; zone: string | null }

/**
 * Decided, in the transaction that writes the session `sid`: known, or new
 * and recorded (`sign_in_notice`). The record commits with the session or
 * neither does, so no sign-in is ever without it. Null when it is known,
 * or not a person's sign-in.
 */
export async function decideNewSignIn(tx: Tx, actorId: string, sid: string, meta: Meta): Promise<Decided | null> {
  const key = meta.deviceKey ? hashToken(meta.deviceKey) : null
  const [r] = await tx<Decided[]>`select * from auth_new_sign_in(${actorId}, ${sid}, ${meta.device ?? null}, ${key})`
  return r ?? null
}

/**
 * Told, once the sign-in has committed: the notes, their pushes, the mail.
 * `sid` is the session the sign-in made; its workspace, when it has one,
 * is where the mail's button opens Account. A fault in any of them is
 * logged as an error, and never takes the sign-in or the others with it.
 */
export async function tellNewSignIn(actorId: string, sid: string, workspaceId: string | null, meta: Meta, r: Decided): Promise<Told> {
  const language = tongueOf(r.language) ?? 'en'
  const line = signInLine(meta, language)

  /* A note in each workspace another of the person's devices is in: the
     bell there, the banner, and the worker's push to the phone and the Mac. */
  for (const ws of r.rooms) {
    await withActor(actorId, ws, async (tx) => {
      const id = uuidv7()
      await tx`
        insert into notification (id, workspace_id, actor_id, reason, object_type, object_id, what, kind, sign_in, deliver_after)
        values (${id}, ${ws}, ${actorId}, 'signed_in'::notify_reason, 'actor'::object_kind, ${actorId},
                ${line}, 'signed_in', ${sid}, now())`
      /* Its devices, taken now: signing every other session out a moment
         later does not stop the push (`sign_in_push_keep`). */
      await tx`select sign_in_push_keep(${id})`
      await publish(
        `actor:${actorId}`,
        'notification',
        { reason: 'signed_in', object_type: 'actor', object_id: actorId, workspace_id: ws },
        tx,
      )
    }).catch((e: unknown) => console.error('new sign-in: note not written', e))
  }

  if (r.email) {
    const w = signInWords(language)
    /* Account, in the workspace signed in to or one the others are in. */
    const ws = workspaceId ?? r.rooms[0] ?? null
    const [where] = ws
      ? await withActor(actorId, ws, (tx) => tx<{ slug: string }[]>`select slug::text from workspace where id = ${ws}`).catch(
          (e: unknown) => {
            console.error('new sign-in: the workspace for the mail not read', e)
            return []
          },
        )
      : []
    const base = publicUrl()
    const url = where?.slug ? `${base}/${where.slug}/account` : `${base}/`
    void send({
      to: r.email,
      subject: w.subject,
      ...letter([w.what(line, momentIn(new Date(), r.zone, language)), w.then], { label: w.review, url }, language),
    }).catch((e: unknown) => console.error('new sign-in: mail not sent', e))
  }
  return { told: r.told, rooms: r.rooms, mailed: Boolean(r.email) }
}

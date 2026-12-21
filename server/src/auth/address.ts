import { asAuth } from '../db.js'
import { letter, send } from '../mail.js'
import { edition } from '../edition.js'
import { spendOn } from '../http/limits.js'
import { randomInt } from 'node:crypto'
import { generateToken, hashToken, verifyPassword } from './crypto.js'
import { secondFactor } from './flows.js'
import { oidcName } from './oidc.js'
import { languageFor, type Tongue } from '../words.js'
import { sentIn } from '../sent/index.js'

/**
 * A person's address, changed by them.
 *
 * Three things have to be true before an account answers to another
 * address: it is the person asking, not whoever has their unlocked laptop;
 * the new address is theirs; and the old one is told when it is done. The
 * routes that ask are `http/address.ts`. The links open `/verify/<token>`,
 * which reads what a link is about and changes nothing; a press changes it
 * — the old address's yes through `/auth/verify`, the new address's
 * confirmation through `/api/me/email/confirm`, from the account's own
 * session.
 *
 * Nothing here says whether an address already has an account. The window
 * says the same thing for every address, and an address that is taken is
 * told so in its own inbox — the rule sign-up keeps.
 *
 * Each mail is in its reader's language. `screen`
 * is the language of the screen that asked, for an account that never said
 * one: the person reading is the person who pressed the button, except for
 * the note to an address that belongs to somebody else, which is theirs.
 */

/** What a change asks of this account: what signing in asks. */
export type Asks = { password: boolean; code: boolean }

export async function asksOf(actorId: string): Promise<Asks> {
  const [r] = await asAuth(
    (tx) => tx<{ password: boolean; code: boolean }[]>`
      select password_hash is not null as password, totp_enabled as code
      from auth_lookup_user(auth_email_of(${actorId}))`,
  )
  return { password: Boolean(r?.password), code: Boolean(r?.code) }
}

/**
 * An account with neither — made through Google or Apple, never given a
 * password — has nothing to ask on the screen, so its current address is
 * asked instead: a link goes there, and following it is the yes.
 */
export const byInbox = (a: Asks) => !a.password && !a.code

/** Where its mail goes now, and the change waiting on a link, if any. */
export async function emailOf(actorId: string): Promise<{ email: string; pending: { kind: 'approve' | 'email'; email: string } | null }> {
  const [r] = await asAuth(
    (tx) => tx<{ email: string; kind: 'approve' | 'email' | null; pending: string | null }[]>`
      select auth_email_of(${actorId}) as email, p.kind, p.email as pending
      from (select 1) one left join auth_email_pending(${actorId}) p on true`,
  )
  return {
    email: r?.email ?? '',
    pending: r?.kind && r.pending ? { kind: r.kind, email: r.pending } : null,
  }
}

/** Whether what was typed answers what the account asks. */
export async function itIsThem(
  actorId: string,
  email: string,
  asks: Asks,
  given: { password?: string | undefined; code?: string | undefined },
): Promise<false | { hash: string | null }> {
  let hash: string | null = null
  if (asks.password) {
    const [r] = await asAuth((tx) => tx<{ hash: string | null }[]>`select auth_password_hash(${actorId}) as hash`)
    if (!r?.hash || !given.password || !(await verifyPassword(given.password, r.hash))) return false
    hash = r.hash
  }
  if (asks.code) {
    if (!given.code || !(await secondFactor(actorId, email, given.code))) return false
  }
  /* The hash the password was checked against, for a change that must be
     made over that one and no other (`auth_change_password`). */
  return { hash }
}

/** What six digits from the inbox were sent for — each is no other's yes. */
export type Purpose = 'leave' | 'ways' | 'twofa' | 'twofa-off' | 'mail' | 'export'

/**
 * Six digits to the inbox of an account with nothing to type, for the two
 * things that cannot be taken back — deleting it and handing a workspace
 * over. A session alone is a laptop left open; the inbox is the person.
 * Ten minutes, once; five an hour. Scoped to the account, so a code is
 * nobody else's yes.
 */
export async function mailCode(
  base: string,
  actorId: string,
  email: string,
  screen: Tongue = 'en',
  /** What it is for, said in the mail: `ways` is adding or removing a way to
      sign in, `twofa` turning on two-factor authentication. */
  purpose: Purpose = 'leave',
): Promise<boolean> {
  const [n] = await asAuth((tx) => tx<{ n: number }[]>`select auth_ticket_recent(${actorId}, 'reauth') as n`)
  if ((n?.n ?? 0) >= 5) return false
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0')
  await asAuth(
    (tx) =>
      tx`select auth_ticket_make(${hashToken(`${actorId}:${purpose}:${code}`)}, 'reauth', ${actorId}, ${null}, interval '10 minutes')`,
  )
  const language = await languageFor(actorId, screen)
  const said = sentIn(language).mailCode
  const w = {
    subject: said.subject(code),
    code: said.code(code),
    who:
      purpose === 'twofa-off'
        ? said.whoTwofaOff
        : purpose === 'twofa'
          ? said.whoTwofa
          : purpose === 'ways'
            ? said.whoWays
            : purpose === 'mail'
              ? said.whoMail
              : purpose === 'export'
                ? said.whoExport
                : said.whoLeave,
    open: said.open,
  }
  await send({
    to: email,
    subject: w.subject,
    ...letter([w.code, w.who], { label: w.open, url: base }, language),
  })
  return true
}

/**
 * Told to the address when the second factor is turned on, with the way
 * back if it was not them: a reset by mail in the next seven days takes it
 * off again (`auth_set_password`, migration 242).
 */
export async function tellFactorOn(base: string, actorId: string, screen: Tongue = 'en'): Promise<void> {
  const email = (await emailOf(actorId)).email
  if (!email) return
  const language = await languageFor(actorId, screen)
  const w = sentIn(language).factorOn
  await send({ to: email, subject: w.subject, ...letter([w.what, w.then], { label: w.open, url: base }, language) })
}

const PROVIDER_NAMES = { google: 'Google', apple: 'Apple', github: 'GitHub' } as const

/**
 * Told to the address whenever a way to sign in is added or removed:
 * which provider, and which account there. Not
 * waited for.
 */
export async function tellWayIn(
  base: string,
  actorId: string,
  what: 'added' | 'removed',
  provider: string,
  there: string | null,
): Promise<void> {
  const email = (await emailOf(actorId)).email
  if (!email) return
  /* A server's own provider by what its button calls it. */
  const name = provider === 'oidc' ? oidcName() : (PROVIDER_NAMES[provider as keyof typeof PROVIDER_NAMES] ?? provider)
  const as = there ? ` (${there})` : ''
  const language = await languageFor(actorId)
  const said = sentIn(language).wayIn
  const w = {
    subject: what === 'added' ? said.addedSubject(name) : said.removedSubject(name),
    what: what === 'added' ? said.added(`${name}${as}`) : said.removed(`${name}${as}`),
    then: said.then,
    open: said.open,
  }
  void send({ to: email, subject: w.subject, ...letter([w.what, w.then], { label: w.open, url: base }, language) }).catch(() => {})
}

/**
 * Whether a code from the inbox is this account's and was sent for this,
 * spending it. A code the mail said was for a way to sign in does not
 * delete the account: what the mail says is the owner's only warning.
 */
export async function codeFromInbox(actorId: string, code: string | undefined, purpose: Purpose = 'leave'): Promise<boolean> {
  const digits = (code ?? '').replace(/\s/g, '')
  if (!/^\d{6}$/.test(digits)) return false
  const [r] = await asAuth(
    (tx) => tx<{ ok: boolean }[]>`select auth_ticket_spend(${hashToken(`${actorId}:${purpose}:${digits}`)}, 'reauth') as ok`,
  )
  return Boolean(r?.ok)
}

/** `a…@example.com`: enough for its owner to know it, not enough to write to. */
export function masked(email: string): string {
  const [who = '', at = ''] = email.split('@')
  return `${who.slice(0, 1)}…@${at}`
}

const link = (base: string, token: string) => `${base}/verify/${encodeURIComponent(token)}`

/**
 * The link to the new address, which is what makes the change. A day, once.
 *
 * An address with an account of its own is sent a note instead, and the
 * ticket is made all the same and never sent: the screen goes on saying a
 * link is waiting there, as it would for any address.
 */
export async function sendToNew(base: string, actorId: string, to: string, screen: Tongue = 'en'): Promise<void> {
  const token = generateToken('eml')
  await asAuth((tx) => tx`select auth_email_ticket(${hashToken(token)}, 'email', ${actorId}, ${to}, interval '1 day')`)
  const [taken] = await asAuth((tx) => tx<{ actor_id: string }[]>`select actor_id from auth_lookup_user(${to})`)
  if (taken) {
    // Three an hour to one address, so this is not a way to fill an inbox.
    if (!(await spendOn(`mail:taken:${to}`, 3, 3600))) return
    /* Read by whoever has that account, in their language and not in the
       asker's screen's. */
    const language = await languageFor(taken.actor_id)
    const w = sentIn(language).emailTaken
    await send({
      to,
      subject: w.subject,
      ...letter([w.what, w.then], { label: w.signIn, url: `${base}/signin` }, language),
    })
    return
  }
  const language = await languageFor(actorId, screen)
  const w = sentIn(language).emailConfirm
  await send({
    to,
    subject: w.subject,
    ...letter([w.what, w.then, w.forward], { label: w.confirm, url: link(base, token) }, language),
  })
}

/** For an account with nothing to type: its current address says yes first. */
export async function sendForApproval(base: string, actorId: string, current: string, to: string, screen: Tongue = 'en'): Promise<void> {
  const token = generateToken('apv')
  await asAuth((tx) => tx`select auth_email_ticket(${hashToken(token)}, 'approve', ${actorId}, ${to}, interval '1 day')`)
  const language = await languageFor(actorId, screen)
  const said = sentIn(language).emailApprove
  const w = { ...said, what: said.what(to) }
  await send({
    to: current,
    subject: w.subject,
    ...letter([w.what, w.then], { label: w.approve, url: link(base, token) }, language),
  })
}

/**
 * What a link from either mail is about, read and nothing more: which
 * kind, the address it moves to, and the account it moves — its name and
 * its address now — so the page can say what a press would do before
 * anybody presses.
 * Opening the link changes nothing. Null when the token is not one of
 * these, or is spent or out of time.
 *
 * `needsSession`: whether confirming takes a session of the account. Not
 * for an address nobody proved — such an account cannot sign in on another
 * device, and confirming puts its previous holder out (`auth_email_confirm`,
 * migration 316) — nor for an approval. An address proved only by hand
 * signs in anywhere, so it is asked for its session like any other.
 */
export async function peekLink(token: string): Promise<{
  kind: 'approve' | 'email'
  actorId: string
  email: string
  name: string
  current: string
  needsSession: boolean
} | null> {
  const [t] = await asAuth(
    (tx) => tx<{ kind: 'approve' | 'email'; actor_id: string; email: string }[]>`
      select * from auth_email_ticket_peek(${hashToken(token)})`,
  )
  if (!t) return null
  const [who] = await asAuth(
    (tx) => tx<{ name: string; email: string; unproved: boolean }[]>`
      select name, email, unproved from auth_nowhere(${t.actor_id})`,
  )
  if (!who) return null
  return {
    kind: t.kind,
    actorId: t.actor_id,
    email: t.email,
    name: who.name,
    current: who.email,
    needsSession: t.kind === 'email' && !who.unproved,
  }
}

/**
 * The old address's yes, pressed: the link goes to the new one. The inbox
 * it was mailed to is the account — it is how an account with nothing to
 * type proves it is the person — so no session is asked; and it changes
 * nothing yet, since the new address is still confirmed from the account.
 * Null when the token is not an approval still good.
 */
export async function approveLink(base: string, token: string, screen: Tongue = 'en'): Promise<{ email: string } | null> {
  const hash = hashToken(token)
  const [t] = await asAuth(
    (tx) => tx<{ kind: 'approve' | 'email'; actor_id: string; email: string }[]>`
      select * from auth_email_ticket_peek(${hash})`,
  )
  if (t?.kind !== 'approve') return null
  const [spent] = await asAuth((tx) => tx<{ ok: boolean }[]>`select auth_ticket_spend(${hash}, 'approve') as ok`)
  if (!spent?.ok) return null
  await sendToNew(base, t.actor_id, t.email, screen)
  return { email: t.email }
}

/**
 * The new address confirmed, pressed in a browser signed in to the account
 * the change belongs to. `session` is the id of the session that
 * pressed; the database makes the change only when it is that account's
 * and has not ended (`auth_email_confirm`, migration 316), and otherwise
 * answers `not_this_account` and leaves the link unspent, so the person
 * can sign in to the right account and press again.
 *
 * Opening the link proved the inbox and nothing about who asked: Mallory
 * asked to move her own account to Bob's address, Bob's page confirmed it
 * as it loaded, and his Google sign-in later landed in the account she
 * still held.
 *
 * A confirmation makes the change and tells the old address.
 */
export async function confirmLink(
  base: string,
  token: string,
  session: string | null,
  screen: Tongue = 'en',
): Promise<
  { kind: 'changed'; email: string; actorId: string; putOut: boolean } | { kind: 'taken' | 'gone' | 'not_this_account'; email: string }
> {
  const [r] = await asAuth(
    (tx) => tx<{ said: string; actor_id: string | null; email: string | null; old: string | null; put_out: boolean }[]>`
      select * from auth_email_confirm(${hashToken(token)}, ${session}::uuid)`,
  )
  if (r?.said === 'not_this_account') return { kind: 'not_this_account', email: '' }
  if (r?.said === 'taken') return { kind: 'taken', email: r.email ?? '' }
  if (r?.said !== 'changed' || !r.actor_id || !r.email) return { kind: 'gone', email: '' }
  const t = { actor_id: r.actor_id, email: r.email }
  const old = r.old ?? ''
  /* Whoever held the account kept it: the new address is told whose it now
     signs in to, so a letter forwarded to somebody who asked for it — "send
     me that email" — is seen by the address's owner. Not when the holder
     was put out: then the new address is sent the letter that chooses a
     password, which says it already. */
  if (!r.put_out) await tellNewAddress(base, t.actor_id, t.email, screen)
  /* A Google sign-in made under the old address goes with it: the company
     that owns that inbox owns that Google account too, and hands both to
     whoever comes next — migration 151. */
  if (old) await asAuth((tx) => tx`select auth_identity_forget(${t.actor_id}, ${old})`)
  if (old && old.toLowerCase() !== t.email.toLowerCase()) {
    /* Told after, not asked before: the new address proved itself, and the
       old one is where somebody would first notice a change they did not
       make. There is no button that puts it back — people change address
       because they left the old one, and a company's inbox stays the
       company's. */
    const language = await languageFor(t.actor_id, screen)
    const support = edition.vendor?.support ?? null
    const said = sentIn(language).emailChanged
    const w = { ...said, what: said.what(masked(t.email)), then: support ? said.thenSupport(support) : said.thenOwner }
    await send({
      to: old,
      subject: w.subject,
      ...letter([w.what, w.then], { label: w.signIn, url: `${base}/signin` }, language),
    })
  }
  return { kind: 'changed', email: t.email, actorId: t.actor_id, putOut: r.put_out }
}

/**
 * Told to the new address once it signs in to an account — a review: the confirmation letter forwarded to the person who asked for
 * the change ("send me that email") would otherwise attach the address
 * with its owner none the wiser. Names the account, and what to do.
 */
async function tellNewAddress(base: string, actorId: string, to: string, screen: Tongue): Promise<void> {
  const [who] = await asAuth((tx) => tx<{ name: string }[]>`select name from auth_nowhere(${actorId})`)
  const name = (who?.name ?? '').slice(0, 80)
  const language = await languageFor(actorId, screen)
  const support = edition.vendor?.support ?? null
  const said = sentIn(language).emailNowSignsIn
  const w = { ...said, what: said.what(name), then: support ? said.thenSupport(support) : said.thenOwner }
  await send({ to, subject: w.subject, ...letter([w.what, w.then], { label: w.signIn, url: `${base}/signin` }, language) })
}

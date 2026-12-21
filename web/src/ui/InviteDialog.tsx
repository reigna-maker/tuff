import { InviteStage } from './AddStage.jsx'
import { Fragment, useState } from 'react'
import { can, DEFAULT_SETTINGS, type InviteMade, type WorkspaceSettings } from '@tracker/shared-schema'
import { api, Refused } from '../data/api.js'
import { ON_JOINING, RIGHTS, RIGHT_LINE } from '../data/rights.js'
import { HEADS, SAYS } from '../data/words.js'
import { Icon } from './glyphs.jsx'
import { ProjectMark, markOf } from './icons.jsx'
import { Allowed } from './Allowed.jsx'
import { Dialog, type Framed, Hairline, notALogin, asTyped, findField } from './kit.jsx'
import { INVITE_DIALOG as W } from '../words/inviteDialog.js'
import { APP } from '../words/app.js'
import { edition } from '../edition.jsx'

/**
 * Inviting people.
 *
 * Who, as what, onto which projects and able to do what there — decided
 * before the invitation goes, because arriving able to do everything and
 * being cut down later leaves a window exactly long enough to use. Each
 * address gets its own invitation by email; a link handed over by hand is
 * still here, as the second way, with the same answers on it.
 *
 * It was a select reading "member", a button making a link, and the six
 * rights only when "onto a project" was chosen in a second select — and no
 * way to send anything to anybody, though the mail had been there for weeks.
 */
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Project = {
  id: string
  name: string
  icon_url?: string | null | undefined
  mark_icon?: string | null | undefined
  mark_tint?: number | null | undefined
  can?: string[] | undefined
}

/** Addresses typed, pasted as a list, or one by one, each a chip. */
export function EmailChips({
  emails,
  setEmails,
  typing,
  setTyping,
  refused = [],
  onSubmit,
  autoFocus = true,
}: {
  emails: string[]
  setEmails: (f: (had: string[]) => string[]) => void
  typing: string
  setTyping: (v: string) => void
  refused?: string[]
  onSubmit?: () => void
  autoFocus?: boolean
}) {
  const take = (raw: string) => {
    const found = raw
      .split(/[\s,;]+/)
      .map((s) => s.trim().toLowerCase())
      .filter((s) => EMAIL.test(s))
    if (found.length) setEmails((had) => [...new Set([...had, ...found])])
    return found.length > 0
  }
  return (
    <div
      className="flex min-h-11 flex-wrap items-center gap-1 rounded-[var(--r-row)] p-1 bg-sunken"
      onClick={(e) => (e.currentTarget.querySelector('input') as HTMLInputElement | null)?.focus()}
    >
      {emails.map((e) => (
        <span
          key={e}
          data-invite-email={e}
          className="flex h-8 items-center gap-1 rounded-full pr-1 pl-3 text-base text-ink"
          style={{
            background: refused.includes(e) ? 'color-mix(in oklch, var(--danger) 16%, transparent)' : 'var(--track-on)',
          }}
        >
          {e}
          <button
            type="button"
            aria-label={W.removeEmail(e)}
            onClick={() => setEmails((had) => had.filter((x) => x !== e))}
            className="flex size-6 items-center justify-center rounded-full text-ink-3"
          >
            <Icon name="close" size={10} />
          </button>
        </span>
      ))}
      <input
        inputMode="email"
        {...notALogin}
        {...asTyped}
        autoFocus={autoFocus}
        data-testid="invite-emails"
        aria-label={W.emailAddresses}
        value={typing}
        placeholder={emails.length ? '' : W.emailsExample}
        onChange={(e) => {
          const v = e.target.value
          /* A separator typed closes the address before it into a chip. */
          if (/[\s,;]$/.test(v) && take(v)) return setTyping('')
          setTyping(v)
        }}
        onPaste={(e) => {
          if (take(e.clipboardData.getData('text'))) {
            e.preventDefault()
            setTyping('')
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            if (typing.trim() && take(typing)) setTyping('')
            else if (!typing.trim()) onSubmit?.()
          }
          if (e.key === 'Backspace' && !typing && emails.length) setEmails((had) => had.slice(0, -1))
        }}
        className="h-8 min-w-[160px] flex-1 bg-transparent px-2 text-base outline-none text-ink"
      />
    </div>
  )
}

/**
 * Invitations this server could not mail, each with its own link to pass on
 * by hand. Here and on a new
 * workspace's invite step.
 */
export function HandedLinks({ handed }: { handed: { email: string; link: string }[] }) {
  const [copied, setCopied] = useState<string | null>(null)
  if (handed.length === 0) return null
  return (
    <div data-testid="invite-by-hand" className="flex flex-col gap-3 rounded-[var(--r-row)] p-3 bg-sunken">
      <div className="flex flex-col gap-1">
        <span className="text-base font-medium text-ink">{W.byHandTitle}</span>
        <span className="text-sm text-ink-3">{W.byHandHint}</span>
      </div>
      <ul className="flex flex-col gap-3">
        {handed.map((h) => (
          <li key={h.link} data-invite-by-hand={h.email} className="flex flex-col gap-1">
            <span className="text-sm font-medium text-ink-2">{h.email}</span>
            <div className="flex items-center gap-2">
              <span className="min-w-px flex-1 font-mono text-xs break-all select-all text-ink">{h.link}</span>
              <button
                type="button"
                aria-label={W.copyLinkFor(h.email)}
                onClick={() =>
                  void navigator.clipboard
                    ?.writeText(h.link)
                    .then(() => setCopied(h.link))
                    .catch(() => undefined)
                }
                className="flex h-8 shrink-0 items-center gap-2 rounded-full px-3 text-sm font-medium bg-track-on text-ink"
              >
                <Icon name={copied === h.link ? 'check' : 'copy'} size={14} />
                {W.copy}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** The link an invitation answer carries, when it carries one. */
export const linkOf = (token: string) => `${location.origin}/invite/${token}`

/** Rows of switches on the window's own ground, a line between each. */
function Rows({ children }: { children: React.ReactNode[] }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-[var(--r-row)] bg-sunken">
      {children.map((row, i) => (
        <Fragment key={i}>
          {i > 0 && <Hairline inset={16} />}
          {row}
        </Fragment>
      ))}
    </div>
  )
}

/*
 * What the owner says about the person on their page, said on the
 * invitation — `docs/specs/member-rights.md`, "Said on the invitation".
 * In the page's order, each with the words the page says it in.
 */
const WORDS = [
  'may_create_projects',
  'may_create_channels',
  'may_see_members',
  'may_see_reports',
  'may_invite_people',
  'may_connect_agents',
  'client',
] as const
type Word = (typeof WORDS)[number]

/**
 * Where the workspace's switches put a new member, word by word — what
 * the person gets when the invitation says nothing. Asked of `can()` as
 * the roster asks it about somebody whose words are all unsaid. Reports
 * follows the word about the Members screen while it has none of its own,
 * so its default is worked out from that word when there is one.
 */
export function joiningWith(settings: Record<string, unknown>, maySeeMembers?: boolean): Record<Word, boolean> {
  const at = { role: 'member' as const, settings: { ...DEFAULT_SETTINGS, ...settings } as WorkspaceSettings }
  return {
    may_create_projects: can('project.create', at),
    may_create_channels: true,
    may_see_members: can('members.read', at),
    may_see_reports: can('reports.read', { ...at, maySeeMembers: maySeeMembers ?? null }),
    may_invite_people: can('people.invite', at),
    may_connect_agents: can('agent.connect', { ...at, mayConnectAgents: false }),
    /* Nobody arrives a client unless the owner says so. */
    client: false,
  }
}

function Part({ title, hint, children }: { title: string; hint?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-1">
        <span className="text-sm font-medium text-ink-2">{title}</span>
        {hint && <span className="text-sm text-ink-3">{hint}</span>}
      </div>
      {children}
    </div>
  )
}

export function InviteDialog(props: InviteProps) {
  const f = useInvite(props)
  return (
    <Dialog title={f.title} testId={f.testId} onClose={props.onClose} footer={f.footer} stage={f.stage}>
      {f.body}
    </Dialog>
  )
}

type InviteProps = {
  projects: Project[]
  /** Projects already ticked — opened from a project's settings, that one. */
  onto?: string[]
  /** Whether the one inviting may appoint an owner — an owner. */
  owner: boolean
  onClose: () => void
  /** An invitation was made: the list of the ones out reads itself again. */
  onMade: () => void
  /** Whether the addresses' field takes the caret as it opens. */
  autoFocus?: boolean
  /**
   * The workspace's switches, given only to whoever may say what one
   * person may (`people.role`, the owner): then the window carries those
   * words too, starting where the switches put a new member. Anybody else
   * gets the window without them.
   */
  sayAbout?: Record<string, unknown> | null
}

/** What the window holds, apart from the window — also the plus's first tab. */
export function useInvite({ projects, owner, onClose, onMade, onto: from = [], autoFocus = true, sayAbout = null }: InviteProps): Framed {
  const [emails, setEmails] = useState<string[]>([])
  const [typing, setTyping] = useState('')
  const [onto, setOnto] = useState<string[]>(from)
  const [rights, setRights] = useState<string[]>([...ON_JOINING])
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState<string[] | null>(null)
  const [refused, setRefused] = useState<{ email: string; why: string; full?: boolean }[]>([])
  const [link, setLink] = useState<string | null>(null)
  /* Invitations this server could not mail, each with its own link to pass
     on by hand. */
  const [handed, setHanded] = useState<{ email: string; link: string }[]>([])
  const [find, setFind] = useState('')
  /* What the owner pressed about the person; a word not pressed is the default. */
  const [said, setSaid] = useState<Partial<Record<Word, boolean>>>({})
  const byDefault = sayAbout ? joiningWith(sayAbout, said.may_see_members) : null
  const shown = (w: Word) => said[w] ?? byDefault?.[w] ?? false

  const all = [...emails, ...(EMAIL.test(typing.trim()) ? [typing.trim().toLowerCase()] : [])]
  /* Rights past the ordinary two are given only by whoever runs every
     project named — the server asks the same. */
  const runsAll = owner || onto.every((id) => projects.find((p) => p.id === id)?.can?.includes('project.tools'))
  const ordinary = (r: string) => (ON_JOINING as readonly string[]).includes(r)
  /* A member, always: a workspace has one owner, who hands it over from
     its settings. */
  const body = () => ({
    role: 'member',
    project_ids: onto,
    // Rights are held on a project; with none named, none are sent.
    rights: onto.length === 0 ? [] : rights.filter((r) => runsAll || ordinary(r)),
    /* Only a word that differs from where the switches put them: one left
       alone, or pressed and pressed back, is null and follows the
       workspace. */
    ...(byDefault ? Object.fromEntries(WORDS.filter((w) => shown(w) !== byDefault[w]).map((w) => [w, shown(w)])) : {}),
  })

  async function send() {
    if (all.length === 0 || busy) return
    setBusy(true)
    const went: string[] = []
    const byHand: { email: string; link: string }[] = []
    const failed: { email: string; why: string; full?: boolean }[] = []
    for (const email of all) {
      try {
        const r = await api<InviteMade>('/invites', { method: 'POST', body: JSON.stringify({ ...body(), email }) })
        /* The server answers an invitation to an address with its link only
           when it cannot mail it, for the inviter to pass on. */
        if (r.token) byHand.push({ email, link: linkOf(r.token) })
        else if (r.mailed) went.push(email)
        else failed.push({ email, why: W.notMailed })
      } catch (e) {
        /* Full by its status as well as its words: the words are the
           reader's language now, and only the English says "full". */
        const why = (e as Error).message || W.notSent
        failed.push({ email, why, full: /full/i.test(why) || (e instanceof Refused && e.status === 413) })
      }
    }
    setBusy(false)
    onMade()
    setRefused(failed)
    setSent(went)
    setHanded((had) => [...had, ...byHand])
    setEmails(failed.map((f) => f.email))
    setTyping('')
  }

  async function makeLink() {
    if (busy) return
    setBusy(true)
    try {
      const r = await api<InviteMade>('/invites', { method: 'POST', body: JSON.stringify(body()) })
      setLink(`${location.origin}/invite/${r.token}`)
      onMade()
    } catch (e) {
      const why = (e as Error).message || W.linkNotMade
      setRefused([{ email: W.theLink, why, full: /full/i.test(why) || (e instanceof Refused && e.status === 413) }])
    } finally {
      setBusy(false)
    }
  }

  const done = sent !== null && refused.length === 0

  /* Drawn whole with the answers that made it, never filled in after. */
  const byHandLinks = <HandedLinks handed={handed} />
  return {
    title: W.invitePeople,
    testId: 'invite',
    /* Who is being invited, as they will be drawn, and what they will be. */
    stage: <InviteStage emails={done ? sent! : all} />,
    footer: done ? (
      <div className="flex flex-1 items-center justify-end gap-2">
        <button
          data-testid="invite-more"
          onClick={() => {
            setSent(null)
            setHanded([])
            setEmails([])
          }}
          className="h-8 px-3 text-base font-medium text-ink-2"
        >
          {W.inviteMore}
        </button>
        <button onClick={onClose} className="flex h-8 items-center rounded-full px-4 text-base font-medium bg-accent text-on-accent">
          {W.done}
        </button>
      </div>
    ) : (
      <div className="flex flex-1 items-center gap-2">
        <button
          data-testid="invite-link"
          disabled={busy}
          onClick={() => void makeLink()}
          className="flex h-8 items-center gap-2 px-3 text-base font-medium disabled:opacity-40 text-ink-2"
        >
          <Icon name="link" size={14} />
          {W.linkInstead}
        </button>
        <span className="flex-1" />
        <button
          data-testid="invite-send"
          disabled={all.length === 0 || busy}
          onClick={() => void send()}
          className="flex h-8 items-center rounded-full px-4 text-base font-medium disabled:opacity-40 bg-accent text-on-accent"
        >
          {busy ? W.sending : all.length > 1 ? W.sendMany(all.length) : W.sendOne}
        </button>
      </div>
    ),
    body: done ? (
      <div className="flex flex-col gap-4 px-4 pt-2 pb-4">
        {sent!.length > 0 && (
          <div data-invite-sent className="flex flex-col items-center gap-3 pt-2 pb-2 text-center">
            <span
              className="flex size-12 items-center justify-center rounded-full"
              style={{ background: 'color-mix(in oklch, #30d158 18%, transparent)', color: '#30d158' }}
            >
              <Icon name="check" size={20} />
            </span>
            <p className="text-md text-ink">{sent!.length === 1 ? W.sentTo(sent![0]!) : W.sentToMany(sent!.length)}</p>
            <p className="text-sm text-ink-3">{W.expires}</p>
          </div>
        )}
        {byHandLinks}
      </div>
    ) : (
      <div className="flex flex-col gap-5 px-4 pt-2 pb-4">
        {byHandLinks}
        <Part title={W.people} hint={W.peopleHint}>
          <EmailChips
            emails={emails}
            setEmails={setEmails}
            typing={typing}
            setTyping={setTyping}
            refused={refused.map((r) => r.email)}
            onSubmit={() => void send()}
            autoFocus={autoFocus}
          />
          {refused.length > 0 && (
            <ul data-testid="invite-refused" className="flex flex-col gap-1 text-sm text-danger">
              {refused.map((r) => (
                <li key={r.email}>{W.refusedLine(r.email, r.why)}</li>
              ))}
            </ul>
          )}
          {/* Full is said with the way out of it, for whoever can take it,
                where the edition has one. */}
          {owner && refused.some((r) => r.full) && edition.InviteFull && <edition.InviteFull />}
        </Part>

        <Part title={W.projects} hint={onto.length ? null : W.projectsHint}>
          {/* A workspace of forty projects is a list that scrolls in its
                own box, with a field to narrow it — not a window taller
                than the screen with its buttons under the fold. */}
          {projects.length > 8 && (
            <input
              {...findField}
              data-testid="invite-find-project"
              aria-label={W.findProject}
              placeholder={W.findProject}
              value={find}
              onChange={(e) => setFind(e.target.value)}
              className="h-8 rounded-full px-3 text-base outline-none placeholder:text-[var(--ink-3)] bg-sunken"
              style={{ color: 'var(--ink)' }}
            />
          )}
          <div className="flex max-h-[240px] flex-col overflow-y-auto rounded-[var(--r-row)] bg-sunken">
            {projects.length === 0 && <span className="px-3 py-3 text-sm text-ink-3">{W.noProjects}</span>}
            {projects
              .filter((p) => onto.includes(p.id) || !find.trim() || p.name.toLowerCase().includes(find.trim().toLowerCase()))
              .map((p) => {
                const on = onto.includes(p.id)
                return (
                  <label
                    key={p.id}
                    data-invite-project={p.name}
                    className="flex h-10 shrink-0 cursor-pointer items-center gap-3 px-3 text-base mouse:hover:bg-[var(--hover)] text-ink"
                  >
                    <ProjectMark {...markOf(p)} size={20} />
                    <span className="min-w-px flex-1 truncate">{p.name}</span>
                    {/* The connect window's round check, on the right, as the
                        add window draws a chosen project in both tabs. */}
                    <span className="grid size-5 shrink-0">
                      <input
                        type="checkbox"
                        aria-label={p.name}
                        checked={on}
                        onChange={(e) => setOnto((had) => (e.target.checked ? [...had, p.id] : had.filter((x) => x !== p.id)))}
                        className="peer [grid-area:1/1] size-5 cursor-pointer appearance-none rounded-full shadow-[inset_0_0_0_1px_var(--ink-3)] outline-none checked:bg-[var(--accent)] checked:shadow-none focus-visible:shadow-[0_0_0_2px_var(--accent)]"
                      />
                      <Icon
                        name="check"
                        size={12}
                        className="pointer-events-none [grid-area:1/1] place-self-center text-on-accent opacity-0 peer-checked:opacity-100"
                      />
                    </span>
                  </label>
                )
              })}
          </div>
        </Part>

        {onto.length > 0 && (
          <Part title={W.permissions} hint={runsAll ? null : W.permissionsHint}>
            <div data-invite-rights>
              <Rows>
                {RIGHTS.map(([right, label]) => {
                  const locked = !runsAll && !ordinary(right)
                  return (
                    <Allowed
                      key={right}
                      testId={`invite-right-${right}`}
                      label={label}
                      hint={RIGHT_LINE[right] ?? ''}
                      on={rights.includes(right) && !locked}
                      disabled={locked}
                      onChange={(on) => setRights((was) => (on ? [...was, right] : was.filter((r) => r !== right)))}
                    />
                  )
                })}
              </Rows>
            </div>
          </Part>
        )}

        {/* The person's own words, for the owner alone — the person's page's
            two groups, drawn with its rows. */}
        {byDefault && (
          <div data-invite-person className="flex flex-col gap-5">
            <Part title={APP.canCreate}>
              <Rows>
                {[
                  <Allowed
                    key="projects"
                    testId="invite-may-create-projects"
                    label={HEADS.projects}
                    hint={shown('may_create_projects') ? APP.canProjects : APP.cantProjects}
                    on={shown('may_create_projects')}
                    onChange={(on) => setSaid((s) => ({ ...s, may_create_projects: on }))}
                  />,
                  <Allowed
                    key="channels"
                    testId="invite-may-create-channels"
                    label={APP.channels}
                    hint={shown('may_create_channels') ? APP.canChannels : APP.cantChannels}
                    on={shown('may_create_channels')}
                    onChange={(on) => setSaid((s) => ({ ...s, may_create_channels: on }))}
                  />,
                ]}
              </Rows>
            </Part>
            <Part title={W.inTheWorkspace}>
              <Rows>
                {[
                  <Allowed
                    key="members"
                    testId="invite-may-see-members"
                    label={APP.membersPage}
                    hint={shown('may_see_members') ? APP.canMembers : APP.cantMembers}
                    on={shown('may_see_members')}
                    onChange={(on) => setSaid((s) => ({ ...s, may_see_members: on }))}
                  />,
                  <Allowed
                    key="reports"
                    testId="invite-may-see-reports"
                    label={APP.reportsPage}
                    hint={shown('may_see_reports') ? APP.canReports : APP.cantReports}
                    on={shown('may_see_reports')}
                    onChange={(on) => setSaid((s) => ({ ...s, may_see_reports: on }))}
                  />,
                  <Allowed
                    key="invites"
                    testId="invite-may-invite-people"
                    label={APP.invitePeople}
                    hint={shown('may_invite_people') ? APP.canInvite : APP.cantInvite}
                    on={shown('may_invite_people')}
                    onChange={(on) => setSaid((s) => ({ ...s, may_invite_people: on }))}
                  />,
                  <Allowed
                    key="agents"
                    testId="invite-may-connect-agents"
                    label={APP.connectAgents}
                    hint={shown('may_connect_agents') ? APP.canAgents : APP.cantAgents}
                    on={shown('may_connect_agents')}
                    onChange={(on) => setSaid((s) => ({ ...s, may_connect_agents: on }))}
                  />,
                  <Allowed
                    key="client"
                    testId="invite-client"
                    label={APP.client}
                    hint={shown('client') ? APP.isClient : APP.notClient}
                    on={shown('client')}
                    onChange={(on) => setSaid((s) => ({ ...s, client: on }))}
                  />,
                ]}
              </Rows>
            </Part>
          </div>
        )}

        {link && (
          <div data-testid="invite-made-link" className="flex flex-col gap-2 rounded-[var(--r-row)] p-3 bg-sunken">
            <span className="text-sm text-ink-3">{SAYS.singleUse}</span>
            <span className="font-mono text-xs break-all select-all text-ink">{link}</span>
            <button
              type="button"
              onClick={() => void navigator.clipboard?.writeText(link).catch(() => undefined)}
              className="flex h-8 items-center gap-2 self-start rounded-full px-3 text-sm font-medium bg-track-on text-ink"
            >
              <Icon name="copy" size={14} />
              {W.copy}
            </button>
          </div>
        )}
      </div>
    ),
  }
}

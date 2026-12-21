import { useEffect, useLayoutEffect, useState } from 'react'
import { edition } from '../../edition.jsx'
import { onHost } from '../../data/host.js'
import { doorsAway } from '../../data/doors.js'
import { format, parse, type Route } from '../../data/route.js'
import { known, sectionReads, warm, whenRead } from '../../data/ahead.js'
import {
  type SettingsGroup,
  type SettingsSection,
  doorSection,
  groupOf,
  sectionHere,
  sectionOpen,
  sectionsFor,
} from '../../data/settings.js'
import { HEADS, MORE } from '../../data/words.js'
import { APP as W } from '../../words/app.js'
import { SETTINGS as S } from '../../words/settings.js'
import { TOP_BAR } from '../../words/topBar.js'
import { ACCOUNT as A } from '../../words/account.jsx'
import { GITHUB } from '../../words/github.js'
import { IMPORT_FROM } from '../../words/importFrom.js'
import { WORKSPACE_EXPORT } from '../../words/workspaceMove.js'
import { WORKSPACE_SETTINGS as WS } from '../../words/workspaceSettings.js'
import { api } from '../../data/api.js'
import { Empty, Fluid, Hairline, PageTitle, Panel, SectionHeadsShown, findField } from '../kit.jsx'
import { Icon, type IconName } from '../glyphs.jsx'
import { Webhooks } from '../Admin.jsx'
import { AUDIT_PEOPLE, AuditLog, auditPath } from '../AuditLog.jsx'
import { GithubAccount, GithubSection } from '../Github.jsx'
import { SlackSection } from '../Slack.jsx'
import { ImportFrom } from '../ImportFrom.jsx'
import { WorkspaceExport } from '../WorkspaceExport.jsx'
import { Identity, Switches, Handover, DeleteWorkspace } from '../WorkspaceSettings.jsx'
import { Face, Notifications, SecondFactor, YourData, Sessions, Tokens, Tongue, pushKnown, warmPush } from '../Account.jsx'
import { LeaveWorkspace } from '../Leaving.jsx'
import { WaysIn } from '../WaysIn.jsx'
import { HostSecurity } from './hostSignIn.jsx'
import { ThemeChoice } from '../account/theme.jsx'
import { CalendarLink, CalendarLinkInSecurity } from '../account/calendarLink.jsx'
import { CALENDAR_FEED } from '../../words/calendarFeed.js'
import { type AppState } from './useAppState.js'

/**
 * Settings.
 *
 * One screen for the person's own and the workspace's, a column of
 * sections down its side and the chosen one beside it, each section an
 * address of its own. The column is grouped: your account, which everybody
 * has, and the workspace, which only somebody who may change something on
 * it is offered. Drawn the way People & Agents is — the list on the left,
 * the page beside it — and on a phone the list is a screen of its own and a
 * section opens over it, with the bar's way back.
 */

const ICON: Record<SettingsSection, IconName> = {
  profile: 'person',
  preferences: 'sliders',
  notifications: 'bell',
  calendar: 'calendar',
  security: 'lock',
  tokens: 'prompt',
  leave: 'away',
  general: 'gear',
  plan: 'chart',
  permissions: 'people',
  integrations: 'link',
  import: 'download',
  export: 'upload',
  audit: 'history',
}

/** What a section is called, in the column and over its page. */
export const sectionName = (s: SettingsSection): string => S[s]
const about = (s: SettingsSection): string => S[`${s}About`]

/* What the column's search also finds a section by: the lines on it, in
   the words the page itself uses. */
const finds = (s: SettingsSection): string[] => {
  switch (s) {
    case 'profile':
      return [A.picture, A.name, A.title, A.email, A.password, GITHUB.yours]
    case 'preferences':
      return [MORE.language, A.interfaceLanguage, S.appearance, S.theme, S.themeLight, S.themeDark]
    case 'notifications':
      return [A.chat, A.emailDigest, A.sound, A.quietHours, A.timeZone]
    case 'calendar':
      return [CALENDAR_FEED.head, 'Google Calendar', 'Apple Calendar', 'Outlook', 'iCal', '.ics']
    case 'security':
      return [MORE.twoFactor, A.waysIn, HEADS.signedIn]
    case 'tokens':
      return [HEADS.tokens, 'MCP']
    case 'leave':
      return [A.leaveWorkspace, A.yourData, A.deleteAccount]
    case 'general':
      return [WS.workspaceName, WS.handOver, WS.deleteWorkspace]
    case 'permissions':
      return [WS.creatingProjects, WS.invitingPeople, WS.editingOthers, WS.membersPage]
    case 'integrations':
      return ['GitHub', 'Slack', HEADS.webhooks]
    case 'import':
      return [IMPORT_FROM.head, 'Linear', 'Jira', 'Asana', 'ClickUp', 'Trello', 'Plane', 'Tuff']
    case 'export':
      return [WORKSPACE_EXPORT.line, '.zip']
    case 'audit':
      return [HEADS.securityLog]
    default:
      return []
  }
}

/* Folded for finding: case and accents, so "securite" finds "Sécurité". */
const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/* A section that is one part says its name once, over the page. */
const ONE_PART: ReadonlySet<SettingsSection> = new Set([
  'notifications',
  'calendar',
  'tokens',
  'plan',
  'permissions',
  'import',
  'export',
  'audit',
])

type Settings = Extract<Route, { view: 'settings' }>

export function SettingsScreen({
  me,
  setMe,
  load,
  at,
  navigate,
  replace,
  wide,
  phone,
}: Pick<AppState, 'setMe' | 'navigate' | 'replace' | 'wide' | 'phone'> & {
  me: NonNullable<AppState['me']>
  load: () => Promise<void>
  at: Settings
}) {
  const can = me.can
  const host = onHost()
  const offered = sectionsFor(can)
  /* The section the address asks for, when it is here at all; and with
     none — the screen's own address, or an old one — the profile (General
     when the domain stopped), except on a phone, where the list is the
     screen. */
  const asked = at.section && sectionHere(at.section) ? at.section : null
  const section: SettingsSection | null = asked ?? (phone ? null : doorSection(can, me.workspace))

  /* An address that is not the section's own — `/:ws/account`,
     `/:ws/settings` — settles on it with `replace`, keeping what the way
     back from GitHub, Slack, a provider or a payment put after it. Before
     the sections read the address: their own effects run after this. */
  useLayoutEffect(() => {
    /* Only while the address is Settings itself: the inbox and the search
       open over it, and settling then would put Settings back under them. */
    if (parse(location.href).view !== 'settings') return
    const target: Settings = {
      view: 'settings',
      ...(section ? { section } : {}),
      ...(section === 'audit' && at.type ? { type: at.type } : {}),
      ...(section === 'audit' && at.who ? { who: at.who } : {}),
    }
    if (new URL(format(target), location.origin).pathname !== location.pathname) replace(target, true)
  })

  /*
   * Drawn whole. A section waits
   * for what it reads, four hundred milliseconds at most, and until then
   * the one that was there stays: switching never blanks. A section whose
   * answers are known opens at once, on them.
   */
  const readsOf = (s: SettingsSection): string[] =>
    !sectionOpen(s, can) ? [] : s === 'audit' ? [auditPath(at.type, at.who), AUDIT_PEOPLE] : sectionReads(s, can)
  const pushToo = (s: SettingsSection) => s === 'notifications' && !host
  const ready = (s: SettingsSection) => readsOf(s).every((p) => known(p) !== null) && (!pushToo(s) || pushKnown())
  const [drawn, setDrawn] = useState<SettingsSection | null>(() => (section && ready(section) ? section : null))
  const showing = section && (drawn === section || ready(section)) ? section : drawn
  // biome-ignore lint/correctness/useExhaustiveDependencies: asked again for another section; what it reads is read at the time
  useEffect(() => {
    if (!section) return
    if (showing === section) {
      if (drawn !== section) setDrawn(section)
      return
    }
    let live = true
    void whenRead(readsOf(section), 400, pushToo(section) ? [warmPush()] : []).then(() => live && setDrawn(section))
    return () => {
      live = false
    }
  }, [section, showing])

  const [find, setFind] = useState('')
  const q = fold(find.trim())
  const shown = q ? offered.filter((s) => [sectionName(s), ...finds(s)].some((w) => fold(w).includes(q))) : offered
  const groups = (['account', 'workspace'] as SettingsGroup[])
    .map((g) => ({ g, rows: shown.filter((s) => groupOf(s) === g) }))
    .filter((x) => x.rows.length > 0)
  const go = (s: SettingsSection) => navigate({ view: 'settings', section: s })
  /* On a workspace's own domain, which keeps the workspace's sections shut,
     their address at usetuff.com for whoever would have them there — the
     door the workspace's menu held, under the group's heading. */
  const away = q ? null : doorsAway(me).settings
  /* The red dot of a workspace's own domain that stopped, on the section
     where it is put right — the one the bar's gear opens then. */
  const alarmOn = (s: SettingsSection) => s === 'general' && Boolean(me.workspace.domain_stopped && can.includes('workspace.domain'))
  const dot = <span data-settings-alarm role="img" aria-label={TOP_BAR.domainStopped} className="size-2 shrink-0 rounded-full bg-danger" />
  /* Read ahead under the pointer, so the section opens whole. */
  const warmOf = (s: SettingsSection) => () => {
    warm(readsOf(s))
    if (pushToo(s)) void warmPush()
  }

  const chrome = wide ? { background: 'var(--chrome)', borderRadius: 'var(--r-lift)' } : undefined

  return (
    <div className="flex h-full min-h-0" style={wide ? { gap: 'var(--lift)' } : undefined}>
      <nav
        data-settings-column
        aria-label={S.title}
        className={`relative flex w-[256px] shrink-0 flex-col max-sm:w-full ${section ? 'max-sm:hidden' : ''}`}
        style={chrome}
      >
        <div className="flex shrink-0 items-center gap-2 px-4 pt-5 pb-3 max-lg:pt-4 max-lg:pb-2">
          <PageTitle>{S.title}</PageTitle>
        </div>
        {/* Found by what a section is called and what is on it. */}
        <div className="shrink-0 px-3 pb-2 max-sm:px-[var(--gutter)]">
          <input
            {...findField}
            data-testid="find-settings"
            aria-label={S.find}
            value={find}
            onChange={(e) => setFind(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && find) {
                e.stopPropagation()
                setFind('')
              }
              if (e.key === 'Enter' && shown[0]) go(shown[0])
            }}
            placeholder={S.find}
            className="h-8 w-full rounded-full px-3 text-base outline-none placeholder:text-[var(--ink-3)] bg-track"
            style={{ color: 'var(--ink)' }}
          />
        </div>
        {phone ? (
          /* A phone's list, drawn as its own settings are: a panel a group,
             each row a screen of its own with the chevron that says so. */
          <div data-foot className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-[var(--gutter)] pt-2 pb-6">
            {groups.map(({ g, rows }) => (
              <div key={g} className="flex flex-col gap-2">
                <div className="px-4 pt-2 text-sm text-ink-3">{g === 'account' ? S.account : S.workspace}</div>
                <Panel>
                  {rows.map((s, i) => (
                    <div key={s} className="contents">
                      {i > 0 && <Hairline inset={48} />}
                      <button
                        data-row
                        data-testid={`settings-section-${s}`}
                        onClick={() => go(s)}
                        onPointerDown={warmOf(s)}
                        className="flex w-full items-center gap-3 px-4 text-left text-md text-ink"
                        style={{ height: 48 }}
                      >
                        <span className="flex size-5 items-center justify-center text-ink-2">
                          <Icon name={ICON[s]} size={18} />
                        </span>
                        <span className="min-w-px flex-1 truncate">{sectionName(s)}</span>
                        {alarmOn(s) && dot}
                        <Icon name="chevR" size={12} className="text-ink-3" />
                      </button>
                    </div>
                  ))}
                </Panel>
              </div>
            ))}
            {away && (
              <div className="flex flex-col gap-2">
                <div className="px-4 pt-2 text-sm text-ink-3">{S.workspace}</div>
                <Panel>
                  <a
                    data-row
                    data-testid="settings-away-row"
                    href={away}
                    target="_blank"
                    rel="noreferrer"
                    title={TOP_BAR.opensAt(new URL(away).host)}
                    className="flex w-full items-center gap-3 px-4 text-left text-md text-ink"
                    style={{ height: 48 }}
                  >
                    <span className="flex size-5 items-center justify-center text-ink-2">
                      <Icon name="gear" size={18} />
                    </span>
                    <span className="min-w-px flex-1 truncate">{W.workspaceSettings}</span>
                    <span className="sr-only">{TOP_BAR.opensAt(new URL(away).host)}</span>
                    <Icon name="away" size={12} className="text-ink-3" />
                  </a>
                </Panel>
              </div>
            )}
            {groups.length === 0 && !away && <Empty>{S.nothingFound}</Empty>}
          </div>
        ) : (
          <div data-fluid data-foot className="relative flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-2 pb-4">
            <Fluid />
            {groups.map(({ g, rows }, i) => (
              <div key={g} className="contents">
                <div className={`px-2 pb-1 text-sm text-ink-3 ${i > 0 ? 'pt-4' : 'pt-1'}`}>{g === 'account' ? S.account : S.workspace}</div>
                {rows.map((s) => (
                  <button
                    key={s}
                    data-row
                    data-testid={`settings-section-${s}`}
                    aria-current={s === section ? 'page' : undefined}
                    data-selected={s === section || undefined}
                    onClick={() => go(s)}
                    onPointerEnter={warmOf(s)}
                    onFocus={warmOf(s)}
                    className="flex w-full shrink-0 items-center gap-3 rounded-[var(--r-row)] px-2 text-left"
                    style={{
                      height: 'var(--nav-h)',
                      letterSpacing: 'var(--track-body)',
                      background: s === section ? 'var(--hover)' : undefined,
                    }}
                  >
                    <span className="flex size-4 shrink-0 items-center justify-center text-ink-2">
                      <Icon name={ICON[s]} size={16} />
                    </span>
                    <span className="min-w-px flex-1 truncate text-base text-ink">{sectionName(s)}</span>
                    {alarmOn(s) && dot}
                  </button>
                ))}
              </div>
            ))}
            {away && (
              <>
                <div className={`px-2 pb-1 text-sm text-ink-3 ${groups.length > 0 ? 'pt-4' : 'pt-1'}`}>{S.workspace}</div>
                <a
                  data-row
                  data-testid="settings-away-row"
                  href={away}
                  target="_blank"
                  rel="noreferrer"
                  title={TOP_BAR.opensAt(new URL(away).host)}
                  className="flex w-full shrink-0 items-center gap-3 rounded-[var(--r-row)] px-2 text-left"
                  style={{ height: 'var(--nav-h)', letterSpacing: 'var(--track-body)' }}
                >
                  <span className="flex size-4 shrink-0 items-center justify-center text-ink-2">
                    <Icon name="gear" size={16} />
                  </span>
                  <span className="min-w-px flex-1 truncate text-base text-ink">{W.workspaceSettings}</span>
                  <span className="sr-only">{TOP_BAR.opensAt(new URL(away).host)}</span>
                  <Icon name="away" size={12} className="text-ink-3" />
                </a>
              </>
            )}
            {groups.length === 0 && !away && <div className="px-2 py-2 text-base text-ink-3">{S.nothingFound}</div>}
          </div>
        )}
      </nav>
      {/* The section, at the measure the people's pages read at; its
          scrollbar's gutter kept, so a long section and a short one stand
          on the same edge. */}
      <div
        data-steady
        data-foot
        className={`min-w-0 flex-1 overflow-y-auto px-[var(--gutter)] pt-10 pb-16 max-lg:pt-5 ${section ? '' : 'max-sm:hidden'}`}
        style={chrome}
      >
        <div className="mx-auto w-full max-w-[760px]">
          {showing && (
            <div key={showing} data-whole="settings" data-section={showing}>
              <PageTitle>{sectionName(showing)}</PageTitle>
              {/* On a workspace's own domain Security holds only the way to usetuff.com, which says itself what it is. */}
              {!(showing === 'security' && host) && <p className="mt-1 px-1 text-base text-ink-3 lg:mt-2">{about(showing)}</p>}
              <SectionHeadsShown.Provider value={!(ONE_PART.has(showing) || (showing === 'security' && host))}>
                <div className="[&>section:first-of-type]:mt-6">
                  {sectionOpen(showing, can) ? (
                    <Body section={showing} me={me} setMe={setMe} load={load} at={at} navigate={navigate} replace={replace} />
                  ) : (
                    <Closed me={me} />
                  )}
                </div>
              </SectionHeadsShown.Provider>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/**
 * A workspace's section somebody followed a link to and may not open: said
 * plainly, rather than an empty page. Nobody else is offered the door.
 */
function Closed({ me }: { me: NonNullable<AppState['me']> }) {
  /* The owner on a workspace's own domain, which keeps the settings shut:
     where they are changed, and the way there. */
  const at = doorsAway(me).settings
  if (!at)
    return (
      <div data-settings-closed className="mt-6">
        <Empty>{W.ownerOnlySettings}</Empty>
      </div>
    )
  const where = new URL(at).host
  return (
    <div data-settings-closed className="mt-6">
      <Empty>
        <span className="flex flex-col items-start gap-2">
          <span>{W.settingsElsewhere(where)}</span>
          <a data-testid="settings-away" href={at} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent">
            {W.openSettingsThere(where)}
            <Icon name="away" size={12} />
          </a>
        </span>
      </Empty>
    </div>
  )
}

/** What is on each section: the parts the two settings pages had, moved and not changed. */
function Body({
  section,
  me,
  setMe,
  load,
  at,
  navigate,
  replace,
}: Pick<AppState, 'setMe' | 'navigate' | 'replace'> & {
  section: SettingsSection
  me: NonNullable<AppState['me']>
  load: () => Promise<void>
  at: Settings
}) {
  const host = onHost()
  const can = me.can
  switch (section) {
    case 'profile':
      return (
        <>
          <Face me={me} onChanged={load} />
          {/* Who you are on GitHub. The account's,
              changed at usetuff.com from a workspace's own domain. */}
          {!host && <GithubAccount />}
        </>
      )
    case 'preferences':
      return (
        <>
          <Tongue />
          <ThemeChoice />
          {edition.desktop?.here() && <edition.desktop.MacLook />}
        </>
      )
    case 'notifications':
      return <Notifications />
    case 'calendar':
      /* Your calendar by link. */
      return <CalendarLink />
    case 'security':
      /* On a workspace's own domain, what belongs to the account is changed
         at usetuff.com. */
      return host ? (
        <HostSecurity host={host} />
      ) : (
        <>
          <SecondFactor />
          {/* What else signs this account in. */}
          <WaysIn />
          <Sessions />
          {/* A link reading your work, beside who is signed in. */}
          {can.includes('calendar.feed') && <CalendarLinkInSecurity onOpen={() => navigate({ view: 'settings', section: 'calendar' })} />}
        </>
      )
    case 'tokens':
      return (
        <Tokens
          agents={can.includes('agent.use')}
          {...(can.includes('workspace.billing') ? { onSettings: () => navigate({ view: 'settings', section: 'plan' }) } : {})}
        />
      )
    case 'leave':
      return (
        <>
          {/* The narrower way out before the widest. */}
          <LeaveWorkspace
            workspace={me.workspace}
            owner={me.role === 'owner'}
            may={can.includes('workspace.leave')}
            onHandOver={can.includes('workspace.transfer') ? () => navigate({ view: 'settings', section: 'general' }) : undefined}
          />
          {/* Last, as the thing least often come here for and the one that
              cannot be undone. */}
          {!host && <YourData />}
        </>
      )
    case 'general':
      return (
        <>
          {can.includes('workspace.billing') && <Identity key={me.workspace.id} look={me.workspace} onChanged={load} />}
          {edition.Domain && can.includes('workspace.domain') && <edition.Domain look={me.workspace} onChanged={load} />}
          {/* The one way a workspace changes hands, then the one thing past
              it — closing it. The rarest things here, at the foot. */}
          {can.includes('workspace.transfer') && <Handover meId={me.actor.id} />}
          {can.includes('workspace.delete') && <DeleteWorkspace />}
        </>
      )
    case 'plan':
      return edition.Plan ? <edition.Plan /> : null
    case 'permissions':
      return (
        <Switches
          settings={me.settings as Record<string, string>}
          onChange={async (k, next) => {
            /* The switch moves first, and the shell is read again after. */
            setMe((prev) => (prev ? { ...prev, settings: { ...prev.settings, [k]: next } } : prev))
            try {
              await api('/workspace', { method: 'PATCH', body: JSON.stringify({ [k]: next }) })
            } finally {
              await load()
            }
          }}
        />
      )
    case 'integrations':
      return (
        <>
          {/* GitHub and Slack, the owner's to connect. */}
          <GithubSection />
          <SlackSection />
          <Webhooks />
        </>
      )
    case 'import':
      /* From Linear, Jira, Asana and the rest.
         The import from Basecamp, Asana or Trello's own exports is not
         offered: it has failed on every file. */
      return <ImportFrom onChanged={load} />
    case 'export':
      /* The whole workspace as one file, for another server. */
      return <WorkspaceExport />
    case 'audit':
      /* Who did what. Its filters are in the
         address and replace it: back leaves the log rather than undoing a
         filter. */
      return (
        <AuditLog
          type={at.type}
          who={at.who}
          allowed={can.includes('audit.read')}
          onNarrow={(type, who) =>
            replace({
              view: 'settings',
              section: 'audit',
              ...(type ? { type } : {}),
              ...(who ? { who } : {}),
            })
          }
        />
      )
  }
}

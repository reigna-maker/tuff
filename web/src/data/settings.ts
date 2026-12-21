import { onHost } from './host.js'
import { edition } from '../edition.jsx'

export { SETTINGS_SECTIONS, isSettingsSection, type SettingsSection } from './route.js'
import { SETTINGS_SECTIONS, type SettingsSection } from './route.js'

export type SettingsGroup = 'account' | 'workspace'

/** Which group a section is in. */
export const groupOf = (s: SettingsSection): SettingsGroup =>
  s === 'profile' || s === 'preferences' || s === 'notifications' || s === 'calendar' || s === 'security' || s === 'tokens' || s === 'leave'
    ? 'account'
    : 'workspace'

/**
 * Whether a section is here at all: this edition has it, and this address
 * does — a workspace's own domain keeps what belongs to the account at
 * usetuff.com. A section that is not here
 * is an address that settles on another, not a page that says no.
 */
export function sectionHere(s: SettingsSection): boolean {
  if (s === 'plan') return edition.Plan !== null
  /* Push and the tokens are the account's, changed at usetuff.com; and a
     calendar link, which outlives a session made on a host as a token does. */
  if (s === 'notifications' || s === 'tokens' || s === 'calendar') return !onHost()
  return true
}

/**
 * Whether this person may open it, from `/api/me`'s answers and nothing
 * else. Everybody has their own; the workspace's are the owner's — the
 * plan and the switches are `workspace.billing`, the machinery (GitHub,
 * Slack, webhooks, importing, the audit log) is `audit.read`, and the
 * export of the whole workspace is `workspace.export`, its owner's. The server
 * still decides every change.
 */
export function sectionOpen(s: SettingsSection, can: readonly string[]): boolean {
  switch (s) {
    case 'general':
      return can.includes('workspace.billing') || can.includes('workspace.transfer') || can.includes('workspace.delete')
    case 'plan':
    case 'permissions':
      return can.includes('workspace.billing')
    case 'integrations':
    case 'import':
    case 'audit':
      return can.includes('audit.read')
    /* The whole workspace leaving: its owner's alone. */
    case 'export':
      return can.includes('workspace.export')
    /* Yours, in person. */
    case 'calendar':
      return can.includes('calendar.feed')
    default:
      return true
  }
}

/** The sections this person is offered, in the column's order. */
export function sectionsFor(can: readonly string[]): SettingsSection[] {
  return SETTINGS_SECTIONS.filter((s) => sectionHere(s) && sectionOpen(s, can))
}

/**
 * Where Settings opens when nothing names a section — the gear, the
 * palette, `/:ws/settings` on a wide screen: your profile, for everybody,
 * the owner included, by decision. Or, when the
 * workspace's own domain stopped and the dot on the gear says so, General,
 * where the domain is put right.
 */
export function doorSection(can: readonly string[], look?: { domain_stopped?: boolean | undefined }): SettingsSection {
  if (look?.domain_stopped && can.includes('workspace.domain')) return 'general'
  return 'profile'
}

import { onHost } from './host.js'

/**
 * Whether somebody may open Members. The
 * screen is the fourth switch's; somebody the owner lets connect agents
 * gets it all the same, with only the Agents tab.
 */
export function membersDoor(can: readonly string[]): boolean {
  return can.includes('members.read') || can.includes('agent.connect')
}

/**
 * Whether somebody may open Reports. Its own
 * right, `reports.read`, which follows the Members screen's switch until
 * the owner says otherwise about one person. The column's row, More's row,
 * the palette and the address all ask here.
 */
export function reportsDoor(can: readonly string[]): boolean {
  return can.includes('reports.read')
}

/**
 * Whether somebody is offered the workspace's sections of Settings.
 *
 * Only somebody who may change something there: its owner — the plan, the
 * switches, its name, handing it over — or whoever reads the audit log and
 * looks after its machinery (GitHub, Slack, webhooks, importing). The same
 * answers as each section's own (`data/settings.ts`, `sectionOpen`), asked
 * of `can` from `/api/me` in one place; on a workspace's own domain, it is
 * what decides whether those sections are pointed to at usetuff.com.
 *
 * It also let in a member the switches let both start projects and invite
 * people, for importing; importing is the owner's on the server
 * (`audit.read`), and that member was shown a page with nothing on it.
 */
export function workspaceDoor(can: readonly string[]): boolean {
  return (
    can.includes('workspace.billing') ||
    can.includes('audit.read') ||
    can.includes('workspace.transfer') ||
    can.includes('workspace.delete')
  )
}

/**
 * On a workspace's own domain, the doors the host keeps shut that the
 * person's role would open at usetuff.com.
 * Each is the address
 * of the same screen at usetuff.com, or null where the door is open here
 * or would be shut there too. Decided from the server's `can_off_host`,
 * never by the page.
 */
export function doorsAway(me: { can: readonly string[]; can_off_host?: readonly string[] | undefined; workspace: { slug: string } }): {
  settings: string | null
  invite: string | null
} {
  const host = onHost()
  const off = me.can_off_host ?? []
  if (!host || off.length === 0) return { settings: null, invite: null }
  const at = (path: string) => `${host.home}/${me.workspace.slug}/${path}`
  return {
    settings: !workspaceDoor(me.can) && workspaceDoor([...me.can, ...off]) ? at('settings') : null,
    invite: inviteAway(me, `/${me.workspace.slug}/members`),
  }
}

/**
 * Inviting, where a workspace's own domain keeps it shut and the person's
 * role allows it at usetuff.com: `path` there — Members, or a project's
 * settings for its Invite someone new. Null anywhere else.
 */
export function inviteAway(me: { can: readonly string[]; can_off_host?: readonly string[] | undefined }, path: string): string | null {
  const host = onHost()
  if (!host || me.can.includes('people.invite') || !(me.can_off_host ?? []).includes('people.invite')) return null
  return `${host.home}${path}`
}

import { say } from '../data/words.js'

/** The audit log — `ui/AuditLog.tsx`. */
export const AUDIT = say('audit', 'AUDIT', {
  kind: 'Type',
  person: 'Person',
  allKinds: 'All activity',
  everyone: 'Everyone',
  formerly: (name: string) => `${name} (removed)`,
  types: {
    sign_ins: 'Sign-ins',
    people: 'People',
    rights: 'Permissions',
    settings: 'Settings',
    deletions: 'Deletions',
    integrations: 'Integrations',
  } as Record<string, string>,
  nothing: 'Nothing here yet.',
  nothingNarrowed: 'Nothing matches.',
  more: 'Show more',
  ownerOnly: 'Only the owner can read the audit log.',
  couldNotLoad: 'Couldn’t load the audit log. Try again.',
  viaAgent: 'via AI agent',
  viaGithub: 'from GitHub',

  /* The lines that are new with this log; the security log's own are in `admin.ts`. */
  removed: (who: string, them: string) => `${who} removed ${them} from the workspace`,
  rightsChanged: (who: string, them: string) => `${who} changed what ${them} can do in the workspace`,
  projectRights: (who: string, them: string, project: string) => `${who} changed what ${them} can do on ${project}`,
  addedTo: (who: string, them: string, project: string) => `${who} added ${them} to ${project}`,
  removedFrom: (who: string, them: string, project: string) => `${who} removed ${them} from ${project}`,
  left: (who: string, project: string) => `${who} left ${project}`,
  leftWorkspace: (who: string) => `${who} left the workspace`,
  switched: (who: string, what: string, to: string) => `${who} set ${what} to ${to}`,
  settingsChanged: (who: string) => `${who} changed the workspace’s settings`,
  binned: (who: string, project: string) => `${who} deleted ${project}`,
  restored: (who: string, project: string) => `${who} restored ${project}`,
  workspaceDeleted: (who: string) => `${who} deleted the workspace`,
  workspaceRestored: 'The workspace was restored',
  connected: (who: string, what: string) => `${who} connected ${what}`,
  disconnected: (who: string, what: string) => `${who} disconnected ${what}`,
  /* Compound's connector signed in as an agent. */
  linkedAs: (who: string, client: string, agent: string) => `${who} connected ${client} as ${agent}`,
  unlinkedFrom: (who: string, client: string, agent: string) => `${who} disconnected ${client} from ${agent}`,
  /* Work brought across from another product. */
  importStarted: (who: string, from: string) => `${who} started an import from ${from}`,
  importStopped: (who: string, from: string) => `${who} stopped an import from ${from}`,
  importEnded: (from: string) => `An import from ${from} finished`,
  importFailed: (from: string) => `An import from ${from} stopped`,
  webhookAdded: (who: string, host: string) => `${who} added a webhook to ${host}`,
  webhookRemoved: (who: string, host: string) => `${who} removed a webhook to ${host}`,
  aWebhook: 'a webhook',
  /* Turned off or on, or its events changed. */
  webhookOff: (who: string, host: string) => `${who} turned off a webhook to ${host}`,
  /* What happened to a webhook's Authorization header — never the header. */
  webhookKeySet: (who: string, host: string) => `${who} set the Authorization header of a webhook to ${host}`,
  webhookKeyChanged: (who: string, host: string) => `${who} replaced the Authorization header of a webhook to ${host}`,
  webhookKeyRemoved: (who: string, host: string) => `${who} removed the Authorization header of a webhook to ${host}`,
  agentReach: (who: string, what: string) => `${who} changed how ${what} is reached`,
  webhookChanged: (who: string, host: string) => `${who} changed a webhook to ${host}`,
  anAgent: 'an agent',
  someone: 'someone',
  aProject: 'a project',
})

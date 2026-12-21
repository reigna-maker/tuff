import { one, say } from '../data/words.js'

/** The shell: signing in, the screens it draws itself, a person, the inbox — `ui/App.tsx`. */
export const APP = say('app', 'APP', {
  /* Signing in. */
  codeDidNotWork: 'That code didn’t work. Try again.',
  signInExpired: 'Your sign-in expired. Sign in again.',
  wrongPassword: 'Incorrect email or password.',
  checkEmail: 'Check your email.',
  backToSignIn: 'Back to sign in',
  oneMoreStep: 'One more step.',
  signInToTuff: 'Sign in to Tuff.',
  email: 'Email',
  codeOrRecovery: 'Code from your app, or a recovery code',
  forgot: 'Forgot your password?',
  createWorkspace: 'Create a workspace',
  /* Removed from a workspace, at the sign-in that follows — `docs/specs/removing-someone.md`. */
  removedFrom: (name: string) => `You were removed from ${name}. Its data has been cleared from this device.`,
  removedFromIt: 'You were removed from the workspace. Its data has been cleared from this device.',

  /* The shell's own screens. */
  strandedOffline: 'You’re offline, and this workspace hasn’t been loaded on this device yet. Reconnect to open it.',
  workspaceSettings: 'Workspace settings',
  more: 'More',
  search: 'Search',
  /* The place, every room — not a project's tab, which is "Discussion". */
  chat: 'Chat',
  nothingHere: 'Nothing here.',
  archivedBanner: 'This project is archived and hidden from the sidebar and lists. Nothing in it was deleted.',
  sample: 'This is a sample project',
  sampleBody: 'Look around — nothing in it is real or on anyone. Delete it when you’re done.',
  deleteSample: 'Delete sample',
  projectsBody: 'A project keeps its tasks, chat, docs and announcements in one place.',
  addedYouBody: 'When someone adds you to a project, it appears here.',

  /* Members. */
  ownerOnlyMembers: 'Only the owner can see People & Agents in this workspace.',
  invitePeople: 'Invite people',
  /* The plus at the head of Members, when it does both. */
  inviteOrConnect: 'Invite people or connect an agent',
  /* The column's two groups. */
  groupPeople: 'People',
  groupAgents: 'AI Agents',
  noOneByThatName: 'No one by that name.',
  /* Lower case: what a search for an invitation without an address is matched against. */
  anyoneWithTheLinkFound: 'anyone with the link',
  anyoneWithTheLink: 'Anyone with the link',
  revoke: 'Revoke',
  /* Sending an invitation again. */
  resend: 'Resend',
  /* An invitation whose link went with the workspace's own domain. */
  sendAgain: 'Send again',
  linkStopped: 'Its link stopped working with your domain. Send it again.',
  copyNewLink: 'Copy new link',
  copyNewLinkHint: 'Makes a new link. The old one stops working.',
  newLinkCopied: 'New link copied. The old one no longer works.',
  sentAgain: 'Sent again. The old link no longer works.',
  couldntSendAgain: 'Couldn’t send it again. Try again later.',
  owner: 'Owner',
  member: 'Member',
  nProjects: (n: number) => (one(n) ? `${n} project` : `${n} projects`),
  noProjectsYet: 'no projects yet',
  until: (day: string) => `until ${day}`,
  ownerOnlySettings: 'Only the owner can change this workspace’s settings.',
  /* The owner on a workspace's own domain, which keeps these shut. */
  settingsElsewhere: (where: string) => `This workspace’s settings are changed on ${where}.`,
  openSettingsThere: (where: string) => `Open on ${where}`,

  /* One person. */
  role: (r: string | null | undefined) => r,
  joined: (day: string) => `joined ${day}`,
  removeFromWorkspace: 'Remove from the workspace',
  removeName: (name: string) => `Remove ${name}?`,
  remove: 'Remove',
  removeSays:
    'They’ll lose access to this workspace right away and come off their open tasks. Their messages, tasks and files stay. To bring them back, invite them again.',
  /* The open links somebody else made, which removal leaves standing —
     offered in the same dialog, `docs/specs/removing-someone.md`. */
  removeLinks: (n: number) => (one(n) ? 'Also revoke the open invite link' : `Also revoke ${n} open invite links`),
  removeLinksSays: 'Anyone who has an open link can still use it to join.',
  nOpen: (n: number) => `${n} open`,
  nothingOpen: 'Nothing open',
  nOverdue: (n: number) => ` · ${n} overdue`,
  couldNotAdd: 'Couldn’t add them to that project. Try again.',
  addToAProject: 'Add to a project',
  project: 'Project',
  may: 'May',
  ordinaryOnly: 'They’ll be able to create tasks and channels. Only someone who manages this project can give more.',
  adding: 'Adding…',
  addTo: (project: string | undefined) => `Add to ${project ?? 'project'}`,
  canCreate: 'Can create',
  channels: 'Channels',
  canProjects: 'Can create projects.',
  cantProjects: 'Can’t create projects.',
  canChannels: 'Can create workspace channels, and project channels where the project allows it.',
  cantChannels: 'Can’t create channels anywhere, even where a project allows it.',
  membersPage: 'People & Agents page',
  canMembers: 'Can open People & Agents, with everyone’s work, weeks and hours.',
  cantMembers: 'Can’t open People & Agents. Can still assign tasks to anyone and add them to projects.',
  reportsPage: 'Reports page',
  canReports: 'Can open Reports, with everyone’s open and late work across projects.',
  cantReports: 'Can’t open Reports.',
  canInvite: 'Can invite people to the workspace.',
  cantInvite: 'Can’t invite people to the workspace.',
  connectAgents: 'Connect agents',
  canAgents: 'Can connect AI agents to their projects.',
  cantAgents: 'Can’t connect AI agents.',
  /* Somebody the team works for, left out of Reports. */
  client: 'Client',
  isClient: 'Not shown in Reports. Can still be assigned tasks.',
  notClient: 'Shown in Reports with the team.',
  agents: 'Agents',
  agent: 'Agent',

  /* What is addressed to you: why it arrived, and when. */
  mentioned: 'mentioned you',
  assigned: 'assigned to you',
  subscribed: 'new activity',
  joinedYou: 'accepted your invitation',
  posted: 'new announcement',
  replied: 'replied in a thread',
  due: 'due',
  added: 'added you to a project',
  shared: 'shared a document with you',
  reminder: 'reminder',
  unblocked: 'ready to start',
  asked: 'asked you a question',
  /* A message you scheduled could not go. */
  unsent: 'message not sent',
  /* The deploy of a task's merged pull request failed. */
  deployFailed: 'deploy failed',
  scheduledMessages: 'Scheduled messages',
  /* A sign-in on a new device, told to the others — docs/specs/new-sign-in.md. */
  newSignIn: 'New sign-in',
  newSignInTitle: 'New sign-in to your account',
  calendarLinkMade: 'Calendar link made',
  calendarLinkStopped: 'Calendar link stopped',
  notMe: 'This wasn’t me',
  wasMe: 'It was me',
  /* The inbox's two views. */
  /* One note read, or put back to unread — docs/specs/inbox.md, "Unread again". */
  markRead: 'Mark as read',
  markUnread: 'Mark as unread',
  keepUnread: 'Keep as unread',
  allNotes: 'All',
  needsYou: 'Needs you',
  nothingNeedsYou: 'Nothing needs you',
  nothingNeedsYouHint: 'Questions from agents show up here.',
  askedBy: (who: string) => `${who} asks`,
  /* An approval. */
  asksApproval: (who: string) => `${who} asks for your approval`,
  /* What somebody did, said after their name when the note has no line of
     its own — "Emily Brooks mentioned you". */
  didMention: 'mentioned you',
  didAssign: 'assigned you',
  didPost: 'posted an announcement',
  didReply: 'replied in a thread',
  didAdd: 'added you to a project',
  didShare: 'shared a document with you',
  didAsk: 'asked you a question',
  didChange: 'made a change',
  aConversation: 'A conversation',
  saidBy: (who: string) => `${who}: `,
  justNow: 'now',
  minutesAgo: (n: number) => `${n}m ago`,
  hoursAgo: (n: number) => `${n}h ago`,
  daysAgo: (n: number) => `${n}d ago`,
})

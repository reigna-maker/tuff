import { say } from '../data/words.js'

/** Inviting people — `ui/InviteDialog.tsx`, and its address chips. */
export const INVITE_DIALOG = say('inviteDialog', 'INVITE_DIALOG', {
  removeEmail: (email: string) => `Remove ${email}`,
  emailAddresses: 'Email addresses',
  emailsExample: 'name@company.com, another@company.com',
  notMailed: 'the invitation was created, but the email wasn’t sent. Create a link for them instead.',
  notSent: 'not sent',
  theLink: 'The link',
  linkNotMade: 'couldn’t be created. Try again.',
  refusedLine: (email: string, why: string) => `${email}: ${why}`,
  invitePeople: 'Invite people',
  inviteMore: 'Invite more',
  done: 'Done',
  linkInstead: 'Create a link instead',
  sending: 'Sending…',
  sendMany: (n: number) => `Send ${n} invitations`,
  sendOne: 'Send invitation',
  sentTo: (email: string) => `Sent to ${email}.`,
  sentToMany: (n: number) => `Sent to ${n} people.`,
  expires: 'Each invitation expires after 7 days. You can cancel it in People & Agents until it’s accepted.',
  people: 'People',
  peopleHint: 'Each address gets its own email invitation, valid for 7 days.',
  projects: 'Projects',
  projectsHint: 'If you don’t choose any, they join the workspace and can be added to projects later.',
  findProject: 'Find a project',
  noProjects: 'No projects yet.',
  permissions: 'Permissions',
  permissionsHint: 'Only someone who manages these projects can give more than new tasks and channels.',
  /* The owner's words about the person, under "Can create" — the person's
     page's "People" group; "People" here is who is invited. */
  inTheWorkspace: 'In the workspace',
  copy: 'Copy',
  /* A server of one's own with no mail set up: the invitation's link is
     shown to pass on by hand. */
  byHandTitle: 'This server can’t send email',
  byHandHint: 'Copy each link and send it to that person yourself. A link works once, only with that email address, and expires in 7 days.',
  copyLinkFor: (email: string) => `Copy the link for ${email}`,
  /* The window's stage. */
  stageNobody: 'Who you invite shows here.',
  stageMany: (n: number) => `${n} people`,
})

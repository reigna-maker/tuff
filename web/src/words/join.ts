import { say } from '../data/words.js'

/** Following an invitation — `ui/Join.tsx`. */
export const JOIN = say('join', 'JOIN', {
  docTitle: 'Join — Compound',
  /* An invitation into a workspace that wears its own name. */
  docTitleIn: (workspace: string) => `Join — ${workspace}`,
  couldntJoin: 'Couldn’t join. Try again.',
  enterAll: 'Enter your name, email and password.',
  codeMismatch: 'That code didn’t match.',
  /* Signed in with an address nobody has proved yet. */
  confirmFirst: 'Confirm your email first. Open the link we sent you to choose a password, then join.',
  /* The same, on your own server with no mail set up. */
  confirmFirstNoMail:
    'Your email isn’t confirmed, and this server can’t send email yet. Ask the server’s owner to set up email, or to invite you again.',
  noLonger: 'This link is no longer valid',
  noLongerBody: 'It was already used, it expired, or it was cancelled. Ask the person who invited you for a new one.',
  theWorkspace: 'the workspace',
  alreadyIn: (where: string) => `You’re already in ${where}`,
  signedInAnd: (name: string, where: string) => `You’re signed in as ${name}, and ${where} is one of your workspaces.`,
  open: (where: string) => `Open ${where}`,
  join: (where: string) => `Join ${where}`,
  signedInAs: (name: string, email: string) => `You’re signed in as ${name} (${email}).`,
  sentTo: (email: string) => `This invitation was sent to ${email}.`,
  joining: 'Joining…',
  anotherAccount: 'Use another account',
  newOrNot: 'New to Compound? Choose a password. Already have an account? Use its email and password.',
  yourName: 'Your name',
  email: 'Email',
  code: 'Code from your app, or a recovery code',
  joinButton: 'Join',
})

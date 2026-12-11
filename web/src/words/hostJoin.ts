import { say } from '../data/words.js'

/**
 * Taking an invitation on a workspace's own domain — `ui/app/hostJoin.tsx`,
 * No
 * password anywhere: a name and an email, and a code where one is needed.
 */
export const HOST_JOIN = say('hostJoin', 'HOST_JOIN', {
  join: (where: string) => `Join ${where}`,
  yourName: 'Your name',
  email: 'Email',
  joinButton: 'Join',
  joining: 'Joining…',
  enterBoth: 'Enter your name and email.',
  enterName: 'Enter your name.',
  sentTo: (email: string) => `We sent a code to ${email}. Enter it to join. It works for ten minutes.`,
  code: 'Code from the email',
  appCode: 'Code from your app, or a recovery code',
  wrongCode: 'That code didn’t work. Check it, or ask for a new one.',
  otherAddress: 'Use another email',
  newCode: 'Send a new code',
  tooMany: 'Too many attempts. Try again in a few minutes.',
  couldntJoin: 'Couldn’t join. Try again.',
  confirmFirst: 'Confirm your email first. Open the link we sent you, then come back to this invitation.',
  noLonger: 'This invitation is no longer valid. Ask the person who invited you for a new one.',
  sameEmail: 'Already use Compound? Use the same email.',
})

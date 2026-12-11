import { say } from '../data/words.js'

/** Your own server's first opening — `ui/Setup.tsx`. */
export const SETUP = say('setup', 'SETUP', {
  docTitle: 'Set up Compound',
  step: (n: number) => `Step ${n} of 2`,

  mailTitle: 'Set up email.',
  mailIntro: 'Compound sends invitations, notifications and password reset links by email.',
  testTo: 'Send a test email to',
  test: 'Send a test email',
  testing: 'Sending…',
  testSent: 'Sent. Check that inbox.',
  testFailed: 'Couldn’t send it. Check the settings and try again.',
  continue: 'Continue',
  skip: 'Skip for now',

  skipTitle: 'Continue without email?',
  skipWont: 'Without email, Compound can’t send invitations, notifications or password reset links.',
  skipWill: 'You can still invite people: Compound shows you a link to send them yourself.',
  skipLater: 'You can set up email later in Server settings.',
  skipGo: 'Continue without email',
  back: 'Back',

  ownerTitle: 'Create your account.',
  ownerIntro: 'You’ll be the owner of this server. You can add other owners later.',
  name: 'Your name',
  email: 'Email',
  ownerEmailFixed: 'This server is set up for this email.',
  create: 'Create account',
  creating: 'Creating…',

  badLinkTitle: 'This link doesn’t work.',
  badLink: 'Use the setup link from the server’s log or from setup.sh.',
  doneTitle: 'This server is set up.',
  done: 'It already has an owner. Sign in to continue.',
  signIn: 'Sign in',
  tooMany: 'Too many attempts. Try again in a few minutes.',
  couldntReach: 'Couldn’t reach Compound. Check your connection and try again.',
})

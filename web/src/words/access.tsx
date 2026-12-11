import type { ReactNode } from 'react'
import { one, say } from '../data/words.js'

/** The ways in before the app — `ui/Access.tsx`: the password field, the wait for a link, the link's page, a forgotten password. */
export const ACCESS = say('access', 'ACCESS', {
  password: 'Password',
  hidePassword: 'Hide password',
  showPassword: 'Show password',
  longEnough: 'Long enough',
  atLeastForNew: 'At least 12 characters for a new account',
  atLeast: 'At least 12 characters',
  moreCharacters: (n: number) => `${n} more character${one(n) ? '' : 's'}`,

  weSentTo: (email: ReactNode) => <>We sent a link to {email}. Open it to confirm your email and choose a password.</>,
  linkWorks: 'The link works for 24 hours. Can’t find it? Check your spam folder, or send another.',
  openInbox: (name: string) => `Open ${name}`,
  sending: 'Sending…',
  sentSendAnotherIn: (s: number) => `Sent. Send another in ${s}s`,
  sendAnotherIn: (s: number) => `Send another in ${s}s`,
  sendAnother: 'Send another',
  couldntSend: 'Couldn’t send it. Wait a moment and try again.',

  confirmingTitle: 'Confirming your email — Compound',
  confirming: 'Confirming…',
  confirmed: 'Email confirmed.',
  changed: 'Email changed.',
  approved: 'Change approved.',
  taken: 'Email not changed.',
  gone: 'This link is no longer valid.',
  failed: 'That didn’t work.',
  saidConfirmed: 'Your email is confirmed. Sign in to continue.',
  saidChanged: (email: string) => `From now on, you sign in with ${email}, and emails from Compound go there.`,
  saidApproved: (email: string) => `We sent a link to ${email}. Open it to finish the change.`,
  saidTaken: 'That email already belongs to another account.',
  saidGoneMoving: 'It was already used or cancelled, or it’s more than a day old. Ask for a new one in Account.',
  saidGone: 'It was already used, or it’s more than a day old. Sign up again with the same email to get a new one.',
  saidFailed: 'Couldn’t reach Compound. Check your connection and open the link again.',
  openTuff: 'Open Compound',
  signIn: 'Sign in',

  /* A change of address's link, before and after the press, */
  askConfirm: 'Confirm your new email.',
  saidAskConfirm: (email: string, name: string, now: string) =>
    `${email} will be the email for your Compound account, ${name} (${now}). You’ll sign in with it from now on.`,
  /* An account whose address nobody proved: confirmed from anywhere, and
     whoever was signed in to it is signed out. */
  saidAskConfirmNew: (email: string, name: string, now: string) =>
    `${email} will be the email for the Compound account ${name} (${now}). After you confirm, everyone signed in to it is signed out, and we’ll send you a link to choose a password.`,
  saidChangedChoose: (email: string) => `We sent a link to ${email}. Open it to choose a password, then sign in with ${email}.`,
  confirm: 'Confirm',
  askApprove: 'Approve the new email.',
  saidAskApprove: (email: string, name: string, now: string) =>
    `Someone signed in to the Compound account ${name} (${now}) asked to change its email to ${email}. If you approve, we’ll send a link to that address to finish.`,
  approve: 'Approve',
  approving: 'Approving…',
  signInToConfirm: 'Sign in to confirm.',
  saidSignInToConfirm: (email: string, name: string, now: string) =>
    `This link changes the email of the Compound account ${name} (${now}) to ${email}. To confirm, sign in to that account.`,
  saidOtherAccount: (email: string, name: string, now: string) =>
    `You’re signed in to a different account. This link changes the email of the Compound account ${name} (${now}) to ${email}. To confirm, sign in to that account.`,
  signInToAnother: 'Sign in to another account',
  ignoreIfNotYou: 'If you didn’t ask for this change, ignore the email. Nothing will change.',

  withGoogle: 'Continue with Google',
  withApple: 'Continue with Apple',
  withGithub: 'Continue with GitHub',
  /* A server's own provider, by its `OIDC_NAME` or "SSO". */
  withOwn: (name: string) => `Continue with ${name}`,
  orWithEmail: 'or with email',
  troubleConflict:
    'An account with that email already exists, and the provider didn’t confirm it’s yours. Sign in with your password instead.',
  troubleGithub: 'An account with that email already exists. Sign in the way you usually do.',
  troubleNoEmail: 'Your GitHub account has no verified email. Add one on GitHub, or sign up with your email.',
  troubleUnreachable: (name: string) => `Couldn’t reach ${name}. Try again in a few minutes.`,
  troubleNoAddress: (name: string) => `Your ${name} account has no email address. Ask whoever manages it to add one.`,
  troubleExpired: 'That took too long. Try again.',
  troubleOff: 'This sign-in method isn’t set up.',
  troubleFailed: 'Couldn’t sign you in. Try again, or sign in with your email.',
  closedTitle: 'Sign-up is closed.',
  troubleClosed: 'Sign-up is closed on this server. Ask someone here for an invitation.',
  /* A link handed over by hand, followed with a provider's account at
     another address. */
  troubleElsewhere:
    'This invitation is for a different email address. Continue with the account for that address, or sign up with it below.',

  forgotTitle: 'Forgot your password — Compound',
  forgot: 'Forgot your password?',
  forgotSent: (email: string) => `If there’s an account for ${email}, we sent a link to set a new password. It works for an hour.`,
  forgotAsk: 'Enter your email and we’ll send you a link to set a new password.',
  email: 'Email',
  sendLink: 'Send link',
  /* Your own server with no mail set up. */
  forgotNoMail:
    'This server can’t send email yet, so it can’t send you a link to reset your password. Ask the server’s owner to set up email in Server settings.',
  unconfirmedTitle: 'Your email isn’t confirmed.',
  unconfirmedNoMail:
    'This server can’t send email yet, so it can’t send you the link to confirm it. Ask the server’s owner to set up email, or to invite you again.',
  backToSignIn: 'Back to sign in',

  resetTitle: 'Set a new password — Compound',
  reset: 'Set a new password.',
  resetDone: 'Password changed. Every device that was signed in with the old password has been signed out.',
  resetGone: (askAgain: ReactNode) => <>This link was already used or has expired. {askAgain}.</>,
  askNew: 'Ask for a new one',
  newPassword: 'New password',
  couldntSet: 'Couldn’t set the password. Try again.',
  setPassword: 'Set password',

  /* The first password, chosen from the sign-up letter — or from an old
     confirmation link, which took the one the account held. */
  chooseTitle: 'Choose a password — Compound',
  choose: 'Choose a password.',
  saidChoose: 'Choose a password to finish signing up. You’ll use it with your email to sign in.',
  chooseDone: 'Password set. Sign in to continue.',
})

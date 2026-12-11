import type { ReactNode } from 'react'
import { say } from '../data/words.js'

/** Signing up — `ui/SignUp.tsx`. */
export const SIGN_UP = say('signUp', 'SIGN_UP', {
  docTitle: 'Get started — Compound',
  tooMany: 'Too many attempts. Wait a few minutes and try again.',
  couldntCreate: 'Couldn’t create your account. Check the fields and try again.',
  couldntReach: 'Couldn’t reach Compound. Check your connection and try again.',
  checkEmail: 'Check your email.',
  differentEmail: 'Use a different email',
  start: 'Start a workspace.',
  yourName: 'Your name',
  email: 'Email',
  notAnEmail: 'That doesn’t look like an email address.',
  creating: 'Sending…',
  create: 'Continue',
  accept: (terms: ReactNode, privacy: ReactNode) => (
    <>
      We’ll email you a link to confirm your email and choose a password. By continuing, you accept the {terms} and the {privacy}.
    </>
  ),
  terms: 'terms',
  privacy: 'privacy policy',
  haveAccount: 'Already have an account?',
  signIn: 'Sign in',
  /* A server of one's own with no mail set up. */
  noMailTitle: 'Email isn’t set up.',
  noMail: 'This server can’t send email yet, so it can’t send the link you need to sign up. Ask someone here to invite you.',
  /* A server of one's own with sign-up closed. */
  closedTitle: 'Sign-up is closed.',
  closed: 'This server only lets people in by invitation. Ask someone here to invite you.',
})

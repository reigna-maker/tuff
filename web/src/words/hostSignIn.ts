import { say } from '../data/words.js'

/** Signing in on a workspace's own domain — `ui/app/hostSignIn.tsx`. */
export const HOST_SIGN_IN = say('hostSignIn', 'HOST_SIGN_IN', {
  signInTo: (name: string) => `Sign in to ${name}`,
  email: 'Email',
  sendCode: 'Email me a code',
  sentTo: (email: string) => `We sent a code to ${email}. It works for ten minutes.`,
  noCode: 'No email? Check the address, or ask the person who invited you to add it.',
  code: 'Code from the email',
  signIn: 'Sign in',
  otherAddress: 'Use another email',
  newCode: 'Send a new code',
  appCode: 'Code from your app, or a recovery code',
  wrongCode: 'That code didn’t work. Check it, or ask for a new one.',
  tooMany: 'Too many attempts. Try again in a few minutes.',
  couldNotSend: 'Couldn’t send the code. Try again.',
  tuffAccount: 'Use your Compound account',
  notIn: (name: string) => `This account isn’t in ${name}.`,
  providerFailed: 'Signing in that way didn’t work here. Use a code from your email instead.',
  expired: 'Your sign-in expired. Sign in again.',
  security: 'Sign-in and security',
  securityHint: 'Your password, two-factor authentication, devices and connected apps are changed on Compound.',
  openTuff: 'Open',
})

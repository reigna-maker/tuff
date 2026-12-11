import type { ReactNode } from 'react'
import { say } from '../data/words.js'

/** Connecting an agent — `ui/Connect.tsx`. */
export const CONNECT = say('connect', 'CONNECT', {
  docTitle: 'Connect an agent — Compound',
  badLink: 'This connection link isn’t valid. Start again from your agent.',
  didntWork: 'That didn’t work. Try again.',
  connectAnAgent: 'Connect an agent',
  signInFirst: 'Sign in to Compound first, then you’ll come back here to allow it.',
  signIn: 'Sign in',
  connectNamed: (agent: string) => `Connect ${agent}`,
  wants: (agent: ReactNode) => <>{agent} wants to work in Compound as you.</>,
  goesTo: (host: ReactNode) => <>Allowing sends you to {host}. If you don’t know that address, cancel.</>,
  workspace: 'Workspace',
  canChange: 'It can read and change your projects, tasks, docs and chat, the way you can.',
  cantDelete: 'It can’t delete anything or change the workspace’s settings.',
  underYourName: 'What it does shows under your name. Disconnect it any time under Tokens in your account.',
  /* Signing in as an agent. */
  signInAs: 'Sign in as',
  you: (name: string) => `${name} (you)`,
  wantsAs: (client: ReactNode, agent: ReactNode) => (
    <>
      {client} wants to work in Compound as {agent}.
    </>
  ),
  agentCanChange: (agent: string) => `It works only in ${agent}’s projects, with ${agent}’s rights.`,
  agentUnderName: (agent: string) =>
    `What it does shows under ${agent}’s name. Disconnect it any time on ${agent}’s page in People & Agents.`,
  /* Read only or full access. */
  access: 'Access',
  fullAccess: 'Full access',
  readOnly: 'Read only',
  canOnlyRead: 'It can read your projects, tasks, docs and chat, the way you can. It can’t change anything.',
  agentCanRead: (agent: string) => `It reads only in ${agent}’s projects. It can’t change anything.`,
  agentOnlyReads: (agent: string) => `${agent} can only read. Whoever connected it can change that on its page.`,
  allow: 'Allow',
  cancel: 'Cancel',
})

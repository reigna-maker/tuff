import type * as en from '../connect.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const CONNECT: Words<typeof en.CONNECT> = {
  docTitle: '连接智能体 — Compound',
  badLink: '此连接链接无效。请从你的智能体重新开始。',
  didntWork: '没有成功，请重试。',
  connectAnAgent: '连接智能体',
  signInFirst: '请先登录 Compound，之后会回到这里进行授权。',
  signIn: '登录',
  connectNamed: (agent: string) => `连接 ${agent}`,
  wants: (agent: ReactNode) => <>{agent} 想以你的身份在 Compound 中工作。</>,
  goesTo: (host: ReactNode) => <>如果你允许，将跳转到 {host}。如果你不认识这个地址，请取消。</>,
  workspace: '工作区',
  canChange: '它可以像你一样查看和更改你的项目、任务、文档和聊天。',
  cantDelete: '它不能删除任何内容，也不能更改工作区设置。',
  underYourName: '它做的事会显示你的名字。你可以随时在账号的“令牌”中断开它。',
  signInAs: '登录身份',
  you: (name: string) => `${name}（你）`,
  wantsAs: (client: ReactNode, agent: ReactNode) => (
    <>
      {client} 想以 {agent} 的身份在 Compound 中工作。
    </>
  ),
  agentCanChange: (agent: string) => `它只在 ${agent} 的项目中工作，使用 ${agent} 的权限。`,
  agentUnderName: (agent: string) => `它做的事会显示 ${agent} 的名字。你可以随时在“成员与智能体”中 ${agent} 的页面上断开它。`,
  access: '权限',
  fullAccess: '完全权限',
  readOnly: '只读',
  canOnlyRead: '它可以像你一样查看你的项目、任务、文档和聊天，但不能更改任何内容。',
  agentCanRead: (agent: string) => `它只能查看 ${agent} 的项目，不能更改任何内容。`,
  agentOnlyReads: (agent: string) => `${agent} 只能查看。连接它的人可以在它的页面上更改。`,
  allow: '允许',
  cancel: '取消',
}

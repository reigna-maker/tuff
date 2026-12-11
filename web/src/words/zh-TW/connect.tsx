import type * as en from '../connect.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const CONNECT: Words<typeof en.CONNECT> = {
  docTitle: '連結代理程式 — Compound',
  badLink: '這個連結無效。請從你的代理程式重新開始。',
  didntWork: '沒有成功，請再試一次。',
  connectAnAgent: '連結代理程式',
  signInFirst: '請先登入 Compound，之後會回到這裡讓你允許存取。',
  signIn: '登入',
  connectNamed: (agent: string) => `連結 ${agent}`,
  wants: (agent: ReactNode) => <>{agent} 想以你的身分在 Compound 中工作。</>,
  goesTo: (host: ReactNode) => <>允許後會前往 {host}。如果你不認得這個網址，請取消。</>,
  workspace: '工作區',
  canChange: '它可以像你一樣讀取和變更你的專案、任務、文件和聊天。',
  cantDelete: '它無法刪除任何內容，也無法變更工作區設定。',
  underYourName: '它做的事會顯示你的名字。你隨時可以在帳號的「權杖」中中斷它的連結。',
  signInAs: '登入身分',
  you: (name: string) => `${name}（你）`,
  wantsAs: (client: ReactNode, agent: ReactNode) => (
    <>
      {client} 想以 {agent} 的身分在 Compound 中工作。
    </>
  ),
  agentCanChange: (agent: string) => `它只會在 ${agent} 的專案中工作，並使用 ${agent} 的權限。`,
  agentUnderName: (agent: string) => `它做的事會顯示 ${agent} 的名字。你隨時可以在「成員與代理程式」中 ${agent} 的頁面上中斷它的連結。`,
  access: '存取權',
  fullAccess: '完整存取權',
  readOnly: '唯讀',
  canOnlyRead: '它可以像你一樣讀取你的專案、任務、文件和聊天，但無法變更任何內容。',
  agentCanRead: (agent: string) => `它只能讀取 ${agent} 的專案，無法變更任何內容。`,
  agentOnlyReads: (agent: string) => `${agent} 只能讀取。連結它的人可以在它的頁面上變更這項設定。`,
  allow: '允許',
  cancel: '取消',
}

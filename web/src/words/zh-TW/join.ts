import type * as en from '../join.js'
import type { Words } from '../../data/words.js'

export const JOIN: Words<typeof en.JOIN> = {
  docTitle: '加入 — Compound',
  docTitleIn: (workspace: string) => `加入 — ${workspace}`,
  couldntJoin: '無法加入，請再試一次。',
  enterAll: '請輸入你的名字、電子郵件和密碼。',
  codeMismatch: '驗證碼不符。',
  confirmFirst: '請先確認你的電子郵件。開啟我們傳給你的連結設定密碼，然後再加入。',
  confirmFirstNoMail: '你的電子郵件尚未確認，而這部伺服器目前還無法寄送電子郵件。請伺服器擁有者設定電子郵件，或重新邀請你。',
  noLonger: '這個連結已失效',
  noLongerBody: '它已被使用、已過期或已取消。請向邀請你的人索取新的連結。',
  theWorkspace: '這個工作區',
  alreadyIn: (where: string) => `你已經在 ${where} 中`,
  signedInAnd: (name: string, where: string) => `你目前以 ${name} 的身分登入，${where} 是你的工作區之一。`,
  open: (where: string) => `開啟 ${where}`,
  join: (where: string) => `加入 ${where}`,
  signedInAs: (name: string, email: string) => `你目前以 ${name}（${email}）的身分登入。`,
  sentTo: (email: string) => `這個邀請是傳送給 ${email} 的。`,
  joining: '正在加入…',
  anotherAccount: '使用其他帳號',
  newOrNot: '第一次使用 Compound？請設定密碼。已經有帳號了？請使用該帳號的電子郵件和密碼。',
  yourName: '你的名字',
  email: '電子郵件',
  code: '驗證器應用程式中的驗證碼或復原碼',
  joinButton: '加入',
}

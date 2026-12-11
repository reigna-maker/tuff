import type * as en from '../join.js'
import type { Words } from '../../data/words.js'

export const JOIN: Words<typeof en.JOIN> = {
  docTitle: '加入 — Compound',
  docTitleIn: (workspace: string) => `加入 — ${workspace}`,
  couldntJoin: '无法加入，请重试。',
  enterAll: '请输入你的名字、邮箱和密码。',
  codeMismatch: '验证码不匹配。',
  confirmFirst: '请先确认你的邮箱。打开我们发给你的链接设置密码，然后再加入。',
  confirmFirstNoMail: '你的邮箱尚未确认，而此服务器暂时无法发送邮件。请让服务器所有者设置邮件，或重新邀请你。',
  noLonger: '此链接已失效',
  noLongerBody: '它已被使用、已过期或已被取消。请向邀请你的人要一个新的。',
  theWorkspace: '该工作区',
  alreadyIn: (where: string) => `你已经在 ${where} 中`,
  signedInAnd: (name: string, where: string) => `你已登录为 ${name}，${where} 是你的工作区之一。`,
  open: (where: string) => `打开 ${where}`,
  join: (where: string) => `加入 ${where}`,
  signedInAs: (name: string, email: string) => `你已登录为 ${name}（${email}）。`,
  sentTo: (email: string) => `此邀请已发送至 ${email}。`,
  joining: '正在加入…',
  anotherAccount: '使用其他账号',
  newOrNot: '第一次使用 Compound？请设置密码。已有账号？请使用该账号的邮箱和密码。',
  yourName: '你的名字',
  email: '邮箱',
  code: '验证器应用中的验证码或恢复码',
  joinButton: '加入',
}

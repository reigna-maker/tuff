import type * as en from '../signUp.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const SIGN_UP: Words<typeof en.SIGN_UP> = {
  docTitle: '开始使用 — Compound',
  tooMany: '尝试次数过多，请等几分钟后重试。',
  couldntCreate: '无法创建账号。请检查各项后重试。',
  couldntReach: '无法连接到 Compound。请检查网络连接后重试。',
  checkEmail: '请查收你的邮件。',
  differentEmail: '使用其他邮箱',
  start: '创建一个工作区。',
  yourName: '你的名字',
  email: '邮箱',
  notAnEmail: '这看起来不是一个邮箱地址。',
  creating: '正在发送…',
  create: '继续',
  accept: (terms: ReactNode, privacy: ReactNode) => (
    <>
      我们会发送一个链接，用于确认你的邮箱并设置密码。继续即表示你同意{terms}和{privacy}。
    </>
  ),
  terms: '使用条款',
  privacy: '隐私政策',
  haveAccount: '已有账号？',
  signIn: '登录',
  noMailTitle: '邮件尚未设置。',
  noMail: '此服务器暂时无法发送邮件，所以无法向你发送注册所需的链接。请让这里的人邀请你。',
  closedTitle: '注册已关闭。',
  closed: '此服务器只能通过邀请加入。请让这里的人邀请你。',
}

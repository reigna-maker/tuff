import type * as en from '../hostJoin.js'
import type { Words } from '../../data/words.js'

export const HOST_JOIN: Words<typeof en.HOST_JOIN> = {
  join: (where: string) => `加入 ${where}`,
  yourName: '你的名字',
  email: '邮箱',
  joinButton: '加入',
  joining: '正在加入…',
  enterBoth: '请输入你的名字和邮箱。',
  enterName: '请输入你的名字。',
  sentTo: (email: string) => `我们已向 ${email} 发送验证码。输入验证码即可加入，10 分钟内有效。`,
  code: '邮件中的验证码',
  appCode: '验证器应用中的验证码或恢复码',
  wrongCode: '验证码无效。请检查后重试，或重新获取。',
  otherAddress: '使用其他邮箱',
  newCode: '重新发送验证码',
  tooMany: '尝试次数过多，请几分钟后重试。',
  couldntJoin: '无法加入，请重试。',
  confirmFirst: '请先确认你的邮箱。打开我们发给你的链接，然后回到这个邀请。',
  noLonger: '此邀请已失效。请向邀请你的人要一个新的。',
  sameEmail: '已经在用 Compound？请使用同一个邮箱。',
}

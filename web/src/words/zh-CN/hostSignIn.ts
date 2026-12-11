import type * as en from '../hostSignIn.js'
import type { Words } from '../../data/words.js'

export const HOST_SIGN_IN: Words<typeof en.HOST_SIGN_IN> = {
  signInTo: (name: string) => `登录 ${name}`,
  email: '邮箱',
  sendCode: '通过邮件发送验证码',
  sentTo: (email: string) => `我们已向 ${email} 发送验证码，10 分钟内有效。`,
  noCode: '没收到？请检查邮箱地址，或请邀请你的人添加这个地址。',
  code: '邮件中的验证码',
  signIn: '登录',
  otherAddress: '使用其他邮箱',
  newCode: '重新发送验证码',
  appCode: '验证器应用中的验证码或恢复码',
  wrongCode: '验证码无效。请检查后重试，或重新获取。',
  tooMany: '尝试次数过多，请几分钟后重试。',
  couldNotSend: '无法发送验证码，请重试。',
  tuffAccount: '使用你的 Compound 账号',
  notIn: (name: string) => `此账号不在 ${name} 中。`,
  providerFailed: '这种登录方式在这里不可用。请使用邮件验证码登录。',
  expired: '你的登录已过期，请重新登录。',
  security: '登录与安全',
  securityHint: '你的密码、双重验证、设备和已连接的应用都在 Compound 中更改。',
  openTuff: '打开',
}

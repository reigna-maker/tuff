import type * as en from '../hostSignIn.js'
import type { Words } from '../../data/words.js'

export const HOST_SIGN_IN: Words<typeof en.HOST_SIGN_IN> = {
  signInTo: (name: string) => `登入 ${name}`,
  email: '電子郵件',
  sendCode: '用電子郵件傳送驗證碼',
  sentTo: (email: string) => `我們已將驗證碼傳送到 ${email}，10 分鐘內有效。`,
  noCode: '沒收到？請檢查電子郵件地址，或請邀請你的人加入這個地址。',
  code: '電子郵件中的驗證碼',
  signIn: '登入',
  otherAddress: '使用其他電子郵件',
  newCode: '重新傳送驗證碼',
  appCode: '驗證器應用程式中的驗證碼或復原碼',
  wrongCode: '驗證碼無效。請檢查後再試一次，或重新取得。',
  tooMany: '嘗試次數過多，請幾分鐘後再試一次。',
  couldNotSend: '無法傳送驗證碼，請再試一次。',
  tuffAccount: '使用你的 Compound 帳號',
  notIn: (name: string) => `這個帳號不在 ${name} 中。`,
  providerFailed: '這裡無法使用這種登入方式。請改用電子郵件中的驗證碼。',
  expired: '你的登入已過期，請重新登入。',
  security: '登入與安全性',
  securityHint: '你的密碼、雙重驗證、裝置和已連結的應用程式都在 Compound 上變更。',
  openTuff: '開啟',
}

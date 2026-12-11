import type * as en from '../hostJoin.js'
import type { Words } from '../../data/words.js'

export const HOST_JOIN: Words<typeof en.HOST_JOIN> = {
  join: (where: string) => `加入 ${where}`,
  yourName: '你的名字',
  email: '電子郵件',
  joinButton: '加入',
  joining: '正在加入…',
  enterBoth: '請輸入你的名字和電子郵件。',
  enterName: '請輸入你的名字。',
  sentTo: (email: string) => `我們已將驗證碼傳送到 ${email}。輸入驗證碼即可加入，10 分鐘內有效。`,
  code: '電子郵件中的驗證碼',
  appCode: '驗證器應用程式中的驗證碼或復原碼',
  wrongCode: '驗證碼無效。請檢查後再試一次，或重新取得。',
  otherAddress: '使用其他電子郵件',
  newCode: '重新傳送驗證碼',
  tooMany: '嘗試次數過多，請幾分鐘後再試一次。',
  couldntJoin: '無法加入，請再試一次。',
  confirmFirst: '請先確認你的電子郵件。開啟我們傳給你的連結，再回到這個邀請。',
  noLonger: '這個邀請已失效。請向邀請你的人索取新的邀請。',
  sameEmail: '已經在使用 Compound？請使用同一個電子郵件。',
}

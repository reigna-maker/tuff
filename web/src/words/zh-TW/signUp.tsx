import type * as en from '../signUp.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const SIGN_UP: Words<typeof en.SIGN_UP> = {
  docTitle: '開始使用 — Compound',
  tooMany: '嘗試次數過多，請等幾分鐘後再試一次。',
  couldntCreate: '無法建立你的帳號。請檢查各欄位後再試一次。',
  couldntReach: '無法連線到 Compound。請檢查網路連線後再試一次。',
  checkEmail: '請查看你的電子郵件。',
  differentEmail: '使用其他電子郵件',
  start: '建立工作區。',
  yourName: '你的名字',
  email: '電子郵件',
  notAnEmail: '這看起來不像電子郵件地址。',
  creating: '正在傳送…',
  create: '繼續',
  accept: (terms: ReactNode, privacy: ReactNode) => (
    <>
      我們會寄一個連結給你，用來確認你的電子郵件並設定密碼。繼續即表示你同意{terms}和{privacy}。
    </>
  ),
  terms: '服務條款',
  privacy: '隱私權政策',
  haveAccount: '已經有帳號了？',
  signIn: '登入',
  noMailTitle: '尚未設定電子郵件。',
  noMail: '這部伺服器目前還無法寄送電子郵件，所以無法傳送註冊所需的連結。請這裡的人邀請你。',
  closedTitle: '已關閉註冊。',
  closed: '這部伺服器只能透過邀請加入。請這裡的人邀請你。',
}

import type * as en from '../publicBoard.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_BOARD: Words<typeof en.PUBLIC_BOARD> = {
  notSharedTitle: '未共用 — Tuff',
  notShared: '這個看板未共用。',
  notSharedBody: '連結可能已關閉，或專案已封存或刪除。',
  lockedTitle: '需要密碼 — Tuff',
  locked: '輸入密碼',
  lockedBody: '請向傳送這個連結的人索取密碼。',
  password: '密碼',
  unlock: '查看看板',
  wrongPassword: '密碼錯誤。',
  tooMany: '嘗試次數過多，請稍後再試。',
  couldntLoad: '無法載入看板，請再試一次。',
  viewOnly: '僅供檢視',
  steps: '步驟',
  close: '關閉',
  taskGone: '這個任務已不在看板上。',
}

export const BOARD_SHARING: Words<typeof en.BOARD_SHARING> = {
  head: '將看板發布到網路',
  on: '將看板發布到網路',
  hint: '任何拿到連結的人不必登入就能查看看板並開啟任務，但無法做任何變更。',
  managersOnly: '只有管理這個專案的人可以變更這項設定。',
  archived: '取消封存專案後才能發布看板。',
  link: '連結',
  copy: '複製',
  copied: '已複製',
  open: '開啟',
  password: '密碼',
  noPassword: '無。任何拿到連結的人都能查看看板。',
  hasPassword: '已設定。看板會先要求輸入密碼。',
  setPassword: '設定密碼',
  change: '變更',
  remove: '移除',
  newPassword: '新密碼',
  save: '儲存',
  cancel: '取消',
  tooShort: '至少使用 8 個字元。',
  couldntSave: '無法儲存，請再試一次。',
  shared: '看板已發布到網路',
}

import type * as en from '../publicDoc.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_DOC: Words<typeof en.PUBLIC_DOC> = {
  theme: '主題',
  system: '跟隨系統',
  light: '淺色',
  dark: '深色',
  notSharedTitle: '未共用 — Compound',
  notShared: '這份文件未共用。',
  notSharedBody: '連結可能已關閉，或文件已刪除。',
  updated: (date: string) => `更新於 ${date}`,
  madeWith: '使用 Compound 製作',
}

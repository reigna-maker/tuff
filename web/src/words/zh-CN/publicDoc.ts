import type * as en from '../publicDoc.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_DOC: Words<typeof en.PUBLIC_DOC> = {
  theme: '主题',
  system: '跟随系统',
  light: '浅色',
  dark: '深色',
  notSharedTitle: '未共享 — Compound',
  notShared: '此文档未共享。',
  notSharedBody: '链接可能已关闭，或文档已被删除。',
  updated: (date: string) => `更新于 ${date}`,
  madeWith: '使用 Compound 制作',
}

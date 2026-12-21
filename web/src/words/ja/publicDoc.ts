import type * as en from '../publicDoc.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_DOC: Words<typeof en.PUBLIC_DOC> = {
  theme: 'テーマ',
  system: 'システム設定に合わせる',
  light: 'ライト',
  dark: 'ダーク',
  notSharedTitle: '共有されていません — Tuff',
  notShared: 'このドキュメントは共有されていません。',
  notSharedBody: 'リンクがオフにされたか、ドキュメントが削除された可能性があります。',
  updated: (date: string) => `${date}に更新`,
  madeWith: 'Tuffで作成',
}

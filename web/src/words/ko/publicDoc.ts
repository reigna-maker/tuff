import type * as en from '../publicDoc.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_DOC: Words<typeof en.PUBLIC_DOC> = {
  theme: '테마',
  system: '시스템',
  light: '라이트',
  dark: '다크',
  notSharedTitle: '공유되지 않음 — Compound',
  notShared: '공유되지 않은 문서예요.',
  notSharedBody: '링크가 꺼졌거나 문서가 삭제되었을 수 있어요.',
  updated: (date: string) => `${date} 업데이트됨`,
  madeWith: 'Compound로 만듦',
}

import type * as en from '../publicDoc.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_DOC: Words<typeof en.PUBLIC_DOC> = {
  theme: 'Թեմա',
  system: 'Ինչպես համակարգում',
  light: 'Բաց',
  dark: 'Մուգ',
  notSharedTitle: 'Կիսված չէ — Compound',
  notShared: 'Այս փաստաթուղթը կիսված չէ։',
  notSharedBody: 'Հնարավոր է՝ հղումն անջատվել է, կամ փաստաթուղթը ջնջվել է։',
  updated: (date: string) => `Թարմացվել է՝ ${date}`,
  madeWith: 'Ստեղծված է Compound-ով',
}

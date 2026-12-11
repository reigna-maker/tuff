import { say } from '../data/words.js'

/** A document shared to the web — `ui/PublicDoc.tsx`. */
export const PUBLIC_DOC = say('publicDoc', 'PUBLIC_DOC', {
  theme: 'Theme',
  system: 'System',
  light: 'Light',
  dark: 'Dark',
  notSharedTitle: 'Not shared — Compound',
  notShared: 'This document isn’t shared.',
  notSharedBody: 'The link may have been turned off, or the document deleted.',
  updated: (date: string) => `Updated ${date}`,
  madeWith: 'Made with Compound',
})

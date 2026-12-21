import type * as en from '../timeline.js'
import type { Words } from '../../data/words.js'

export const TIMELINE: Words<typeof en.TIMELINE> = {
  timeline: 'टाइमलाइन',
  scale: 'पैमाना',
  weeks: 'हफ़्ते',
  months: 'महीने',
  today: 'आज',
  namesWidth: 'टास्क के नामों की चौड़ाई',
  fold: (list: string) => `${list} समेटें`,
  unfold: (list: string) => `${list} फैलाएं`,
  span: (title: string, from: string, to: string) => `${title}, ${from} से ${to} तक`,
  clearDates: 'तारीखें हटाएं',
  showDates: (day: string) => `तारीखें दिखाएं · ${day}`,
  dueOnly: (title: string, day: string) => `${title}, नियत तारीख ${day}`,
  startOnly: (title: string, day: string) => `${title}, शुरुआत ${day}`,
}

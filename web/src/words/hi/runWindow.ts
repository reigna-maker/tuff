import type * as en from '../runWindow.js'
import type { Words } from '../../data/words.js'
import { one } from './grammar.js'

export const RUN_WINDOW: Words<typeof en.RUN_WINDOW> = {
  open: (name: string) => `${name} का रन खोलें`,
  title: (name: string) => `${name} का रन`,
  close: 'बंद करें',
  passedBy: (name: string) => `${name} ने इसकी सूची में डाला`,
  unblockedBy: (name: string) => `${name} ने रुकावट हटाई`,
  messageFrom: (name: string) => `${name} का मैसेज`,
  startedAt: (when: string) => `${when} शुरू हुआ`,
  took: (time: string) => `${time} लगे`,
  going: (time: string) => `${time} से काम चल रहा है`,
  on: (machine: string) => `${machine} पर`,
  files: (n: number) => (one(n) ? `${n} फ़ाइल बदली` : `${n} फ़ाइलें बदलीं`),
  commands: (n: number) => `${n} कमांड`,
  showFiles: 'बदली गई फ़ाइलें दिखाएं',
  showCommands: 'चलाई गई कमांड दिखाएं',
  model: 'मॉडल',
  tools: 'टूल',
  show: 'दिखाएं',
  all: 'सभी',
  messages: 'मैसेज',
  toolsFilter: 'टूल',
  filesFilter: 'फ़ाइलें',
  commandsFilter: 'कमांड',
  errors: 'गड़बड़ियां',
  find: 'इस रन में खोजें',
  someOf: (n: number, of: number) => `${of} में से ${n} चरण`,
  noMatch: 'कोई चरण मेल नहीं खाता।',
  showAll: (n: number) => `सभी ${n} लाइनें दिखाएं`,
  showLess: 'कम दिखाएं',
}

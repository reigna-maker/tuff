import type * as en from '../seen.js'
import type { Words } from '../../data/words.js'
import type { SeenThing } from '../seen.js'
import { count } from './grammar.js'

/* The participle agrees with the thing: an announcement is neuter
   („ogłoszenie wyświetlone”), a document masculine („dokument wyświetlony”). */
const seen = (k: SeenThing) => (k === 'post' ? 'Wyświetlone' : 'Wyświetlony')

export const SEEN: Words<typeof en.SEEN> = {
  seenBy: (k: SeenThing) => `${seen(k)} przez`,
  notYet: (_k: SeenThing) => 'Nikt jeszcze nie wyświetlił',
  seenByNames: (k: SeenThing, names: string) => `${seen(k)} przez ${names}`,
  notYetNames: (_k: SeenThing, names: string) => `Jeszcze nie wyświetlili: ${names}`,
  everyone: (k: SeenThing) => `${seen(k)} przez wszystkich`,
  seenOf: (k: SeenThing, n: number, of: number) => `${seen(k)} przez ${count(n)} z ${count(of)}`,
  two: (a: string, b: string) => `${a} i ${b}`,
  andMore: (names: string, n: number) => `${names} i jeszcze ${count(n)}`,
  you: ' · ty',
}

/* A message is feminine: „wiadomość wyświetlona”. */
export const MESSAGE_SEEN: Words<typeof en.MESSAGE_SEEN> = {
  seenBy: 'Wyświetlona przez',
  seenOf: (n: number, of: number) => `Wyświetlona przez ${count(n)} z ${count(of)}`,
  everyone: 'Wyświetlona przez wszystkich',
  notYet: 'Nikt jeszcze nie wyświetlił',
  seen: 'Wyświetlili',
  notYetPart: 'Jeszcze nie',
  more: (n: number) => `i jeszcze ${count(n)}`,
  agent: ' · agent',
}

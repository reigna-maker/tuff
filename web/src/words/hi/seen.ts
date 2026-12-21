import type * as en from '../seen.js'
import type { Words } from '../../data/words.js'
import type { SeenThing } from '../seen.js'

export const SEEN: Words<typeof en.SEEN> = {
  seenBy: (_k: SeenThing) => 'किसने देखा',
  notYet: (_k: SeenThing) => 'अभी किसी ने नहीं देखा',
  seenByNames: (_k: SeenThing, names: string) => `${names} ने देखा`,
  notYetNames: (_k: SeenThing, names: string) => `अभी नहीं देखा: ${names}`,
  everyone: (_k: SeenThing) => 'सभी ने देखा',
  seenOf: (_k: SeenThing, n: number, of: number) => `${of} में से ${n} ने देखा`,
  two: (a: string, b: string) => `${a} और ${b}`,
  andMore: (names: string, n: number) => `${names} और ${n} अन्य`,
  you: ' · आप',
}

export const MESSAGE_SEEN: Words<typeof en.MESSAGE_SEEN> = {
  seenBy: 'किसने देखा',
  seenOf: (n: number, of: number) => `${of} में से ${n} ने देखा`,
  everyone: 'सभी ने देखा',
  notYet: 'अभी किसी ने नहीं देखा',
  seen: 'देखा गया',
  notYetPart: 'अभी नहीं',
  more: (n: number) => `और ${n}`,
  agent: ' · एजेंट',
}

import type * as en from '../wakes.js'
import type { Words } from '../../data/words.js'
import { andList, count, plural } from './grammar.js'

/** „4 agentów”, „5 agentów” — the collective count, as said of people. */
const agents = (n: number) => `${count(n)} ${plural(n, { one: 'agent', few: 'agentów', many: 'agentów', other: 'agenta' })}`

/* The names after a colon, so none of them has to be declined. */
export const WAKES: Words<typeof en.WAKES> = {
  wakes: (names: readonly string[]) => `Obudzi: ${names.length > 3 ? agents(names.length) : andList(names)}`,
  untold: (names: readonly string[]) => `Nie dostaną powiadomienia: ${names.length > 3 ? agents(names.length) : andList(names)}`,
}

import type * as en from '../wakes.js'
import type { Words } from '../../data/words.js'
import { andList } from './grammar.js'

export const WAKES: Words<typeof en.WAKES> = {
  wakes: (names: readonly string[]) => (names.length > 3 ? `${names.length} एजेंट को जगाएगा` : `${andList(names)} को जगाएगा`),
  untold: (names: readonly string[]) =>
    names.length > 3 ? `${names.length} एजेंट को सूचना नहीं मिलेगी` : `${andList(names)} को सूचना नहीं मिलेगी`,
}

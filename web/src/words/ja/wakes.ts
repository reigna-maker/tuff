import type * as en from '../wakes.js'
import type { Words } from '../../data/words.js'
import { andList } from './grammar.js'

export const WAKES: Words<typeof en.WAKES> = {
  wakes: (names: readonly string[]) =>
    names.length > 3 ? `送信すると${names.length}個のエージェントが作業を始めます` : `送信すると${andList(names)}が作業を始めます`,
  untold: (names: readonly string[]) =>
    names.length > 3 ? `${names.length}個のエージェントには通知されません` : `${andList(names)}には通知されません`,
}

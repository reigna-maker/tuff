import type * as en from '../seen.js'
import type { Words } from '../../data/words.js'
import type { SeenThing } from '../seen.js'

export const SEEN: Words<typeof en.SEEN> = {
  seenBy: (_k: SeenThing) => '既読',
  notYet: (_k: SeenThing) => '未読',
  seenByNames: (_k: SeenThing, names: string) => `既読：${names}`,
  notYetNames: (_k: SeenThing, names: string) => `未読：${names}`,
  everyone: (_k: SeenThing) => '全員が既読',
  seenOf: (_k: SeenThing, n: number, of: number) => `${of}人中${n}人が既読`,
  two: (a: string, b: string) => `${a}、${b}`,
  andMore: (names: string, n: number) => `${names}ほか${n}人`,
  you: ' · あなた',
}

export const MESSAGE_SEEN: Words<typeof en.MESSAGE_SEEN> = {
  seenBy: '既読',
  seenOf: (n: number, of: number) => `${of}人中${n}人が既読`,
  everyone: '全員が既読',
  notYet: '未読',
  seen: '既読',
  notYetPart: '未読',
  more: (n: number) => `ほか${n}人`,
  agent: ' · エージェント',
}

import type * as en from '../sidebar.js'
import type { Words } from '../../data/words.js'
import { count, plural } from './grammar.js'

export const SIDEBAR: Words<typeof en.SIDEBAR> = {
  direct: 'Bezpośrednie',
  chat: 'Czaty',
  moreProjects: (n: number) =>
    `Jeszcze ${count(n)} ${plural(n, { one: 'projekt', few: 'projekty', many: 'projektów', other: 'projektu' })}`,
  moreChats: (n: number) => `Jeszcze ${count(n)} ${plural(n, { one: 'czat', few: 'czaty', many: 'czatów', other: 'czatu' })}`,
  showInList: 'Pokaż na liście',
  hide: 'Ukryj',
  hidden: 'Ukryte',
  leaveChannel: 'Opuść kanał',
  leaveName: (room: string) => `Opuścić #${room}?`,
  leaveChosen: (room: string) => `Przestaniesz widzieć #${room}. Ktoś z kanału może cię dodać z powrotem.`,
  leaveOpen: (room: string) =>
    `#${room} pozostanie otwarty dla wszystkich w projekcie. Przejdzie do Więcej czatów, a powiadomienie dostaniesz tylko wtedy, gdy ktoś o tobie wspomni.`,
  leave: 'Opuść',
  leaving: 'Opuszczanie…',
  cancel: 'Anuluj',
  couldntLeave: 'Nie udało się opuścić. Spróbuj ponownie.',
  showLess: 'Pokaż mniej',
}

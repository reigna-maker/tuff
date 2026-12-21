import type * as en from '../chats.js'
import type { Words } from '../../data/words.js'

export const CHATS: Words<typeof en.CHATS> = {
  head: 'Czaty',
  start: 'Nowy czat',
  left: 'Osoby, które odeszły',
  leftAbout: 'Zostały usunięte z przestrzeni roboczej albo usunęły konto. Nadal możesz czytać te czaty.',
  direct: 'Bezpośrednie',
  unread: 'Nieprzeczytane',
  markAllRead: 'Oznacz wszystkie jako przeczytane',
  noUnread: 'Brak nieprzeczytanych wiadomości',
}

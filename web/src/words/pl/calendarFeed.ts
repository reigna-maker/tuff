import type * as en from '../calendarFeed.js'
import type { Words } from '../../data/words.js'

export const CALENDAR_FEED: Words<typeof en.CALENDAR_FEED> = {
  head: 'Link do kalendarza',
  about:
    'Prywatny link do twoich zadań z datami i wydarzeń, w których bierzesz udział, w tej przestrzeni roboczej. Zasubskrybuj go w Kalendarzu Google, Kalendarzu Apple lub Outlooku.',
  get: 'Uzyskaj link',
  onSince: (day: string) => `Włączony od ${day}`,
  lastRead: (when: string) => `ostatnio odczytany ${when}`,
  notReadYet: 'jeszcze nieodczytany przez kalendarz',
  newLink: 'Uzyskaj nowy link',
  turnOff: 'Wyłącz',
  copyItNow: 'Skopiuj ten link teraz. Nie zobaczysz go ponownie.',
  oldStopped: 'Stary link już nie działa.',
  anyone: 'Każdy, kto ma ten link, widzi tytuły i daty tych zadań i wydarzeń.',
  copy: 'Kopiuj',
  copied: 'Skopiowano',
  openInApp: 'Otwórz w aplikacji kalendarza',
  googleHow: 'Kalendarz Google: obok Inne kalendarze wybierz + › Z adresu URL i wklej link.',
  appleHow: 'Kalendarz Apple: na iPhonie lub Macu wybierz Otwórz w aplikacji kalendarza.',
  failed: 'Nie udało się zmienić linku do kalendarza. Spróbuj ponownie.',
  securityOn: 'Link do kalendarza jest włączony',
  openSettings: 'Ustawienia kalendarza',
  unreadStops: 'Link, którego żaden kalendarz nie odczyta przez 90 dni, przestaje działać.',
  alsoTurnsOff: 'Wylogowanie z innych urządzeń wyłącza też twój link do kalendarza.',
}

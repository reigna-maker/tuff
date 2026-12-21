import type * as en from '../remind.js'
import type { Words } from '../../data/words.js'

export const REMIND: Words<typeof en.REMIND> = {
  reminder: 'Przypomnienie',
  remindMe: 'Przypomnij mi',
  reminderSet: (when: string) => `Przypomnienie: ${when}`,
  noReminder: 'Brak przypomnienia',
  remindMeAbout: (title: string) => `Przypomnij mi: ${title}`,
  laterToday: 'Później dzisiaj',
  tomorrow: 'Jutro',
  nextWeek: 'W przyszłym tygodniu',
  pick: 'Wybierz datę i godzinę',
  date: 'Data',
  time: 'Godzina',
  set: 'Ustaw przypomnienie',
  remove: 'Usuń przypomnienie',
  today: 'Dzisiaj',
  dayAt: (day: string, time: string) => `${day}, ${time}`,
  past: 'Ta godzina już minęła.',
  couldNotSet: 'Nie udało się ustawić przypomnienia. Spróbuj ponownie.',
}

import type * as en from '../schedule.js'
import type { Words } from '../../data/words.js'
import type { TimeWords } from '../schedule.js'
import { plural } from './grammar.js'

export const SCHEDULE: Words<typeof en.SCHEDULE> = {
  fact: 'Harmonogram',
  none: 'Bez harmonogramu',
  scheduleOf: (what: string) => `Harmonogram: ${what}`,
  at: 'O godzinie',
  time: 'Godzina',
  hourly: 'Potem co godzinę',
  takeOff: 'Nie uruchamiaj o stałej porze',
  next: (when: string) => `Następne uruchomienie: ${when}`,
  setBy: (name: string) => `Ustawione przez: ${name}`,
  paused: 'Wstrzymano. Ustaw godzinę ponownie, aby wznowić.',
  checksIn: (name: string) => `${name} zrobi to przy następnym sprawdzeniu swoich zadań.`,
  setUpRunner: 'Skonfiguruj runnera',
  inRepeat: (said: string) => `Harmonogram: ${said}`,
  runNow: 'Uruchom teraz',
  runNowOf: (what: string) => `Uruchom teraz: ${what}`,
  ran: 'Uruchomiono. Agent wkrótce się tym zajmie.',
  tooSoon: 'Ostatnie uruchomienie było niecałe 15 minut temu. Spróbuj później.',
  couldntRun: 'Nie udało się uruchomić. Spróbuj ponownie.',
  agentPaused: 'Agent jest wstrzymany w tym zadaniu. Naciśnij Kontynuuj, aby pozwolić mu pracować dalej.',
  tryRun: 'Próbne uruchomienie',
  tryRunOf: (what: string) => `Próbne uruchomienie: ${what} — agent niczego nie zmieni i powie, co by zrobił`,
  tried: 'Rozpoczęto próbę. Agent powie, co by zrobił, i niczego nie zmieni.',
  cantTry: 'Żaden agent nie może teraz wykonać próby. Być może któryś już pracuje nad tym zadaniem.',
  couldntTry: 'Nie udało się rozpocząć próby. Spróbuj ponownie.',
  scheduledBy: (name: string) => `Według harmonogramu · ustawił(a): ${name}`,
  runNowBy: (name: string) => `Uruchomione teraz przez: ${name}`,
  tryRunBy: (name: string) => `Próbne uruchomienie przez: ${name}`,
  wouldDo: 'Co by zrobił',
  wouldDoSeen: 'Może to przeczytać każdy, kto widzi to zadanie.',
  trialGaveWay: 'Zatrzymano: zastąpiło je prawdziwe uruchomienie',
  trialUnsupported: 'Jego CLI nie obsługuje próbnego uruchomienia',
  trialNoToken: 'Próba nie dostała dostępu tylko do odczytu',
  missed: 'Pominięto: runner nie był połączony',
  skipped: 'Pominięto',
  /* As Google Calendar says it: *W dni robocze o 09:00*, *Codziennie, co
     2 godziny od 08:00*. */
  said: (at: TimeWords): string => {
    if (at.hours) {
      if (at.daily && at.hours === 1 && at.clock === '00:00') return 'Co godzinę'
      const n = at.hours
      /* Every hour, or every n: a rule, not a count. */
      const every = n === 1 ? 'co godzinę' : `co ${n} ${plural(n, { one: 'godzinę', few: 'godziny', many: 'godzin', other: 'godziny' })}`
      return `${at.days}, ${every} od ${at.time}`
    }
    return `${at.days} o ${at.time}`
  },
}

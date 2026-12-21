import type * as en from '../repeat.js'
import type { Words } from '../../data/words.js'
import type { Repeat } from '@tracker/shared-schema'
import type { RuleWords } from '../repeat.js'

export const REPEAT: Words<typeof en.REPEAT> = {
  repeat: 'Ripeti',
  never: 'Non si ripete',
  repeatOf: (what: string) => `Ripetizione di ${what}`,
  every: (_unit: Repeat['every']) => 'Ogni',
  fewer: 'Meno',
  more: 'Più',
  days: 'Giorni',
  weeks: 'Settimane',
  months: 'Mesi',
  years: 'Anni',
  /* "il giorno 8", never "l’8": no article to elide before a number. */
  onDay: (d: number) => `Il giorno ${d}`,
  lastDay: 'Ultimo giorno',
  onDate: (date: string) => `Il giorno ${date}`,
  fromDone: 'Conta dal completamento',
  onItsDate: 'Crea alla sua data',
  onItsDateSaid: 'La successiva viene creata alla sua data, anche se questa non è completata',
  /* As Google Calendar says it in Italian: *Ogni venerdì*, *Ogni 2 settimane il lunedì*. */
  said: (rule: Repeat, on: RuleWords): string => {
    const n = rule.interval ?? 1
    if (rule.from === 'done') {
      const unit = {
        day: ['Un giorno', 'giorni'],
        week: ['Una settimana', 'settimane'],
        month: ['Un mese', 'mesi'],
        year: ['Un anno', 'anni'],
      }[rule.every]
      return `${n === 1 ? unit[0] : `${n} ${unit[1]}`} dopo il completamento`
    }
    if (rule.every === 'day') return n === 1 ? 'Tutti i giorni' : `Ogni ${n} giorni`
    if (rule.every === 'week') {
      const days = on.weekdays(rule)
      if (n === 1 && on.workweek(days)) return 'Tutti i giorni feriali'
      if (n === 1 && days.length === 7) return 'Tutti i giorni'
      if (n === 1 && days.length === 1) return `Ogni ${on.weekdayLong(days[0]!)}`
      const lead = n === 1 ? 'Ogni settimana' : `Ogni ${n} settimane`
      /* *il lunedì*, but *la domenica*: Sunday is the one feminine weekday. */
      if (days.length === 1) return `${lead} ${days[0] === 7 ? 'la' : 'il'} ${on.weekdayLong(days[0]!)}`
      return `${lead}: ${days.map(on.weekdayShort).join(', ')}`
    }
    if (rule.every === 'month') {
      const day = rule.day ?? 1
      const lead = n === 1 ? 'Ogni mese' : `Ogni ${n} mesi`
      return day === -1 ? `${lead} l’ultimo giorno` : `${lead} il giorno ${day}`
    }
    const date = on.monthDay(rule.month ?? 1, rule.day ?? 1)
    return `${n === 1 ? 'Ogni anno' : `Ogni ${n} anni`} il giorno ${date}`
  },
}

import type * as en from '../repeat.js'
import type { Words } from '../../data/words.js'
import type { Repeat } from '@tracker/shared-schema'
import type { RuleWords } from '../repeat.js'

export const REPEAT: Words<typeof en.REPEAT> = {
  repeat: 'Repetir',
  never: 'No se repite',
  repeatOf: (what: string) => `Repetición de ${what}`,
  every: (_unit: Repeat['every']) => 'Cada',
  fewer: 'Menos',
  more: 'Más',
  days: 'Días',
  weeks: 'Semanas',
  months: 'Meses',
  years: 'Años',
  onDay: (d: number) => `El día ${d}`,
  lastDay: 'Último día',
  onDate: (date: string) => `El ${date}`,
  fromDone: 'Contar desde que se completa',
  onItsDate: 'Crear en su fecha',
  onItsDateSaid: 'La siguiente se crea en su fecha, aunque esta no esté completada',
  /* As Google Calendar says it in Spanish: *Todos los viernes*, *Cada 2 semanas el lunes*. */
  said: (rule: Repeat, on: RuleWords): string => {
    const n = rule.interval ?? 1
    if (rule.from === 'done') {
      const unit = { day: ['Un día', 'días'], week: ['Una semana', 'semanas'], month: ['Un mes', 'meses'], year: ['Un año', 'años'] }[
        rule.every
      ]
      return `${n === 1 ? unit[0] : `${n} ${unit[1]}`} después de completarse`
    }
    if (rule.every === 'day') return n === 1 ? 'Todos los días' : `Cada ${n} días`
    if (rule.every === 'week') {
      const days = on.weekdays(rule)
      if (n === 1 && on.workweek(days)) return 'Todos los días laborables'
      if (n === 1 && days.length === 7) return 'Todos los días'
      /* *Todos los lunes*, *Todos los sábados*: the weekday takes an s, which *sábado* and *domingo* do as well. */
      const plural = (w: number) => (w >= 6 ? `${on.weekdayLong(w)}s` : on.weekdayLong(w))
      if (n === 1 && days.length === 1) return `Todos los ${plural(days[0]!)}`
      const lead = n === 1 ? 'Cada semana' : `Cada ${n} semanas`
      if (days.length === 1) return `${lead} el ${on.weekdayLong(days[0]!)}`
      return `${lead}: ${days.map(on.weekdayShort).join(', ')}`
    }
    if (rule.every === 'month') {
      const day = rule.day ?? 1
      const lead = n === 1 ? 'Todos los meses' : `Cada ${n} meses`
      return day === -1 ? `${lead} el último día` : `${lead} el día ${day}`
    }
    const date = on.monthDay(rule.month ?? 1, rule.day ?? 1)
    return `${n === 1 ? 'Todos los años' : `Cada ${n} años`} el ${date}`
  },
}

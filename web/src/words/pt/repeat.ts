import type * as en from '../repeat.js'
import type { Words } from '../../data/words.js'
import type { Repeat } from '@tracker/shared-schema'
import type { RuleWords } from '../repeat.js'

export const REPEAT: Words<typeof en.REPEAT> = {
  repeat: 'Repetir',
  never: 'Não se repete',
  repeatOf: (what: string) => `Repetição de ${what}`,
  every: (_unit: Repeat['every']) => 'A cada',
  fewer: 'Menos',
  more: 'Mais',
  days: 'Dias',
  weeks: 'Semanas',
  months: 'Meses',
  years: 'Anos',
  onDay: (d: number) => `No dia ${d}`,
  lastDay: 'Último dia',
  onDate: (date: string) => `Em ${date}`,
  fromDone: 'Contar a partir da conclusão',
  onItsDate: 'Criar na data',
  onItsDateSaid: 'A próxima é criada na data dela, mesmo que esta não esteja concluída',
  /* *Toda sexta-feira* but *Todo sábado* — the weekday's own gender, which Saturday and Sunday do not share. */
  said: (rule: Repeat, on: RuleWords): string => {
    const n = rule.interval ?? 1
    if (rule.from === 'done') {
      const unit = { day: ['Um dia', 'dias'], week: ['Uma semana', 'semanas'], month: ['Um mês', 'meses'], year: ['Um ano', 'anos'] }[
        rule.every
      ]
      return `${n === 1 ? unit[0] : `${n} ${unit[1]}`} após a conclusão`
    }
    if (rule.every === 'day') return n === 1 ? 'Todos os dias' : `A cada ${n} dias`
    if (rule.every === 'week') {
      const days = on.weekdays(rule)
      if (n === 1 && on.workweek(days)) return 'Todos os dias úteis'
      if (n === 1 && days.length === 7) return 'Todos os dias'
      const masculine = (w: number) => w >= 6
      if (n === 1 && days.length === 1) return `${masculine(days[0]!) ? 'Todo' : 'Toda'} ${on.weekdayLong(days[0]!)}`
      const lead = n === 1 ? 'Toda semana' : `A cada ${n} semanas`
      if (days.length === 1) return `${lead}, ${masculine(days[0]!) ? 'no' : 'na'} ${on.weekdayLong(days[0]!)}`
      return `${lead}: ${days.map(on.weekdayShort).join(', ')}`
    }
    if (rule.every === 'month') {
      const day = rule.day ?? 1
      const lead = n === 1 ? 'Todo mês' : `A cada ${n} meses`
      return day === -1 ? `${lead}, no último dia` : `${lead}, no dia ${day}`
    }
    const date = on.monthDay(rule.month ?? 1, rule.day ?? 1)
    return `${n === 1 ? 'Todo ano' : `A cada ${n} anos`} em ${date}`
  },
}

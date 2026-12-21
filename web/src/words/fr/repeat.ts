import type * as en from '../repeat.js'
import type { Words } from '../../data/words.js'
import type { Repeat } from '@tracker/shared-schema'
import type { RuleWords } from '../repeat.js'

export const REPEAT: Words<typeof en.REPEAT> = {
  repeat: 'Répéter',
  never: 'Ne se répète pas',
  repeatOf: (what: string) => `Répétition de ${what}`,
  every: (unit: Repeat['every']) => (unit === 'week' ? 'Toutes les' : 'Tous les'),
  fewer: 'Moins',
  more: 'Plus',
  days: 'Jours',
  weeks: 'Semaines',
  months: 'Mois',
  years: 'Ans',
  onDay: (d: number) => `Le ${d === 1 ? '1er' : d}`,
  lastDay: 'Dernier jour',
  onDate: (date: string) => `Le ${date}`,
  fromDone: 'À compter de la fin',
  onItsDate: 'Créer à sa date',
  onItsDateSaid: 'La suivante est créée à sa date, même si celle-ci n’est pas terminée',
  said: (rule: Repeat, on: RuleWords): string => {
    const n = rule.interval ?? 1
    if (rule.from === 'done') {
      const unit = { day: ['Un jour', 'jours'], week: ['Une semaine', 'semaines'], month: ['Un mois', 'mois'], year: ['Un an', 'ans'] }[
        rule.every
      ]
      return `${n === 1 ? unit[0] : `${n} ${unit[1]}`} après la fin`
    }
    if (rule.every === 'day') return n === 1 ? 'Tous les jours' : `Tous les ${n} jours`
    if (rule.every === 'week') {
      const days = on.weekdays(rule)
      if (n === 1 && on.workweek(days)) return 'Tous les jours ouvrés'
      if (n === 1 && days.length === 7) return 'Tous les jours'
      if (n === 1 && days.length === 1) return `Tous les ${on.weekdayLong(days[0]!)}s`
      const lead = n === 1 ? 'Toutes les semaines' : `Toutes les ${n} semaines`
      if (days.length === 1) return `${lead} le ${on.weekdayLong(days[0]!)}`
      return `${lead} le ${days.map(on.weekdayShort).join(', ')}`
    }
    if (rule.every === 'month') {
      const day = rule.day ?? 1
      const lead = n === 1 ? 'Tous les mois' : `Tous les ${n} mois`
      return day === -1 ? `${lead} le dernier jour` : `${lead} le ${day === 1 ? '1er' : day}`
    }
    const date = on.monthDay(rule.month ?? 1, rule.day ?? 1)
    return `${n === 1 ? 'Tous les ans' : `Tous les ${n} ans`} le ${date}`
  },
}

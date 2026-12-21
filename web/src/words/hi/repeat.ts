import type * as en from '../repeat.js'
import type { Words } from '../../data/words.js'
import type { Repeat } from '@tracker/shared-schema'
import type { RuleWords } from '../repeat.js'

export const REPEAT: Words<typeof en.REPEAT> = {
  repeat: 'दोहराएं',
  never: 'दोहराया नहीं जाता',
  repeatOf: (what: string) => `${what} का दोहराव`,
  every: (_unit: Repeat['every']) => 'हर',
  fewer: 'कम',
  more: 'ज़्यादा',
  days: 'दिन',
  weeks: 'हफ़्ते',
  months: 'महीने',
  years: 'साल',
  onDay: (d: number) => `${d} तारीख को`,
  lastDay: 'आखिरी दिन',
  onDate: (date: string) => `${date} को`,
  fromDone: 'पूरा होने के समय से गिनें',
  onItsDate: 'अपनी तारीख पर खोलें',
  onItsDateSaid: 'अगला अपनी तारीख पर खुलता है, चाहे यह पूरा हुआ हो या नहीं',
  /* As Google Calendar says it in Hindi: *हर शुक्रवार*, *हर महीने की 5 तारीख को*. */
  said: (rule: Repeat, on: RuleWords): string => {
    const n = rule.interval ?? 1
    if (rule.from === 'done') {
      const unit = { day: ['एक दिन', 'दिन'], week: ['एक हफ़्ते', 'हफ़्ते'], month: ['एक महीने', 'महीने'], year: ['एक साल', 'साल'] }[rule.every]
      return `पूरा होने के ${n < 2 ? unit[0] : `${n} ${unit[1]}`} बाद`
    }
    if (rule.every === 'day') return n < 2 ? 'हर दिन' : `हर ${n} दिन में`
    if (rule.every === 'week') {
      const days = on.weekdays(rule)
      if (n < 2 && on.workweek(days)) return 'हर कामकाजी दिन'
      if (n < 2 && days.length === 7) return 'हर दिन'
      if (n < 2 && days.length === 1) return `हर ${on.weekdayLong(days[0]!)}`
      const lead = n < 2 ? 'हर हफ़्ते' : `हर ${n} हफ़्ते में`
      if (days.length === 1) return `${lead} ${on.weekdayLong(days[0]!)} को`
      return `${lead}: ${days.map(on.weekdayShort).join(', ')}`
    }
    if (rule.every === 'month') {
      const day = rule.day ?? 1
      if (n < 2) return day === -1 ? 'हर महीने के आखिरी दिन' : `हर महीने की ${day} तारीख को`
      return day === -1 ? `हर ${n} महीने में आखिरी दिन` : `हर ${n} महीने में ${day} तारीख को`
    }
    const date = on.monthDay(rule.month ?? 1, rule.day ?? 1)
    return `${n < 2 ? 'हर साल' : `हर ${n} साल में`} ${date} को`
  },
}

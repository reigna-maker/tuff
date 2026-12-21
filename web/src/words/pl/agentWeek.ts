import type * as en from '../agentWeek.js'
import type { Words } from '../../data/words.js'
import { count, plural } from './grammar.js'

export const AGENT_WEEK: Words<typeof en.AGENT_WEEK> = {
  thisWeek: 'W tym tygodniu',
  thisMonth: 'W tym miesiącu',
  week: 'Tydzień',
  month: 'Miesiąc',
  took: 'Przyjęte',
  finished: 'Ukończone',
  open: 'Otwarte teraz',
  questions: 'Pytania',
  nAnswered: (n: number) => `Z odpowiedzią: ${count(n)}`,
  tokens: 'Tokeny',
  noPrice: 'Bez ceny',
  latest: 'Najnowsze',
  nothingThisWeek: 'Nic w tym tygodniu.',
  nothingThisMonth: 'Nic w tym miesiącu.',
  noTasks: 'Brak zadań.',
  showMore: 'Pokaż więcej',
  nQuestions: (n: number) => `${count(n)} ${plural(n, { one: 'pytanie', few: 'pytania', many: 'pytań', other: 'pytania' })}`,
  tile: (label: string, n: string) => `${label}: ${n}`,
}

import type * as en from '../calendar.js'
import type { Words } from '../../data/words.js'
import { count } from './grammar.js'

export const CALENDAR: Words<typeof en.CALENDAR> = {
  calendar: 'Kalendarz',
  status: 'Status',
  month: 'Miesiąc',
  week: 'Tydzień',
  agenda: 'Harmonogram',
  tomorrow: 'Jutro',
  show: 'Pokaż',
  showTasks: 'Zadania',
  showEvents: 'Wydarzenia',
  people: 'Osoby',
  showOnTask: 'Pokaż na każdym zadaniu',
  repeats: 'Powtórzenia',
  previousMonth: 'Poprzedni miesiąc',
  nextMonth: 'Następny miesiąc',
  previousWeek: 'Poprzedni tydzień',
  nextWeek: 'Następny tydzień',
  noDate: 'Bez daty',
  noneWithoutDate: 'Każde zadanie ma datę',
  more: (n: number) => `+${count(n)} więcej`,
  addOn: (day: string) => `Dodaj zadanie: ${day}`,
  addEventOn: (day: string) => `Dodaj wydarzenie: ${day}`,
  nothingThisMonth: 'Nic w tym miesiącu',
  nothingThisMonthBody: 'Tutaj pojawią się zadania z datą.',
  agendaEmpty: 'Nic w kalendarzu',
  agendaEmptyEvents: 'Dodane wydarzenia pojawią się tutaj, dzień po dniu.',
  agendaEmptyBoth: 'Wydarzenia i zadania z datą pojawią się tutaj, dzień po dniu.',
  agendaEmptyTasks: 'Zadania z datą pojawią się tutaj, dzień po dniu.',
}

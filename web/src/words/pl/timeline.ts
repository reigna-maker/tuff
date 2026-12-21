import type * as en from '../timeline.js'
import type { Words } from '../../data/words.js'

export const TIMELINE: Words<typeof en.TIMELINE> = {
  timeline: 'Oś czasu',
  scale: 'Skala',
  weeks: 'Tygodnie',
  months: 'Miesiące',
  today: 'Dzisiaj',
  namesWidth: 'Szerokość nazw zadań',
  fold: (list: string) => `Zwiń: ${list}`,
  unfold: (list: string) => `Rozwiń: ${list}`,
  span: (title: string, from: string, to: string) => `${title}, ${from} – ${to}`,
  clearDates: 'Usuń daty',
  showDates: (day: string) => `Pokaż daty · ${day}`,
  dueOnly: (title: string, day: string) => `${title}, termin: ${day}`,
  startOnly: (title: string, day: string) => `${title}, początek: ${day}`,
}

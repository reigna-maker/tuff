import type * as en from '../projects.js'
import type { Words } from '../../data/words.js'
import { count, plural } from './grammar.js'

export const PROJECTS_SAID: Words<typeof en.PROJECTS_SAID> = {
  noProjectsYet: 'Nie ma jeszcze projektów.',
  whatAProjectIs: 'Projekt trzyma zadania, czat, dokumenty i ogłoszenia w jednym miejscu.',
  archive: 'Archiwum',
  more: 'Więcej',
  moveToBin: 'Przenieś do kosza',
  unarchive: 'Przywróć z archiwum',
  restore: 'Przywróć',
  deletePermanently: 'Usuń na zawsze',
  pressAgain: 'Naciśnij ponownie',
  archivedOn: (day: string) => `zarchiwizowano ${day}`,
  deletedOn: (day: string, left: string) => `usunięto ${day} · ${left}`,
  lessThanADay: 'został niecały dzień',
  daysLeft: (n: number) =>
    plural(n, {
      one: `został ${count(n)} dzień`,
      few: `zostały ${count(n)} dni`,
      many: `zostało ${count(n)} dni`,
      other: `zostało ${count(n)} dnia`,
    }),
}

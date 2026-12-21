import type * as en from '../activity.js'
import type { Words } from '../../data/words.js'

export const ACTIVITY: Words<typeof en.ACTIVITY> = {
  findIn: 'Szukaj w aktywności',
  all: 'Wszystko',
  noneMatch: (words: string) => `Brak aktywności pasującej do „${words}”.`,
  noneIn: (tab: string) => `Nie ma jeszcze aktywności w sekcji „${tab}”.`,
  emptyBody: 'Tutaj pojawia się wszystko, co dzieje się w projekcie: kto i kiedy to zrobił.',
  showMore: 'Pokaż więcej',
}

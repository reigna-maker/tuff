import type * as en from '../taskCard.js'
import type { Words } from '../../data/words.js'

export const TASK_CARD: Words<typeof en.TASK_CARD> = {
  gone: 'To zadanie zostało usunięte lub nie masz do niego dostępu.',
  age: (n: number) => `${n} d.`,
  created: (date: string) => `Utworzono ${date}`,
  updated: (date: string) => `Zaktualizowano ${date}`,
}

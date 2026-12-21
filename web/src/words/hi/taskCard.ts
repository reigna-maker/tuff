import type * as en from '../taskCard.js'
import type { Words } from '../../data/words.js'

export const TASK_CARD: Words<typeof en.TASK_CARD> = {
  gone: 'यह टास्क मिटा दिया गया है या आपके पास इसका ऐक्सेस नहीं है।',
  age: (n: number) => `${n} दिन`,
  created: (date: string) => `${date} को बनाया गया`,
  updated: (date: string) => `${date} को अपडेट किया गया`,
}

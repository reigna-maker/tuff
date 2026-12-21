import type * as en from '../bytes.js'
import type { Words } from '../../data/words.js'

export const BYTES: Words<typeof en.BYTES> = {
  units: ['B', 'KB', 'MB', 'GB'],
  extFile: (ext: string) => `${ext} फ़ाइल`,
  file: 'फ़ाइल',
}

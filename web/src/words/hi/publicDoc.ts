import type * as en from '../publicDoc.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_DOC: Words<typeof en.PUBLIC_DOC> = {
  theme: 'थीम',
  system: 'सिस्टम के हिसाब से',
  light: 'लाइट',
  dark: 'डार्क',
  notSharedTitle: 'शेयर नहीं किया गया — Tuff',
  notShared: 'यह दस्तावेज़ शेयर नहीं किया गया है।',
  notSharedBody: 'हो सकता है लिंक बंद कर दिया गया हो या दस्तावेज़ मिटा दिया गया हो।',
  updated: (date: string) => `${date} को अपडेट किया गया`,
  madeWith: 'Tuff से बनाया गया',
}

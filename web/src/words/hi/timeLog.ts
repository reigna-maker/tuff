import type * as en from '../timeLog.js'
import type { Words } from '../../data/words.js'

export const TIME_LOG: Words<typeof en.TIME_LOG> = {
  open: 'समय का लॉग खोलें',
  back: 'सेटिंग',
  title: 'समय का लॉग',
  when: 'तारीखें',
  thisWeek: 'इस हफ़्ते',
  lastWeek: 'पिछले हफ़्ते',
  thisMonth: 'इस महीने',
  lastMonth: 'पिछले महीने',
  custom: 'कस्टम',
  from: 'से',
  to: 'तक',
  total: 'कुल',
  people: 'लोग',
  everyone: 'सभी',
  noTask: 'कोई टास्क नहीं',
  deletedTask: 'मिटाया गया टास्क',
  someone: 'कोई',
  nothing: 'इन तारीखों में कोई समय दर्ज नहीं किया गया।',
  nothingTheirs: (name: string) => `${name} ने इन तारीखों में कोई समय दर्ज नहीं किया।`,
  more: 'और दिखाएं',
  couldNotLoad: 'समय का लॉग लोड नहीं हो सका। फिर से कोशिश करें।',
  onlyTheirs: (name: string) => `सिर्फ़ ${name} का समय दिखाएं`,
}

import type * as en from '../personCard.js'
import type { Words } from '../../data/words.js'

export const PERSON_CARD: Words<typeof en.PERSON_CARD> = {
  about: (name: string) => `${name} के बारे में`,
  openTheirPage: 'लोग और एजेंट में उनका पेज खोलें',
  couldNotLoad: 'यह प्रोफ़ाइल लोड नहीं हो सकी।',
  removed: 'अब इस वर्कस्पेस में नहीं हैं',
  removedSays: 'उनके मैसेज और टास्क जहां थे वहीं रहते हैं। वे इस वर्कस्पेस में साइन इन नहीं कर सकते।',
  localTime: (clock: string) => `स्थानीय समय ${clock}`,
  message: 'मैसेज',
  projectsYouShare: 'साझा प्रोजेक्ट',
  nOpen: (n: number) => `${n} खुले`,
  nOverdue: (n: number) => `${n} अतिदेय`,
  nDone: (n: number) => `30 दिनों में ${n} पूरे`,
  assignedTo: (self: boolean, name: string, n: number) => `${self ? 'आपको' : `${name} को`} असाइन · ${n} खुले`,
}

import type * as en from '../emoji.js'
import type { Words } from '../../data/words.js'

export const EMOJI: Words<typeof en.EMOJI> = {
  search: 'इमोजी खोजें',
  recent: 'हाल ही में इस्तेमाल किए गए',
  people: 'स्माइली और लोग',
  nature: 'जानवर और प्रकृति',
  food: 'खाना और पीना',
  activities: 'गतिविधियां',
  travel: 'यात्रा और जगहें',
  objects: 'चीज़ें',
  symbols: 'चिह्न',
  flags: 'झंडे',
  skinTone: 'त्वचा का रंग',
  tones: ['डिफ़ॉल्ट', 'हल्का', 'मध्यम-हल्का', 'मध्यम', 'मध्यम-गहरा', 'गहरा'],
  noneFound: (q: string) => `“${q}” के लिए कोई इमोजी नहीं`,
  pickOne: 'इमोजी चुनें',
}

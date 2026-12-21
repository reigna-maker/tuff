import type * as en from '../importTrello.js'
import type { Words } from '../../data/words.js'
import { count, one } from './grammar.js'

export const IMPORT_TRELLO: Words<typeof en.IMPORT_TRELLO> = {
  title: 'Trello बोर्ड एक्सपोर्ट',
  where: 'Trello में बोर्ड का मेन्यू खोलें → Share → Export as JSON, फिर फ़ाइल यहां चुनें। इसे इसी ब्राउज़र में पढ़ा जाता है।',
  choose: 'फ़ाइल चुनें',
  reading: 'पढ़ा जा रहा है…',
  notBoard: 'यह Trello बोर्ड का एक्सपोर्ट नहीं है।',
  tooBig: 'यह फ़ाइल 200 MB से बड़ी है।',
  tooMany: 'इस बोर्ड में 20,000 से ज़्यादा कार्ड हैं।',
  board: (cards: number, comments: number) => `${count(cards)} कार्ड, ${count(comments)} ${one(comments) ? 'टिप्पणी' : 'टिप्पणियां'}`,
  archived: 'संग्रहित कार्ड भी लाएं',
  archivedHint: (n: number) => `${count(n)} संग्रहित कार्ड Archived नाम की सूची में जाएंगे।`,
  loses: 'अपलोड की गई फ़ाइलें कार्ड पर अपने नाम और लिंक के रूप में आती हैं। Trello की आखिरी 1,000 कार्रवाइयों से पुरानी टिप्पणियां Trello में ही रहती हैं।',
  hint: 'बोर्ड एक प्रोजेक्ट बन जाता है — उसकी सूचियां, कार्ड और उनके नंबर, लेबल, तारीखें, चेकलिस्ट और टिप्पणियां साथ आती हैं।',
  sending: (n: number, of: number) => `इंपोर्ट हो रहा है… ${count(of)} में से ${count(n)}`,
  keepOpen: 'इसके खत्म होने तक यह पेज खुला रखें।',
}

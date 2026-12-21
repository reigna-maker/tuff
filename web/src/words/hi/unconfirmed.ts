import type * as en from '../unconfirmed.js'
import type { Words } from '../../data/words.js'

export const UNCONFIRMED: Words<typeof en.UNCONFIRMED> = {
  title: 'अपने वर्कस्पेस जांचें',
  body: 'आपके ईमेल की पुष्टि से पहले आपका खाता इन वर्कस्पेस में जुड़ गया था। अगर यह आपने नहीं किया, तो किसी और ने इनमें आपका खाता इस्तेमाल किया, और उसने जो पोस्ट किया वह आपके नाम से दिखता है।',
  hint: 'जिन्हें आप जानते हैं उनसे जुड़ें। बाकी को छोड़ें।',
  join: 'जुड़ें',
  leave: 'छोड़ें',
  owner: 'आप इस वर्कस्पेस के मालिक हैं।',
  couldntSave: 'सेव नहीं हो सका। फिर से कोशिश करें।',
}

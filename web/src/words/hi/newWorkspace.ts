import type * as en from '../newWorkspace.js'
import type { Words } from '../../data/words.js'
import { one } from './grammar.js'

export const NEW_WORKSPACE: Words<typeof en.NEW_WORKSPACE> = {
  addressTaken: 'यह पता अभी-अभी किसी ने ले लिया।',
  couldntCreate: 'वर्कस्पेस नहीं बन सका। फिर से कोशिश करें।',
  onlyOwners: 'सिर्फ़ इस सर्वर के मालिक ही वर्कस्पेस बना सकते हैं।',
  newWorkspace: 'नया वर्कस्पेस',
  creating: 'बन रहा है…',
  create: 'वर्कस्पेस बनाएं',
  name: 'नाम',
  address: 'पता',
  icon: 'आइकॉन',
  removePicture: 'फ़ोटो हटाएं',
  symbol: 'चिह्न',
  firstLetter: 'पहला अक्षर',
  colour: 'रंग',
  uploadPicture: 'फ़ोटो अपलोड करें',
  available: 'उपलब्ध है',
  shape: '3 से 40 अक्षर, अंक और हाइफ़न इस्तेमाल करें।',
  taken: 'पहले से लिया गया।',
  isAvailable: (slug: string) => `${slug} उपलब्ध है`,
  goToWorkspace: 'वर्कस्पेस पर जाएं',
  skip: 'छोड़ें',
  sending: 'भेजा जा रहा है…',
  sendMany: (n: number) => `${n} न्योते भेजें`,
  sendOne: 'न्योता भेजें',
  isReady: (name: string) => `${name} तैयार है। आप किसे न्योता भेजना चाहते हैं?`,
  peopleHint: 'हर पते पर ईमेल से न्योता जाता है, जो 7 दिन के लिए मान्य है।',
  notSentOne: 'यह न्योता नहीं भेजा गया।',
  notSentMany: (n: number) => (one(n) ? `${n} न्योता नहीं भेजा गया।` : `${n} न्योते नहीं भेजे गए।`),
}

import type * as en from '../join.js'
import type { Words } from '../../data/words.js'

export const JOIN: Words<typeof en.JOIN> = {
  docTitle: 'जुड़ें — Tuff',
  docTitleIn: (workspace: string) => `जुड़ें — ${workspace}`,
  couldntJoin: 'जुड़ नहीं सके। फिर से कोशिश करें।',
  enterAll: 'अपना नाम, ईमेल और पासवर्ड डालें।',
  codeMismatch: 'यह कोड मेल नहीं खाया।',
  confirmFirst: 'पहले अपने ईमेल की पुष्टि करें। पासवर्ड चुनने के लिए हमारा भेजा लिंक खोलें, फिर जुड़ें।',
  confirmFirstNoMail:
    'आपके ईमेल की पुष्टि नहीं हुई है, और यह सर्वर अभी ईमेल नहीं भेज सकता। सर्वर के मालिक से ईमेल सेट अप करने या आपको फिर से न्योता भेजने के लिए कहें।',
  noLonger: 'यह लिंक अब मान्य नहीं है',
  noLongerBody: 'इसका इस्तेमाल हो चुका है, इसकी समय-सीमा खत्म हो गई है, या इसे रद्द कर दिया गया है। जिन्होंने न्योता भेजा था, उनसे नया मांगें।',
  theWorkspace: 'वर्कस्पेस',
  alreadyIn: (where: string) => `आप पहले से ${where} में हैं`,
  signedInAnd: (name: string, where: string) => `आपने ${name} के तौर पर साइन इन किया है, और ${where} आपके वर्कस्पेस में से एक है।`,
  open: (where: string) => `${where} खोलें`,
  join: (where: string) => `${where} से जुड़ें`,
  signedInAs: (name: string, email: string) => `आपने ${name} (${email}) के तौर पर साइन इन किया है।`,
  sentTo: (email: string) => `यह न्योता ${email} को भेजा गया था।`,
  joining: 'जुड़ रहे हैं…',
  anotherAccount: 'दूसरा खाता इस्तेमाल करें',
  newOrNot: 'Tuff पर नए हैं? पासवर्ड चुनें। पहले से खाता है? उसका ईमेल और पासवर्ड इस्तेमाल करें।',
  yourName: 'आपका नाम',
  email: 'ईमेल',
  code: 'आपके ऐप का कोड या बैकअप कोड',
  joinButton: 'जुड़ें',
}

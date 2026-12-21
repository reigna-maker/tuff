import type * as en from '../signUp.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const SIGN_UP: Words<typeof en.SIGN_UP> = {
  docTitle: 'शुरू करें — Tuff',
  tooMany: 'बहुत ज़्यादा कोशिशें हो गईं। कुछ मिनट रुकें और फिर से कोशिश करें।',
  couldntCreate: 'आपका खाता नहीं बन सका। फ़ील्ड देखें और फिर से कोशिश करें।',
  couldntReach: 'Tuff तक नहीं पहुंच सके। अपना कनेक्शन देखें और फिर से कोशिश करें।',
  checkEmail: 'अपना ईमेल देखें।',
  differentEmail: 'दूसरा ईमेल इस्तेमाल करें',
  start: 'वर्कस्पेस शुरू करें।',
  yourName: 'आपका नाम',
  email: 'ईमेल',
  notAnEmail: 'यह ईमेल पता नहीं लगता।',
  creating: 'भेजा जा रहा है…',
  create: 'जारी रखें',
  accept: (terms: ReactNode, privacy: ReactNode) => (
    <>
      अपना ईमेल कन्फ़र्म करने और पासवर्ड चुनने के लिए हम आपको एक लिंक ईमेल करेंगे। जारी रखकर आप {terms} और {privacy} स्वीकार करते हैं।
    </>
  ),
  terms: 'शर्तें',
  privacy: 'निजता नीति',
  haveAccount: 'पहले से खाता है?',
  signIn: 'साइन इन करें',
  noMailTitle: 'ईमेल सेट अप नहीं है।',
  noMail: 'यह सर्वर अभी ईमेल नहीं भेज सकता, इसलिए साइन अप के लिए ज़रूरी लिंक नहीं भेज सकता। यहां किसी से आपको न्योता भेजने को कहें।',
  closedTitle: 'साइन अप बंद है।',
  closed: 'इस सर्वर पर लोग सिर्फ़ न्योते से आ सकते हैं। यहां किसी से आपको न्योता भेजने को कहें।',
}

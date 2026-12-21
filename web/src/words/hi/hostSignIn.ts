import type * as en from '../hostSignIn.js'
import type { Words } from '../../data/words.js'

export const HOST_SIGN_IN: Words<typeof en.HOST_SIGN_IN> = {
  signInTo: (name: string) => `${name} में साइन इन करें`,
  email: 'ईमेल',
  sendCode: 'मुझे ईमेल पर कोड भेजें',
  sentTo: (email: string) => `हमने ${email} पर एक कोड भेजा है। यह दस मिनट तक काम करेगा।`,
  noCode: 'ईमेल नहीं आया? पता जांचें, या जिन्होंने आपको न्योता भेजा है उनसे इसे जोड़ने को कहें।',
  code: 'ईमेल में मिला कोड',
  signIn: 'साइन इन करें',
  otherAddress: 'कोई दूसरा ईमेल इस्तेमाल करें',
  newCode: 'नया कोड भेजें',
  appCode: 'आपके ऐप का कोड, या बैकअप कोड',
  wrongCode: 'यह कोड काम नहीं किया। इसे जांचें या नया कोड मांगें।',
  tooMany: 'बहुत ज़्यादा कोशिशें हुईं। कुछ मिनट बाद फिर से कोशिश करें।',
  couldNotSend: 'कोड नहीं भेजा जा सका। फिर से कोशिश करें।',
  tuffAccount: 'अपना Tuff खाता इस्तेमाल करें',
  notIn: (name: string) => `यह खाता ${name} में नहीं है।`,
  providerFailed: 'इस तरीके से यहां साइन इन नहीं हो सका। इसके बजाय अपने ईमेल पर आया कोड इस्तेमाल करें।',
  expired: 'आपका साइन-इन खत्म हो गया है। फिर से साइन इन करें।',
  security: 'साइन-इन और सुरक्षा',
  securityHint: 'आपका पासवर्ड, दो-चरणीय सत्यापन, डिवाइस और कनेक्ट किए गए ऐप Tuff पर बदले जाते हैं।',
  openTuff: 'खोलें',
}

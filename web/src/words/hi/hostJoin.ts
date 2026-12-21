import type * as en from '../hostJoin.js'
import type { Words } from '../../data/words.js'

export const HOST_JOIN: Words<typeof en.HOST_JOIN> = {
  join: (where: string) => `${where} से जुड़ें`,
  yourName: 'आपका नाम',
  email: 'ईमेल',
  joinButton: 'जुड़ें',
  joining: 'जुड़ रहे हैं…',
  enterBoth: 'अपना नाम और ईमेल डालें।',
  enterName: 'अपना नाम डालें।',
  sentTo: (email: string) => `हमने ${email} पर एक कोड भेजा है। जुड़ने के लिए उसे डालें। यह दस मिनट तक काम करेगा।`,
  code: 'ईमेल में आया कोड',
  appCode: 'आपके ऐप का कोड या बैकअप कोड',
  wrongCode: 'यह कोड काम नहीं किया। उसे जांचें या नया कोड मांगें।',
  otherAddress: 'दूसरा ईमेल इस्तेमाल करें',
  newCode: 'नया कोड भेजें',
  tooMany: 'बहुत ज़्यादा कोशिशें हो गईं। कुछ मिनट बाद फिर से कोशिश करें।',
  couldntJoin: 'जुड़ नहीं सके। फिर से कोशिश करें।',
  confirmFirst: 'पहले अपने ईमेल की पुष्टि करें। हमारा भेजा लिंक खोलें, फिर इस न्योते पर वापस आएं।',
  noLonger: 'यह न्योता अब मान्य नहीं है। जिन्होंने न्योता भेजा था, उनसे नया मांगें।',
  sameEmail: 'पहले से Tuff इस्तेमाल करते हैं? वही ईमेल इस्तेमाल करें।',
}

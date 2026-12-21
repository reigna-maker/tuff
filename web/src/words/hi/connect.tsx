import type * as en from '../connect.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const CONNECT: Words<typeof en.CONNECT> = {
  docTitle: 'एजेंट कनेक्ट करें — Tuff',
  badLink: 'कनेक्शन का यह लिंक मान्य नहीं है। अपने एजेंट से फिर से शुरू करें।',
  didntWork: 'यह काम नहीं हुआ। फिर से कोशिश करें।',
  connectAnAgent: 'एजेंट कनेक्ट करें',
  signInFirst: 'पहले Tuff में साइन इन करें, फिर अनुमति देने के लिए आप यहां वापस आएंगे।',
  signIn: 'साइन इन करें',
  connectNamed: (agent: string) => `${agent} कनेक्ट करें`,
  wants: (agent: ReactNode) => <>{agent} आपकी ओर से Tuff में काम करना चाहता है।</>,
  goesTo: (host: ReactNode) => <>अनुमति देने पर आप {host} पर जाएंगे। अगर आप यह पता नहीं जानते, तो रद्द करें।</>,
  workspace: 'वर्कस्पेस',
  canChange: 'यह आपके प्रोजेक्ट, टास्क, दस्तावेज़ और चैट को वैसे ही पढ़ और बदल सकता है, जैसे आप कर सकते हैं।',
  cantDelete: 'यह कुछ भी मिटा नहीं सकता और वर्कस्पेस की सेटिंग नहीं बदल सकता।',
  underYourName: 'यह जो करता है, वह आपके नाम से दिखता है। अपने खाते में टोकन में जाकर इसे कभी भी डिस्कनेक्ट करें।',
  signInAs: 'इस रूप में साइन इन करें',
  you: (name: string) => `${name} (आप)`,
  wantsAs: (client: ReactNode, agent: ReactNode) => (
    <>
      {client} Tuff में {agent} के रूप में काम करना चाहता है।
    </>
  ),
  agentCanChange: (agent: string) => `यह सिर्फ़ ${agent} के प्रोजेक्ट में, ${agent} के अधिकारों के साथ काम करता है।`,
  agentUnderName: (agent: string) => `यह जो करता है, वह ${agent} के नाम से दिखता है। लोग और एजेंट में ${agent} के पेज पर इसे कभी भी डिस्कनेक्ट करें।`,
  access: 'ऐक्सेस',
  fullAccess: 'पूरा ऐक्सेस',
  readOnly: 'सिर्फ़ पढ़ने के लिए',
  canOnlyRead: 'यह आपके प्रोजेक्ट, टास्क, दस्तावेज़ और चैट को वैसे ही पढ़ सकता है, जैसे आप। यह कुछ नहीं बदल सकता।',
  agentCanRead: (agent: string) => `यह सिर्फ़ ${agent} के प्रोजेक्ट में पढ़ता है। यह कुछ नहीं बदल सकता।`,
  agentOnlyReads: (agent: string) => `${agent} सिर्फ़ पढ़ सकता है। जिसने इसे कनेक्ट किया, वह इसके पेज पर इसे बदल सकता है।`,
  allow: 'अनुमति दें',
  cancel: 'रद्द करें',
}

import type * as en from '../webhookKey.js'
import type { Words } from '../../data/words.js'

export const WEBHOOK_KEY: Words<typeof en.WEBHOOK_KEY> = {
  head: 'Authorization हेडर',
  hint: 'ऐसे रिसीवर के लिए जो अपनी कुंजी मांगता है। हर डिलीवरी के साथ भेजा जाता है और फिर कभी नहीं दिखाया जाता।',
  set: 'सेट है',
  notSet: 'सेट नहीं',
  add: 'जोड़ें',
  replace: 'बदलें',
  remove: 'हटाएं',
  save: 'सेव करें',
  cancel: 'रद्द करें',
  placeholder: 'Bearer …',
  bad: 'सादे टेक्स्ट की एक लाइन इस्तेमाल करें, 1 KB तक।',
  couldnt: 'हेडर सेव नहीं हो सका। फिर से कोशिश करें।',
  routine: 'Claude Code रूटीन',
  routineUrl: 'रूटीन URL',
  routineUrlHint: 'claude.ai/code/routines पर रूटीन के API ट्रिगर से।',
  routineRights:
    'रूटीन के लिए Tuff का MCP कनेक्टर कनेक्ट करते समय इस एजेंट के तौर पर साइन इन करें। तब यह इस एजेंट के अधिकारों और प्रोजेक्ट के साथ काम करेगा। आपके तौर पर साइन इन करने पर इसके पास आपके सभी अधिकार होंगे।',
  routineToken: 'रूटीन टोकन',
  routineTokenHint: 'Authorization के तौर पर भेजा जाता है। एक घंटे में 30 रन तक; Tuff इससे ज़्यादा नहीं भेजता।',
  routineBadUrl: 'रूटीन का URL इस्तेमाल करें: https://api.anthropic.com/v1/claude_code/routines/…/fire',
  routineLimit: 'एक घंटे में 30 रन तक।',
  routineMade: 'टोकन अभी कॉपी करें — यह फिर नहीं दिखाया जाएगा। रूटीन Tuff के MCP कनेक्टर से, या इस टोकन से पढ़ता और जवाब देता है।',
}

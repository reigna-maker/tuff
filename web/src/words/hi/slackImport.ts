import type * as en from '../slackImport.js'
import type { Words } from '../../data/words.js'
import { one } from './grammar.js'

/* Slack has no Hindi: its own screens, drawn in the steps, keep their English names. */
export const SLACK_IMPORT: Words<typeof en.SLACK_IMPORT> = {
  noChannels: 'इस एक्सपोर्ट में कोई चैनल नहीं है।',
  notAnExport: 'यह फ़ाइल Slack एक्सपोर्ट के तौर पर पढ़ी नहीं जा सकी। Slack में Import & export data से मिली .zip इस्तेमाल करें।',
  stopped: 'इंपोर्ट बीच में रुक गया। जो मैसेज आ गए वे रहेंगे, लेकिन बाकी यहां जोड़े नहीं जा सकते।',
  attachedInSlack: (name: string) => `Slack में अटैच: ${name}`,
  importFromSlack: 'Slack से इंपोर्ट करें',
  howTo: 'Slack से एक्सपोर्ट कैसे करें',
  progress: (done: number, of: number, what: 'files' | 'messages') =>
    `${of} में से ${done} ${what === 'files' ? (one(of) ? 'फ़ाइल' : 'फ़ाइलें') : 'मैसेज'}`,
  brings: 'थ्रेड, नाम, समय और फ़ाइलें इंपोर्ट करता है।',
  import: 'इंपोर्ट करें',
  days: (n: number) => `${n} दिन`,
  gotIt: 'समझ गए',
  freePlan:
    'एक सामान्य एक्सपोर्ट में सिर्फ़ पब्लिक चैनल होते हैं। सारी बातचीत एक्सपोर्ट करने के लिए प्राइवेट चैनल और डायरेक्ट मैसेज को Slack का पेड प्लान और Slack की मंज़ूरी चाहिए। Slack के मुफ़्त प्लान पर एक्सपोर्ट में पिछले 90 दिनों के मैसेज और फ़ाइलें आती हैं।',
  step1: 'वर्कस्पेस की सेटिंग खोलें',
  step1Said: 'कंप्यूटर पर Slack में साइडबार में Admin पर क्लिक करें, फिर Workspace settings पर। यह सिर्फ़ Slack वर्कस्पेस के मालिक और एडमिन कर सकते हैं।',
  home: 'Home',
  dms: 'DMs',
  admin: 'Admin',
  manageMembers: 'Manage members',
  workspaceSettings: 'Workspace settings',
  billing: 'Billing',
  step2: 'Security → Import & export data',
  step2Said: 'Workspace settings आपके ब्राउज़र में खुलती है। Security टैब खोलें और Import & export data पर क्लिक करें।',
  settings: 'Settings',
  security: 'Security',
  permissions: 'Permissions',
  authentication: 'Authentication',
  importExport: 'Import & export data',
  step3: 'तारीखें चुनें और Start Export पर क्लिक करें',
  step3Said: 'Export टैब पर कोई तारीख सीमा चुनें या Entire history रहने दें, फिर Start Export पर क्लिक करें। Slack पीछे से फ़ाइल बनाता है।',
  export: 'Export',
  dateRange: 'Export date range: Entire history ▾',
  startExport: 'Start Export',
  step4: '.zip डाउनलोड करें',
  step4Said: 'तैयार होने पर Slack आपको ईमेल करता है। ईमेल का लिंक खोलें और .zip सेव करने के लिए Ready for download पर क्लिक करें।',
  exportReady: '✉ Your Slack export is ready',
  workspaceExport: 'Workspace export · .zip',
  readyForDownload: 'Ready for download',
  step5: 'इसे यहां इंपोर्ट करें',
  step5Said: 'यहां वापस आकर Slack से इंपोर्ट करें पर क्लिक करें, .zip चुनें, चैनल चुनें और इंपोर्ट करें पर क्लिक करें।',
  exampleChannel: '◉ #general · 120 दिन',
}

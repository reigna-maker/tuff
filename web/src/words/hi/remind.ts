import type * as en from '../remind.js'
import type { Words } from '../../data/words.js'

export const REMIND: Words<typeof en.REMIND> = {
  reminder: 'रिमाइंडर',
  remindMe: 'मुझे याद दिलाएं',
  reminderSet: (when: string) => `रिमाइंडर: ${when}`,
  noReminder: 'कोई रिमाइंडर सेट नहीं',
  remindMeAbout: (title: string) => `${title} के बारे में याद दिलाएं`,
  laterToday: 'आज बाद में',
  tomorrow: 'कल',
  nextWeek: 'अगले हफ़्ते',
  pick: 'तारीख और समय चुनें',
  date: 'तारीख',
  time: 'समय',
  set: 'रिमाइंडर सेट करें',
  remove: 'रिमाइंडर हटाएं',
  today: 'आज',
  dayAt: (day: string, time: string) => `${day}, ${time}`,
  past: 'वह समय बीत चुका है।',
  couldNotSet: 'रिमाइंडर सेट नहीं हो सका। फिर से कोशिश करें।',
}

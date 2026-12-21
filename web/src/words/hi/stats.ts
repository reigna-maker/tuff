import type * as en from '../stats.js'
import type { Words } from '../../data/words.js'

export const STATS: Words<typeof en.STATS> = {
  stats: 'आंकड़े',
  open: 'खुले',
  overdue: 'अतिदेय',
  finishedFourWeeks: 'पूरे हुए, 4 हफ़्ते',
  nOpen: (n: number) => `${n} खुले`,
  nOverdue: (n: number) => `${n} अतिदेय`,
  nFinishedFourWeeks: (n: number) => ` · ${n} पूरे हुए, 4 हफ़्ते`,
  finishedByWeek: 'पूरे हुए, हफ़्ते के हिसाब से',
  inTwelveWeeks: (n: number) => `12 हफ़्तों में ${n}`,
  thisWeek: 'इस हफ़्ते',
  chart: (title: string, said: string) => `${title}: ${said}`,
  hoursThirtyDays: 'घंटे, 30 दिन',
  aTask: 'टास्क पर',
  notOnATask: 'किसी टास्क पर नहीं',
  activity: 'गतिविधि',
  activeDays: (n: number) => `${n} सक्रिय दिन`,
  actions: (n: number) => `${n} ऐक्शन`,
  activityOver: (weeks: number, days: string, actions: string) => `${weeks} हफ़्तों की गतिविधि: ${days}, ${actions}`,
  less: 'कम',
  more: 'ज़्यादा',
}

import type * as en from '../activity.js'
import type { Words } from '../../data/words.js'

export const ACTIVITY: Words<typeof en.ACTIVITY> = {
  findIn: 'गतिविधि में खोजें',
  all: 'सभी',
  noneMatch: (words: string) => `“${words}” से मेल खाती कोई गतिविधि नहीं।`,
  noneIn: (tab: string) => `${tab} में अभी कोई गतिविधि नहीं है।`,
  emptyBody: 'इस प्रोजेक्ट में जो भी होता है, वह यहां दिखता है — किसने किया और कब।',
  showMore: 'और दिखाएं',
}

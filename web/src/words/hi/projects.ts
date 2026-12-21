import type * as en from '../projects.js'
import type { Words } from '../../data/words.js'

export const PROJECTS_SAID: Words<typeof en.PROJECTS_SAID> = {
  noProjectsYet: 'अभी कोई प्रोजेक्ट नहीं।',
  whatAProjectIs: 'प्रोजेक्ट अपने टास्क, चैट, दस्तावेज़ और घोषणाएं एक जगह रखता है।',
  archive: 'संग्रहित करें',
  more: 'और',
  moveToBin: 'ट्रैश में ले जाएं',
  unarchive: 'संग्रह से निकालें',
  restore: 'वापस लाएं',
  deletePermanently: 'हमेशा के लिए मिटाएं',
  pressAgain: 'फिर से दबाएं',
  archivedOn: (day: string) => `${day} को संग्रहित`,
  deletedOn: (day: string, left: string) => `${day} को मिटाया गया · ${left}`,
  lessThanADay: 'एक दिन से कम बाकी',
  daysLeft: (n: number) => `${n} दिन बाकी`,
}

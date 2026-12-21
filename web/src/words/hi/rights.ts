import type * as en from '../rights.js'
import type { Words } from '../../data/words.js'

export const RIGHTS_SAID: Words<typeof en.RIGHTS_SAID> = {
  createTasks: 'टास्क बनाना',
  deleteTasks: 'टास्क मिटाना',
  createChannels: 'चैनल बनाना',
  deleteChannels: 'चैनल मिटाना',
  editOthers: 'दूसरों के टास्क बदलना',
  changeSettings: 'सेटिंग बदलना',
  editOthersHint: 'उनकी घोषणाएं, दस्तावेज़ और टिप्पणियां भी',
  deleteTasksHint: 'दूसरों के दस्तावेज़, फ़ाइलें और लिंक भी',
  createTasksLine: 'प्रोजेक्ट में टास्क जोड़ सकते हैं।',
  deleteTasksLine: 'दूसरों के टास्क, दस्तावेज़, फ़ाइलें और लिंक मिटा सकते हैं।',
  createChannelsLine: 'प्रोजेक्ट की चैट में चैनल बना सकते हैं।',
  deleteChannelsLine: 'प्रोजेक्ट के चैनल मिटा सकते हैं।',
  editOthersLine: 'दूसरों के टास्क, घोषणाएं, दस्तावेज़ और टिप्पणियां बदल सकते हैं।',
  changeSettingsLine: 'प्रोजेक्ट के टूल और उसमें कौन है, बदल सकते हैं, और उसे संग्रहित कर सकते हैं या मिटा सकते हैं।',
}

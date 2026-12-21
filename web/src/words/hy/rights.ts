import type * as en from '../rights.js'
import type { Words } from '../../data/words.js'

export const RIGHTS_SAID: Words<typeof en.RIGHTS_SAID> = {
  createTasks: 'Ստեղծել առաջադրանքներ',
  deleteTasks: 'Ջնջել առաջադրանքներ',
  createChannels: 'Ստեղծել ալիքներ',
  deleteChannels: 'Ջնջել ալիքներ',
  editOthers: 'Խմբագրել ուրիշների առաջադրանքները',
  changeSettings: 'Փոխել կարգավորումները',
  editOthersHint: 'Նաև նրանց հայտարարությունները, փաստաթղթերն ու մեկնաբանությունները',
  deleteTasksHint: 'Նաև ուրիշների փաստաթղթերը, ֆայլերն ու հղումները',
  createTasksLine: 'Կարող է առաջադրանքներ ավելացնել նախագծում։',
  deleteTasksLine: 'Կարող է ջնջել ուրիշների առաջադրանքները, փաստաթղթերը, ֆայլերն ու հղումները։',
  createChannelsLine: 'Կարող է ալիքներ ստեղծել նախագծի զրուցարանում։',
  deleteChannelsLine: 'Կարող է ջնջել նախագծի ալիքները։',
  editOthersLine: 'Կարող է խմբագրել ուրիշների առաջադրանքները, հայտարարությունները, փաստաթղթերն ու մեկնաբանությունները։',
  changeSettingsLine: 'Կարող է փոխել նախագծի գործիքներն ու մասնակիցներին, արխիվացնել կամ ջնջել այն։',
}

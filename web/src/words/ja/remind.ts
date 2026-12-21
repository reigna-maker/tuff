import type * as en from '../remind.js'
import type { Words } from '../../data/words.js'

export const REMIND: Words<typeof en.REMIND> = {
  reminder: 'リマインダー',
  remindMe: 'リマインド',
  reminderSet: (when: string) => `リマインダー：${when}`,
  noReminder: 'リマインダーなし',
  remindMeAbout: (title: string) => `「${title}」をリマインド`,
  laterToday: '今日このあと',
  tomorrow: '明日',
  nextWeek: '来週',
  pick: '日時を選択',
  date: '日付',
  time: '時刻',
  set: 'リマインダーを設定',
  remove: 'リマインダーを削除',
  today: '今日',
  dayAt: (day: string, time: string) => `${day} ${time}`,
  past: 'その時刻はすでに過ぎています。',
  couldNotSet: 'リマインダーを設定できませんでした。もう一度お試しください。',
}

import type * as en from '../calendarFeed.js'
import type { Words } from '../../data/words.js'

export const CALENDAR_FEED: Words<typeof en.CALENDAR_FEED> = {
  head: '日曆連結',
  about: '一個私人連結，包含你在此工作區中有日期的任務和你參加的活動。可在 Google 日曆、Apple 行事曆或 Outlook 中訂閱。',
  get: '取得連結',
  onSince: (day: string) => `自 ${day} 起開啟`,
  lastRead: (when: string) => `上次讀取：${when}`,
  notReadYet: '尚未被日曆讀取',
  newLink: '取得新連結',
  turnOff: '關閉',
  copyItNow: '請立即複製此連結。之後將無法再次查看。',
  oldStopped: '舊連結已失效。',
  anyone: '任何擁有此連結的人都能看到這些任務和活動的標題與日期。',
  copy: '複製',
  copied: '已複製',
  openInApp: '在日曆 App 中開啟',
  googleHow: 'Google 日曆：在「其他日曆」旁選擇 + › 透過網址新增，然後貼上連結。',
  appleHow: 'Apple 行事曆：在 iPhone 或 Mac 上選擇「在日曆 App 中開啟」。',
  failed: '無法變更日曆連結。請再試一次。',
  securityOn: '日曆連結已開啟',
  openSettings: '日曆設定',
  unreadStops: '90 天內沒有日曆讀取的連結將停止運作。',
  alsoTurnsOff: '登出其他裝置也會關閉你的日曆連結。',
}

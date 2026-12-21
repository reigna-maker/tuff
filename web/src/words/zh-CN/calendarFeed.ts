import type * as en from '../calendarFeed.js'
import type { Words } from '../../data/words.js'

export const CALENDAR_FEED: Words<typeof en.CALENDAR_FEED> = {
  head: '日历链接',
  about: '一个私人链接，包含你在此工作区中有日期的任务和你参加的日程。可在 Google 日历、Apple 日历或 Outlook 中订阅。',
  get: '获取链接',
  onSince: (day: string) => `自 ${day} 起开启`,
  lastRead: (when: string) => `上次读取：${when}`,
  notReadYet: '尚未被日历读取',
  newLink: '获取新链接',
  turnOff: '关闭',
  copyItNow: '请立即复制此链接。之后将无法再次查看。',
  oldStopped: '旧链接已失效。',
  anyone: '任何拥有此链接的人都能看到这些任务和日程的标题与日期。',
  copy: '复制',
  copied: '已复制',
  openInApp: '在日历应用中打开',
  googleHow: 'Google 日历：在“其他日历”旁选择 + › 通过网址添加，然后粘贴链接。',
  appleHow: 'Apple 日历：在 iPhone 或 Mac 上选择“在日历应用中打开”。',
  failed: '无法更改日历链接。请重试。',
  securityOn: '日历链接已开启',
  openSettings: '日历设置',
  unreadStops: '90 天内没有日历读取的链接将停止工作。',
  alsoTurnsOff: '让其他设备退出登录也会关闭你的日历链接。',
}

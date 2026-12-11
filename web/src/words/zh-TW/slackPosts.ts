import type * as en from '../slackPosts.js'
import type { Words } from '../../data/words.js'

export const SLACK_POSTS: Words<typeof en.SLACK_POSTS> = {
  head: 'Slack',
  notSetUp: '這部伺服器尚未設定 Slack。',
  connect: '連結 Slack',
  connectAgain: '重新連結',
  connecting: '正在連結…',
  disconnect: '中斷連結',
  connectedTo: (team: string) => `已連結到 ${team}`,
  connectHint: '每個專案都可以把最新消息發布到一個 Slack 頻道。',
  disconnectHint: '專案將不再發布到 Slack，Compound 也會從 Slack 中移除。',
  broken: 'Slack 已不再接受 Compound。請重新連結以繼續使用。',
  previewsNeedAgain: '請重新連結，這樣貼到專案頻道中的 Compound 連結才會顯示預覽。',
  ownerConnects: '工作區擁有者可以在設定中連結 Slack。',
  channel: 'Slack 頻道',
  noChannel: '無頻道',
  privateMark: '私人',
  pickHint: '把 Compound 加入私人頻道後，頻道就會顯示在這裡：/invite @Compound。',
  willPost: (channel: string) =>
    `這個專案中的新任務、已完成的任務、留言和公告都會發布到 ${channel}。貼到那裡的這個專案連結會顯示預覽。該頻道中的任何人都能閱讀，即使對方不在 Compound 中。`,
  postHere: (channel: string) => `發布到 ${channel}`,
  posting: (channel: string, who: string) => `正在發布到 ${channel}，由 ${who} 設定。`,
  stopped: (channel: string) => `已停止：Compound 無法再發布到 ${channel}。請重新選擇頻道。`,
  stop: '停止發布',
  aPrivateChannel: '一個私人頻道',
}

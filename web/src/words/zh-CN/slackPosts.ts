import type * as en from '../slackPosts.js'
import type { Words } from '../../data/words.js'

export const SLACK_POSTS: Words<typeof en.SLACK_POSTS> = {
  head: 'Slack',
  notSetUp: '此服务器尚未设置 Slack。',
  connect: '连接 Slack',
  connectAgain: '重新连接',
  connecting: '正在连接…',
  disconnect: '断开连接',
  connectedTo: (team: string) => `已连接到 ${team}`,
  connectHint: '每个项目都可以把动态发布到一个 Slack 频道。',
  disconnectHint: '项目将不再发布到 Slack，Compound 也会从 Slack 中移除。',
  broken: 'Slack 已不再接受 Compound。请重新连接以继续。',
  previewsNeedAgain: '重新连接 Slack 后，粘贴到项目频道中的 Compound 链接才会显示预览。',
  ownerConnects: '工作区所有者可以在设置中连接 Slack。',
  channel: 'Slack 频道',
  noChannel: '无频道',
  privateMark: '私有',
  pickHint: '把 Compound 添加到私有频道后，它会显示在这里：/invite @Compound。',
  willPost: (channel: string) =>
    `此项目的新任务、已完成的任务、评论和公告会发布到 ${channel}。粘贴到那里的此项目链接会显示预览。该频道中的任何人都能看到，即使他们不在 Compound 中。`,
  postHere: (channel: string) => `发布到 ${channel}`,
  posting: (channel: string, who: string) => `正在发布到 ${channel}，由 ${who} 选择。`,
  stopped: (channel: string) => `已停止：Compound 无法再发布到 ${channel}。请重新选择频道。`,
  stop: '停止发布',
  aPrivateChannel: '一个私有频道',
}

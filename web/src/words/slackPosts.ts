import { say } from '../data/words.js'

/** Slack, in the workspace's settings and a project's — `ui/Slack.tsx`. */
export const SLACK_POSTS = say('slackPosts', 'SLACK_POSTS', {
  head: 'Slack',
  notSetUp: 'Slack isn’t set up on this server.',
  connect: 'Connect Slack',
  connectAgain: 'Connect again',
  connecting: 'Connecting…',
  disconnect: 'Disconnect',
  connectedTo: (team: string) => `Connected to ${team}`,
  connectHint: 'Each project can post its news to a Slack channel.',
  disconnectHint: 'Projects stop posting to Slack, and Tuff is removed from it.',
  broken: 'Slack stopped accepting Tuff. Connect it again to carry on.',
  previewsNeedAgain: 'Connect again so links to Tuff pasted in a project’s channel show a preview.',
  ownerConnects: 'The workspace owner connects Slack in Settings.',

  channel: 'Slack channel',
  noChannel: 'No channel',
  privateMark: 'private',
  pickHint: 'Private channels show here once you add Tuff to them: /invite @Tuff.',
  willPost: (channel: string) =>
    `New tasks, finished tasks, comments and announcements in this project will be posted in ${channel}. Links to this project pasted there show a preview. Anyone in that channel can read them, even if they aren’t in Tuff.`,
  postHere: (channel: string) => `Post to ${channel}`,
  posting: (channel: string, who: string) => `Posting to ${channel}, set by ${who}.`,
  stopped: (channel: string) => `Stopped: Tuff can’t post in ${channel} any more. Choose a channel again.`,
  stop: 'Stop posting',
  aPrivateChannel: 'a private channel',
})

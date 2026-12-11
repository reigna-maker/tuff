import type * as en from '../slackPosts.js'
import type { Words } from '../../data/words.js'

export const SLACK_POSTS: Words<typeof en.SLACK_POSTS> = {
  head: 'Slack',
  notSetUp: '이 서버에는 Slack이 설정되어 있지 않아요.',
  connect: 'Slack 연결',
  connectAgain: '다시 연결',
  connecting: '연결하는 중…',
  disconnect: '연결 해제',
  connectedTo: (team: string) => `${team}에 연결됨`,
  connectHint: '각 프로젝트의 소식을 Slack 채널에 게시할 수 있어요.',
  disconnectHint: '프로젝트가 더 이상 Slack에 게시하지 않고, Slack에서 Compound가 제거돼요.',
  broken: 'Slack이 더 이상 Compound를 받지 않아요. 계속하려면 다시 연결하세요.',
  previewsNeedAgain: '프로젝트 채널에 붙여 넣은 Compound 링크에 미리 보기가 표시되도록 다시 연결하세요.',
  ownerConnects: '워크스페이스 소유자가 설정에서 Slack을 연결해요.',
  channel: 'Slack 채널',
  noChannel: '채널 없음',
  privateMark: '비공개',
  pickHint: '비공개 채널은 Compound를 추가하면 여기에 표시돼요: /invite @Compound',
  willPost: (channel: string) =>
    `이 프로젝트의 새 작업, 완료된 작업, 댓글, 공지가 ${channel}에 게시돼요. 그곳에 붙여 넣은 이 프로젝트의 링크에는 미리 보기가 표시돼요. 그 채널에 있는 사람은 Compound를 쓰지 않아도 누구나 읽을 수 있어요.`,
  postHere: (channel: string) => `${channel}에 게시`,
  posting: (channel: string, who: string) => `${channel}에 게시 중 · 설정: ${who}`,
  stopped: (channel: string) => `중지됨: Compound가 더 이상 ${channel}에 게시할 수 없어요. 채널을 다시 선택하세요.`,
  stop: '게시 중지',
  aPrivateChannel: '비공개 채널',
}

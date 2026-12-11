import type * as en from '../hostJoin.js'
import type { Words } from '../../data/words.js'

export const HOST_JOIN: Words<typeof en.HOST_JOIN> = {
  join: (where: string) => `${where}에 참여`,
  yourName: '이름',
  email: '이메일',
  joinButton: '참여',
  joining: '참여하는 중…',
  enterBoth: '이름과 이메일을 입력하세요.',
  enterName: '이름을 입력하세요.',
  sentTo: (email: string) => `${email}(으)로 코드를 보냈어요. 참여하려면 코드를 입력하세요. 코드는 10분 동안 유효해요.`,
  code: '이메일로 받은 코드',
  appCode: '앱의 코드 또는 복구 코드',
  wrongCode: '코드가 맞지 않아요. 확인하거나 새 코드를 요청하세요.',
  otherAddress: '다른 이메일 사용',
  newCode: '새 코드 보내기',
  tooMany: '시도 횟수가 너무 많아요. 몇 분 후 다시 시도해 주세요.',
  couldntJoin: '참여하지 못했어요. 다시 시도해 주세요.',
  confirmFirst: '먼저 이메일을 확인하세요. 보내 드린 링크를 연 다음 이 초대로 돌아오세요.',
  noLonger: '더 이상 유효하지 않은 초대예요. 초대한 사람에게 새 초대를 요청하세요.',
  sameEmail: '이미 Compound를 쓰고 있나요? 같은 이메일을 사용하세요.',
}

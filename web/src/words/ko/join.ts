import type * as en from '../join.js'
import type { Words } from '../../data/words.js'
import { josa } from './grammar.js'

export const JOIN: Words<typeof en.JOIN> = {
  docTitle: '참여 — Compound',
  docTitleIn: (workspace: string) => `참여 — ${workspace}`,
  couldntJoin: '참여하지 못했어요. 다시 시도해 주세요.',
  enterAll: '이름, 이메일, 비밀번호를 입력하세요.',
  codeMismatch: '코드가 일치하지 않아요.',
  confirmFirst: '먼저 이메일을 확인하세요. 보내 드린 링크를 열어 비밀번호를 정한 다음 참여하세요.',
  confirmFirstNoMail:
    '이메일이 확인되지 않았고, 이 서버는 아직 이메일을 보낼 수 없어요. 서버 소유자에게 이메일을 설정하거나 다시 초대해 달라고 요청하세요.',
  noLonger: '더 이상 유효하지 않은 링크예요',
  noLongerBody: '이미 사용되었거나, 만료되었거나, 취소되었어요. 초대한 사람에게 새 링크를 요청하세요.',
  theWorkspace: '워크스페이스',
  alreadyIn: (where: string) => `이미 ${where}에 참여하고 있어요`,
  signedInAnd: (name: string, where: string) => `${josa(name, '으로')} 로그인되어 있고, ${josa(where, '은')} 내 워크스페이스 중 하나예요.`,
  open: (where: string) => `${where} 열기`,
  join: (where: string) => `${where}에 참여`,
  signedInAs: (name: string, email: string) => `${name}(${email})(으)로 로그인되어 있어요.`,
  sentTo: (email: string) => `이 초대는 ${email}(으)로 보낸 거예요.`,
  joining: '참여하는 중…',
  anotherAccount: '다른 계정 사용',
  newOrNot: 'Compound가 처음인가요? 비밀번호를 정하세요. 이미 계정이 있나요? 그 계정의 이메일과 비밀번호를 사용하세요.',
  yourName: '이름',
  email: '이메일',
  code: '앱의 코드 또는 복구 코드',
  joinButton: '참여',
}

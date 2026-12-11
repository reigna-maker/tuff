import type * as en from '../signUp.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'

export const SIGN_UP: Words<typeof en.SIGN_UP> = {
  docTitle: '시작하기 — Compound',
  tooMany: '시도 횟수가 너무 많아요. 몇 분 후 다시 시도해 주세요.',
  couldntCreate: '계정을 만들지 못했어요. 입력란을 확인하고 다시 시도해 주세요.',
  couldntReach: 'Compound에 연결하지 못했어요. 연결 상태를 확인하고 다시 시도해 주세요.',
  checkEmail: '이메일을 확인하세요.',
  differentEmail: '다른 이메일 사용',
  start: '워크스페이스를 시작하세요.',
  yourName: '이름',
  email: '이메일',
  notAnEmail: '올바른 이메일 주소가 아닌 것 같아요.',
  creating: '보내는 중…',
  create: '계속',
  accept: (terms: ReactNode, privacy: ReactNode) => (
    <>
      이메일을 확인하고 비밀번호를 정할 수 있는 링크를 보내 드려요. 계속하면 {terms} 및 {privacy}에 동의하게 돼요.
    </>
  ),
  terms: '이용약관',
  privacy: '개인정보처리방침',
  haveAccount: '이미 계정이 있나요?',
  signIn: '로그인',
  noMailTitle: '이메일이 설정되지 않았어요.',
  noMail: '이 서버는 아직 이메일을 보낼 수 없어서 가입에 필요한 링크를 보낼 수 없어요. 이 서버를 쓰는 사람에게 초대를 요청하세요.',
  closedTitle: '가입이 닫혀 있어요.',
  closed: '이 서버는 초대받은 사람만 참여할 수 있어요. 이 서버를 쓰는 사람에게 초대를 요청하세요.',
}

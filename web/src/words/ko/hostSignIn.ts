import type * as en from '../hostSignIn.js'
import type { Words } from '../../data/words.js'

export const HOST_SIGN_IN: Words<typeof en.HOST_SIGN_IN> = {
  signInTo: (name: string) => `${name}에 로그인`,
  email: '이메일',
  sendCode: '이메일로 코드 받기',
  sentTo: (email: string) => `${email}(으)로 코드를 보냈어요. 코드는 10분 동안 유효해요.`,
  noCode: '이메일이 오지 않았나요? 주소를 확인하거나, 초대한 사람에게 이 주소를 추가해 달라고 요청하세요.',
  code: '이메일로 받은 코드',
  signIn: '로그인',
  otherAddress: '다른 이메일 사용',
  newCode: '새 코드 보내기',
  appCode: '앱의 코드 또는 복구 코드',
  wrongCode: '코드가 맞지 않아요. 확인하거나 새 코드를 요청하세요.',
  tooMany: '시도 횟수가 너무 많아요. 몇 분 후 다시 시도해 주세요.',
  couldNotSend: '코드를 보내지 못했어요. 다시 시도해 주세요.',
  tuffAccount: 'Compound 계정 사용',
  notIn: (name: string) => `이 계정은 ${name}에 속해 있지 않아요.`,
  providerFailed: '여기서는 그 방법으로 로그인할 수 없어요. 대신 이메일로 받은 코드를 사용하세요.',
  expired: '로그인이 만료되었어요. 다시 로그인하세요.',
  security: '로그인 및 보안',
  securityHint: '비밀번호, 2단계 인증, 기기, 연결된 앱은 Compound에서 변경해요.',
  openTuff: '열기',
}

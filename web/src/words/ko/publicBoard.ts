import type * as en from '../publicBoard.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_BOARD: Words<typeof en.PUBLIC_BOARD> = {
  notSharedTitle: '공유되지 않음 — Tuff',
  notShared: '공유되지 않은 보드예요.',
  notSharedBody: '링크가 꺼졌거나 프로젝트가 보관 또는 삭제되었을 수 있어요.',
  lockedTitle: '비밀번호 필요 — Tuff',
  locked: '비밀번호를 입력하세요',
  lockedBody: '이 링크를 보낸 사람에게 비밀번호를 물어보세요.',
  password: '비밀번호',
  unlock: '보드 보기',
  wrongPassword: '비밀번호가 틀렸어요.',
  tooMany: '시도 횟수가 너무 많아요. 나중에 다시 시도하세요.',
  couldntLoad: '보드를 불러오지 못했어요. 다시 시도하세요.',
  viewOnly: '보기 전용',
  steps: '단계',
  close: '닫기',
  taskGone: '이 작업은 더 이상 보드에 없어요.',
}

export const BOARD_SHARING: Words<typeof en.BOARD_SHARING> = {
  head: '보드를 웹에 공유',
  on: '보드를 웹에 공유',
  hint: '링크가 있는 사람은 누구나 로그인하지 않고 보드를 보고 작업을 열 수 있어요. 아무것도 바꿀 수는 없어요.',
  managersOnly: '이 프로젝트를 관리하는 사람만 변경할 수 있어요.',
  archived: '보드를 공유하려면 프로젝트 보관을 해제하세요.',
  link: '링크',
  copy: '복사',
  copied: '복사됨',
  open: '열기',
  password: '비밀번호',
  noPassword: '없음. 링크가 있는 사람은 누구나 보드를 볼 수 있어요.',
  hasPassword: '설정됨. 보드가 먼저 비밀번호를 물어요.',
  setPassword: '비밀번호 설정',
  change: '변경',
  remove: '삭제',
  newPassword: '새 비밀번호',
  save: '저장',
  cancel: '취소',
  tooShort: '8자 이상 입력하세요.',
  couldntSave: '저장하지 못했어요. 다시 시도하세요.',
  shared: '웹에 공유된 보드',
}

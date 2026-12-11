import type * as en from '../webhookKey.js'
import type { Words } from '../../data/words.js'

export const WEBHOOK_KEY: Words<typeof en.WEBHOOK_KEY> = {
  head: 'Authorization 헤더',
  hint: '자체 키를 요구하는 수신 측에 사용해요. 매번 전송할 때 함께 보내며 다시 표시되지 않아요.',
  set: '설정됨',
  notSet: '설정 안 됨',
  add: '추가',
  replace: '교체',
  remove: '제거',
  save: '저장',
  cancel: '취소',
  placeholder: 'Bearer …',
  bad: '최대 1KB의 일반 텍스트 한 줄을 사용하세요.',
  couldnt: '헤더를 저장하지 못했어요. 다시 시도해 주세요.',
  routine: 'Claude Code 루틴',
  routineUrl: '루틴 URL',
  routineUrlHint: 'claude.ai/code/routines에서 루틴의 API 트리거에 있는 URL이에요.',
  routineRights:
    '루틴에 Compound의 MCP 커넥터를 연결할 때 이 에이전트로 로그인하세요. 그러면 이 에이전트의 권한과 프로젝트로 작업해요. 내 계정으로 로그인하면 내 권한을 모두 가져요.',
  routineToken: '루틴 토큰',
  routineTokenHint: 'Authorization으로 보내요. 한 시간에 최대 30번 실행하며, Compound는 그 이상 보내지 않아요.',
  routineBadUrl: '루틴의 URL을 사용하세요: https://api.anthropic.com/v1/claude_code/routines/…/fire',
  routineLimit: '한 시간에 최대 30번 실행해요.',
  routineMade: '지금 토큰을 복사하세요. 다시 표시되지 않아요. 루틴은 Compound의 MCP 커넥터나 이 토큰으로 읽고 답해요.',
}

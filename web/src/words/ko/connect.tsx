import type * as en from '../connect.js'
import type { Words } from '../../data/words.js'
import type { ReactNode } from 'react'
import { josa } from './grammar.js'

export const CONNECT: Words<typeof en.CONNECT> = {
  docTitle: '에이전트 연결 — Compound',
  badLink: '유효하지 않은 연결 링크예요. 에이전트에서 다시 시작하세요.',
  didntWork: '처리하지 못했어요. 다시 시도해 주세요.',
  connectAnAgent: '에이전트 연결',
  signInFirst: '먼저 Compound에 로그인하세요. 그런 다음 여기로 돌아와 허용할 수 있어요.',
  signIn: '로그인',
  connectNamed: (agent: string) => `${agent} 연결`,
  wants: (agent: ReactNode) => <>{agent}에서 나를 대신해 Compound에서 일하려고 해요.</>,
  goesTo: (host: ReactNode) => <>허용하면 {host}(으)로 이동해요. 모르는 주소라면 취소하세요.</>,
  workspace: '워크스페이스',
  canChange: '내가 할 수 있는 만큼 프로젝트, 작업, 문서, 채팅을 읽고 변경할 수 있어요.',
  cantDelete: '아무것도 삭제할 수 없고, 워크스페이스 설정도 변경할 수 없어요.',
  underYourName: '한 작업은 내 이름으로 표시돼요. 언제든 계정의 토큰에서 연결을 해제할 수 있어요.',
  signInAs: '로그인할 계정',
  you: (name: string) => `${name}(나)`,
  wantsAs: (client: ReactNode, agent: ReactNode) => (
    <>
      {client}에서 {agent}(으)로 Compound에서 일하려고 해요.
    </>
  ),
  agentCanChange: (agent: string) => `${agent}의 프로젝트에서만, ${agent}의 권한으로 일해요.`,
  agentUnderName: (agent: string) =>
    `한 작업은 ${agent}의 이름으로 표시돼요. 언제든 사람 및 에이전트의 ${agent} 페이지에서 연결을 해제할 수 있어요.`,
  access: '권한',
  fullAccess: '전체 권한',
  readOnly: '읽기 전용',
  canOnlyRead: '내가 할 수 있는 만큼 프로젝트, 작업, 문서, 채팅을 읽을 수 있어요. 아무것도 변경할 수 없어요.',
  agentCanRead: (agent: string) => `${agent}의 프로젝트에서만 읽어요. 아무것도 변경할 수 없어요.`,
  agentOnlyReads: (agent: string) => `${josa(agent, '은')} 읽기만 할 수 있어요. 연결한 사람이 해당 페이지에서 바꿀 수 있어요.`,
  allow: '허용',
  cancel: '취소',
}

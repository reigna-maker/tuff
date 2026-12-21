import type * as en from '../forge.js'
import type { Words } from '../../data/words.js'

export const FORGE: Words<typeof en.FORGE> = {
  head: 'GitLab 및 Gitea',
  host: '코드 호스트',
  address: '저장소 주소',
  token: '액세스 토큰',
  tokenHintGitlab: 'Maintainer 역할과 api 범위가 있는 프로젝트 액세스 토큰.',
  tokenHintGitea: '저장소 관리자 권한과 write:repository 범위가 있는 토큰.',
  connectHint:
    'Tuff가 저장소에 웹훅을 추가하고, 나중에 제거할 수 있도록 토큰을 보관해요. RED-12처럼 작업을 언급한 머지 리퀘스트와 브랜치는 그 작업에 표시되고 작업을 진행시켜요.',
  connect: '연결',
  connecting: '연결하는 중…',
  linkedBy: (who: string) => `${who} 님이 연결했어요. 저장소에서 온 변경 사항은 이 사람 이름으로 반영돼요.`,
  stopped: (who: string) => `중지됨: ${who} 님은 더 이상 이 프로젝트를 변경할 수 없어요. 연결을 해제한 뒤 다시 연결하세요.`,
  disconnect: '연결 해제',
  disconnecting: '연결 해제하는 중…',
  githubFirst: '이 프로젝트는 GitHub 저장소에 연결되어 있어요. GitLab 또는 Gitea를 쓰려면 먼저 연결을 해제하세요.',
  onGitlab: 'GitLab에서 보기',
  onGitea: 'Gitea에서 보기',
}

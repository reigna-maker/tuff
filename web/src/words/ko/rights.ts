import type * as en from '../rights.js'
import type { Words } from '../../data/words.js'

export const RIGHTS_SAID: Words<typeof en.RIGHTS_SAID> = {
  createTasks: '작업 만들기',
  deleteTasks: '작업 삭제',
  createChannels: '채널 만들기',
  deleteChannels: '채널 삭제',
  editOthers: '다른 사람의 작업 편집',
  changeSettings: '설정 변경',
  editOthersHint: '다른 사람의 공지, 문서, 댓글도 포함',
  deleteTasksHint: '다른 사람의 문서, 파일, 링크도 포함',
  createTasksLine: '프로젝트에 작업을 추가할 수 있어요.',
  deleteTasksLine: '다른 사람의 작업, 문서, 파일, 링크를 삭제할 수 있어요.',
  createChannelsLine: '프로젝트 채팅에서 채널을 만들 수 있어요.',
  deleteChannelsLine: '프로젝트의 채널을 삭제할 수 있어요.',
  editOthersLine: '다른 사람의 작업, 공지, 문서, 댓글을 편집할 수 있어요.',
  changeSettingsLine: '프로젝트의 도구와 참여자를 바꾸고, 프로젝트를 보관하거나 삭제할 수 있어요.',
}

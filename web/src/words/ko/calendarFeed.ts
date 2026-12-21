import type * as en from '../calendarFeed.js'
import type { Words } from '../../data/words.js'

export const CALENDAR_FEED: Words<typeof en.CALENDAR_FEED> = {
  head: '캘린더 링크',
  about:
    '이 워크스페이스에서 날짜가 있는 내 작업과 내가 참여하는 일정을 담은 비공개 링크예요. Google 캘린더, Apple 캘린더 또는 Outlook에서 구독하세요.',
  get: '링크 받기',
  onSince: (day: string) => `${day}부터 사용 중`,
  lastRead: (when: string) => `마지막 읽음 ${when}`,
  notReadYet: '아직 캘린더가 읽지 않았어요',
  newLink: '새 링크 받기',
  turnOff: '끄기',
  copyItNow: '지금 이 링크를 복사하세요. 다시 볼 수 없어요.',
  oldStopped: '이전 링크는 더 이상 작동하지 않아요.',
  anyone: '이 링크가 있는 사람은 누구나 이 작업과 일정의 제목과 날짜를 볼 수 있어요.',
  copy: '복사',
  copied: '복사됨',
  openInApp: '캘린더 앱에서 열기',
  googleHow: 'Google 캘린더: 다른 캘린더 옆의 + › URL로 추가를 선택하고 링크를 붙여넣으세요.',
  appleHow: 'Apple 캘린더: iPhone이나 Mac에서 캘린더 앱에서 열기를 선택하세요.',
  failed: '캘린더 링크를 바꾸지 못했어요. 다시 시도하세요.',
  securityOn: '캘린더 링크 켜짐',
  openSettings: '캘린더 설정',
  unreadStops: '90일 동안 어떤 캘린더도 읽지 않은 링크는 작동을 멈춰요.',
  alsoTurnsOff: '다른 기기에서 로그아웃하면 캘린더 링크도 꺼져요.',
}

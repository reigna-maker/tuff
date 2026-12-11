import type * as en from '../mailSettings.js'
import type { Words } from '../../data/words.js'

export const MAIL_SETTINGS: Words<typeof en.MAIL_SETTINGS> = {
  smtp: 'SMTP',
  resend: 'Resend',
  host: '서버',
  hostPlaceholder: 'smtp.example.com',
  port: '포트',
  security: '보안',
  tls: 'TLS',
  starttls: 'STARTTLS',
  none: '없음',
  user: '사용자 이름',
  userPlaceholder: '보통 내 이메일 주소',
  password: '비밀번호',
  key: 'API 키',
  keyPlaceholder: 're_…',
  saved: '저장됨',
  sender: '보내는 주소',
  senderPlaceholder: 'Compound <tuff@example.com>',
  fromEnv: '서버 환경 변수로 설정됨',
  fromEnvHint: '변경하려면 .env의 SMTP_URL 또는 RESEND_API_KEY를 수정하고 Compound를 다시 시작하세요.',
  via: (how: string, sender: string) => `${how}, 보내는 주소 ${sender}`,
  couldntSave: '저장하지 못했어요. 입력란을 확인하고 다시 시도해 주세요.',
}

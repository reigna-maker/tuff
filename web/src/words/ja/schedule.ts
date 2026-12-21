import type * as en from '../schedule.js'
import type { Words } from '../../data/words.js'
import type { TimeWords } from '../schedule.js'

export const SCHEDULE: Words<typeof en.SCHEDULE> = {
  fact: 'スケジュール',
  none: 'スケジュールなし',
  scheduleOf: (what: string) => `${what}のスケジュール`,
  at: '時刻',
  time: '時刻',
  hourly: 'その後1時間ごと',
  takeOff: '時刻を指定して実行しない',
  next: (when: string) => `次回の実行：${when}`,
  setBy: (name: string) => `${name}が設定`,
  paused: '一時停止中です。再開するには時刻をもう一度設定してください。',
  checksIn: (name: string) => `${name}が次にタスクを確認するときに実行します。`,
  setUpRunner: 'ランナーを設定',
  inRepeat: (said: string) => `スケジュール：${said}`,
  runNow: '今すぐ実行',
  runNowOf: (what: string) => `${what}を今すぐ実行`,
  ran: '開始しました。まもなくエージェントが取りかかります。',
  tooSoon: '15分以内に実行済みです。あとでもう一度お試しください。',
  couldntRun: '実行できませんでした。もう一度お試しください。',
  agentPaused: 'このタスクのエージェントは一時停止中です。「続行」を押すと再開します。',
  tryRun: '試し実行',
  tryRunOf: (what: string) => `${what}を試し実行：エージェントは何も変更せず、何をするかを伝えます`,
  tried: '試し実行を開始しました。エージェントは何も変更せず、何をするかを伝えます。',
  cantTry: '今は試し実行できるエージェントがいません。すでにこのタスクで作業中のエージェントがいる可能性があります。',
  couldntTry: '試し実行を開始できませんでした。もう一度お試しください。',
  scheduledBy: (name: string) => `スケジュール実行 · ${name}が設定`,
  runNowBy: (name: string) => `${name}が今すぐ実行`,
  tryRunBy: (name: string) => `${name}の試し実行`,
  wouldDo: '実行する内容',
  wouldDoSeen: 'このタスクを表示できる全員が読めます。',
  trialGaveWay: '停止：実際の実行に置き換わりました',
  trialUnsupported: 'このCLIは試し実行できません',
  trialNoToken: '試し実行に必要な閲覧のみのアクセス権を取得できませんでした',
  missed: 'スキップ：ランナーが接続されていませんでした',
  skipped: 'スキップ',
  /* As Google Calendar says it in Japanese: *平日（月〜金） 9:00*, *毎日、8:00から2時間ごと*. */
  said: (at: TimeWords): string => {
    if (at.hours) {
      if (at.daily && at.hours === 1 && at.clock === '00:00') return '1時間ごと'
      return `${at.days}、${at.time}から${at.hours}時間ごと`
    }
    return `${at.days} ${at.time}`
  },
}

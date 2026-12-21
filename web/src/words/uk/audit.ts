import type * as en from '../audit.js'
import type { Words } from '../../data/words.js'

/* Who was acted on stands after a colon, and a project's name in quotes after
   the noun, so no name is declined. `aProject`, `anAgent` and `aWebhook` are
   what the screen passes when it has no name: the lines say those without one. */
const A_PROJECT = 'проєкт'
const AN_AGENT = 'агент'
const A_WEBHOOK = 'вебхук'

const project = (p: string) => (p === A_PROJECT ? 'проєкт' : `проєкт «${p}»`)
const inProject = (p: string) => (p === A_PROJECT ? 'у проєкті' : `у проєкті «${p}»`)
const toProject = (p: string) => (p === A_PROJECT ? 'до проєкту' : `до проєкту «${p}»`)
const fromProject = (p: string) => (p === A_PROJECT ? 'з проєкту' : `з проєкту «${p}»`)
const agent = (a: string) => (a === AN_AGENT ? 'агента' : a)
const ofAgent = (a: string) => (a === AN_AGENT ? 'агента' : `агента ${a}`)
const to = (host: string) => (host === A_WEBHOOK ? '' : ` на ${host}`)

export const AUDIT: Words<typeof en.AUDIT> = {
  kind: 'Тип',
  person: 'Людина',
  allKinds: 'Уся активність',
  everyone: 'Усі',
  formerly: (name: string) => `${name} (прибрано)`,
  types: {
    sign_ins: 'Входи',
    people: 'Люди',
    rights: 'Права',
    settings: 'Налаштування',
    deletions: 'Видалення',
    integrations: 'Інтеграції',
    data: 'Експорт та імпорт',
  } as Record<string, string>,
  nothing: 'Тут поки нічого немає.',
  nothingNarrowed: 'Нічого не знайдено.',
  more: 'Показати більше',
  ownerOnly: 'Журнал аудиту може переглядати лише власник.',
  couldNotLoad: 'Не вдалося завантажити журнал аудиту. Спробуйте ще раз.',
  viaAgent: 'через ШІ-агента',
  viaGithub: 'з GitHub',
  viaGitlab: 'з GitLab',
  viaGitea: 'з Gitea',
  removed: (who: string, them: string) => `${who} прибрав(-ла) з робочого простору: ${them}`,
  rightsChanged: (who: string, them: string) => `${who} змінив(-ла) права в робочому просторі: ${them}`,
  clientMarked: (who: string, them: string) => `${who} позначив(-ла) як клієнта: ${them}`,
  clientCleared: (who: string, them: string) => `${who} зняв(-ла) позначку клієнта: ${them}`,
  projectRights: (who: string, them: string, p: string) => `${who} змінив(-ла) права ${inProject(p)}: ${them}`,
  addedTo: (who: string, them: string, p: string) => `${who} додав(-ла) ${toProject(p)}: ${them}`,
  removedFrom: (who: string, them: string, p: string) => `${who} прибрав(-ла) ${fromProject(p)}: ${them}`,
  left: (who: string, p: string) => `${who} вийшов(-ла) ${fromProject(p)}`,
  leftWorkspace: (who: string) => `${who} вийшов(-ла) з робочого простору`,
  switched: (who: string, what: string, value: string) => `${who} змінив(-ла) параметр «${what}»: ${value}`,
  settingsChanged: (who: string) => `${who} змінив(-ла) налаштування робочого простору`,
  binned: (who: string, p: string) => `${who} видалив(-ла) ${project(p)}`,
  restored: (who: string, p: string) => `${who} відновив(-ла) ${project(p)}`,
  workspaceDeleted: (who: string) => `${who} видалив(-ла) робочий простір`,
  workspaceRestored: 'Робочий простір відновлено',
  exported: (who: string) => `${who} експортував(-ла) робочий простір`,
  exportDownloaded: (who: string) => `${who} завантажив(-ла) експорт робочого простору`,
  imported: (who: string, from: string) => (from ? `${who} імпортував(-ла) експорт Tuff з ${from}` : `${who} імпортував(-ла) експорт Tuff`),
  connected: (who: string, what: string) => `${who} підключив(-ла) ${agent(what)}`,
  disconnected: (who: string, what: string) => `${who} відключив(-ла) ${agent(what)}`,
  linkedAs: (who: string, client: string, under: string) => `${who} підключив(-ла) ${agent(client)} від імені ${ofAgent(under)}`,
  unlinkedFrom: (who: string, client: string, from: string) => `${who} відключив(-ла) ${agent(client)} від ${ofAgent(from)}`,
  importStarted: (who: string, from: string) => `${who} почав(-ла) імпорт з ${from}`,
  importStopped: (who: string, from: string) => `${who} зупинив(-ла) імпорт з ${from}`,
  importEnded: (from: string) => `Імпорт з ${from} завершено`,
  importFailed: (from: string) => `Імпорт з ${from} зупинився`,
  webhookAdded: (who: string, host: string) => `${who} додав(-ла) вебхук${to(host)}`,
  webhookRemoved: (who: string, host: string) => `${who} видалив(-ла) вебхук${to(host)}`,
  aWebhook: A_WEBHOOK,
  webhookOff: (who: string, host: string) => `${who} вимкнув(-ла) вебхук${to(host)}`,
  webhookKeySet: (who: string, host: string) => `${who} задав(-ла) заголовок Authorization для вебхука${to(host)}`,
  webhookKeyChanged: (who: string, host: string) => `${who} замінив(-ла) заголовок Authorization для вебхука${to(host)}`,
  webhookKeyRemoved: (who: string, host: string) => `${who} прибрав(-ла) заголовок Authorization для вебхука${to(host)}`,
  agentReach: (who: string, what: string) => `${who} змінив(-ла) спосіб зв’язку з ${what === AN_AGENT ? 'агентом' : `агентом ${what}`}`,
  agentGitWithoutAskingOn: (who: string, what: string) =>
    `${who} дозволив(-ла) push, злиття і видалення гілок без запиту для ${ofAgent(what)}`,
  agentGitWithoutAskingOff: (who: string, what: string) =>
    `${who} увімкнув(-ла) запит перед push, злиттям і видаленням гілок для ${ofAgent(what)}`,
  webhookChanged: (who: string, host: string) => `${who} змінив(-ла) вебхук${to(host)}`,
  calendarLinkOn: (who: string) => `${who} увімкнув(-ла) посилання на календар`,
  calendarLinkOff: (who: string) => `${who} вимкнув(-ла) посилання на календар`,
  boardShared: (who: string, project: string) => `${who} опублікував(-ла) дошку проєкту ${project} в інтернеті`,
  boardUnshared: (who: string, project: string) => `${who} закрив(-ла) доступ до дошки проєкту ${project}`,
  boardPasswordSet: (who: string, project: string) => `${who} задав(-ла) пароль для опублікованої дошки проєкту ${project}`,
  boardPasswordChanged: (who: string, project: string) => `${who} змінив(-ла) пароль опублікованої дошки проєкту ${project}`,
  boardPasswordRemoved: (who: string, project: string) => `${who} прибрав(-ла) пароль з опублікованої дошки проєкту ${project}`,
  anAgent: AN_AGENT,
  someone: 'хтось',
  aProject: A_PROJECT,
}

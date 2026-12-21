import type * as en from '../workspaceMove.js'
import type { Words } from '../../data/words.js'
import { andList, count, plural } from './grammar.js'

const n = (k: number, one: string, few: string, many: string) => `${count(k)} ${plural(k, { one, few, many, other: few })}`

export const WORKSPACE_EXPORT: Words<typeof en.WORKSPACE_EXPORT> = {
  line: 'Экспорт рабочего пространства',
  hint: 'Скачайте всё одним файлом .zip. Tuff может импортировать его здесь или на вашем собственном сервере.',
  exportEllipsis: 'Экспортировать…',
  title: 'Экспорт рабочего пространства',
  what: (projects: number, people: number) =>
    `В файле — ${projects === 1 ? 'проект' : `все проекты (${count(projects)})`} с задачами, комментариями, документами, файлами, событиями, объявлениями и чатом, а также имена и адреса почты людей (${count(people)}).`,
  notIn: 'Личные сообщения, пароли, данные для входа, токены, агенты, вебхуки, интеграции и содержимое корзины не входят.',
  whoSees: 'Любой, у кого есть файл, может прочитать всё. Храните его в надёжном месте.',
  go: 'Экспортировать',
  starting: 'Запуск…',
  making: 'Создание файла…',
  ready: (size: string, until: string) => `Готово · ${size} · доступно до ${until}`,
  download: 'Скачать',
  leftOut: (k: number) => `Слишком большие файлы не вошли: ${count(k)}.`,
  failed: 'Экспорт остановился. Повторите попытку.',
  expired: 'Срок истёк. Экспортируйте снова, чтобы получить новый файл.',
  couldNotStart: 'Не удалось начать экспорт. Повторите попытку.',
  couldNotDownload: 'Не удалось скачать файл. Повторите попытку.',
}

export const IMPORT_TUFF: Words<typeof en.IMPORT_TUFF> = {
  title: 'Экспорт Tuff',
  where:
    'Выберите файл .zip, который Tuff создал при экспорте рабочего пространства. Ничего не импортируется, пока вы не нажмёте «Импортировать».',
  hint: 'Каждый проект переносится с задачами, документами, файлами, событиями, объявлениями и чатом — с теми же адресами и номерами.',
  choose: 'Выбрать файл',
  uploading: 'Загрузка…',
  reading: 'Чтение файла…',
  couldNotSend: 'Не удалось загрузить файл. Повторите попытку.',
  tooLarge: 'Этот архив слишком большой для импорта сюда.',
  from: (name: string) => `Из ${name}`,
  sameAddress: (slug: string) => `Ссылки на /${slug}/… открываются здесь.`,
  otherAddress: (slug: string) => `Ссылки на /${slug}/… будут открываться здесь, только если адрес этого рабочего пространства — ${slug}.`,
  counts: (tasks: number, docs: number, events: number, messages: number) =>
    [
      n(tasks, 'задача', 'задачи', 'задач'),
      n(docs, 'файл', 'файла', 'файлов'),
      n(events, 'событие', 'события', 'событий'),
      n(messages, 'сообщение', 'сообщения', 'сообщений'),
    ].join(' · '),
  newAddress: 'новый адрес',
  exists: 'Уже здесь из этого архива. Добавится только то, чего не хватает.',
  added: (name: string, rights: string) => `${name} · ${rights}`,
  noRights: 'может просматривать',
  nobodyAdded: 'Никто отсюда в него не добавляется.',
  notHere: (k: number, names: string) =>
    `Людей из архива нет в этом рабочем пространстве (${count(k)}): ${names}. Их имена остаются на том, что они написали. Пригласить их можно после импорта.`,
  partial: 'Архив большой, поэтому в этом списке могут быть не все.',
  notBrought: (parts: string[]) => `Не перенесено: ${andList(parts)}. Настройте их заново в настройках.`,
  agents: (k: number) => n(k, 'агент', 'агента', 'агентов'),
  webhooks: (k: number) => n(k, 'вебхук', 'вебхука', 'вебхуков'),
  integrations: (k: number) => n(k, 'интеграция', 'интеграции', 'интеграций'),
  roomHooks: (k: number) => n(k, 'вебхук канала', 'вебхука каналов', 'вебхуков каналов'),
  feedbackPages: (k: number) => n(k, 'страница отзывов', 'страницы отзывов', 'страниц отзывов'),
  publicLinks: (k: number) => n(k, 'общая ссылка', 'общие ссылки', 'общих ссылок'),
  timeEntries: (k: number) => n(k, 'запись времени', 'записи времени', 'записей времени'),
  import: 'Импортировать',
  cancel: 'Отмена',
  importing: (done: number, of: number) => `Импорт… ${count(done)} из ${count(of)} проектов`,
  imported: 'Импортировано.',
  stopped: 'Импорт остановился.',
  nProjects: (k: number) => n(k, 'проект', 'проекта', 'проектов'),
  nEvents: (k: number) => n(k, 'событие', 'события', 'событий'),
  nMessages: (k: number) => n(k, 'сообщение', 'сообщения', 'сообщений'),
  nPosts: (k: number) => n(k, 'объявление', 'объявления', 'объявлений'),
  noRoom: (k: number) => `файлы, для которых не хватило места (${count(k)})`,
  notInArchive: (k: number) => `файлы, которых нет в архиве (${count(k)})`,
  numbersTaken: (k: number) => `объекты, чей номер был занят и которые получили следующий (${count(k)})`,
  draftsLeft: (k: number) => n(k, 'черновик объявления', 'черновика объявлений', 'черновиков объявлений'),
  eventsLeft: (k: number) => `события, которые не удалось прочитать (${count(k)})`,
  invite: (k: number) => `Пригласить: ${count(k)}`,
  inviteWho: 'Каждый получит письмо с приглашением в проекты, где он был, с теми же правами.',
  inviting: 'Отправка приглашений…',
  invited: (k: number) => `Приглашено: ${count(k)}.`,
  notSent: (k: number) => `Не отправлено приглашений: ${count(k)}. Отправьте их снова в разделе «Люди и агенты».`,
  couldNotInvite: 'Не удалось отправить приглашения. Повторите попытку.',
}

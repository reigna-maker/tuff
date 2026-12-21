import type * as en from '../workspaceMove.js'
import type { Words } from '../../data/words.js'
import { andList, count, plural } from './grammar.js'

const n = (k: number, one: string, few: string, many: string) => `${count(k)} ${plural(k, { one, few, many, other: few })}`

export const WORKSPACE_EXPORT: Words<typeof en.WORKSPACE_EXPORT> = {
  line: 'Експорт робочого простору',
  hint: 'Завантажте все одним файлом .zip. Tuff може імпортувати його тут або на вашому власному сервері.',
  exportEllipsis: 'Експортувати…',
  title: 'Експорт робочого простору',
  what: (projects: number, people: number) =>
    `У файлі — ${projects === 1 ? 'проєкт' : `усі проєкти (${count(projects)})`} із завданнями, коментарями, документами, файлами, подіями, оголошеннями та чатом, а також імена й адреси пошти людей (${count(people)}).`,
  notIn: 'Особисті повідомлення, паролі, дані для входу, токени, агенти, вебхуки, інтеграції та вміст кошика не входять.',
  whoSees: 'Будь-хто, у кого є файл, може прочитати все. Зберігайте його в надійному місці.',
  go: 'Експортувати',
  starting: 'Запуск…',
  making: 'Створення файлу…',
  ready: (size: string, until: string) => `Готово · ${size} · доступно до ${until}`,
  download: 'Завантажити',
  leftOut: (k: number) => `Завеликі файли не ввійшли: ${count(k)}.`,
  failed: 'Експорт зупинився. Спробуйте ще раз.',
  expired: 'Термін минув. Експортуйте знову, щоб отримати новий файл.',
  couldNotStart: 'Не вдалося почати експорт. Спробуйте ще раз.',
  couldNotDownload: 'Не вдалося завантажити файл. Спробуйте ще раз.',
}

export const IMPORT_TUFF: Words<typeof en.IMPORT_TUFF> = {
  title: 'Експорт Tuff',
  where:
    'Виберіть файл .zip, який Tuff створив під час експорту робочого простору. Нічого не імпортується, доки ви не натиснете «Імпортувати».',
  hint: 'Кожен проєкт переноситься із завданнями, документами, файлами, подіями, оголошеннями та чатом — з тими самими адресами й номерами.',
  choose: 'Вибрати файл',
  uploading: 'Завантаження…',
  reading: 'Читання файлу…',
  couldNotSend: 'Не вдалося завантажити файл. Спробуйте ще раз.',
  tooLarge: 'Цей архів завеликий для імпорту сюди.',
  from: (name: string) => `З ${name}`,
  sameAddress: (slug: string) => `Посилання на /${slug}/… відкриваються тут.`,
  otherAddress: (slug: string) => `Посилання на /${slug}/… відкриватимуться тут, лише якщо адреса цього робочого простору — ${slug}.`,
  counts: (tasks: number, docs: number, events: number, messages: number) =>
    [
      n(tasks, 'завдання', 'завдання', 'завдань'),
      n(docs, 'файл', 'файли', 'файлів'),
      n(events, 'подія', 'події', 'подій'),
      n(messages, 'повідомлення', 'повідомлення', 'повідомлень'),
    ].join(' · '),
  newAddress: 'нова адреса',
  exists: 'Уже тут із цього архіву. Додасться лише те, чого бракує.',
  added: (name: string, rights: string) => `${name} · ${rights}`,
  noRights: 'може переглядати',
  nobodyAdded: 'Нікого звідси до нього не додано.',
  notHere: (k: number, names: string) =>
    `Людей з архіву немає в цьому робочому просторі (${count(k)}): ${names}. Їхні імена залишаються на тому, що вони написали. Запросити їх можна після імпорту.`,
  partial: 'Архів великий, тож у цьому списку можуть бути не всі.',
  notBrought: (parts: string[]) => `Не перенесено: ${andList(parts)}. Налаштуйте їх знову в налаштуваннях.`,
  agents: (k: number) => n(k, 'агент', 'агенти', 'агентів'),
  webhooks: (k: number) => n(k, 'вебхук', 'вебхуки', 'вебхуків'),
  integrations: (k: number) => n(k, 'інтеграція', 'інтеграції', 'інтеграцій'),
  roomHooks: (k: number) => n(k, 'вебхук каналу', 'вебхуки каналів', 'вебхуків каналів'),
  feedbackPages: (k: number) => n(k, 'сторінка відгуків', 'сторінки відгуків', 'сторінок відгуків'),
  publicLinks: (k: number) => n(k, 'спільне посилання', 'спільні посилання', 'спільних посилань'),
  timeEntries: (k: number) => n(k, 'запис часу', 'записи часу', 'записів часу'),
  import: 'Імпортувати',
  cancel: 'Скасувати',
  importing: (done: number, of: number) => `Імпорт… ${count(done)} з ${count(of)} проєктів`,
  imported: 'Імпортовано.',
  stopped: 'Імпорт зупинився.',
  nProjects: (k: number) => n(k, 'проєкт', 'проєкти', 'проєктів'),
  nEvents: (k: number) => n(k, 'подія', 'події', 'подій'),
  nMessages: (k: number) => n(k, 'повідомлення', 'повідомлення', 'повідомлень'),
  nPosts: (k: number) => n(k, 'оголошення', 'оголошення', 'оголошень'),
  noRoom: (k: number) => `файли, для яких не вистачило місця (${count(k)})`,
  notInArchive: (k: number) => `файли, яких немає в архіві (${count(k)})`,
  numbersTaken: (k: number) => `об’єкти, чий номер був зайнятий і які отримали наступний (${count(k)})`,
  draftsLeft: (k: number) => n(k, 'чернетка оголошення', 'чернетки оголошень', 'чернеток оголошень'),
  eventsLeft: (k: number) => `події, які не вдалося прочитати (${count(k)})`,
  invite: (k: number) => `Запросити: ${count(k)}`,
  inviteWho: 'Кожен отримає лист із запрошенням до проєктів, де він був, з тими самими правами.',
  inviting: 'Надсилання запрошень…',
  invited: (k: number) => `Запрошено: ${count(k)}.`,
  notSent: (k: number) => `Не надіслано запрошень: ${count(k)}. Надішліть їх знову в розділі «Люди та агенти».`,
  couldNotInvite: 'Не вдалося надіслати запрошення. Спробуйте ще раз.',
}

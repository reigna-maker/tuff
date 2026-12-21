import type * as en from '../publicBoard.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_BOARD: Words<typeof en.PUBLIC_BOARD> = {
  notSharedTitle: 'Немає доступу — Tuff',
  notShared: 'Доступ до цієї дошки закрито.',
  notSharedBody: 'Можливо, посилання вимкнули, а проєкт архівували або видалили.',
  lockedTitle: 'Потрібен пароль — Tuff',
  locked: 'Введіть пароль',
  lockedBody: 'Попросіть пароль у того, хто надіслав посилання.',
  password: 'Пароль',
  unlock: 'Відкрити дошку',
  wrongPassword: 'Неправильний пароль.',
  tooMany: 'Забагато спроб. Спробуйте пізніше.',
  couldntLoad: 'Не вдалося завантажити дошку. Спробуйте ще раз.',
  viewOnly: 'Лише перегляд',
  steps: 'Кроки',
  close: 'Закрити',
  taskGone: 'Цього завдання більше немає на дошці.',
}

export const BOARD_SHARING: Words<typeof en.BOARD_SHARING> = {
  head: 'Опублікувати дошку в інтернеті',
  on: 'Опублікувати дошку в інтернеті',
  hint: 'Усі, хто має посилання, бачать дошку й відкривають завдання без входу. Змінити нічого не можна.',
  managersOnly: 'Змінити це можуть лише ті, хто керує цим проєктом.',
  archived: 'Поверніть проєкт з архіву, щоб опублікувати дошку.',
  link: 'Посилання',
  copy: 'Копіювати',
  copied: 'Скопійовано',
  open: 'Відкрити',
  password: 'Пароль',
  noPassword: 'Немає. Дошку бачать усі, хто має посилання.',
  hasPassword: 'Задано. Дошка спершу просить його.',
  setPassword: 'Задати пароль',
  change: 'Змінити',
  remove: 'Видалити',
  newPassword: 'Новий пароль',
  save: 'Зберегти',
  cancel: 'Скасувати',
  tooShort: 'Щонайменше 8 символів.',
  couldntSave: 'Не вдалося зберегти. Спробуйте ще раз.',
  shared: 'Дошку опубліковано в інтернеті',
}

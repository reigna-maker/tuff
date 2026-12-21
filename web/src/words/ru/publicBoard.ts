import type * as en from '../publicBoard.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_BOARD: Words<typeof en.PUBLIC_BOARD> = {
  notSharedTitle: 'Нет доступа — Tuff',
  notShared: 'Доступ к этой доске закрыт.',
  notSharedBody: 'Возможно, ссылку отключили, а проект архивировали или удалили.',
  lockedTitle: 'Нужен пароль — Tuff',
  locked: 'Введите пароль',
  lockedBody: 'Попросите пароль у того, кто прислал ссылку.',
  password: 'Пароль',
  unlock: 'Открыть доску',
  wrongPassword: 'Неверный пароль.',
  tooMany: 'Слишком много попыток. Попробуйте позже.',
  couldntLoad: 'Не удалось загрузить доску. Попробуйте ещё раз.',
  viewOnly: 'Только просмотр',
  steps: 'Шаги',
  close: 'Закрыть',
  taskGone: 'Этой задачи больше нет на доске.',
}

export const BOARD_SHARING: Words<typeof en.BOARD_SHARING> = {
  head: 'Опубликовать доску в интернете',
  on: 'Опубликовать доску в интернете',
  hint: 'Все, у кого есть ссылка, видят доску и открывают задачи без входа. Изменить ничего нельзя.',
  managersOnly: 'Менять это могут только те, кто управляет проектом.',
  archived: 'Верните проект из архива, чтобы опубликовать доску.',
  link: 'Ссылка',
  copy: 'Копировать',
  copied: 'Скопировано',
  open: 'Открыть',
  password: 'Пароль',
  noPassword: 'Нет. Доску видят все, у кого есть ссылка.',
  hasPassword: 'Задан. Доска сначала спрашивает его.',
  setPassword: 'Задать пароль',
  change: 'Изменить',
  remove: 'Удалить',
  newPassword: 'Новый пароль',
  save: 'Сохранить',
  cancel: 'Отмена',
  tooShort: 'Минимум 8 символов.',
  couldntSave: 'Не удалось сохранить. Попробуйте ещё раз.',
  shared: 'Доска опубликована в интернете',
}

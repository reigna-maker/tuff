import type * as en from '../webhookKey.js'
import type { Words } from '../../data/words.js'

export const WEBHOOK_KEY: Words<typeof en.WEBHOOK_KEY> = {
  head: 'Заголовок Authorization',
  hint: 'Для отримувача, який вимагає власний ключ. Надсилається з кожною доставкою і більше не показується.',
  set: 'Задано',
  notSet: 'Не задано',
  add: 'Додати',
  replace: 'Замінити',
  remove: 'Прибрати',
  save: 'Зберегти',
  cancel: 'Скасувати',
  placeholder: 'Bearer …',
  bad: 'Один рядок звичайного тексту, до 1 КБ.',
  couldnt: 'Не вдалося зберегти заголовок. Спробуйте ще раз.',
  routine: 'Рутина Claude Code',
  routineUrl: 'URL рутини',
  routineUrlHint: 'З API-тригера рутини на claude.ai/code/routines.',
  routineRights:
    'Коли підключатимете MCP-конектор Compound для рутини, увійдіть як цей агент. Тоді вона працюватиме з правами та проєктами цього агента. Якщо ввійти як ви, вона матиме всі ваші права.',
  routineToken: 'Токен рутини',
  routineTokenHint: 'Надсилається як Authorization. До 30 запусків на годину — більше Compound не надсилає.',
  routineBadUrl: 'Вкажіть URL рутини: https://api.anthropic.com/v1/claude_code/routines/…/fire',
  routineLimit: 'До 30 запусків на годину.',
  routineMade: 'Скопіюйте токен зараз — більше його не буде показано. Рутина читає й відповідає через MCP-конектор Compound або з цим токеном.',
}

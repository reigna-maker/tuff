import type * as en from '../webhookKey.js'
import type { Words } from '../../data/words.js'

export const WEBHOOK_KEY: Words<typeof en.WEBHOOK_KEY> = {
  head: 'Заголовок Authorization',
  hint: 'Для получателя, который требует собственный ключ. Отправляется с каждой доставкой и больше не показывается.',
  set: 'Задан',
  notSet: 'Не задан',
  add: 'Добавить',
  replace: 'Заменить',
  remove: 'Убрать',
  save: 'Сохранить',
  cancel: 'Отмена',
  placeholder: 'Bearer …',
  bad: 'Используйте одну строку обычного текста, до 1 КБ.',
  couldnt: 'Не удалось сохранить заголовок. Попробуйте ещё раз.',
  routine: 'Рутина Claude Code',
  routineUrl: 'URL рутины',
  routineUrlHint: 'Из API-триггера рутины на claude.ai/code/routines.',
  routineRights:
    'Подключая MCP-коннектор Compound для рутины, войдите как этот агент. Тогда она будет работать с правами и проектами этого агента. Если войти под своим именем, у неё будут все ваши права.',
  routineToken: 'Токен рутины',
  routineTokenHint: 'Отправляется как Authorization. До 30 запусков в час; больше Compound не отправляет.',
  routineBadUrl: 'Используйте URL рутины: https://api.anthropic.com/v1/claude_code/routines/…/fire',
  routineLimit: 'До 30 запусков в час.',
  routineMade:
    'Скопируйте токен сейчас — больше он не будет показан. Рутина читает и отвечает через MCP-коннектор Compound или с этим токеном.',
}

import type * as en from '../webhookKey.js'
import type { Words } from '../../data/words.js'

export const WEBHOOK_KEY: Words<typeof en.WEBHOOK_KEY> = {
  head: 'Nagłówek Authorization',
  hint: 'Dla odbiorcy, który wymaga własnego klucza. Wysyłany przy każdym dostarczeniu i więcej niepokazywany.',
  set: 'Ustawiony',
  notSet: 'Nieustawiony',
  add: 'Dodaj',
  replace: 'Zastąp',
  remove: 'Usuń',
  save: 'Zapisz',
  cancel: 'Anuluj',
  placeholder: 'Bearer …',
  bad: 'Użyj jednego wiersza zwykłego tekstu, do 1 KB.',
  couldnt: 'Nie udało się zapisać nagłówka. Spróbuj ponownie.',
  routine: 'Rutyna Claude Code',
  routineUrl: 'URL rutyny',
  routineUrlHint: 'Z wyzwalacza API rutyny na claude.ai/code/routines.',
  routineRights:
    'Gdy łączysz konektor MCP Tuff dla rutyny, zaloguj się jako ten agent. Wtedy rutyna działa z uprawnieniami i projektami tego agenta. Zalogowana jako ty, ma wszystkie twoje.',
  routineToken: 'Token rutyny',
  routineTokenHint: 'Wysyłany jako Authorization. Do 30 uruchomień na godzinę; więcej Tuff nie wyśle.',
  routineBadUrl: 'Użyj URL rutyny: https://api.anthropic.com/v1/claude_code/routines/…/fire',
  routineLimit: 'Do 30 uruchomień na godzinę.',
  routineMade: 'Skopiuj token teraz — nie zostanie pokazany ponownie. Rutyna czyta i odpowiada przez konektor MCP Tuff albo z tym tokenem.',
}

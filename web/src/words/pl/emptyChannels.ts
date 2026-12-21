import type * as en from '../emptyChannels.js'
import type { Words } from '../../data/words.js'

export const EMPTY_CHANNELS: Words<typeof en.EMPTY_CHANNELS> = {
  head: 'Puste kanały',
  nobody: 'Na tym kanale nikogo nie ma',
  open: 'Otwórz dla projektu',
  remove: 'Usuń',
  reveals: (project: string) => `Wszyscy w projekcie „${project}” zobaczą wiadomości i pliki z tego kanału.`,
  cancel: 'Anuluj',
  failed: 'Nie udało się zmienić kanału. Spróbuj ponownie.',
}

import type * as en from '../postDetail.js'
import type { Words } from '../../data/words.js'

export const POST_DETAIL: Words<typeof en.POST_DETAIL> = {
  back: 'Wróć do ogłoszeń',
  subscribe: 'Obserwuj',
  subscribed: 'Obserwujesz',
  gone: 'To ogłoszenie jest niedostępne. Mogło zostać usunięte albo jest w projekcie, do którego nie należysz.',
  unsaved: 'Nie udało się zapisać. Spróbuj ponownie — twoje zmiany nadal tu są.',
  more: 'Więcej',
  linkCopied: 'Skopiowano link',
  couldNotCopy: 'Nie udało się skopiować linku',
  copyLink: 'Kopiuj link',
  deletePost: 'Usuń ogłoszenie',
  editPost: 'Edytuj ogłoszenie',
  doneEditing: 'Gotowe',
  deleteTheirs: (who: string) => `Usunąć ogłoszenie dla wszystkich? Autor: ${who}. Zaraz potem możesz to cofnąć.`,
  deleted: (title: string) => `Usunięto: ${title}`,
  keep: 'Anuluj',
  deleteIt: 'Usuń',
  asked: (schedule: string) => ` · pytanie: ${schedule}`,
  whatAbout: 'O czym to jest?',
  nothingWritten: 'Nic jeszcze nie napisano.',
  draft: 'Wersja robocza',
  publish: 'Opublikuj',
  draftOnlyYou: 'Tylko ty widzisz tę wersję roboczą',
  couldNotPublish: 'Nie udało się opublikować. Spróbuj ponownie.',
}

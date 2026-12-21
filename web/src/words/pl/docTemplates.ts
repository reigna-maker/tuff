import type * as en from '../docTemplates.js'
import type { Words } from '../../data/words.js'

export const DOC_TEMPLATE: Words<typeof en.DOC_TEMPLATE> = {
  templates: 'Szablony',
  template: 'Szablon',
  brief: 'Brief',
  meeting: 'Notatki ze spotkania',
  spec: 'Specyfikacja',
  report: 'Raport dla klienta',
  inProject: (name: string) => `W projekcie „${name}”`,
  saveAsTemplate: 'Zapisz jako szablon',
  savedAsTemplate: 'Zapisano jako szablon',
  noLongerTemplate: 'To już nie jest szablon',
  couldNotSave: 'Nie udało się zapisać jako szablon',
}

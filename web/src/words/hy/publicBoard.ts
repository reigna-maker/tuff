import type * as en from '../publicBoard.js'
import type { Words } from '../../data/words.js'

export const PUBLIC_BOARD: Words<typeof en.PUBLIC_BOARD> = {
  notSharedTitle: 'Կիսված չէ — Tuff',
  notShared: 'Այս տախտակը կիսված չէ։',
  notSharedBody: 'Հնարավոր է՝ հղումն անջատվել է, կամ նախագիծն արխիվացվել կամ ջնջվել է։',
  lockedTitle: 'Անհրաժեշտ է գաղտնաբառ — Tuff',
  locked: 'Մուտքագրեք գաղտնաբառը',
  lockedBody: 'Գաղտնաբառը խնդրեք այն մարդուց, ով ուղարկել է այս հղումը։',
  password: 'Գաղտնաբառ',
  unlock: 'Դիտել տախտակը',
  wrongPassword: 'Սխալ գաղտնաբառ։',
  tooMany: 'Չափազանց շատ փորձեր։ Փորձեք ավելի ուշ։',
  couldntLoad: 'Չհաջողվեց բեռնել տախտակը։ Փորձեք նորից։',
  viewOnly: 'Միայն դիտում',
  steps: 'Քայլեր',
  close: 'Փակել',
  taskGone: 'Այս առաջադրանքն այլևս տախտակին չէ։',
}

export const BOARD_SHARING: Words<typeof en.BOARD_SHARING> = {
  head: 'Կիսվել տախտակով համացանցում',
  on: 'Կիսվել տախտակով համացանցում',
  hint: 'Հղում ունեցող ցանկացած մարդ կարող է առանց մուտք գործելու տեսնել տախտակը և բացել առաջադրանքները։ Ոչինչ փոխել չի կարող։',
  managersOnly: 'Սա կարող են փոխել միայն այս նախագիծը կառավարողները։',
  archived: 'Տախտակով կիսվելու համար նախագիծը հանեք արխիվից։',
  link: 'Հղում',
  copy: 'Պատճենել',
  copied: 'Պատճենված է',
  open: 'Բացել',
  password: 'Գաղտնաբառ',
  noPassword: 'Չկա։ Հղում ունեցող ցանկացած մարդ կարող է տեսնել տախտակը։',
  hasPassword: 'Սահմանված է։ Տախտակը նախ այն է հարցնում։',
  setPassword: 'Սահմանել գաղտնաբառ',
  change: 'Փոխել',
  remove: 'Հեռացնել',
  newPassword: 'Նոր գաղտնաբառ',
  save: 'Պահել',
  cancel: 'Չեղարկել',
  tooShort: 'Օգտագործեք առնվազն 8 նիշ։',
  couldntSave: 'Չհաջողվեց պահել։ Փորձեք նորից։',
  shared: 'Տախտակը կիսված է համացանցում',
}

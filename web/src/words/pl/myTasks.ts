import type * as en from '../myTasks.js'
import type { Words } from '../../data/words.js'

export const MY_TASKS: Words<typeof en.MY_TASKS> = {
  assigned: 'Przypisane',
  created: 'Utworzone',
  subscribed: 'Obserwowane',
  noneAssigned: 'Brak zadań przypisanych do ciebie',
  noneAssignedBody: 'Tutaj pojawiają się zadania przypisane do ciebie we wszystkich projektach.',
  noneCreated: 'Brak zadań utworzonych przez ciebie',
  noneCreatedBody: 'Tutaj pojawiają się zadania, które tworzysz w dowolnym projekcie.',
  noneSubscribed: 'Brak obserwowanych zadań',
  noneSubscribedBody: 'Obserwujesz zadania, które tworzysz lub komentujesz, i pojawiają się one tutaj.',
  noActivity: 'Nie ma jeszcze aktywności',
  noActivityBody: 'Tutaj pojawiają się zadania, które tworzysz, zmieniasz, kończysz lub komentujesz — od najnowszych.',
}

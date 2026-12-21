import type * as en from '../rights.js'
import type { Words } from '../../data/words.js'

export const RIGHTS_SAID: Words<typeof en.RIGHTS_SAID> = {
  createTasks: 'Tworzenie zadań',
  deleteTasks: 'Usuwanie zadań',
  createChannels: 'Tworzenie kanałów',
  deleteChannels: 'Usuwanie kanałów',
  editOthers: 'Edytowanie cudzych zadań',
  changeSettings: 'Zmiana ustawień',
  editOthersHint: 'Także cudzych ogłoszeń, dokumentów i komentarzy',
  deleteTasksHint: 'Także cudzych dokumentów, plików i linków',
  createTasksLine: 'Może dodawać zadania do projektu.',
  deleteTasksLine: 'Może usuwać cudze zadania, dokumenty, pliki i linki.',
  createChannelsLine: 'Może tworzyć kanały na czacie projektu.',
  deleteChannelsLine: 'Może usuwać kanały projektu.',
  editOthersLine: 'Może edytować cudze zadania, ogłoszenia, dokumenty i komentarze.',
  changeSettingsLine: 'Może zmieniać narzędzia projektu i to, kto w nim jest, a także archiwizować go lub usuwać.',
}

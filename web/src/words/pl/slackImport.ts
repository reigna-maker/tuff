import type * as en from '../slackImport.js'
import type { Words } from '../../data/words.js'
import { count, plural } from './grammar.js'

/* Slack has no Polish interface, so its own buttons and screens are named
   here as a Polish reader sees them there: in English. */
export const SLACK_IMPORT: Words<typeof en.SLACK_IMPORT> = {
  noChannels: 'W tym eksporcie nie ma kanałów.',
  notAnExport: 'Nie udało się odczytać tego pliku jako eksportu Slacka. Użyj pliku .zip z Import & export data w Slacku.',
  stopped: 'Import zatrzymał się w połowie. Wiadomości, które dotarły, zostają, ale reszty nie da się tu dodać.',
  attachedInSlack: (name: string) => `Załącznik w Slacku: ${name}`,
  importFromSlack: 'Importuj ze Slacka',
  howTo: 'Jak wyeksportować ze Slacka',
  progress: (done: number, of: number, what: 'files' | 'messages') =>
    `${count(done)} z ${count(of)} ${
      what === 'files'
        ? plural(of, { one: 'pliku', few: 'plików', many: 'plików', other: 'pliku' })
        : plural(of, { one: 'wiadomości', few: 'wiadomości', many: 'wiadomości', other: 'wiadomości' })
    }`,
  brings: 'Importuje wątki, imiona, godziny i pliki.',
  import: 'Importuj',
  days: (n: number) => `${count(n)} ${plural(n, { one: 'dzień', few: 'dni', many: 'dni', other: 'dnia' })}`,
  gotIt: 'Rozumiem',
  freePlan:
    'Standardowy eksport obejmuje tylko kanały publiczne. Kanały prywatne i wiadomości bezpośrednie wymagają płatnego planu Slacka i zgody Slacka na eksport wszystkich rozmów. W bezpłatnym planie Slacka eksport obejmuje wiadomości i pliki z ostatnich 90 dni.',
  step1: 'Otwórz ustawienia przestrzeni roboczej',
  step1Said:
    'W Slacku na komputerze kliknij Admin na pasku bocznym, a potem Workspace settings. Mogą to zrobić tylko właściciele i administratorzy przestrzeni roboczej w Slacku.',
  home: 'Home',
  dms: 'DMs',
  admin: 'Admin',
  manageMembers: 'Manage members',
  workspaceSettings: 'Workspace settings',
  billing: 'Billing',
  step2: 'Security → Import & export data',
  step2Said: 'Workspace settings otworzy się w przeglądarce. Otwórz kartę Security i kliknij Import & export data.',
  settings: 'Settings',
  security: 'Security',
  permissions: 'Permissions',
  authentication: 'Authentication',
  importExport: 'Import & export data',
  step3: 'Wybierz daty i kliknij Start Export',
  step3Said: 'Na karcie Export wybierz zakres dat albo zostaw Entire history, a potem kliknij Start Export. Slack utworzy plik w tle.',
  export: 'Export',
  dateRange: 'Export date range: Entire history ▾',
  startExport: 'Start Export',
  step4: 'Pobierz plik .zip',
  step4Said: 'Slack wyśle ci e-mail, gdy plik będzie gotowy. Otwórz link z e-maila i kliknij Ready for download, aby zapisać plik .zip.',
  exportReady: '✉ Your Slack export is ready',
  workspaceExport: 'Workspace export · .zip',
  readyForDownload: 'Ready for download',
  step5: 'Zaimportuj go tutaj',
  step5Said: 'Wróć tutaj, kliknij Importuj ze Slacka, wybierz plik .zip, zaznacz kanał i kliknij Importuj.',
  exampleChannel: '◉ #general · 120 dni',
}

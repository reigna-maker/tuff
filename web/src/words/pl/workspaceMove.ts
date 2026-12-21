import type * as en from '../workspaceMove.js'
import type { Words } from '../../data/words.js'
import { andList, count, plural } from './grammar.js'

/* One, few, many, and the fraction's form (the genitive singular), where it differs from few. */
const n = (k: number, one: string, few: string, many: string, other = few) => `${count(k)} ${plural(k, { one, few, many, other })}`

export const WORKSPACE_EXPORT: Words<typeof en.WORKSPACE_EXPORT> = {
  line: 'Eksportuj przestrzeń roboczą',
  hint: 'Pobierz wszystko jako jeden plik .zip. Tuff może go zaimportować tutaj albo na twoim własnym serwerze.',
  exportEllipsis: 'Eksportuj…',
  title: 'Eksport przestrzeni roboczej',
  what: (projects: number, people: number) =>
    `Plik zawiera ${projects === 1 ? 'projekt' : `wszystkie projekty (${count(projects)})`} z zadaniami, komentarzami, dokumentami, plikami, wydarzeniami, ogłoszeniami i czatem oraz imiona i adresy e-mail osób (${count(people)}).`,
  notIn: 'Wiadomości bezpośrednie, hasła, dane logowania, tokeny, agenci, webhooki, integracje ani zawartość kosza nie są dołączane.',
  whoSees: 'Każdy, kto ma ten plik, może przeczytać całą jego zawartość. Przechowuj go w bezpiecznym miejscu.',
  go: 'Eksportuj',
  starting: 'Rozpoczynanie…',
  making: 'Tworzenie pliku…',
  ready: (size: string, until: string) => `Gotowe · ${size} · dostępne do ${until}`,
  download: 'Pobierz',
  leftOut: (k: number) => `Pliki zbyt duże, by je dołączyć: ${count(k)}.`,
  failed: 'Eksport się zatrzymał. Spróbuj ponownie.',
  expired: 'Wygasło. Wyeksportuj ponownie, aby dostać nowy plik.',
  couldNotStart: 'Nie udało się rozpocząć eksportu. Spróbuj ponownie.',
  couldNotDownload: 'Nie udało się pobrać pliku. Spróbuj ponownie.',
}

export const IMPORT_TUFF: Words<typeof en.IMPORT_TUFF> = {
  title: 'Eksport z Tuff',
  where:
    'Wybierz plik .zip, który Tuff utworzył przy eksporcie przestrzeni roboczej. Nic nie zostanie zaimportowane, dopóki nie klikniesz Importuj.',
  hint: 'Każdy projekt trafia tu z zadaniami, dokumentami, plikami, wydarzeniami, ogłoszeniami i czatem, pod tymi samymi adresami i numerami.',
  choose: 'Wybierz plik',
  uploading: 'Przesyłanie…',
  reading: 'Odczytywanie pliku…',
  couldNotSend: 'Nie udało się przesłać pliku. Spróbuj ponownie.',
  tooLarge: 'To archiwum jest za duże, by je tutaj zaimportować.',
  from: (name: string) => `Z ${name}`,
  sameAddress: (slug: string) => `Linki do /${slug}/… otwierają się tutaj.`,
  otherAddress: (slug: string) => `Linki do /${slug}/… będą się tu otwierać tylko wtedy, gdy adres tej przestrzeni roboczej to ${slug}.`,
  counts: (tasks: number, docs: number, events: number, messages: number) =>
    [
      n(tasks, 'zadanie', 'zadania', 'zadań'),
      n(docs, 'plik', 'pliki', 'plików', 'pliku'),
      n(events, 'wydarzenie', 'wydarzenia', 'wydarzeń'),
      n(messages, 'wiadomość', 'wiadomości', 'wiadomości'),
    ].join(' · '),
  newAddress: 'nowy adres',
  exists: 'Już tu jest z tego archiwum. Zostanie dodane tylko to, czego brakuje.',
  added: (name: string, rights: string) => `${name} · ${rights}`,
  noRights: 'może wyświetlać',
  nobodyAdded: 'Nikt stąd nie zostanie do niego dodany.',
  notHere: (k: number, names: string) =>
    `Osób z archiwum nie ma w tej przestrzeni roboczej (${count(k)}): ${names}. Ich imiona zostają przy tym, co napisały. Możesz je zaprosić po imporcie.`,
  partial: 'Archiwum jest duże, więc ta lista może nie wymieniać wszystkich.',
  notBrought: (parts: string[]) => `Nie przeniesiono: ${andList(parts)}. Skonfiguruj je ponownie w Ustawieniach.`,
  agents: (k: number) => n(k, 'agent', 'agentów', 'agentów', 'agenta'),
  webhooks: (k: number) => n(k, 'webhook', 'webhooki', 'webhooków', 'webhooka'),
  integrations: (k: number) => n(k, 'integracja', 'integracje', 'integracji', 'integracji'),
  roomHooks: (k: number) => n(k, 'webhook kanału', 'webhooki kanałów', 'webhooków kanałów', 'webhooka kanału'),
  feedbackPages: (k: number) => n(k, 'strona opinii', 'strony opinii', 'stron opinii', 'strony opinii'),
  publicLinks: (k: number) => n(k, 'udostępniony link', 'udostępnione linki', 'udostępnionych linków', 'udostępnionego linku'),
  timeEntries: (k: number) => n(k, 'wpis czasu', 'wpisy czasu', 'wpisów czasu', 'wpisu czasu'),
  import: 'Importuj',
  cancel: 'Anuluj',
  importing: (done: number, of: number) => `Importowanie… ${count(done)} z ${count(of)} projektów`,
  imported: 'Zaimportowano.',
  stopped: 'Import się zatrzymał.',
  nProjects: (k: number) => n(k, 'projekt', 'projekty', 'projektów', 'projektu'),
  nEvents: (k: number) => n(k, 'wydarzenie', 'wydarzenia', 'wydarzeń'),
  nMessages: (k: number) => n(k, 'wiadomość', 'wiadomości', 'wiadomości'),
  nPosts: (k: number) => n(k, 'ogłoszenie', 'ogłoszenia', 'ogłoszeń'),
  noRoom: (k: number) => `pliki, dla których zabrakło miejsca (${count(k)})`,
  notInArchive: (k: number) => `pliki, których nie ma w archiwum (${count(k)})`,
  numbersTaken: (k: number) => `elementy, których numer był zajęty i dostały następny (${count(k)})`,
  draftsLeft: (k: number) => n(k, 'szkic ogłoszenia', 'szkice ogłoszeń', 'szkiców ogłoszeń', 'szkicu ogłoszenia'),
  eventsLeft: (k: number) => `wydarzenia, których nie udało się odczytać (${count(k)})`,
  invite: (k: number) => `Zaproś: ${count(k)}`,
  inviteWho: 'Każdy dostanie e-mail z zaproszeniem do projektów, w których był, z takimi samymi uprawnieniami.',
  inviting: 'Wysyłanie zaproszeń…',
  invited: (k: number) => `Zaproszono: ${count(k)}.`,
  notSent: (k: number) => `Niewysłane zaproszenia: ${count(k)}. Wyślij je ponownie z Osoby i agenci.`,
  couldNotInvite: 'Nie udało się wysłać zaproszeń. Spróbuj ponownie.',
}

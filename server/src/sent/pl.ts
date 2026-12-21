import type { Sent } from './en.js'
import { plural } from './grammar.js'

/** What Tuff sends out, in Polish — the English's keys, `en.ts`. */
export const SENT_PL: Sent = {
  letter: {
    colon: ':',
    noteColon: ':',
    fallback: 'Jeśli przycisk nie działa, otwórz ten link:',
  },
  mailCode: {
    subject: (code: string) => `${code} to twój kod Tuff`,
    code: (code: string) => `Twój kod to ${code}. Jest ważny przez dziesięć minut.`,
    whoTwofaOff:
      'Ktoś zalogowany na twoje konto Tuff poprosił o wyłączenie uwierzytelniania dwuskładnikowego. Jeśli to nie ty, nie podawaj nikomu kodu i wyloguj się z innych urządzeń w ustawieniach konta.',
    whoTwofa:
      'Ktoś zalogowany na twoje konto Tuff poprosił o włączenie uwierzytelniania dwuskładnikowego. Jeśli to nie ty, nie podawaj nikomu kodu i wyloguj się z innych urządzeń w ustawieniach konta.',
    whoWays:
      'Ktoś zalogowany na twoje konto Tuff poprosił o dodanie lub usunięcie sposobu logowania. Jeśli to nie ty, nie podawaj nikomu kodu i wyloguj się z innych urządzeń w ustawieniach konta.',
    whoMail:
      'Ktoś zalogowany na twoje konto Tuff poprosił o zmianę sposobu, w jaki ten serwer wysyła e-maile. Jeśli to nie ty, nie podawaj nikomu kodu i wyloguj się z innych urządzeń w ustawieniach konta.',
    whoLeave:
      'Ktoś zalogowany na twoje konto Tuff poprosił o usunięcie konta lub przekazanie przestrzeni roboczej. Jeśli to nie ty, nie podawaj nikomu kodu i wyloguj się z innych urządzeń w ustawieniach konta.',
    whoExport:
      'Ktoś zalogowany na twoje konto Tuff poprosił o eksport całej przestrzeni roboczej, której jesteś właścicielem. Jeśli to nie ty, nie podawaj nikomu kodu i wyloguj się z innych urządzeń w ustawieniach konta.',
    open: 'Otwórz Tuff',
  },
  /* A whole workspace's archive is ready — `workspaceExport.ts`. */
  exportReady: {
    subject: (name: string) => `Eksport przestrzeni ${name} jest gotowy`,
    ready: (mb: number) => `Cała przestrzeń robocza jest w jednym pliku o rozmiarze ${mb} MB. Możesz go pobrać w Ustawieniach przez 7 dni.`,
    who: 'Jeśli to nie twój eksport, zmień hasło i wyloguj się z innych urządzeń w ustawieniach konta.',
    open: 'Otwórz ustawienia',
  },
  factorOn: {
    subject: 'Uwierzytelnianie dwuskładnikowe włączone na koncie Tuff',
    what: 'Logowanie na twoje konto Tuff wymaga teraz kodu z aplikacji uwierzytelniającej.',
    then: 'Jeśli to nie ty, w ciągu siedmiu dni zresetuj hasło na stronie logowania. Wyłączy to uwierzytelnianie dwuskładnikowe i wyloguje wszystkich.',
    open: 'Otwórz Tuff',
  },
  wayIn: {
    addedSubject: (name: string) => `Dodano logowanie przez ${name} do konta Tuff`,
    removedSubject: (name: string) => `Usunięto logowanie przez ${name} z konta Tuff`,
    added: (who: string) => `Dodano ${who} jako sposób logowania na twoje konto Tuff.`,
    removed: (who: string) => `Nie można już logować się na twoje konto Tuff przez ${who}.`,
    then: 'Jeśli to nie ty, zmień hasło i wyloguj się z innych urządzeń w ustawieniach konta.',
    open: 'Otwórz Tuff',
  },
  emailTaken: {
    subject: 'Ktoś próbował użyć tego adresu do innego konta Tuff',
    what: 'Ktoś poprosił o zmianę adresu e-mail konta Tuff na ten adres. Ten adres ma już konto, więc nic się nie zmieniło.',
    then: 'Jeśli chcesz używać tego adresu, po prostu się nim zaloguj. Jeśli to nie ty, nie musisz nic robić.',
    signIn: 'Zaloguj się',
  },
  emailConfirm: {
    subject: 'Potwierdź nowy adres e-mail w Tuff',
    what: 'Ktoś poprosił o zmianę adresu e-mail konta Tuff na ten adres.',
    then: 'Potwierdź zmianę, aby od teraz logować się tym adresem. Link wygasa za 24 godziny. Jeśli to nie ty, zignoruj ten e-mail, a nic się nie zmieni.',
    forward: 'Nie przekazuj nikomu tego e-maila.',
    confirm: 'Potwierdź nowy adres e-mail',
  },
  emailApprove: {
    subject: 'Zatwierdź nowy adres e-mail konta Tuff',
    what: (to: string) => `Ktoś zalogowany na twoje konto Tuff poprosił o zmianę jego adresu e-mail na ${to}.`,
    then: 'Jeśli to ty, zatwierdź zmianę, a wyślemy na nowy adres link, aby ją dokończyć. Jeśli to nie ty, zignoruj ten e-mail, a nic się nie zmieni. Potem przejdź do sekcji Konto i wyloguj się z urządzeń, które nie są twoje.',
    approve: 'Zatwierdź zmianę',
  },
  emailChanged: {
    subject: 'Adres e-mail twojego konta Tuff został zmieniony',
    what: (masked: string) => `Adres e-mail twojego konta Tuff zmieniono na ${masked}.`,
    thenSupport: (support: string) =>
      `Jeśli to ty, nie musisz nic robić. Jeśli nie, napisz z tego adresu na ${support}, a przywrócimy poprzedni.`,
    thenOwner: 'Jeśli to ty, nie musisz nic robić. Jeśli nie, powiadom właściciela tego serwera.',
    signIn: 'Zaloguj się',
  },
  emailNowSignsIn: {
    subject: 'Ten adres służy teraz do logowania na konto Tuff',
    what: (name: string) => `Ten adres służy teraz do logowania na konto Tuff ${name}.`,
    thenSupport: (support: string) => `Jeśli to nie ty, nie używaj tego konta i napisz z tego adresu na ${support}.`,
    thenOwner: 'Jeśli to nie ty, nie używaj tego konta i powiadom właściciela tego serwera.',
    signIn: 'Zaloguj się',
  },
  passwordChanged: {
    subject: 'Hasło do twojego konta Tuff zostało zmienione',
    what: 'Hasło do twojego konta Tuff zostało właśnie zmienione, a twoje inne urządzenia zostały wylogowane.',
    then: 'Jeśli to nie ty, od razu zresetuj hasło i sprawdź urządzenia w sekcji Konto.',
    reset: 'Zresetuj hasło',
  },
  alreadyHere: {
    subject: 'Masz już konto Tuff',
    what: 'Ktoś próbował zarejestrować się w Tuff przy użyciu tego adresu e-mail, ale ten adres ma już konto.',
    how: (origin: string) => `Zaloguj się tym adresem. Jeśli nie pamiętasz hasła, ustaw nowe na ${origin}/forgot.`,
    then: 'Jeśli to nie ty, nic się nie zmieniło i nie musisz nic robić.',
    signIn: 'Zaloguj się',
  },
  choosePassword: {
    subject: 'Potwierdź adres e-mail w Tuff',
    what: 'Witaj w Tuff. Potwierdź adres e-mail i wybierz hasło, aby dokończyć rejestrację.',
    then: 'Link wygasa za 24 godziny. Jeśli nie rejestrujesz się w Tuff, zignoruj ten e-mail. Nic się nie stanie, dopóki ktoś nie użyje linku.',
    confirm: 'Wybierz hasło',
  },
  resetLink: {
    subject: 'Ustaw nowe hasło do Tuff',
    what: 'Ktoś poprosił o ustawienie nowego hasła do twojego konta Tuff.',
    then: 'Link wygasa za godzinę i można go użyć tylko raz. Jeśli to nie ty, zignoruj ten e-mail, a nic się nie zmieni.',
    set: 'Ustaw nowe hasło',
  },
  passwordReset: {
    subject: 'Hasło do twojego konta Tuff zostało zresetowane',
    reset:
      'Hasło do twojego konta Tuff zostało właśnie zresetowane. Wszystkie urządzenia zostały wylogowane, a tokeny połączonych narzędzi unieważnione.',
    set: 'Właśnie ustawiono hasło do twojego konta Tuff. Wszystkie urządzenia zostały wylogowane.',
    thenSupport: (support: string) => `Jeśli to nie ty, zresetuj hasło jeszcze raz i napisz na ${support}.`,
    thenOwner: 'Jeśli to nie ty, zresetuj hasło jeszcze raz i powiadom właściciela tego serwera.',
    again: 'Zresetuj hasło',
  },
  setupTest: {
    subject: 'Testowy e-mail od Tuff',
    line: 'Wysyłanie e-maili z twojego serwera Tuff działa. Ten e-mail wysłano z ekranu konfiguracji.',
    open: 'Otwórz Tuff',
  },
  instanceTest: {
    subject: 'Testowa wiadomość od Tuff',
    line: 'Poczta z twojego serwera Tuff działa. Tę wiadomość wysłano na prośbę z Ustawień serwera.',
    open: 'Otwórz Tuff',
  },
  handOver: {
    open: 'Otwórz Tuff',
    yours: 'twojej przestrzeni roboczej',
    them: 'ta osoba',
    gaveSubject: 'Przekazano twoją przestrzeń roboczą w Tuff',
    gave: (who: string, where: string) =>
      `Właścicielem „${where}” jest teraz ${who}. Zostajesz członkiem każdego projektu, który był dla ciebie dostępny.`,
    gaveThen: 'Jeśli to nie ty, poproś nowego właściciela o jej zwrot i zmień hasło.',
    tookSubject: 'Jesteś właścicielem przestrzeni roboczej w Tuff',
    took: (where: string) => `Jesteś teraz właścicielem „${where}” — razem z jej członkami i wszystkimi projektami.`,
  },
  workspaceDeleted: {
    open: 'Otwórz Tuff',
    subject: 'Usunięto przestrzeń roboczą w Tuff',
    mineSubject: 'Przestrzeń robocza w Tuff usunięta przez ciebie',
    gone: (place: string, by: string | null) =>
      by
        ? `${by} usunął(-ęła) przestrzeń roboczą „${place}”. Jej projekty, zadania, czaty i pliki zostały usunięte razem z nią.`
        : `Przestrzeń robocza „${place}” została usunięta. Jej projekty, zadania, czaty i pliki zostały usunięte razem z nią.`,
    yoursStay: 'Twoje konto i inne przestrzenie robocze, do których należysz, pozostają nienaruszone.',
    mine: (place: string) => `Usunięto przestrzeń roboczą „${place}”. Wszyscy jej członkowie zostali o tym powiadomieni.`,
    backSupport: (support: string) =>
      `Przechowujemy ją przez 30 dni. Aby ją przywrócić, napisz na ${support}. Jeśli to nie ty, napisz do nas od razu i zmień hasło.`,
    backOwner:
      'Nie znika na zawsze od razu. Aby ją przywrócić, poproś właściciela tego serwera. Jeśli to nie ty, powiadom go od razu i zmień hasło.',
  },
  testPush: {
    reach: 'Powiadomienia docierają na to urządzenie.',
  },
  someone: {
    somebody: 'Ktoś',
  },
  lines: {
    commented: (who: string) => `${who} dodał(a) komentarz`,
    addedYou: (who: string) => `${who} dodał(a) cię`,
    sharedYou: (who: string) => `${who} udostępnił(a) ci dokument`,
    posted: (who: string) => `${who} opublikował(a) ogłoszenie`,
    replied: (who: string) => `${who} odpowiedział(a) w wątku`,
    gaveYou: (who: string) => `${who} przypisał(a) ci zadanie`,
    hookGaveYou: (hook: string) => `Webhook ${hook} przypisał ci zadanie`,
    finished: (who: string) => `${who} ukończył(a) zadanie`,
    reopened: (who: string) => `${who} ponownie otworzył(a) zadanie`,
    moved: (who: string, list: string) => `${who} przeniósł(-osła) zadanie do „${list}”`,
    gave: (who: string, to: string) => `${who} przypisał(a) zadanie: ${to}`,
    tookOff: (who: string, off: string | null) =>
      off ? `${who} usunął(-ęła) osobę przypisaną: ${off}` : `${who} usunął(-ęła) osobę przypisaną`,
    dated: (who: string, day: string) => `${who} ustawił(a) termin: ${day}`,
    undated: (who: string) => `${who} usunął(-ęła) termin`,
    wrote: (who: string) => `${who} napisał(a) w opisie`,
    dueTomorrow: 'Termin: jutro',
    overdue: (day: string) => `Zaległe od ${day}`,
    reminder: 'Przypomnienie',
    unsent: 'Nie wysłano zaplanowanej wiadomości',
    unblocked: (done: string, task: string) => `${done} jest ukończone — możesz zacząć ${task}`,
    deployFailed: (environment: string) => `Wdrożenie nieudane: ${environment}`,
    deployFailedAgent: 'Wdrożenie tego zadania nie powiodło się',
    asked: (who: string) => `${who} zadał(a) pytanie`,
    askedYou: (who: string) => `${who} zadał(a) ci pytanie`,
    answered: (who: string) => `${who} odpowiedział(a) na twoje pytanie`,
    askedApproval: (who: string, what: string) => `${who} poprosił(a) o zgodę: ${what}`,
    asksYouToApprove: (who: string, what: string) => `${who} prosi o twoją zgodę: ${what}`,
    approvalGitPush: 'pozwala jeden raz zrobić push do zdalnego repozytorium',
    approvalBranchDelete: 'pozwala jeden raz usunąć gałąź w zdalnym repozytorium',
    approvalGithubMerge: 'pozwala jeden raz scalić pull request',
    handedOff: 'Agenci przekazali to sobie nawzajem 3 razy. Rzuć okiem.',
    addedToEvent: (who: string) => `${who} dodał(a) cię do wydarzenia`,
    movedEvent: (who: string, day: string) => (day ? `${who} przeniósł(-osła) wydarzenie na ${day}` : `${who} przeniósł(-osła) wydarzenie`),
    cancelledEvent: (who: string) => `${who} odwołał(a) wydarzenie`,
    linkedEvent: (who: string) => `${who} zmienił(a) link wydarzenia`,
    startsNow: 'Zaczyna się teraz',
    startsInMinutes: (n: number) =>
      `Zaczyna się za ${n} ${plural(n, 'pl', { one: 'minutę', few: 'minuty', many: 'minut', other: 'minuty' })}`,
    startsInHours: (n: number) =>
      `Zaczyna się za ${n} ${plural(n, 'pl', { one: 'godzinę', few: 'godziny', many: 'godzin', other: 'godziny' })}`,
    tomorrowAt: (time: string) => `Jutro o ${time}`,
    today: 'Dzisiaj',
    tomorrow: 'Jutro',
    scheduledRun: 'Czas na zaplanowane uruchomienie',
    handoffCap: 'Agenci przekazali sobie pracę 60 razy w ciągu ostatniej godziny, więc zostali wstrzymani. Rzuć okiem.',
    aiBudgetWarned: 'Wykorzystano 80% budżetu AI na ten miesiąc',
    aiBudgetReached:
      'Budżet AI na ten miesiąc został wykorzystany. Agenci nie zaczną nowych uruchomień, dopóki budżet nie zostanie zwiększony albo nie skończy się miesiąc.',
  },
  why: {
    mentioned: 'Wspomniał(a) o tobie',
    assigned: 'Przypisane do ciebie',
    subscribed: 'Nowa aktywność',
    messaged: 'Wysłał(a) ci wiadomość',
    joined: 'Przyjął(-ęła) twoje zaproszenie',
    posted: 'Nowe ogłoszenie',
    replied: 'Odpowiedział(a) w wątku',
    due: 'Wkrótce termin',
    added: 'Dodał(a) cię do projektu',
    shared: 'Udostępnił(a) ci dokument',
    reminder: 'Przypomnienie',
    unblocked: 'Można zaczynać',
    asked: 'Zadał(a) ci pytanie',
    unsent: 'Nie wysłano wiadomości',
    deploy_failed: 'Wdrożenie nieudane',
    signed_in: 'Nowe logowanie',
    calendar_link_made: 'Utworzono link do kalendarza',
    calendar_link_stopped: 'Link do kalendarza wyłączony',
    aMessage: 'Wiadomość',
    something: 'Bez tytułu',
  },
  signIn: {
    newSignIn: 'Nowe logowanie',
    unknownDevice: 'Nieznane urządzenie',
    app: 'Aplikacja Tuff',
    on: (browser: string, system: string) => `${browser} w systemie ${system}`,
    subject: 'Nowe logowanie na twoje konto Tuff',
    what: (where: string, when: string) => `Zalogowano się na twoje konto Tuff: ${where}, ${when}.`,
    then: 'Jeśli to ty, nie musisz nic robić. Jeśli nie, wyloguj to urządzenie w sekcji Konto i zmień hasło.',
    review: 'Sprawdź urządzenia',
  },
  calendarLink: {
    madeLine: 'Utworzono prywatny link do twoich zadań i wydarzeń. To nie ty? Wyłącz go w sekcji Ustawienia › Kalendarz.',
    unreadLine: 'Żaden kalendarz nie odczytał go przez 90 dni, więc został wyłączony. Utwórz nowy link w sekcji Ustawienia › Kalendarz.',
    signedOutLine: 'Wylogowanie ze wszystkich urządzeń go wyłączyło. Utwórz nowy link w sekcji Ustawienia › Kalendarz.',
    madeSubject: 'Utworzono link do kalendarza dla twojego konta Tuff',
    madeWhat:
      'Właśnie utworzono prywatny link do kalendarza z twoimi zadaniami i wydarzeniami w Tuff. Każdy, kto ma ten link, widzi ich tytuły i daty.',
    madeThen: 'Jeśli to nie ty, wyłącz go w sekcji Ustawienia › Kalendarz i wyloguj się z innych urządzeń.',
    stoppedSubject: 'Twój link do kalendarza Tuff został wyłączony',
    stoppedUnread:
      'Żaden kalendarz nie odczytał twojego linku do kalendarza Tuff przez 90 dni, więc został wyłączony. Twoja aplikacja kalendarza nie będzie już pobierać z niego nowych zadań i wydarzeń.',
    stoppedSignedOut:
      'Wylogowanie ze wszystkich urządzeń wyłączyło też twój link do kalendarza Tuff. Twoja aplikacja kalendarza nie będzie już pobierać z niego nowych zadań i wydarzeń.',
    stoppedThen: 'Aby znowu widzieć je w kalendarzu, utwórz nowy link w sekcji Ustawienia › Kalendarz i zasubskrybuj go.',
    open: 'Otwórz ustawienia kalendarza',
  },
  digest: {
    subject: (n: number) =>
      plural(n, 'pl', {
        one: `W Tuff czeka na ciebie ${n} powiadomienie`,
        few: `W Tuff czekają na ciebie ${n} powiadomienia`,
        many: `W Tuff czeka na ciebie ${n} powiadomień`,
        other: `W Tuff czeka na ciebie ${n} powiadomienia`,
      }),
    subjectBranded: (n: number) =>
      plural(n, 'pl', {
        one: `Czeka na ciebie ${n} powiadomienie`,
        few: `Czekają na ciebie ${n} powiadomienia`,
        many: `Czeka na ciebie ${n} powiadomień`,
        other: `Czeka na ciebie ${n} powiadomienia`,
      }),
    hi: (name: string) => `Cześć, ${name}. Oto co masz jeszcze do przeczytania.`,
    more: (n: number, where: string) => `I jeszcze ${n} w ${where}.`,
    stop: 'Wyłącz te e-maile',
    colon: ':',
    daily: 'Jeden e-mail dziennie — o tym, co masz do przeczytania.',
  },
  invite: {
    subject: 'Zaproszenie do przestrzeni roboczej w Tuff',
    subjectBranded: 'Zaproszenie do przestrzeni roboczej',
    someone: 'Ktoś',
    theirs: 'swojej przestrzeni roboczej',
    invited: (sender: string, ws: string) => `${sender} zaprasza cię do „${ws}” w Tuff.`,
    invitedBranded: (sender: string, ws: string) => `${sender} zaprasza cię do „${ws}”.`,
    project: (names: string[]) =>
      names.length === 1
        ? `Będziesz mieć dostęp do projektu „${names[0]}”.`
        : `Będziesz mieć dostęp do projektów: ${names.map((n) => `„${n}”`).join(', ')}.`,
    expires: (n: number) => `Zaproszenie wygasa za ${n} ${plural(n, 'pl', { one: 'dzień', few: 'dni', many: 'dni', other: 'dnia' })}.`,
    join: 'Przyjmij zaproszenie',
    sentWith: 'Wysłano przez Tuff.',
  },
  feedback: {
    subject: 'Potwierdź prośbę',
    asked: (page: string) => `Ktoś, kto używa tego adresu, wysłał prośbę na stronie opinii ${page}.`,
    why: 'Otwórz link, aby ją zobaczyć i potwierdzić — wtedy trafi do zespołu. Link działa przez dwa dni.',
    button: 'Potwierdź prośbę',
    notYou: 'Jeśli to nie ty, zignoruj ten e-mail.',
  },
  feedbackArrived: {
    line: 'Nowa prośba ze strony opinii',
  },
}

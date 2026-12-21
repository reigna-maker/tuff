import type { ErrorWords } from '../words.js'

/* `Edit N: ` before an edit's refusal, when there are several. */
const edit = (m: RegExpExecArray) => (m[1] ? `Edycja ${m[1]}: ` : '')

/* A number as Poland writes it: four digits together, more in groups of three. */
const number = (written: string) => {
  const digits = written.replace(/,/g, '')
  return digits.length > 4 ? written.replace(/,/g, ' ') : digits
}

/* The form a counted word takes after a number: 1 one, 2 to 4 few (not 12 to 14), 5 and up many. */
const rules = new Intl.PluralRules('pl')
const plural = (written: string, forms: { one: string; few: string; many: string }) => {
  const n = Number(written.replace(/\D/g, ''))
  const kind = rules.select(n)
  return kind === 'one' ? forms.one : kind === 'few' ? forms.few : forms.many
}

/**
 * The Polish for each message an error carries, keyed by its English, as
 * `ERRORS_FR` in `words.ts` is — `docs/specs/languages.md`. The same keys
 * and the same patterns as the French, in the same order.
 */
export const ERRORS_PL: ErrorWords = {
  exact: {
    /* A board shared to the web. */
    'Unarchive this project before sharing its board.': 'Przywróć ten projekt z archiwum, zanim udostępnisz jego tablicę.',
    'Turn on Tasks before sharing the board.': 'Włącz Zadania, zanim udostępnisz tablicę.',
    'Use a password of 8 to 200 characters.': 'Użyj hasła o długości od 8 do 200 znaków.',
    'Share the board to the web first.': 'Najpierw udostępnij tablicę w internecie.',
    'This board isn’t shared.': 'Ta tablica nie jest udostępniona.',
    'Enter the password to see this board.': 'Wpisz hasło, aby zobaczyć tę tablicę.',
    'Too many tries. Try again later.': 'Zbyt wiele prób. Spróbuj później.',
    'Wrong password.': 'Nieprawidłowe hasło.',
    /* A whole workspace moved. */
    'An export is already being made.': 'Eksport jest już w toku.',
    'Choose the .zip Tuff made.': 'Wybierz plik .zip utworzony przez Tuff.',
    'Couldn’t read that file. Choose the .zip Tuff made.': 'Nie udało się odczytać tego pliku. Wybierz plik .zip utworzony przez Tuff.',
    'Only the owner can export the workspace.': 'Tylko właściciel może wyeksportować przestrzeń roboczą.',
    'Part of the archive is missing.': 'Brakuje części archiwum.',
    'That archive is too large to import here.': 'To archiwum jest za duże, aby je tu zaimportować.',
    'That isn’t a Tuff archive.': 'To nie jest archiwum Tuff.',
    'The file is still being read. Try again in a moment.': 'Plik jest jeszcze odczytywany. Spróbuj ponownie za chwilę.',
    'There’s nothing in that archive to import.': 'W tym archiwum nie ma nic do zaimportowania.',
    'These people were already invited.': 'Te osoby zostały już zaproszone.',
    'This archive is from a newer version of Tuff. Update this server and try again.':
      'To archiwum pochodzi z nowszej wersji Tuff. Zaktualizuj ten serwer i spróbuj ponownie.',
    'You can export three times a day. Try again tomorrow.': 'Eksportować można trzy razy dziennie. Spróbuj ponownie jutro.',
    /* Mark all as read. */
    'One to five hundred room ids': 'Podaj od 1 do 500 identyfikatorów czatów.',
    'A schedule’s time is set by a person, in Tuff.': 'Godzinę harmonogramu ustawia człowiek w Tuff.',
    /* A workspace's own domain, and a session made on it. */
    'Passwords aren’t used here. Sign in with a code sent to your email.':
      'Hasła nie są tu używane. Zaloguj się kodem wysłanym na twój adres e-mail.',
    'Open Tuff at usetuff.com to change this.': 'Aby to zmienić, otwórz Tuff na usetuff.com.',
    /* A project's feedback page. */
    'This page doesn’t exist.': 'Ta strona nie istnieje.',
    'This page is paused. Try again later.': 'Ta strona jest wstrzymana. Spróbuj ponownie później.',
    'Send your request from the page.': 'Wyślij zgłoszenie ze strony.',
    'This page has had a lot of requests today. Try again tomorrow.': 'Ta strona otrzymała dziś wiele zgłoszeń. Spróbuj ponownie jutro.',
    'Couldn’t check that you’re a person. Try again.': 'Nie udało się sprawdzić, czy jesteś człowiekiem. Spróbuj ponownie.',
    'Enter your email address.': 'Wpisz adres e-mail.',
    'Too many requests. Try again later.': 'Zbyt wiele żądań. Spróbuj ponownie później.',
    'Add a title for your request.': 'Dodaj tytuł zgłoszenia.',
    'Enter your email address to send this.': 'Aby to wysłać, wpisz adres e-mail.',
    'This link has expired or was already used.': 'Ten link wygasł lub został już użyty.',
    'Couldn’t send your request. Try again.': 'Nie udało się wysłać zgłoszenia. Spróbuj ponownie.',
    'That address is taken.': 'Ten adres jest zajęty.',
    'A page’s name and intro can’t contain web or email addresses.':
      'Nazwa i wstęp strony nie mogą zawierać adresów stron internetowych ani adresów e-mail.',
    'This page’s previous address still points here for 30 days. You can change it again after that.':
      'Poprzedni adres tej strony jeszcze przez 30 dni prowadzi tutaj. Potem możesz go znów zmienić.',
    'Use 3 to 40 lowercase letters, numbers and dashes.': 'Użyj od 3 do 40 małych liter, cyfr i łączników.',
    /* Signing in, signing up and the links mail sends. */
    'Enter a code from your authenticator app.': 'Wpisz kod z aplikacji uwierzytelniającej.',
    'That didn’t send. Write to hello@usetuff.com.': 'Nie udało się wysłać. Napisz na hello@usetuff.com.',
    'Connected tools can’t import.': 'Podłączone narzędzia nie mogą importować.',
    'That doesn’t look like a Linear API key.': 'To nie wygląda na klucz API Linear.',
    'Linear didn’t accept that key.': 'Linear nie przyjmuje tego klucza.',
    'Linear asked us to wait. Try again in a minute.': 'Linear prosi o odczekanie. Spróbuj ponownie za minutę.',
    'Couldn’t reach Linear. Try again.': 'Nie udało się połączyć z Linear. Spróbuj ponownie.',
    /* An agent's run. */
    'This run is not running.': 'To uruchomienie nie jest w toku.',
    'This run has finished.': 'To uruchomienie zostało zakończone.',
    /* Pausing a run. */
    'Only a run working through a runner on a task can be paused.':
      'Wstrzymać można tylko uruchomienie, które pracuje nad zadaniem przez runnera.',
    'This run is not paused.': 'To uruchomienie nie jest wstrzymane.',
    'This agent can’t work on this task now.': 'Ten agent nie może teraz pracować nad tym zadaniem.',
    'This agent has too much work waiting. Try again later; it stays paused.':
      'Ten agent ma w kolejce za dużo pracy. Spróbuj ponownie później — do tego czasu pozostaje wstrzymany.',
    'The agent is paused on this task. Press Continue to let it go on.':
      'Agent jest wstrzymany przy tym zadaniu. Naciśnij „Kontynuuj”, aby pracował dalej.',
    'This agent’s runner is already waiting for work. Try again in a moment.':
      'Runner tego agenta już czeka na pracę. Spróbuj ponownie za chwilę.',
    /* Stopping an agent without a runner. */
    'Say the task_id or the conversation_id.': 'Podaj task_id lub conversation_id.',
    'This agent is reached by a runner: stop its run instead.': 'Ten agent działa przez runnera: zatrzymaj jego uruchomienie.',
    'Enter your Jira site, like acme.atlassian.net.': 'Wpisz adres witryny Jira, np. acme.atlassian.net.',
    'Enter the email and API token you use for Jira.': 'Wpisz adres e-mail i token API, których używasz w Jira.',
    'Jira didn’t accept that email and token.': 'Jira nie przyjmuje tego adresu e-mail i tokenu.',
    'Jira couldn’t find that.': 'Nie znaleziono tego w Jira.',
    'Jira asked us to wait. Try again in a minute.': 'Jira prosi o odczekanie. Spróbuj ponownie za minutę.',
    'Couldn’t reach Jira. Try again.': 'Nie udało się połączyć z Jira. Spróbuj ponownie.',
    'That doesn’t look like an Asana token.': 'To nie wygląda na token Asana.',
    'Asana didn’t accept that token.': 'Asana nie przyjmuje tego tokenu.',
    'Asana couldn’t find that.': 'Nie znaleziono tego w Asana.',
    'Asana asked us to wait. Try again in a minute.': 'Asana prosi o odczekanie. Spróbuj ponownie za minutę.',
    'Couldn’t reach Asana. Try again.': 'Nie udało się połączyć z Asana. Spróbuj ponownie.',
    'That doesn’t look like a Plane API key.': 'To nie wygląda na klucz API Plane.',
    'Enter your Plane workspace, as in app.plane.so/your-workspace.':
      'Wpisz przestrzeń roboczą Plane, jak w adresie app.plane.so/your-workspace.',
    'Plane didn’t accept that key.': 'Plane nie przyjmuje tego klucza.',
    'Plane couldn’t find that workspace.': 'W Plane nie ma takiej przestrzeni roboczej.',
    'Plane asked us to wait. Try again in a minute.': 'Plane prosi o odczekanie. Spróbuj ponownie za minutę.',
    'Couldn’t reach Plane. Try again.': 'Nie udało się połączyć z Plane. Spróbuj ponownie.',
    'That doesn’t look like a ClickUp API token.': 'To nie wygląda na token API ClickUp.',
    'ClickUp didn’t accept that token.': 'ClickUp nie przyjmuje tego tokenu.',
    'ClickUp couldn’t find those lists.': 'W ClickUp nie ma takich list.',
    'ClickUp asked us to wait. Try again in a minute.': 'ClickUp prosi o odczekanie. Spróbuj ponownie za minutę.',
    'Couldn’t reach ClickUp. Try again.': 'Nie udało się połączyć z ClickUp. Spróbuj ponownie.',
    'Choose between one and fifty lists.': 'Wybierz od jednej do pięćdziesięciu list.',
    'Choose at least one project.': 'Wybierz co najmniej jeden projekt.',
    'Choose at least one team.': 'Wybierz co najmniej jeden zespół.',
    'An import is already running.': 'Import już trwa.',
    /* What every import shares. */
    'Choose people who are in this workspace.': 'Wybierz osoby z tej przestrzeni roboczej.',
    'That isn’t the file this import started with.': 'To nie jest plik, od którego zaczął się ten import.',
    'Imports from a file are started from the web app.': 'Import z pliku uruchamia się w aplikacji internetowej.',
    'You don’t have permission to create projects.': 'Nie masz uprawnień do tworzenia projektów.',
    'Only the workspace owner can import.': 'Importować może tylko właściciel przestrzeni roboczej.',
    'Choose a time for the reminder.': 'Wybierz godzinę przypomnienia.',
    'That isn’t a valid time.': 'Nieprawidłowa data lub godzina.',
    'That time has passed.': 'Ten czas już minął.',
    'Only a muted room can come back on by itself.': 'Powiadomienia mogą same włączyć się ponownie tylko w wyciszonym czacie.',
    'You have too many reminders set. Remove some first.': 'Masz ustawionych za dużo przypomnień. Najpierw usuń niektóre.',
    /* Scheduled messages. */
    'Choose a time to send it.': 'Wybierz godzinę wysłania.',
    'You have too many scheduled messages. Send or delete some first.':
      'Masz za dużo zaplanowanych wiadomości. Najpierw wyślij lub usuń niektóre.',
    'You can’t send messages in that room.': 'Nie możesz wysyłać wiadomości w tym czacie.',
    'The message it replies to was deleted.': 'Wiadomość, na którą to odpowiada, została usunięta.',
    'This project is still being imported. Try again when it’s done.':
      'Ten projekt jest jeszcze importowany. Spróbuj ponownie, gdy import się zakończy.',
    'Some rows could not be read.': 'Nie udało się odczytać niektórych wierszy.',
    /* An import's page, and a body too tangled to read — `mcp/markdown.ts`. */
    'This is too much to import at once. Import fewer at a time.': 'To za dużo na jeden import. Importuj mniejszymi częściami.',
    'This text is too complex to read. Simplify it and try again.': 'Ten tekst jest zbyt złożony. Uprość go i spróbuj ponownie.',
    'Too much is being read right now. Try again in a moment.':
      'W tej chwili odczytywanych jest zbyt wiele danych. Spróbuj ponownie za chwilę.',
    'Too many requests. Try again tomorrow.': 'Zbyt wiele żądań. Spróbuj ponownie jutro.',
    'Too many attempts. Try again in a few minutes.': 'Zbyt wiele prób. Spróbuj ponownie za kilka minut.',
    'Too many attempts. Try again in a minute.': 'Zbyt wiele prób. Spróbuj ponownie za minutę.',
    'Too many requests. Try again in a minute.': 'Zbyt wiele żądań. Spróbuj ponownie za minutę.',
    /* Link previews with every place taken — `http/preview.ts`. */
    'Too many links being read. Try again in a moment.': 'Odczytywanych jest zbyt wiele linków. Spróbuj ponownie za chwilę.',
    'Couldn’t create that workspace. Try again.': 'Nie udało się utworzyć przestrzeni roboczej. Spróbuj ponownie.',
    'Enter the code from your authenticator app.': 'Wpisz kod z aplikacji uwierzytelniającej.',
    'That code didn’t match. Try again.': 'Nieprawidłowy kod. Spróbuj ponownie.',
    'Confirm your email first. Check your inbox for the link.': 'Najpierw potwierdź adres e-mail. Link znajdziesz w skrzynce odbiorczej.',
    'They haven’t confirmed their email yet.': 'Ta osoba nie potwierdziła jeszcze adresu e-mail.',
    'That email address already has an account.': 'Konto z tym adresem e-mail już istnieje.',
    'This link has already been used or has expired.': 'Ten link został już użyty lub wygasł.',
    'This invitation is no longer valid.': 'To zaproszenie jest już nieważne.',
    'This link is no longer valid.': 'Ten link jest już nieważny.',
    'This invitation is for a different email address.': 'To zaproszenie dotyczy innego adresu e-mail.',
    /* An invitation mailed to a workspace's own domain, taken only there. */
    'Accept this invitation from the link in its email.': 'Przyjmij to zaproszenie przez link z e-maila.',
    'That email already has an account. Use its password to join.':
      'Konto z tym adresem e-mail już istnieje. Aby dołączyć, użyj jego hasła.',
    'Your password needs at least 12 characters.': 'Hasło musi mieć co najmniej 12 znaków.',
    'Connected tools can’t join workspaces.': 'Podłączone narzędzia nie mogą dołączać do przestrzeni roboczych.',
    /* Account: the name, the password, the address, the second factor, the data. */
    'Enter your name.': 'Wpisz imię.',
    'Connected tools can’t change your password.': 'Podłączone narzędzia nie mogą zmieniać twojego hasła.',
    'You can only manage your calendar link from Tuff itself, signed in.':
      'Linkiem do kalendarza możesz zarządzać tylko w samym Tuff, po zalogowaniu.',
    'Fill in both passwords.': 'Wpisz oba hasła.',
    'Use at least 12 characters.': 'Użyj co najmniej 12 znaków.',
    'Your account doesn’t have a password yet.': 'Twoje konto nie ma jeszcze hasła.',
    'That didn’t match. Try again.': 'Nie pasuje. Spróbuj ponownie.',
    'Connected tools can’t change your email address.': 'Podłączone narzędzia nie mogą zmieniać twojego adresu e-mail.',
    'Only the owner, or somebody the owner allows, can connect an agent.':
      'Agenta może podłączyć tylko właściciel lub osoba, której właściciel na to pozwolił.',
    'No workspace at that address.': 'Pod tym adresem nie ma przestrzeni roboczej.',
    /* An agent's question with choices. */
    'Only a question with choices is answered.': 'Odpowiedzieć można tylko na pytanie z opcjami.',
    'No such choice.': 'Nie ma takiej opcji.',
    'Someone already answered this question.': 'Ktoś już odpowiedział na to pytanie.',
    'This agent takes written answers only from the people it takes work from. Choose one of its answers.':
      'Ten agent przyjmuje odpowiedzi pisemne tylko od osób, od których przyjmuje pracę. Wybierz jedną z jego opcji.',
    'An approval is answered with a choice.': 'Na prośbę o zatwierdzenie odpowiada się wyborem opcji.',
    'A board keeps no templates.': 'Tablica nie przechowuje szablonów.',
    'Only an agent asks a question with choices.': 'Pytanie z opcjami może zadać tylko agent.',
    'No one who can see this task can be asked.': 'Wśród osób, które widzą to zadanie, nie ma kogo zapytać.',
    /* An agent's approval. */
    'what (1–200 characters), kind (like github.merge) and ref are expected.':
      'Oczekiwane są what (od 1 do 200 znaków), kind (np. github.merge) i ref.',
    'Only an agent asks for approval.': 'O zatwierdzenie może prosić tylko agent.',
    'No one who may approve this can see this task.': 'Nikt, kto może to zatwierdzić, nie widzi tego zadania.',
    'Only the agent that asked closes its question.': 'Pytanie może zamknąć tylko agent, który je zadał.',
    'This question is closed already.': 'To pytanie jest już zamknięte.',
    'An approval keeps the words it was asked with.': 'Treści prośby o zatwierdzenie nie można zmienić.',
    'This question was closed without an answer.': 'To pytanie zostało zamknięte bez odpowiedzi.',
    /* An agent's live status. */
    'Say what you are doing, or null to stop.': 'Podaj, co robisz, lub null, aby przestać pokazywać status.',
    'A thread needs its conversation_id.': 'Wątek wymaga swojego conversation_id.',
    'Its owner’s account is gone, so there is nobody to give it back to.':
      'Konto właściciela już nie istnieje, więc nie ma komu jej oddać.',
    'The workspace wasn’t deleted. Try again.': 'Przestrzeń robocza nie została usunięta. Spróbuj ponownie.',
    'It isn’t deleted, or its thirty days are over.': 'Nie jest usunięta albo jej trzydzieści dni już minęło.',
    'Only the owner can delete the workspace.': 'Tylko właściciel może usunąć przestrzeń roboczą.',
    'Type the workspace’s name as it’s written.': 'Wpisz nazwę przestrzeni roboczej dokładnie tak, jak jest zapisana.',
    'An agent’s webhook needs a public https URL.': 'Webhook agenta wymaga publicznego adresu URL https.',
    'An agent can only join projects the person who connected it is on.':
      'Agent może dołączyć tylko do projektów, w których jest osoba, która go podłączyła.',
    'Choose projects you are on.': 'Wybierz projekty, w których jesteś.',
    'They’re no longer in this workspace.': 'Tej osoby nie ma już w przestrzeni roboczej.',
    'You are no longer in this workspace.': 'Nie należysz już do tej przestrzeni roboczej.',
    'Connected tools can’t change how you sign in.': 'Podłączone narzędzia nie mogą zmieniać sposobu logowania.',
    'This sign-in method isn’t set up.': 'Ten sposób logowania nie jest skonfigurowany.',
    'Only the Tuff app can do this.': 'Może to zrobić tylko aplikacja Tuff.',
    'Start again.': 'Zacznij od nowa.',
    'This took too long. Try again.': 'Trwało to zbyt długo. Spróbuj ponownie.',
    'That account already signs in to another Tuff account.': 'Tego konta używa się już do logowania na inne konto Tuff.',
    'This is how you sign in. Set a password before removing it.': 'Tak się logujesz. Zanim usuniesz ten sposób, ustaw hasło.',
    'Enter a valid email address.': 'Wpisz prawidłowy adres e-mail.',
    'That’s already your email address.': 'To już jest twój adres e-mail.',
    'Too many links sent this hour. Try again later.': 'W tej godzinie wysłano zbyt wiele linków. Spróbuj ponownie później.',
    'There’s no pending email change.': 'Nie ma oczekującej zmiany adresu e-mail.',
    'Your password is what’s asked for.': 'Tu jest potrzebne twoje hasło.',
    'There is no second factor to turn off.': 'Nie ma drugiego składnika do wyłączenia.',
    'Too many codes sent this hour. Try again later.': 'W tej godzinie wysłano zbyt wiele kodów. Spróbuj ponownie później.',
    'Two-factor authentication is already on.': 'Uwierzytelnianie dwuskładnikowe jest już włączone.',
    'Enter your password.': 'Wpisz hasło.',
    'Set up two-factor authentication from Account in your browser, or update the app.':
      'Skonfiguruj uwierzytelnianie dwuskładnikowe w sekcji „Konto” w przeglądarce lub zaktualizuj aplikację.',
    'Enter the code we emailed you.': 'Wpisz kod, który wysłaliśmy ci e-mailem.',
    'Turn off two-factor authentication first. You’ll need your password.':
      'Najpierw wyłącz uwierzytelnianie dwuskładnikowe. Będzie potrzebne twoje hasło.',
    'Choose a valid time zone.': 'Wybierz prawidłową strefę czasową.',
    'You’ve just downloaded your data. Try again in an hour.': 'Twoje dane zostały właśnie pobrane. Spróbuj ponownie za godzinę.',
    'You’re the last owner of this server. Add another owner first.': 'Ten serwer nie ma innego właściciela. Najpierw dodaj kolejnego.',
    'Sign-up is closed on this server. Ask someone here for an invitation.':
      'Rejestracja na tym serwerze jest zamknięta. Poproś o zaproszenie kogoś, kto z niego korzysta.',
    'Deleting this workspace would leave this server with no owner who can sign in. Add another owner in Server settings first.':
      'Po usunięciu tej przestrzeni roboczej na serwerze nie zostanie żaden właściciel, który może się zalogować. Najpierw dodaj innego właściciela w ustawieniach serwera.',
    'That account hasn’t confirmed its email yet.': 'To konto nie ma jeszcze potwierdzonego adresu e-mail.',
    'No account has that email.': 'Nie ma konta z tym adresem e-mail.',
    'The server needs at least one owner.': 'Serwer musi mieć co najmniej jednego właściciela.',
    'Your account has no email.': 'Twoje konto nie ma adresu e-mail.',
    'Hand over the workspaces you own first.': 'Najpierw przekaż przestrzenie robocze, które do ciebie należą.',
    /* Leaving. */
    'You’re not in any workspace.': 'Nie należysz do żadnej przestrzeni roboczej.',
    'You’re not in any workspace yet. Sign in on the web to create one or accept an invitation.':
      'Nie należysz jeszcze do żadnej przestrzeni roboczej. Zaloguj się w przeglądarce, aby ją utworzyć lub przyjąć zaproszenie.',
    'You can’t leave a direct message, but you can hide it.': 'Nie możesz opuścić wiadomości bezpośredniej, ale możesz ją ukryć.',
    'You’re the only one in this channel. Delete it instead.': 'Jesteś jedyną osobą na tym kanale. Zamiast tego usuń go.',
    'You own this workspace. Hand it over to someone else before you leave.':
      'Ta przestrzeń robocza należy do ciebie. Zanim ją opuścisz, przekaż ją komuś innemu.',
    'This workspace isn’t waiting for an answer.': 'Ta przestrzeń robocza nie czeka na odpowiedź.',
    'Say join or leave.': 'Podaj join lub leave.',
    'You own this workspace, so you can’t leave it. Join it to hand it over.':
      'Ta przestrzeń robocza należy do ciebie, więc nie możesz jej opuścić. Dołącz do niej, aby ją przekazać.',
    'Connected tools can’t turn on notifications.': 'Podłączone narzędzia nie mogą włączać powiadomień.',
    'Connected tools can’t send notifications.': 'Podłączone narzędzia nie mogą wysyłać powiadomień.',
    'Connected tools can’t turn off notifications.': 'Podłączone narzędzia nie mogą wyłączać powiadomień.',
    'Connected tools can add people to a channel but not take anyone out.':
      'Podłączone narzędzia mogą dodawać osoby do kanału, ale nie mogą nikogo z niego usuwać.',
    'Sign in again to turn on notifications on this device.': 'Zaloguj się ponownie, aby włączyć powiadomienia na tym urządzeniu.',
    /* The workspace, its people and its owner. */
    'Too many new workspaces today. Try again tomorrow.': 'Dziś utworzono zbyt wiele przestrzeni roboczych. Spróbuj ponownie jutro.',
    'That address was just taken. Try another one.': 'Ten adres został właśnie zajęty. Spróbuj innego.',
    'That can’t be used as an address.': 'Tego nie można użyć jako adresu.',
    'A workspace has one owner. Hand it over in the workspace’s settings.':
      'Przestrzeń robocza ma jednego właściciela. Możesz ją przekazać w ustawieniach przestrzeni roboczej.',
    'You can’t change your own role or permissions.': 'Nie możesz zmienić własnej roli ani uprawnień.',
    'You can’t remove yourself.': 'Nie możesz usunąć siebie.',
    'Connected tools can’t invite people.': 'Podłączone narzędzia nie mogą zapraszać osób.',
    'You don’t have permission to invite people.': 'Nie masz uprawnień do zapraszania osób.',
    'A workspace has one owner. Invite them as a member, then hand the workspace over in its settings.':
      'Przestrzeń robocza ma jednego właściciela. Zaproś tę osobę jako członka, a potem przekaż jej przestrzeń roboczą w ustawieniach.',
    'Choose at least one project for these permissions.': 'Wybierz co najmniej jeden projekt dla tych uprawnień.',
    'You can only give these permissions on projects you manage.': 'Te uprawnienia możesz nadawać tylko w projektach, którymi zarządzasz.',
    'Only the owner can set what someone may do in the workspace.':
      'Tylko właściciel może decydować, co ktoś może robić w przestrzeni roboczej.',
    'Only the owner can hand the workspace over.': 'Tylko właściciel może przekazać przestrzeń roboczą.',
    'Choose who to hand it to.': 'Wybierz, komu ją przekazać.',
    'You’re the owner already.': 'Ta przestrzeń robocza już należy do ciebie.',
    'They aren’t in this workspace any more.': 'Tej osoby nie ma już w przestrzeni roboczej.',
    /* Agents and tokens. */
    'Only you can connect an agent, signed in here.': 'Agenta możesz podłączyć tylko ty, po zalogowaniu tutaj.',
    'You don’t have permission to connect agents.': 'Nie masz uprawnień do podłączania agentów.',
    'This connection link isn’t valid.': 'Ten link do podłączenia jest nieprawidłowy.',
    'You don’t manage this agent.': 'Nie zarządzasz tym agentem.',
    'Connected tools can’t manage tokens.': 'Podłączone narzędzia nie mogą zarządzać tokenami.',
    'You don’t have permission to manage tokens.': 'Nie masz uprawnień do zarządzania tokenami.',
    'Tokens for specific projects aren’t available yet.': 'Tokeny dla wybranych projektów nie są jeszcze dostępne.',
    'Connected tools can’t revoke tokens.': 'Podłączone narzędzia nie mogą unieważniać tokenów.',
    'Webhooks need a public https URL.': 'Webhooki wymagają publicznego adresu URL https.',
    'Give the webhook a name.': 'Nadaj webhookowi nazwę.',
    'A room can have 20 webhooks.': 'Czat może mieć do 20 webhooków.',
    /* A webhook that creates tasks. */
    'Choose what sends to it and a list.': 'Wybierz, co będzie do niego wysyłać, i listę.',
    'Only a project’s channel can have a webhook that creates tasks.': 'Webhook tworzący zadania może mieć tylko kanał projektu.',
    'Use a signing secret of 16 characters or more.': 'Użyj sekretu podpisu o długości co najmniej 16 znaków.',
    'Choose a list of this project that doesn’t finish tasks.': 'Wybierz listę tego projektu, która nie kończy zadań.',
    'This webhook doesn’t take a signing secret.': 'Ten webhook nie przyjmuje sekretu podpisu.',
    'Paste the secret the tool shows you.': 'Wklej sekret, który pokazuje narzędzie.',
    /* Projects, tasks, lists and sprints. */
    'Not a cursor': 'Nieprawidłowy kursor.',
    'You can’t change your own permissions.': 'Nie możesz zmienić własnych uprawnień.',
    'Owners already have every permission.': 'Właściciele mają już wszystkie uprawnienia.',
    'A subtask can’t have subtasks.': 'Podzadanie nie może mieć podzadań.',
    'A task with subtasks can’t be a subtask.': 'Zadanie z podzadaniami nie może być podzadaniem.',
    'A subtask repeats with its task.': 'Podzadanie powtarza się razem ze swoim zadaniem.',
    /* A time on a repeat, and Run now. */
    'A time needs the task to repeat on days, not counted from when it’s done.':
      'Godzinę można ustawić tylko wtedy, gdy zadanie powtarza się w określone dni, a nie od jego ukończenia.',
    'This task doesn’t run at a time.': 'To zadanie nie uruchamia się o określonej godzinie.',
    'No agent is on this task.': 'Przy tym zadaniu nie ma agenta.',
    'A trial run can’t be paused. Stop it instead.': 'Próbnego uruchomienia nie można wstrzymać. Zatrzymaj je.',
    'No agent here can take a trial now. One may already be working on this task, or its runner can’t do a trial.':
      'Żaden agent nie może teraz wykonać próbnego uruchomienia. Któryś może już pracować nad tym zadaniem albo jego runner nie obsługuje próbnych uruchomień.',
    'An agent can run at most 20 tasks at a time.': 'Agent może uruchamiać o określonej godzinie najwyżej 20 zadań.',
    'A workspace can have at most 200 tasks that run at a time.':
      'Przestrzeń robocza może mieć najwyżej 200 zadań uruchamianych o określonej godzinie.',
    'It ran less than 15 minutes ago. Try again in a few minutes.':
      'Ostatnie uruchomienie było mniej niż 15 minut temu. Spróbuj ponownie za kilka minut.',
    'That label belongs to another project.': 'Ta etykieta należy do innego projektu.',
    'Slack isn’t set up on this server.': 'Slack nie jest skonfigurowany na tym serwerze.',
    'That link has run out. Connect Slack again.': 'Ten link wygasł. Podłącz Slack ponownie.',
    'Slack didn’t confirm it. Try again.': 'Slack nie potwierdził połączenia. Spróbuj ponownie.',
    'That Slack workspace is connected to another Tuff workspace.':
      'Ta przestrzeń robocza Slack jest połączona z inną przestrzenią roboczą Tuff.',
    'Slack didn’t answer. Try again in a moment.': 'Slack nie odpowiada. Spróbuj ponownie za chwilę.',
    'Connect Slack in the workspace’s settings first.': 'Najpierw podłącz Slack w ustawieniach przestrzeni roboczej.',
    'Slack stopped accepting Tuff. The owner connects it again in Settings.':
      'Slack przestał akceptować Tuff. Właściciel musi go ponownie podłączyć w ustawieniach.',
    'Tuff can’t post in that channel. In a private channel, add the app first.':
      'Tuff nie może publikować na tym kanale. Na kanale prywatnym najpierw dodaj aplikację.',
    'GitHub isn’t set up on this server.': 'GitHub nie jest skonfigurowany na tym serwerze.',
    'That link has run out. Connect GitHub again.': 'Ten link wygasł. Podłącz GitHub ponownie.',
    'That installation isn’t one this workspace started.': 'Ta instalacja nie została rozpoczęta w tej przestrzeni roboczej.',
    'That GitHub account is connected to another workspace.': 'To konto GitHub jest połączone z inną przestrzenią roboczą.',
    'Connect GitHub in the workspace’s settings first.': 'Najpierw podłącz GitHub w ustawieniach przestrzeni roboczej.',
    'The Tuff app can’t see that repository.': 'Aplikacja Tuff nie ma dostępu do tego repozytorium.',
    'Type the repository’s full name to confirm: it’s public, and so will everything synced to it be.':
      'Aby potwierdzić, wpisz pełną nazwę repozytorium: jest publiczne, więc wszystko, co się z nim synchronizuje, też będzie publiczne.',
    'GitHub didn’t confirm it. Try again.': 'GitHub nie potwierdził połączenia. Spróbuj ponownie.',
    'That GitHub account is linked to somebody else.': 'To konto GitHub jest powiązane z inną osobą.',
    'Connect your own GitHub in Account settings first, so Tuff can see this installation is yours.':
      'Najpierw podłącz własne konto GitHub w ustawieniach konta, aby Tuff widział, że ta instalacja jest twoja.',
    'Connect your own GitHub with access to that repository to link it.':
      'Aby powiązać to repozytorium, podłącz własne konto GitHub z dostępem do niego.',
    'Waiting for GitHub. Try again in a moment.': 'Czekamy na GitHub. Spróbuj ponownie za chwilę.',
    /* `http/pullMerge.ts`: Approve & merge on a task's pull request. */
    'Only you can merge, signed in here.': 'Scalić możesz tylko ty, po zalogowaniu tutaj.',
    'Connect your GitHub to merge from Tuff.': 'Aby scalać z poziomu Tuff, podłącz swoje konto GitHub.',
    'Say merge: true, a method (squash, merge or rebase) and the head commit.':
      'Podaj merge: true, metodę (squash, merge lub rebase) i head commit.',
    'This can’t be merged now.': 'Nie można tego teraz scalić.',
    'New commits were pushed. Look again before merging.': 'Pojawiły się nowe commity. Sprawdź jeszcze raz przed scaleniem.',
    'This repository doesn’t allow that way of merging.': 'To repozytorium nie pozwala na taki sposób scalania.',
    'Couldn’t reach GitHub. Try again.': 'Nie udało się połączyć z GitHub. Spróbuj ponownie.',
    'GitHub refused the merge.': 'GitHub odrzucił scalenie.',
    'GitHub didn’t merge it.': 'GitHub tego nie scalił.',
    'Your GitHub can’t see this repository.': 'Twoje konto GitHub nie ma dostępu do tego repozytorium.',
    'This isn’t the project’s repository.': 'To nie jest repozytorium projektu.',
    'Your GitHub can’t merge into this repository.': 'Twoje konto GitHub nie może scalać do tego repozytorium.',
    'GitHub doesn’t have this pull request.': 'W GitHub nie ma takiego pull requesta.',
    'This pull request isn’t into the project’s repository.': 'Ten pull request nie jest skierowany do repozytorium projektu.',
    'This pull request is already merged.': 'Ten pull request jest już scalony.',
    'This pull request is closed.': 'Ten pull request jest zamknięty.',
    'This pull request is a draft.': 'Ten pull request jest wersją roboczą.',
    'This pull request comes from a fork. Merge it on GitHub if you mean to.':
      'Ten pull request pochodzi z forka. Jeśli chcesz, scal go w GitHub.',
    'This pull request has conflicts. Resolve them on GitHub first.': 'Ten pull request ma konflikty. Najpierw rozwiąż je w GitHub.',
    'Checks failed on this pull request.': 'Sprawdzenia tego pull requesta nie powiodły się.',
    'Checks are still running on this pull request.': 'Sprawdzenia tego pull requesta jeszcze trwają.',
    'GitHub is still checking this pull request for conflicts. Try again in a moment.':
      'GitHub jeszcze sprawdza, czy ten pull request ma konflikty. Spróbuj ponownie za chwilę.',
    'This branch is behind its base. Update it on GitHub first.': 'Ta gałąź jest w tyle za bazową. Najpierw zaktualizuj ją w GitHub.',
    'GitHub’s branch protection doesn’t allow merging this yet.': 'Ochrona gałęzi w GitHub nie pozwala jeszcze tego scalić.',
    'Only whoever installed the app on GitHub can connect it.': 'Aplikację może podłączyć tylko osoba, która zainstalowała ją w GitHub.',
    'That repository is linked to another project.': 'To repozytorium jest powiązane z innym projektem.',
    'A sample project can’t be linked to a repository.': 'Projektu przykładowego nie można powiązać z repozytorium.',
    'Choose GitLab or Gitea, and give the repository’s address and an access token.':
      'Wybierz GitLab lub Gitea i podaj adres repozytorium oraz token dostępu.',
    'That isn’t a repository address. Use one like https://gitlab.com/group/project.':
      'To nie jest adres repozytorium. Użyj adresu w rodzaju https://gitlab.com/group/project.',
    'Tuff can’t reach addresses on a private network from here.': 'Tuff nie może stąd łączyć się z adresami w sieci prywatnej.',
    'Use an https address.': 'Użyj adresu https.',
    'Couldn’t reach that server. Check the address and try again.':
      'Nie udało się połączyć z tym serwerem. Sprawdź adres i spróbuj ponownie.',
    'That token wasn’t accepted.': 'Ten token nie został przyjęty.',
    'Couldn’t find that repository with this token.': 'Nie znaleziono tego repozytorium przy użyciu tego tokenu.',
    'That server didn’t accept the request. Try again.': 'Serwer nie przyjął żądania. Spróbuj ponownie.',
    'The token needs the Maintainer role (admin rights on Gitea) to add a webhook.':
      'Aby dodać webhook, token potrzebuje roli Maintainer (w Gitea — uprawnień administratora).',
    'This project is linked to a GitHub repository. Unlink it first.':
      'Ten projekt jest powiązany z repozytorium GitHub. Najpierw usuń to powiązanie.',
    'This project already has a repository. Disconnect it first.': 'Ten projekt ma już repozytorium. Najpierw je odłącz.',
    'This project is linked to a GitLab or Gitea repository. Disconnect it first.':
      'Ten projekt jest powiązany z repozytorium GitLab lub Gitea. Najpierw je odłącz.',
    'Somebody you chose isn’t on this project.': 'Jednej z wybranych osób nie ma w tym projekcie.',
    'A project needs at least one tool.': 'Projekt musi mieć co najmniej jedno narzędzie.',
    'A link starts with http:// or https://.': 'Link musi zaczynać się od http:// lub https://.',
    'An agent can’t be on an event.': 'Agenta nie można dodać do wydarzenia.',
    'An all-day event has days, not times.': 'Wydarzenie całodniowe ma dni, a nie godziny.',
    'An all-day event needs its first day.': 'Wydarzenie całodniowe wymaga pierwszego dnia.',
    'An event is never done: it repeats from its first day.': 'Wydarzenia nie można ukończyć: powtarza się od pierwszego dnia.',
    'An event lasts a year at most.': 'Wydarzenie może trwać najwyżej rok.',
    'Choose dates within 25 years of today.': 'Wybierz daty w ciągu 25 lat od dzisiaj.',
    'A repeating event has to end before it starts again.': 'Powtarzające się wydarzenie musi się skończyć, zanim zacznie się ponownie.',
    'An event needs its start and its end.': 'Wydarzenie musi mieć początek i koniec.',
    'An event with times has no days of its own.': 'Wydarzenie z godzinami nie ma własnych dni.',
    'Not a reminder this event can have.': 'To wydarzenie nie może mieć takiego przypomnienia.',
    'Not a time zone.': 'Nie ma takiej strefy czasowej.',
    'This event can’t be saved as it is.': 'Tego wydarzenia nie można zapisać w tej postaci.',
    'This event changed after you read it. Read it again and write its notes or its people on what it says now.':
      'To wydarzenie zmieniło się po tym, jak je odczytano. Odczytaj je ponownie i zapisz notatki lub uczestników na podstawie jego obecnej treści.',
    'You can put up to 20 reactions on a task.': 'Do zadania można dodać do 20 reakcji.',
    'The end is before the start.': 'Koniec jest przed początkiem.',
    'That sprint belongs to another project.': 'Ten sprint należy do innego projektu.',
    'A task can’t wait on itself.': 'Zadanie nie może czekać na samo siebie.',
    'That would make a loop: it already waits on this task.': 'Powstałaby pętla: tamto zadanie już czeka na to.',
    'A task can wait on fifty things at most.': 'Zadanie może czekać najwyżej na pięćdziesiąt innych.',
    'That project is archived.': 'Ten projekt jest zarchiwizowany.',
    'That list belongs to another project.': 'Ta lista należy do innego projektu.',
    'A subtask is copied with its task.': 'Podzadanie kopiuje się razem ze swoim zadaniem.',
    'Couldn’t move the task there. Try again.': 'Nie udało się przenieść tam zadania. Spróbuj ponownie.',
    'Couldn’t put the task there. Try again.': 'Nie udało się umieścić tam zadania. Spróbuj ponownie.',
    'The end date can’t be before the start date.': 'Data zakończenia nie może być wcześniejsza niż data rozpoczęcia.',
    'A copied comment keeps the words it was copied with.': 'Skopiowany komentarz zachowuje treść, z którą go skopiowano.',
    'A task with more than 1,000 comments can’t be copied with them.':
      'Zadania, które ma ponad 1000 komentarzy, nie można skopiować razem z nimi.',
    'Choose another list to move the tasks to.': 'Wybierz inną listę, do której przenieść zadania.',
    'Choose where to move this list’s tasks.': 'Wybierz, dokąd przenieść zadania z tej listy.',
    'Import isn’t available yet.': 'Import nie jest jeszcze dostępny.',
    'Unknown source': 'Nieznane źródło.',
    'Couldn’t read that export. Check the file and try again.': 'Nie udało się odczytać tego eksportu. Sprawdź plik i spróbuj ponownie.',
    /* Chat. */
    'You can’t delete a direct conversation, but you can leave it.': 'Nie możesz usunąć rozmowy bezpośredniej, ale możesz ją opuścić.',
    'You can only import into an empty chat.': 'Importować można tylko do pustego czatu.',
    'Only files from Slack can be imported.': 'Można importować tylko pliki ze Slacka.',
    'Couldn’t get that file from Slack.': 'Nie udało się pobrać tego pliku ze Slacka.',
    'That id is taken': 'Ten identyfikator jest już zajęty.',
    'One emoji': 'Tylko jedno emoji.',
    'Only messages in a project can become tasks or posts.': 'Zadaniem lub ogłoszeniem może stać się tylko wiadomość w projekcie.',
    /* Docs, files and pictures. */
    'Too many picture uploads. Try again later.': 'Przesłano zbyt wiele obrazów. Spróbuj ponownie później.',
    /* An agent renamed. */
    'Give it a name.': 'Nadaj nazwę.',
    /* A webhook's events and its test. */
    'Choose events from the list.': 'Wybierz zdarzenia z listy.',
    'Turn the webhook on to send a test.': 'Aby wysłać test, włącz webhook.',
    'Too many tests. Try again later.': 'Zbyt wiele testów. Spróbuj ponownie później.',
    /* Twenty of a workspace's own — migration 294. */
    'A workspace can have up to 20 webhooks. Delete one you no longer use first.':
      'Przestrzeń robocza może mieć do 20 webhooków. Najpierw usuń ten, którego już nie używasz.',
    /* The receiver's own key, and a Claude Code routine. */
    'The Authorization header must be one line of plain text, up to 1 KB.':
      'Nagłówek Authorization musi być jednym wierszem zwykłego tekstu, do 1 KB.',
    'A routine’s URL is https://api.anthropic.com/v1/claude_code/routines/…/fire.':
      'Adres URL rutyny to https://api.anthropic.com/v1/claude_code/routines/…/fire.',
    'A Claude Code routine needs its token.': 'Rutyna Claude Code wymaga swojego tokenu.',
    'This agent has no webhook.': 'Ten agent nie ma webhooka.',
    /* A link's address — `docs/specs/docs.md`. */
    'Only a link has an address to change.': 'Adres można zmienić tylko w linku.',
    /* An invitation sent again. */
    'Too many invitations sent today. Try again tomorrow.': 'Dziś wysłano zbyt wiele zaproszeń. Spróbuj ponownie jutro.',
    'Couldn’t send the invitation. Try again.': 'Nie udało się wysłać zaproszenia. Spróbuj ponownie.',
    'This invitation’s email address isn’t valid. Revoke it and invite again.':
      'Adres e-mail w tym zaproszeniu jest nieprawidłowy. Cofnij je i zaproś ponownie.',
    'You can only invite people onto projects you are on.': 'Możesz zapraszać osoby tylko do projektów, w których jesteś.',
    'Use a PNG, JPEG, GIF or WebP image.': 'Użyj obrazu PNG, JPEG, GIF lub WebP.',
    'Pick one of the faces.': 'Wybierz jedną z twarzy.',
    'Images can be up to 2 MB.': 'Obraz może mieć najwyżej 2 MB.',
    'Only this server’s owners can create workspaces.': 'Przestrzenie robocze mogą tworzyć tylko właściciele tego serwera.',
    'Choose at least one person on this project.': 'Wybierz co najmniej jedną osobę z tego projektu.',
    'This is too long to send. Make it shorter or split it up.': 'Ten tekst jest za długi, aby go wysłać. Skróć go lub podziel na części.',
    'This is too long to save. Make it shorter or move part of it into a document.':
      'Ten tekst jest za długi, aby go zapisać. Skróć go lub przenieś część do dokumentu.',
    'This workspace is full.': 'Ta przestrzeń robocza jest pełna.',
    'Something changed in the meantime. Nothing was deleted. Try again.':
      'W międzyczasie coś się zmieniło. Nic nie zostało usunięte. Spróbuj ponownie.',
    'This workspace is out of storage.': 'W tej przestrzeni roboczej skończyło się miejsce.',
    'No file': 'Brak pliku.',
    'The display version can be up to 2 MB.': 'Wersja do wyświetlania może mieć najwyżej 2 MB.',
    'Use a JPEG or WebP image.': 'Użyj obrazu JPEG lub WebP.',
    'Only images can have a display version.': 'Wersję do wyświetlania mogą mieć tylko obrazy.',
    'Give 1 to 100 file ids, separated by commas.': 'Podaj od 1 do 100 identyfikatorów plików, oddzielonych przecinkami.',
    'This is a document, not an uploaded file. Read it with read_doc.':
      'To jest dokument, a nie przesłany plik. Odczytaj go za pomocą read_doc.',
    'Give a project or a conversation, and 1 to 50 task handles like ACM-41, separated by commas.':
      'Podaj projekt lub czat oraz od 1 do 50 numerów zadań w rodzaju ACM-41, oddzielonych przecinkami.',
    'Only a written document can be shared to the web.': 'Udostępnić w internecie można tylko dokument tekstowy.',
    /* An announcement kept as a draft. */
    'A draft has no schedule.': 'Wersji roboczej nie można zaplanować.',
    'Publish it before anyone can reply.': 'Opublikuj je, aby ktoś mógł odpowiedzieć.',
    /* Seen by. */
    'Only a written document says who saw it.': 'Kto wyświetlił, widać tylko w dokumencie tekstowym.',
    'A draft isn’t seen by anyone yet.': 'Wersji roboczej nikt jeszcze nie widzi.',
    /* Who a document is for. */
    'Publish this document to everyone on the project before sharing it to the web.':
      'Zanim udostępnisz ten dokument w internecie, opublikuj go dla wszystkich w projekcie.',
    'Only a written document can be kept to some people.':
      'Dostęp tylko dla wybranych osób można ustawić wyłącznie w dokumencie tekstowym.',
    'Choose people who are on this project.': 'Wybierz osoby z tego projektu.',
    /* Who can edit a document. */
    'Only a written document can be kept to some editors.':
      'Edycję tylko przez wybrane osoby można ustawić wyłącznie w dokumencie tekstowym.',
    'Choose people who can see this document.': 'Wybierz osoby, które widzą ten dokument.',
    // A list an agent takes.
    'Choose an agent on this project.': 'Wybierz agenta z tego projektu.',
    /* Whom an agent takes work from. */
    'Choose who can give it work.': 'Wybierz, kto może zlecać mu pracę.',
    /* An agent's settings. */
    'Choose up to 100 people.': 'Wybierz najwyżej 100 osób.',
    'Choose a CLI from the list.': 'Wybierz CLI z listy.',
    'A model’s ID can only have letters, digits, dots, dashes, colons, slashes and underscores.':
      'Identyfikator modelu może zawierać tylko litery, cyfry, kropki, łączniki, dwukropki, ukośniki i podkreślenia.',
    'Choose how hard it thinks.': 'Wybierz poziom rozumowania.',
    'Choose from 1 to 8 at once.': 'Wybierz od 1 do 8 naraz.',
    'Keep the description under 255 characters.': 'Opis musi być krótszy niż 255 znaków.',
    'Keep the instructions under 4,000 characters.': 'Instrukcje muszą być krótsze niż 4000 znaków.',
    'This agent is running as many tasks as it takes at once. Try again in a moment.':
      'Ten agent wykonuje już tyle zadań naraz, ile może. Spróbuj ponownie za chwilę.',
    'A list that finishes tasks can’t have an agent.': 'Lista, która kończy zadania, nie może mieć agenta.',
    'This link is for another account. Sign in to the account that asked for the change, then confirm.':
      'Ten link jest przeznaczony dla innego konta. Zaloguj się na konto, z którego poproszono o zmianę, i potwierdź.',
    'Open this link in a browser and confirm the change there.': 'Otwórz ten link w przeglądarce i tam potwierdź zmianę.',
    'Open this link in a browser signed in to the account that asked for the change, and confirm it there.':
      'Otwórz ten link w przeglądarce zalogowanej na konto, z którego poproszono o zmianę, i tam ją potwierdź.',
    'Open this link in a browser and approve the change there.': 'Otwórz ten link w przeglądarce i tam zatwierdź zmianę.',
    'Open the link from the email and press Confirm.': 'Otwórz link z e-maila i naciśnij „Potwierdź”.',
    'a list is taken only by an agent of its workspace': 'Listę może przejąć tylko agent z tej przestrzeni roboczej.',
    'Only a written document holds pictures and files.': 'Obrazy i pliki można dodać tylko do dokumentu tekstowego.',
    'Only a written document can be a template.': 'Szablonem może być tylko dokument tekstowy.',
    // A project's instructions for agents.
    'Only a written document can be the instructions for agents.': 'Instrukcjami dla agentów może być tylko dokument tekstowy.',
    'Publish this document to everyone on the project first. Agents read only what the whole project can.':
      'Najpierw opublikuj ten dokument dla wszystkich w projekcie. Agenci czytają tylko to, co jest dostępne dla całego projektu.',
    'Not yours to say what agents read here.': 'Nie możesz decydować, co czytają tu agenci.',
    'A project can have up to 20 documents for agents.': 'Projekt może mieć do 20 dokumentów dla agentów.',
    'Only a written document has a colour and an icon.': 'Kolor i ikonę może mieć tylko dokument tekstowy.',
    'A folder takes a colour, not an icon.': 'Folder może mieć kolor, ale nie ikonę.',
    'Say which file is to go for good.': 'Podaj, który plik usunąć na zawsze.',
    'No such template.': 'Nie ma takiego szablonu.',
    'This document isn’t shared.': 'Ten dokument nie jest udostępniony.',
    /* A comment on words. */
    'Those words are no longer in the document.': 'Tego tekstu nie ma już w dokumencie.',
    'Choose some words to comment on.': 'Zaznacz tekst, który chcesz skomentować.',
    'Only a comment on words in a document is resolved.': 'Jako rozwiązany można oznaczyć tylko komentarz do tekstu w dokumencie.',
    /* Writing a document together. */
    'This document changed since it was read. Read it again, then make the change.':
      'Dokument zmienił się od czasu odczytu. Odczytaj go ponownie, a potem wprowadź zmianę.',
    'This document is too large to add more. Remove something first.': 'Dokument jest za duży, aby coś do niego dodać. Najpierw coś usuń.',
    /* Some words changed in place. */
    'Send a body or edits, not both.': 'Wyślij całą treść albo edycje, ale nie jedno i drugie.',
    'Only a written document’s words can be edited.': 'Tekst można edytować tylko w dokumencie tekstowym.',
    'This edit_id was used for different edits in the last ten minutes. Give these edits a new edit_id.':
      'Ten edit_id został użyty dla innych edycji w ciągu ostatnich dziesięciu minut. Podaj dla tych edycji nowy edit_id.',
    /* Writing on what was read. */
    'This task changed after you read it. Read it again and write the description on what it says now.':
      'To zadanie zmieniło się po tym, jak je odczytano. Odczytaj je ponownie i napisz opis na podstawie jego obecnej treści.',
    'This announcement changed after you read it. Read it again and write the body on what it says now.':
      'To ogłoszenie zmieniło się po tym, jak je odczytano. Odczytaj je ponownie i napisz treść na podstawie obecnej wersji.',
    'Send the whole set or what to add and take off, not both.': 'Wyślij cały zestaw albo to, co dodać i usunąć, ale nie jedno i drugie.',
    'Read the document first and send its rev as base_rev.': 'Najpierw odczytaj dokument i wyślij jego rev jako base_rev.',
    'Couldn’t move it there. Try again.': 'Nie udało się tego tam przenieść. Spróbuj ponownie.',
    'No preview for that link.': 'Brak podglądu dla tego linku.',
    /* One person on a task, unless the project says several. */
    'A task in this project can have one assignee. To add more, turn on Several people on a task in the project’s settings.':
      'Zadanie w tym projekcie może mieć jedną osobę przypisaną. Aby dodać więcej, włącz „Kilka osób w zadaniu” w ustawieniach projektu.',
    /* A client older than the server. */
    'Update the server': 'Zaktualizuj serwer.',
    /* The database's own refusals, which `onError` answers as `invalid`
       with the words it raised them with — `109_what_the_audit_found.sql`,
       `116_an_import_speaks_only_for_the_room.sql`. A caller's mistake rather
       than a person's, but a screen shows whatever comes back. */
    'a list from another project': 'Ta lista pochodzi z innego projektu.',
    'a sprint from another project': 'Ten sprint pochodzi z innego projektu.',
    'a task from another project': 'To zadanie pochodzi z innego projektu.',
    'a folder from another project': 'Ten folder pochodzi z innego projektu.',
    'Say on: true or false.': 'Podaj on: true lub false.',
    'Only an agent with a runner can do this.': 'Może to zrobić tylko agent z runnerem.',
    'Only whoever connected this agent or the owner can change this.':
      'Zmienić to może tylko osoba, która podłączyła tego agenta, lub właściciel.',
    'a copied comment keeps the words it was copied with': 'Skopiowany komentarz zachowuje treść, z którą go skopiowano.',
    /* A tree that would not be one — migration 353. */
    'not a folder': 'To nie jest folder.',
    'a deleted folder': 'Ten folder został usunięty.',
    'a folder inside itself': 'Folder nie może być w samym sobie.',
    'folders nested too deep': 'Foldery można zagnieżdżać najwyżej na cztery poziomy.',
    'A folder can’t go inside itself or a folder in it.': 'Folderu nie można umieścić w nim samym ani w folderze, który zawiera.',
    'Folders go four levels deep at most.': 'Foldery można zagnieżdżać najwyżej na cztery poziomy.',
    'That isn’t a folder.': 'To nie jest folder.',
    /* A document downloaded. */
    'Ask for format=md or format=html.': 'Podaj format=md lub format=html.',
    'This is an uploaded file. Download it as it is.': 'To jest przesłany plik. Pobierz go w obecnej postaci.',
    'A link has nothing to download.': 'Z linku nie ma czego pobrać.',
    'A folder can’t be downloaded.': 'Folderu nie można pobrać.',
    'You’ve downloaded a lot just now. Try again in an hour.': 'Właśnie pobrano dużo plików. Spróbuj ponownie za godzinę.',
    'Another download is still being made. Try again in a moment.':
      'Inne pobieranie jest jeszcze przygotowywane. Spróbuj ponownie za chwilę.',
    'A folder holds files, not words.': 'Folder zawiera pliki, a nie tekst.',
    'a message from another room': 'Ta wiadomość pochodzi z innego czatu.',
    'a comment on something else': 'Ten komentarz dotyczy czegoś innego.',
    'not said yet': 'Wiadomość nie może mieć daty z przyszłości.',
    /* Your own server's first opening, and its mail. */
    'This setup link doesn’t work. Use the link from the server’s log or setup.sh.':
      'Ten link konfiguracyjny nie działa. Użyj linku z dziennika serwera lub z setup.sh.',
    'This server already has an owner. Sign in.': 'Ten serwer ma już właściciela. Zaloguj się.',
    'Fill in every field.': 'Wypełnij wszystkie pola.',
    'Enter an email address to send it to.': 'Wpisz adres e-mail, na który wysłać.',
    'Enter your name, your email and a password of at least 12 characters.':
      'Wpisz imię, adres e-mail i hasło o długości co najmniej 12 znaków.',
    'This server is set up for another email. Use the one in OWNER_EMAIL.':
      'Ten serwer jest skonfigurowany dla innego adresu e-mail. Użyj adresu z OWNER_EMAIL.',
    'That’s the development account. Use your own email.': 'To konto deweloperskie. Użyj własnego adresu e-mail.',
    'Write the sender as tuff@example.com or Tuff <tuff@example.com>.':
      'Wpisz nadawcę w postaci tuff@example.com lub Tuff <tuff@example.com>.',
    'That isn’t a Resend API key.': 'To nie jest klucz API Resend.',
    'Write the server as smtp.example.com, without smtp:// or a port.': 'Wpisz serwer w postaci smtp.example.com, bez smtp:// i portu.',
    'Use port 465, 587, 25 or 2525.': 'Użyj portu 465, 587, 25 lub 2525.',
    'Without TLS, Tuff only sends through a server on this machine or its own network, with no user or password.':
      'Bez TLS Tuff wysyła pocztę tylko przez serwer na tym komputerze lub w jego sieci lokalnej, bez nazwy użytkownika i hasła.',
    'Mail is set by the server’s environment. Change SMTP_URL or RESEND_API_KEY there.':
      'Pocztę ustawia środowisko serwera. Zmień tam SMTP_URL lub RESEND_API_KEY.',
    'Enter the password. It’s asked again when the server or the user changes.':
      'Wpisz hasło. Trzeba je podać ponownie, gdy zmieni się serwer lub użytkownik.',
    'Enter the API key.': 'Wpisz klucz API.',
    'Couldn’t find that server. Check its name.': 'Nie znaleziono tego serwera. Sprawdź jego nazwę.',
    'That server is on a private network. Tuff sends only to public mail servers unless SMTP_ALLOW_PRIVATE=1 is set on the server.':
      'Ten serwer jest w sieci prywatnej. Tuff wysyła pocztę tylko do publicznych serwerów pocztowych, chyba że na serwerze ustawiono SMTP_ALLOW_PRIVATE=1.',
    'Not allowed.': 'Niedozwolone.',
    /* Read only, and a project's AI budget. */
    'Only whoever connected this agent can give it full access.': 'Pełny dostęp może nadać temu agentowi tylko osoba, która go podłączyła.',
    'This connection can only read. Whoever connected it can give it full access.':
      'To połączenie ma dostęp tylko do odczytu. Pełny dostęp może nadać osoba, która je utworzyła.',
    'A session can’t start with “run:”. Those lines are written by the runner.':
      'Sesja nie może zaczynać się od „run:”. Takie wiersze pisze runner.',
    'One report can say at most 1,000,000,000 tokens and $10,000.': 'Jeden raport może podać najwyżej 1 000 000 000 tokenów i 10 000 USD.',
    'Give tokens, dollars or both, or null to take the budget off.':
      'Podaj tokeny, dolary lub jedno i drugie albo null, aby usunąć budżet.',
    /* An agent's memory, and a message that restarts a run. */
    'Only an agent keeps a memory, through its own token.': 'Pamięć ma tylko agent, przez własny token.',
    'Say what to remember.': 'Podaj, co zapamiętać.',
    'Only someone who can stop this agent here can restart it.':
      'Ponownie uruchomić tego agenta może tylko osoba, która może go tu zatrzymać.',
  },
  like: [
    /* `files.ts`: the ceiling on one file, in megabytes. */
    [
      /^That file is too big\. Files can be up to (.+) MB\.$/,
      (m) => `Ten plik jest za duży. Plik może mieć najwyżej ${m[1]!.replace('.', ',')} MB.`,
    ],
    /* `tokens.ts`: how many live tokens a person may hold (`MAX_LIVE_TOKENS`). */
    [
      /^You can have (\d+) tokens at a time\. Revoke one you don’t use to make another\.$/,
      (m) =>
        `Możesz mieć jednocześnie najwyżej ${m[1]} ${plural(m[1]!, { one: 'token', few: 'tokeny', many: 'tokenów' })}. Unieważnij nieużywany, aby utworzyć nowy.`,
    ],
    /* `tasks.ts` and `labels.ts`: how many lists and labels a project may hold (`LISTS_A_PROJECT`, `LABELS_A_PROJECT`). */
    [
      /^A project can have up to (\d+) lists\. Remove one you don’t use to add another\.$/,
      (m) =>
        `Projekt może mieć najwyżej ${m[1]} ${plural(m[1]!, { one: 'listę', few: 'listy', many: 'list' })}. Usuń nieużywaną, aby dodać nową.`,
    ],
    [
      /^A project can have up to (\d+) labels\. Remove one you don’t use to add another\.$/,
      (m) =>
        `Projekt może mieć najwyżej ${m[1]} ${plural(m[1]!, { one: 'etykietę', few: 'etykiety', many: 'etykiet' })}. Usuń nieużywaną, aby dodać nową.`,
    ],
    /* `overview.ts`: how many copies of a project a token may make in an hour (`COPIES_A_TOKEN_AN_HOUR`). */
    [
      /^A connected tool can copy (\d+) projects an hour\. Try again later\.$/,
      (m) =>
        `Podłączone narzędzie może skopiować najwyżej ${m[1]} ${plural(m[1]!, { one: 'projekt', few: 'projekty', many: 'projektów' })} na godzinę. Spróbuj ponownie później.`,
    ],
    /* `memory.ts`: an agent's memory at its ceiling, and one line past its own (`AGENT_MEMORY_MOST`, `AGENT_MEMORY_NOTE_MOST`). */
    [
      /^Your memory is full: it holds up to ([\d,]+) characters\. Rewrite it shorter with update_doc, keeping what still matters, then remember again\.$/,
      (m) =>
        `Pamięć jest pełna: mieści najwyżej ${number(m[1]!)} ${plural(m[1]!, { one: 'znak', few: 'znaki', many: 'znaków' })}. Przepisz ją krócej za pomocą update_doc, zachowując to, co nadal ważne, a potem ponownie wywołaj remember.`,
    ],
    [
      /^Keep one line under ([\d,]+) characters\.$/,
      (m) => `Wiersz musi być krótszy niż ${number(m[1]!)} ${plural(m[1]!, { one: 'znak', few: 'znaki', many: 'znaków' })}.`,
    ],
    /* `waysIn.ts`: a server's own provider that could not be read, by its name (`OIDC_NAME`). */
    [/^Couldn’t reach (.+)\. Try again later\.$/, (m) => `Nie udało się połączyć z ${m[1]}. Spróbuj ponownie później.`],
    /* `intake.ts`: an agent that takes work from chosen people, by its connector's name and how many more. */
    [
      /^This agent takes work only from (.+) and (\d+) others?\.$/,
      (m) =>
        `Ten agent przyjmuje pracę tylko od wybranych osób: ${m[1]} i ${m[2]} ${plural(m[2]!, { one: 'inna osoba', few: 'inne osoby', many: 'innych osób' })}.`,
    ],
    /* `intake.ts`: an agent that takes work from its connector alone, by its connector's name. */
    [/^This agent takes work only from (.+)\.$/, (m) => `Ten agent przyjmuje pracę tylko od jednej osoby: ${m[1]}.`],
    /* `mcp/edits.ts`: an edit refused, its words quoted as the caller sent them, after `Edit N: ` when there are several. */
    [/^(?:Edit (\d+): )?old is empty: give the words to replace\.$/, (m) => `${edit(m)}old jest puste: podaj tekst do zastąpienia.`],
    [
      /^(?:Edit (\d+): )?old and new are at most (\d+) characters each\. For more, write the whole body\.$/,
      (m) =>
        `${edit(m)}old i new mogą mieć najwyżej po ${m[2]} ${plural(m[2]!, { one: 'znak', few: 'znaki', many: 'znaków' })}. Aby zmienić więcej, przepisz całą treść.`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") runs across more than one paragraph, heading, list item or cell\. Change one block at a time: an edit for each, or the whole body\.$/s,
      (m) =>
        `${edit(m)}${m[2]} obejmuje więcej niż jeden akapit, nagłówek, element listy lub komórkę. Zmieniaj jeden blok naraz: osobna edycja dla każdego albo cała treść.`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") is not in the body\. old is matched against the words as they read, exactly — spaces and capitals included, without Markdown \(no \*\*, backticks, # or link addresses\)\. Read it again and copy the words\.$/s,
      (m) =>
        `${edit(m)}${m[2]} nie występuje w treści. old jest porównywane z tekstem dokładnie w takiej postaci, w jakiej się go czyta — ze spacjami i wielkimi literami, bez Markdown (bez **, grawisów, # i adresów linków). Odczytaj treść ponownie i skopiuj słowa.`,
    ],
    [
      /^(?:Edit (\d+): )?(".*") is in the body (\d+) times\. Give more of the words around it so it is found once, or pass all: true to replace every one\.$/s,
      (m) =>
        `${edit(m)}${m[2]} występuje w treści ${m[3]} ${plural(m[3]!, { one: 'raz', few: 'razy', many: 'razy' })}. Dodaj więcej otaczających słów, aby znaleźć jedno miejsce, albo przekaż all: true, aby zastąpić wszystkie.`,
    ],
    [
      /^(?:Edit (\d+): )?This would replace (\d+) places; one call replaces at most (\d+)\.$/,
      (m) =>
        `${edit(m)}To zastąpiłoby ${m[2]} ${plural(m[2]!, { one: 'miejsce', few: 'miejsca', many: 'miejsc' })}; jedno wywołanie zastępuje najwyżej ${m[3]}.`,
    ],
    [
      /^This would make the body too large to save\. Change fewer places, or with fewer words\.$/,
      () => 'Treść byłaby za duża, aby ją zapisać. Zmień mniej miejsc lub użyj mniej słów.',
    ],
    [
      /^Two of the places cut into the same mention or task\. Give the words around each so they are found apart\.$/,
      () => 'Dwa miejsca nachodzą na tę samą wzmiankę lub to samo zadanie. Dodaj otaczające słowa do każdego, aby znaleźć je osobno.',
    ],
    [
      /^At most (\d+) edits at once\.$/,
      (m) => `Najwyżej ${m[1]} ${plural(m[1]!, { one: 'edycja', few: 'edycje', many: 'edycji' })} naraz.`,
    ],
    /* `files.ts`: an edit refused once the document moved past the revision read. */
    [
      /^(.*) The document changed since it was read: read it again\.$/s,
      (m, again) => `${again(m[1]!)} Dokument zmienił się od czasu odczytu: odczytaj go ponownie.`,
    ],
  ],
}

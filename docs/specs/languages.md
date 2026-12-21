# Languages

Tuff speaks English, French and Brazilian Portuguese. This adds nine, in the web app and the desktop app:
Spanish, Italian, Russian, Ukrainian, Turkish, Indonesian, Korean and
Chinese, simplified and traditional; and Armenian (`hy`), a thirteenth,
added after them; and Polish (`pl`), Hindi (`hi`) and Japanese (`ja`),
written side by side after that, which make sixteen. The Apple and Android apps stay in English; Arabic and
Farsi, which run right to left, are a task of their own,
because a layout that mirrors is a different job from words.

Spanish is written in full and is the template. The other eight have their
place — a code, a folder, a line in every list that names a language — and
no words yet: a person who would pick one is not offered it until it is
written. How to write one is the last section.

## How the words are kept

Each screen's words have a file under `web/src/words/`, and that file is
the English: `say('<file>', '<PART>', { … })`. Every other language has a
folder beside it, named by its code, with a file of the same name for each:

```ts
// web/src/words/tasks.ts — the English, where the screen imports it from
export const TASKS = say('tasks', 'TASKS', { noAssignee: 'No assignee', … })

// web/src/words/es/tasks.ts — the Spanish
import type * as en from '../tasks.js'
import type { Words } from '../../data/words.js'
export const TASKS: Words<typeof en.TASKS> = { noAssignee: 'Sin responsable', … }
```

Until now each key held its languages on one line, `['Save',
'Enregistrer', 'Salvar']`, so that a translator read the French against the
English. With twelve a line is twelve, and nine translators working at once
would all be in every file. A folder a language means a language is written,
reviewed and merged without touching anybody else's lines, and its words
are a separate download that a reader of another language never fetches.

**A screen's imports do not change.** `import { TASKS } from
'../words/tasks.js'` gives the words of the page's language: `say` puts the
language's part over the English one, key for key.

**A key left out or added is a build that fails.** `Words<typeof en.TASKS>`
holds a language's part to the English's keys, and a function to the same
arguments. `web/test/languages.test.ts` holds each written language to the
whole of the English — every file, every part, every key, nothing extra —
which the types cannot see when a file is missing altogether. Nothing falls
back to English in silence: a written language with a hole is a failing
test, and one not written is not offered.

**The language arrives before any word is read.** `data/words.ts` reads
which language the page is in, fetches that language's folder
(`web/src/words/<code>/index.ts`, one chunk) and waits for it — a top-level
`await` — so every module that imports words waits too, and nothing is
drawn half in English. English fetches nothing. If the chunk cannot be
fetched the page is in English rather than not there — English entirely,
not English words over French dates: the page's language becomes `en`
for that load, and with it `LOCALE`, `<html lang>` and the `x-tongue` the
server answers errors in (`loadTongue`). The person's choice is kept, so
the next load asks for their language again.

The chunk is asked for with the app, not after it. A script the build
writes into `index.html` (`wordsAhead` in `vite.config.ts`) chooses the
language the way `tongue()` does — this device's choice when it is
written, the browser's when it is heard — and adds a `modulepreload` for
that language's chunk by the hashed name the build gave it, so a reader
not in English no longer waits a round trip more than one in English
before the first paint. A public page of the site, which is in its
address's language, asks for nothing. A wrong guess is one wasted fetch,
never a wrong word: `data/words.ts` still decides.

That wait has a rule: a language's files import only types, and their own
`./grammar.js` — never anything that reaches `data/words.ts`, which would
wait for itself and leave a white page. The test checks every import, and
the build puts `data/grammar.ts`, `data/tongues.ts` and React's JSX runtime
in a chunk of their own (`manualChunks` in `vite.config.ts`) so that a
language's chunk reaches nothing else. A language's chunk lives at
`assets/words/<code>/`, and the service worker keeps for offline only the
languages that device has read (`web/public/sw.js`).

The words that are not a screen's — the bar, the places, the shared verbs
— are `common.ts` in each folder, the parts of `data/words.ts`.

## The public site

The public site speaks all sixteen, by decision of
10 December 2026. English, French and Portuguese keep the old one-line
form through `sayOnSite`; every other language is a file per page,
`web/src/cloud/words/<code>/<file>.ts`, exporting the parts the English
lays a translation over (`onSite(T.NAME, …)` in the English file). The
English file waits for its language's file with a top-level `await`
(`theirs()` in `cloud/words/theirs.ts`, the loaders in
`cloud/words/languages.ts`, written by `web/scripts/site-words-index.mjs`)
and lays it over its own words — strings, functions, lists item by item —
so a key the translation lacks falls back to English rather than to
nothing. `Site<T>` makes the types refuse a key the English does not have;
the hosted service's own code holds each language to the whole
of the English: every file, every key, every list's length, no sentence
left in English, every figure, address and the Railway referral code
carried across, and imports of types and the language's own grammar only.
A language's site words are a chunk of their own per page,
`assets/words/<code>/site-<file>-*.js`, so the service worker keeps them
only for a device that reads that language.

Every translated page is at `/<code>/…` — `/es/pricing`,
`/zh-CN/compare/notion`, `/hy/help/tasks` — prerendered in each language,
with `<html lang>`, `og:locale`, a `hreflang` for each of the sixteen and
`x-default` on English, and a line in the sitemap. The switcher at the foot
lists the sixteen by their own names, as the product's picker does. The
front door sends a browser that has chosen no language and asks for one
of the twelve to that language's front page (`frontTongue` and
`FRONT_DOOR` in the hosted service's own code, and `siteBoot` in
`cloud/pages.tsx` for a page the service worker answers). Until 14
December 2026 it did so only for French and Spanish, the languages in
`HEARD`; it follows `HEARD` still.

The changelog, the legal pages, the admin screens and AppSumo's stay in
English beyond French and Portuguese. Their addresses exist in every
language, with that language's bar and foot, an English body marked
`lang="en"`, and one line in the reader's language saying the page is in
English (`cloud/words/english.ts`, `ui/InEnglish.tsx`); the canonical is
the English page, and neither the sitemap nor `hreflang` lists a copy in a
language that does not have one.

## Which languages there are

`web/src/data/tongues.ts` is the one list; the server's `TONGUES` in
`server/src/words.ts` and the column's constraint, migration 505, are held to it by
`server/test/languages.test.ts`.

| Code | Language | Self-name | Locale (`Intl`) | `<html lang>` |
| --- | --- | --- | --- | --- |
| `en` | English | English | `en-GB` | `en` |
| `fr` | French | Français | `fr-FR` | `fr` |
| `pt` | Portuguese (Brazil) | Português (Brasil) | `pt-BR` | `pt-BR` |
| `es` | Spanish | Español | `es-ES` | `es` |
| `it` | Italian | Italiano | `it-IT` | `it` |
| `ru` | Russian | Русский | `ru-RU` | `ru` |
| `uk` | Ukrainian | Українська | `uk-UA` | `uk` |
| `tr` | Turkish | Türkçe | `tr-TR` | `tr` |
| `id` | Indonesian | Bahasa Indonesia | `id-ID` | `id` |
| `ko` | Korean | 한국어 | `ko-KR` | `ko` |
| `zh-CN` | Chinese, simplified | 简体中文 | `zh-CN` | `zh-CN` |
| `zh-TW` | Chinese, traditional | 繁體中文 | `zh-TW` | `zh-TW` |
| `hy` | Armenian | Հայերեն | `hy-AM` | `hy` |
| `pl` | Polish | Polski | `pl-PL` | `pl` |
| `hi` | Hindi | हिन्दी | `hi-IN` | `hi` |
| `ja` | Japanese | 日本語 | `ja-JP` | `ja` |

A code is the language alone, as `pt` is, except Chinese: simplified and
traditional are two written languages that share a spoken one, so they are
`zh-CN` and `zh-TW`, the only codes with a region. The same code is in
`localStorage`, the `x-tongue` header, `app_user.language`, the folder's
name and the desktop's files. A tag from a browser or a system is read by
`tongueOf` — the language, and for `zh` the script or region: `zh-Hant`,
`zh-TW`, `zh-HK` and `zh-MO` are traditional, any other `zh` simplified.

The menu under Account → Language names each language in itself, so the
person who reads it can find it.

## Offered, written, heard

Three lists, in `tongues.ts`:

- **Every code** (`TONGUE_CODES`) has a folder and a place in the column.
- **Written** is every code not in `UNWRITTEN`. A written language is
  offered in Account → Language; one in `UNWRITTEN` is not offered, and a
  device that kept it from before reads English. The test fails on a
  language that is in `UNWRITTEN` and has every word ("take it off
  `UNWRITTEN`"), and on a written one that is missing any.
- **Heard** (`HEARD`) is the languages a browser's or a system's own
  language chooses, for somebody who never picked one. Every written
  language.

Every written language is heard, by decision of 14 December
2026. Until then a language was written and offered, and heard only once
somebody who speaks it had read it through: Portuguese set that rule by
going live before a native reading, and Spanish was its one exception. It
was lifted when a Turkish team on its own server asked for it: their
phones were in Turkish, the product answered in English, and people who
do not look for settings were left reading a language they had not
chosen. A machine's Turkish read them better than English did. A native
speaker's reading now corrects a language after it is heard, not before.

A language written later is heard in the commit that writes its last
word, as it leaves `UNWRITTEN`. In the desktop it is also a line in
`electronLanguages`, or macOS gives the app and its page English; Chromium
has no Armenian, so a Mac in Armenian reads English until somebody
chooses.

## What stays English

Plainly, so nobody looks for it:

- **The public site's changelog, legal pages, admin, AppSumo and usage
  screens** (`web/src/cloud/**`): English, French and Portuguese. The rest
  of the site, and the plan and domain screens inside the app that
  are written with it, speak all sixteen ("The public site", above).
- **The MCP layer** — what an agent reads: tool descriptions, its
  answers. An agent works in English whatever its person reads.
- **Emoji names** in the picker's search: English, and French where there
  was a French list.
- **What a new project starts with** — its lists, its labels, the sample
  project, a template's tasks and documents (`server/src/templates.ts`,
  the shared schema's document templates). In English for anybody who
  does not read French or Portuguese; it is the project's own text from
  then on.
- **A feed line's words that were kept with the event** — a role's
  name, a list's name. A notification's own line is written in its
  reader's language when it is stored, and stays in that one if they
  choose another later.
- **The Apple and Android apps**, and the desktop app's window, which is
  the web page and speaks the person's choice.

## The server's errors

An error's message is in the language the request asks in `x-tongue`, as
for French and Portuguese, looked up by the English after the handler
(`errorIn` in `server/src/words.ts`). Each language since Portuguese has a
file, `server/src/errors/<code>.ts`, and the service's own messages
`server/src/cloud/errors/<code>.ts` — keyed by the English, with the same
keys and the same patterns as the French (`ERRORS_FR`, `ERRORS_FR_LIKE`,
`CLOUD_ERRORS_FR…`). `server/test/words.test.ts` already holds the French to
every message the code can send, so a table that has the French's keys has
every one; `server/test/languages.test.ts` holds each language's table to
the French's, and a language written on the web to having a table.

`app_user.language` takes the sixteen codes (migration 478 the twelve,
482 Armenian, 505 Polish, Hindi and Japanese), so that the
choice follows a person to another device. `language_of` answers it as it
is.

## Mail and pushes

Everything the server sends to somebody who is not looking — every
letter, every push, the line a notification carries, the digest — is in
all sixteen languages, by decision of 10 December 2026.

The words are one file a language, as the errors are:
`server/src/sent/<code>.ts`, the English (`en.ts`) the source of the keys
and the others typed to it (`Sent`), and the service's own letters — a
domain that stopped, a code for a company's own address, the plan's lines
in a handover — in `server/src/cloud/sent/<code>.ts`. `sentIn(language)`
hands a handler its language's words.

Whose language a letter is in:

- **Somebody with an account** reads what they chose, any of the
  sixteen (`languageOf` inside a transaction, `languageFor` outside one).
- **The person who pressed the button** — a reset, a code, a
  confirmation — and never chose: the language of the screen they
  pressed it on (`x-tongue`, `heard(c)`).
- **Somebody who never chose and did not press** reads English.
- **An invitee**, who has no account yet, reads the inviter's language.

Dates and times in a letter are in its reader's language and zone,
through Node's own ICU, which carries every one of the sixteen — Armenian
included, which the browsers lack. Korean is written on the twenty-four
hour clock, because Node's ICU writes a Korean afternoon as `PM`.

A letter's `<html lang>` is its language (`HTML_LANG`); an English letter
carries none, as before. The plain-text part says what the HTML says.
Subjects stay near the English's length, sixty characters or so.

What holds it:

- `server/test/sent-languages.test.ts` (and its `cloud/` counterpart):
  every language has every key; every name, number, link and address the
  English says comes through; nothing is left in English; Russian,
  Ukrainian, Korean, Chinese, Armenian, Hindi and Japanese carry no Latin word but a name;
  the letter's `lang` and its text; the subjects' length; the dates.
- the hosted service's own code: every letter in every language
  with a stranger's text in each name, workspace, project and address —
  escaped in the HTML; the code and the link there once and unchanged;
  each name, number and link said as many times as the English says it;
  and no language file writing HTML or a line break of its own.
- `server/test/sent-snapshot.test.ts` (and its `cloud/` counterpart):
  every letter and every word in English, French and Portuguese, as they
  were sent before the words moved into these files. A change to one of
  them is a change to what people receive, and the snapshot is rewritten
  on purpose (`SNAPSHOT_WRITE=1`), not in passing.

What a new project starts with stays in English, French and Portuguese
(`Language`, `asLanguage`), as above.

## The desktop app

Its own words — the menus, the folder picker, the notices — are
`desktop/src/words/<code>.js`, a file a language with the Mac's words and
Linux's over them (`desktop/src/words.js`). It picks by the system's
language among its `HEARD`, which is every language written there, as
the web's is. Each needs a line in `electron-builder.yml`'s
`electronLanguages` too, or macOS gives the app English. `desktop/test/words.test.js`
holds every file to the English's keys.

## Grammar

`web/src/data/grammar.ts` gives every language the same few things, from
`Intl` in its locale, so no language writes its own rule:

- **Counting.** `one(n)` is whether `n` takes the singular
  (`Intl.PluralRules`): English one, French nought and one, Russian 1, 21,
  31… For a language with more forms, `plural(n, { one, few, many, other })`
  picks by CLDR's category — Russian and Ukrainian `1 задача`, `2 задачи`,
  `5 задач`. Korean, Chinese, Indonesian and Turkish have one form, and
  write the number with the word. A count is never `n === 1` in a
  language's file. (The English and French files have a few `n === 1`
  left, where nought reads the same either way.)
- **Lists.** `andList` and `orList` (`Intl.ListFormat`): *Ana y Bea*,
  *Sam e Isabel*, *Ана и Бея*, *아나, 베아*.
- **Numbers and durations.** `count(n)` writes a number as the locale does;
  `duration(minutes)` writes `1 h 30 min`, `1 ч 30 мин`, `1시간 30분`,
  `1小时30分钟` from CLDR's short units. Hours logged (`data/hours.ts`) use
  it for every language after the first three; AI spend (`data/spend.ts`)
  writes tokens and dollars in the page's locale, English's in `en-US`.
- **Dates and times** come from `LOCALE` through `Intl` — `dayMonth`,
  `dayMonthLong`, the clock. Korean and traditional Chinese read a
  12-hour clock by default, as their locales do.
- **One place calls `Intl`.** Every date, time and number a screen
  writes goes through `grammarOf`, as functions named for what the
  screens need — `shortDay` (*19 Dec*), `longDay` (*19 December*),
  `fullDay` (*Saturday 19 December*), `numericDay` and `dayFirst`,
  `weekday`, `monthName`, `time` (the machine's clock in English, the
  locale's in every other language), `dayTime`, `dayTimeRange`,
  `relative` (*5 minutes ago*, *yesterday*), `count`, `number`,
  `compact`, `dollars`, `andList`, `orList`, `duration` — which
  `data/words.ts` gives the screens in the page's language. A screen
  never calls `toLocaleDateString` or `Intl` itself.
  `web/test/formatting.test.ts` holds each one to the call it replaced,
  in all sixteen languages.
- **A locale the browser lacks.** Chromium — Chrome, Edge and the desktop
  app — is built with no Armenian and no Georgian:
  `Intl.DateTimeFormat.supportedLocalesOf(['hy-AM'])` is empty there, and
  every formatter answers in American English (*Dec 19*, *1:03 PM*,
  *Ա, Բ, and Գ*). Safari, Firefox and Node have them. A language like
  that keeps CLDR's own words in its `grammar.ts` — a `Spelled` table:
  month names beside a day and alone, weekdays, the date patterns, the
  twenty-four-hour clock, list words, relative times, duration units,
  the number marks — copied from CLDR's `common/main/<code>.xml` with
  its release named, and each function spells from it only when the
  browser says the locale is missing. Armenian's is CLDR 48's
  (`web/src/words/hy/grammar.ts`), and `web/test/spelled.test.ts` makes
  Node into that browser and holds every value to Node's own ICU.
  Georgian fills one the same way when it is written. The language's
  chunk hands its grammar to `data/words.ts` (`export { grammar }` in
  its `index.ts`).
- **Gender.** A feed line that ends on the thing itself agrees with it in
  French (*l’a créée*), Portuguese (*a criou*) and Spanish (*la creó*). Each
  line is a pair, masculine then feminine (`ALONE` in `words/said.ts`), and
  each language says which things are feminine in it (`SAID.feminine`):
  a task and an announcement in French, a task in Portuguese and Spanish,
  nothing in English.
- **Sentences built from parts** — how a task repeats, when it runs — are a
  function in the language's file (`REPEAT.said`, `SCHEDULE.said`), handed
  the weekdays, dates and times already in its locale, since word order
  and agreement (*Todo sábado*, *Toda sexta-feira*, *Todos los sábados*)
  are the language's.

## Chinese and Korean on screen

No font is downloaded. `theme.css` keeps the Latin face first, so a name or
a handle stays the product's face, then the system's face for the script by
the page's `lang`: PingFang SC or TC and Apple SD Gothic Neo on a Mac,
Microsoft YaHei, JhengHei and Malgun Gothic on Windows, Noto Sans CJK or
Source Han Sans on Linux. The page's `lang` is what makes a browser draw a
Han character the simplified, traditional or Korean way. The negative
letter-spacing that tightens Latin is zero for the three, and Korean breaks
lines between words (`word-break: keep-all`), as it is written.

Chinese and Korean are shorter than English on a line, and the languages
that run longer — Spanish, Russian, Indonesian — are what truncation is
measured against: a label that fits in Spanish fits in the others.

Hindi, in Devanagari, is drawn the same way: the Latin face first, then
the system's Devanagari by the page's `lang` — Kohinoor Devanagari on a
Mac, iPhone and iPad, Nirmala UI on Windows, Noto Sans Devanagari on
Android and Linux — and no tracking, because letters spaced apart break
the headline that joins a word's letters into one. Its digits are Latin,
as `Intl` writes them in `hi-IN` and as Indian screens use them, grouped
in lakhs and crores (*12,34,567*); every browser carries Hindi, so it
needs no `Spelled` table.

Japanese is drawn as Chinese and Korean are: the Latin face first, then
Hiragino Sans on a Mac, iPhone and iPad, Yu Gothic UI or Meiryo on
Windows, Noto Sans CJK JP or Source Han Sans JP on Linux, by
`<html lang="ja">` — which is also what makes a browser draw a Han
character the Japanese way rather than the Chinese — and no tracking.
It has no spaces between words, so it breaks between any two characters,
as it is written, under `line-break: strict`: never before a small kana,
the long-vowel mark or a closing bracket, never after an opening one.
`ja-JP` writes a twenty-four-hour clock, and every browser carries it.

## Writing a language

For a language in `UNWRITTEN` — Italian, say, `it`:

1. **Its grammar.** Copy `web/src/words/es/grammar.ts` to
   `web/src/words/it/grammar.ts` and change `grammarOf('es')` to
   `grammarOf('it')`.
2. **Its words.** For each file in `web/src/words/es/` (all but `index.ts`
   and `grammar.ts`), write the same file in `web/src/words/it/`, from the
   English file of that name, with the Spanish, French and Portuguese beside
   you for how a sentence was carried over. The same exports, keys,
   parameters and imports: types only, and `./grammar.js`. The glossary in
   `web/src/words/README.md` is the terms — add the language's column to it
   first, from what Slack, Asana, Notion, Google and Microsoft say in it,
   and keep to it. Files are independent: several people (or agents) can
   write them at once, each taking their own.
   - `common.ts` holds the shared parts (`BAR`, `PLACES`, …, `TONGUE`).
   - `said.ts`: `SAID.feminine` says which things are feminine in the
     language (return `false` where nothing agrees), and `ALONE`'s pairs
     are masculine then feminine.
   - `repeat.ts` and `schedule.ts`: `said` builds the sentence.
   - Counted words with `one`, or `plural` where the language has more than
     two forms — never `n === 1`.
3. **Its index.** `node web/scripts/words-index.mjs it` writes
   `web/src/words/it/index.ts` from the files there.
4. **Its errors.** `server/src/errors/it.ts` and
   As the Spanish ones, with the French's
   keys and patterns in the same order, and the language added to `ERRORS`
   in `server/src/words.ts` and to `errors` in `server/src/edition.ts`.
   What is sent out in it: `server/src/sent/it.ts` and
   the hosted service's own code from the English beside them, added to
   `SENT_IN` and `CLOUD_SENT_IN`; its locale in `LOCALES` and `HTML_LANG`.
   A Cyrillic one goes into `RUSSIAN_SPOKEN` in the rules this edition is published by.
5. **Its desktop words.** `desktop/src/words/it.js` as `es.js`, and the
   language added to `LANGUAGES` in `desktop/src/words.js`.
6. **Offer it.** Take it off `UNWRITTEN` in `web/src/data/tongues.ts`.
7. **Check.**
   - `cd web && npx tsc --noEmit -p .`
   - `cd web && node --import tsx --test test/languages.test.ts` — the
     language is "written" and complete, imports nothing it may not, and a
     page in it reads its own words.
   - From `server/`, one at a time: `node --env-file=../.env --import tsx
     --test test/languages.test.ts` and `test/words.test.ts`.
   - `cd desktop && node --test test/words.test.js`
   - `npx biome format --write` on what was written.
8. **Look.** Choose it in Account → Language and read, in a browser:
   the sidebar and the top bar at their narrowest; a project's tabs; a
   task's panel with its facts; the board's columns; My Tasks; the feed
   (the lines that agree with a thing); a repeating and a scheduled task's
   words; the time log; the date picker; the palette; a chat with
   reactions. Anything that runs past its box or wraps where the English
   did not is worded shorter, not given more room — except a task's
   facts, whose labels wrap to a second line under their mark, by decision: a word with no shorter form (Armenian's
   *Առաջնահերթություն*, Priority) carries a soft hyphen where it may
   break, and its value stays beside the first line (`Fact` in
   `ui/taskDetail/aside.tsx`). Look in Chrome as well as Safari: Chrome
   lacks some locales (above), and a page that reads well in one can
   write American English dates in the other.
9. **Hear it** — it is heard once written, through `HEARD` in the web's
   `tongues.ts` and the desktop's `words.js`; add it to `electronLanguages`.
   Then ask somebody who speaks it to read it through.

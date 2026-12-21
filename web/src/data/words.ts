/**
 * Every word the interface says, in every language it says it in —
 * `docs/specs/languages.md`.
 *
 * The design asks for the first half of this from day one: "the product's
 * language is English … there is no localisation in v1, but every string is
 * lifted out of the components from day one, so that it can be added later".
 * This is later.
 *
 * ## How it is read
 *
 * The components import `BAR`, `MAKE` and the rest — and `TASKS`,
 * `CHAT`, every screen's words under `web/src/words/` — exactly as they did
 * when there was one language, and get the words for the language this
 * machine is reading in. Chosen once when the module loads, like the theme
 * and for the same reason: a language that changed under a rendered screen
 * would be a second source of truth about what the screen says, and nobody
 * switches language twice in a session. Changing it reloads.
 *
 * The English is where it always was, in the `say` that names it. Every
 * other language is a folder beside it, `web/src/words/<code>/`, a file for
 * each file of English with the same keys, and is fetched once, before
 * anything that says a word is evaluated: this module waits for it (a
 * top-level `await`), and every module with words imports this one.
 *
 * ## What belongs here
 *
 * Words the product says in its own voice: the name of a control, the hint
 * in an empty field, what a button does. Grouped by where they are rather
 * than by what they are, because "what is on the task screen" is the
 * question somebody editing copy actually has.
 *
 * ## What does not
 *
 * Anything a person wrote — a task's title, a label's name, a project's
 * description. Those are data and they are already in whatever language
 * their author used.
 */
import { grammarOf, type Grammar } from './grammar.js'
import { HEARD, HTML_LANGS, LOCALES, SELF_NAMES, TONGUE_CODES, tongueOf, written, type Tongue } from './tongues.js'

export type { Tongue } from './tongues.js'

const KEY = 'tongue'

/**
 * Which language, and who decided.
 *
 * One answer more than there are languages: "system" is the default and the
 * way back to it, the same shape the theme has. A switch with only the
 * languages takes the choice away from the machine for ever.
 */
export type Chosen = Tongue | 'system'

export function readTongue(): Chosen {
  try {
    const v = localStorage.getItem(KEY)
    return (TONGUE_CODES as readonly (string | null)[]).includes(v) ? (v as Tongue) : 'system'
  } catch {
    return 'system'
  }
}

/**
 * What the machine says, for when nobody has said anything else.
 *
 * By the language, not the whole tag. A browser set to `es-419` or `fr-CA`
 * is asking for Spanish or French, and a product with one Spanish does not
 * need to know which — matching the whole tag would answer English to most
 * of the people who asked for Spanish. The same for Portuguese: the
 * product's is Brazil's, and a browser set to `pt-PT` reads it too.
 * Chinese is the exception, two written
 * languages to its reader — `tongueOf` in `data/tongues.ts`.
 */
export function fromSystem(): Tongue {
  try {
    return tongueOf(navigator.language) ?? 'en'
  } catch {
    return 'en'
  }
}

/**
 * The languages with a spelling of their own on the public site: every one
 * but English, `/fr/…`, `/es/…`, `/zh-CN/…` — `docs/specs/languages.md`,
 * "The public site". Never a workspace's address: those are three
 * characters at least, and lower case.
 */
export const SITE_TONGUES = TONGUE_CODES.filter((t): t is Exclude<Tongue, 'en'> => t !== 'en')
export type SiteTongue = (typeof SITE_TONGUES)[number]
const SPELLED = SITE_TONGUES.join('|')
const PREFIX = new RegExp(`^/(${SPELLED})(?=/|$)`)
const FRONT = new RegExp(`^/(${SPELLED})/?$`)
const SPELLED_PAGE = new RegExp(`^/(${SPELLED})/`)

/** The public site's pages in English: the landing, Help, the comparisons, the legal pages, what changed, the download. */
const SITE_PAGE = /^\/(welcome|pricing|about|download|compare|alternatives|for|help|privacy|terms|refunds|changelog|tools)(\/|$)/

/**
 * The pages the site keeps in its first three languages only — what
 * changed, which grows every week, and the legal pages, which bind in one
 * version. In any other language they are the English page under that
 * language's bar, with a line saying so, and they point search engines at
 * the English (`prerender.tsx`).
 */
export const ENGLISH_ONLY = /^\/(changelog|privacy|terms|refunds)(\/|$)/

/** The languages the whole site is written in; the rest read `ENGLISH_ONLY`'s pages in English. */
export const SITE_WHOLE: readonly Tongue[] = ['en', 'fr', 'pt']

/**
 * The free tools, written in English, French and Spanish — the languages
 * the front door sends a browser to — and read in English in every other
 * language, Portuguese too, with the same line saying so.
 */
export const TOOLS_PAGE = /^\/tools(\/|$)/
export const TOOLS_WHOLE: readonly Tongue[] = ['en', 'fr', 'es']

/** The languages a page of the site is written in, when it is not every one of them: `ENGLISH_ONLY`'s and the tools'. Null for the rest. */
export function writtenIn(path: string): readonly Tongue[] | null {
  const bare = bareOf(path)
  if (ENGLISH_ONLY.test(bare)) return SITE_WHOLE
  if (TOOLS_PAGE.test(bare)) return TOOLS_WHOLE
  return null
}

/**
 * The language a page of the public site is in, which is its address's —
 * `/fr/…` French, `/es/…` Spanish, `/zh-TW/…` Traditional Chinese, the rest
 * English — whoever reads it and whatever they chose: a link to a page is
 * a link to the words on it, and a search engine has to find the same page
 * at the same address every time. Null for the app's own screens, which
 * speak what the person chose.
 *
 * `/` and `/fr`, `/es` and the rest are the landing only for somebody with
 * no session; for anybody else they are the app.
 */
export function siteTongue(path: string, signedIn: boolean): Tongue | null {
  if (path === '/') return signedIn ? null : 'en'
  const front = FRONT.exec(path)
  if (front) return signedIn ? null : (front[1] as SiteTongue)
  const spelled = SPELLED_PAGE.exec(path)
  if (spelled) return spelled[1] as SiteTongue
  return SITE_PAGE.test(path) ? 'en' : null
}

/** An address without its language: `/pt/help/chat` is `/help/chat`, `/fr` is `/`. */
export const bareOf = (path: string): string => path.replace(PREFIX, '') || '/'

/* Whether this browser holds a session — read here rather than from
   `api.ts`, which reads this module. The same key. */
function signedIn(): boolean {
  try {
    return localStorage.getItem('session') !== null
  } catch {
    return false
  }
}

/**
 * The language this page speaks.
 *
 * What the page was built in, then the public site's address, then what
 * this device chose — when it is written (`UNWRITTEN` in `data/tongues.ts`)
 * — then what the machine says, when that language is heard (`HEARD`), and
 * English for everything else.
 */
export function tongue(): Tongue {
  /* The public pages are built ahead of time once in each language
     — and say which before this is read. */
  const built = (globalThis as { __TONGUE__?: Tongue }).__TONGUE__
  if (built) return built
  try {
    const site = siteTongue(location.pathname, signedIn())
    if (site) return site
  } catch {
    // No address to read: the choice and the machine below decide.
  }
  const said = readTongue()
  if (said !== 'system') return written(said) ? said : 'en'
  const heard = fromSystem()
  return HEARD.includes(heard) ? heard : 'en'
}

/**
 * Keep a choice: on this device for the screens, and in a cookie for the
 * server, which sends a French browser from `/` to `/fr` only when nothing
 * was chosen — somebody who picked English is not sent back each visit.
 */
export function rememberTongue(to: Chosen): void {
  try {
    if (to === 'system') localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, to)
  } catch {
    // A private window keeps nothing; the page is still built in the language asked for.
  }
  try {
    document.cookie = to === 'system' ? 'tongue=; path=/; max-age=0; samesite=lax' : `tongue=${to}; path=/; max-age=31536000; samesite=lax`
  } catch {
    // Nothing to keep it in: the redirect simply asks the browser again.
  }
}

export function chooseTongue(to: Chosen): void {
  rememberTongue(to)
  /* Read once at load, so the screen has to be built again to say anything
     else. Which is honest: half a screen in one language and half in
     another is worse than a flash of white. */
  location.reload()
}

/**
 * The address of the page being drawn — the browser's, or while the public
 * pages are built ahead of time the one being written (`prerender.tsx`).
 */
export function herePath(): string {
  const building = (globalThis as { __PATH__?: string }).__PATH__
  if (building) return building
  try {
    return location.pathname
  } catch {
    return '/'
  }
}

/**
 * The same page of the public site in another language: `/compare/notion`,
 * `/fr/compare/notion` and `/zh-CN/compare/notion`; `/`, `/fr` and `/zh-CN`.
 */
export function inTongue(path: string, to: Tongue): string {
  const bare = bareOf(path)
  if (to === 'en') return bare
  return bare === '/' ? `/${to}` : `/${to}${bare}`
}

/**
 * Whether the page at `path` is in English for a reader of `to`: one kept
 * in some languages only (`writtenIn`), read in another.
 */
export const inEnglishFor = (path: string, to: Tongue): boolean => {
  const written = writtenIn(path)
  return written !== null && !written.includes(to)
}

/**
 * A link from one public page to another, in the language this one is in.
 * The app's doors — `/signin`, `/signup` — and an anchor on this page pass
 * through as they are: they are not pages with two spellings.
 */
/** Tuff on the App Store — iPhone, iPad and Mac. No storefront in the path, so Apple sends each visitor to their own. */
export const APP_STORE = 'https://apps.apple.com/app/id6827503722'

export function site(path: string): string {
  if (now === 'en') return path
  const [bare, hash] = path.split('#') as [string, string | undefined]
  if (bare === '' || (bare !== '/' && !SITE_PAGE.test(bare))) return path
  return `${inTongue(bare, now)}${hash !== undefined ? `#${hash}` : ''}`
}

/**
 * A language's words, as `web/src/words/<code>/index.ts` gives them: by the
 * English file's name, then by the part's (`TASKS`, `CHAT`), then by key.
 */
export type Dictionary = Record<string, Record<string, Record<string, unknown>>>

/**
 * Each language's words, fetched only by somebody reading it — a page in
 * English carries none of them. Each one a chunk of its own, kept offline
 * by the service worker as every chunk the bundle names is.
 */
/** A language's chunk: its words, and its grammar — with CLDR's words for a locale the browser lacks (`data/grammar.ts`). */
type Chunk = { default: Dictionary; grammar?: Grammar }

const LANGUAGES: Record<Exclude<Tongue, 'en'>, () => Promise<Chunk>> = {
  fr: () => import('../words/fr/index.js'),
  pt: () => import('../words/pt/index.js'),
  es: () => import('../words/es/index.js'),
  it: () => import('../words/it/index.js'),
  ru: () => import('../words/ru/index.js'),
  uk: () => import('../words/uk/index.js'),
  tr: () => import('../words/tr/index.js'),
  id: () => import('../words/id/index.js'),
  ko: () => import('../words/ko/index.js'),
  'zh-CN': () => import('../words/zh-CN/index.js'),
  'zh-TW': () => import('../words/zh-TW/index.js'),
  hy: () => import('../words/hy/index.js'),
  pl: () => import('../words/pl/index.js'),
  hi: () => import('../words/hi/index.js'),
  ja: () => import('../words/ja/index.js'),
}

/**
 * A language's words, or English entirely when they cannot be had.
 *
 * A language that cannot be fetched — a deploy that took its chunk away
 * under an open tab, a device offline that never kept it — reads English
 * rather than leaving the page blank. And English *entirely*: the language
 * this page speaks becomes English too, so its dates, its numbers,
 * `<html lang>` and the `x-tongue` the server answers errors in agree with
 * the words, instead of an English page writing French months. The
 * person's choice is not touched, so the next load asks for it again.
 */
export async function loadTongue(
  asked: Tongue,
  fetchWords: (t: Exclude<Tongue, 'en'>) => Promise<Chunk>,
): Promise<{ tongue: Tongue; words: Dictionary; grammar?: Grammar }> {
  if (asked === 'en') return { tongue: 'en', words: {} }
  try {
    const chunk = await fetchWords(asked)
    return { tongue: asked, words: chunk.default, ...(chunk.grammar ? { grammar: chunk.grammar } : {}) }
  } catch {
    return { tongue: 'en', words: {} }
  }
}

/*
 * Fetched before any word is read: every module with words imports this
 * one, and a module that imports one still waiting waits too.
 */
const LOADED = await loadTongue(tongue(), (t) => LANGUAGES[t]())

/** The language this page was built in — read once, like everything below. */
export const now: Tongue = LOADED.tongue

const DICTIONARY: Dictionary = LOADED.words

/*
 * Its counting, dates and numbers: the language's own grammar, which
 * carries CLDR's words where this browser lacks the locale (`Spelled` in
 * `data/grammar.ts`), or English's.
 */
const GRAMMAR: Grammar = LOADED.grammar ?? grammarOf(now)

/**
 * A part's words in another language: the same keys, each the same kind of
 * thing — a string where the English is one, a function taking the same
 * arguments where it is one. `web/src/words/fr/tasks.ts` writes
 * `export const TASKS: Words<typeof en.TASKS> = { … }`, so a key left out
 * or one the English does not have is a build that fails.
 */
export type Words<T> = { [K in keyof T]: Widened<T[K]> }
type Widened<T> = T extends string ? string : T extends (...args: infer A) => infer R ? (...args: A) => Widened<R> : T

/* Every part's English, by file and part — what `web/test/languages.test.ts`
   holds each language to. */
const ENGLISH: Dictionary = {}

/** Every part's English the modules read so far, by file and part — for the tests. */
export const english = (): Dictionary => ENGLISH

/**
 * A screen's words: the English, and the language this page reads.
 *
 * `export const TASKS = say('tasks', 'TASKS', { save: 'Save', … })` — the
 * file's name and the part's, then the English, which is the product's
 * own and stays where it is read. A sentence with something in it is a
 * function, and every language's takes the same arguments. The words of
 * the page's language are `web/src/words/<code>/tasks.ts`'s `TASKS`.
 */
export function say<T extends Record<string, unknown>>(file: string, part: string, words: T): T {
  ENGLISH[file] ??= {}
  ENGLISH[file][part] = words
  const theirs = DICTIONARY[file]?.[part]
  return theirs ? ({ ...words, ...theirs } as T) : words
}

/* The grouped dictionaries: the first words lifted out, before there was a
   file a screen. Their other languages are `web/src/words/<code>/common.ts`. */

/** The bar across the top, and what hangs off it. */
export const BAR = say('common', 'BAR', {
  search: 'Search',
  send: 'Send',
  reply: 'Reply',
  close: 'Close',
  openTheNavigation: 'Open the navigation',
  sidebarWidth: 'Sidebar width',
  toolsWidth: 'Tools width',
  besideWidth: 'Conversation width',
  threadWidth: 'Thread width',
})

/** The column down the side, and the screens it reaches. */
export const PLACES = say('common', 'PLACES', {
  myTasks: 'My Tasks',
  /* The open work of everybody, by person and by date. */
  reports: 'Reports',
  members: 'People & Agents',
  project: 'Project',
  startAConversation: 'Start a conversation',
  goAnywhere: 'Search, or go to a project or screen',
  findOrMakeOne: 'Find or create a label',
  findSomebody: 'Find someone',
  findASprint: 'Find a sprint',
})

/** Making things. The label on the button and the hint in the field it opens. */
export const MAKE = say('common', 'MAKE', {
  newTask: 'New task',
  newProject: 'New project',
  newPost: 'New announcement',
  newDocument: 'New document',
  newFolder: 'New folder',
  newToken: 'New token',
  newWebhook: 'New webhook',
  addTask: 'Add task',
  addLink: 'Add link',
  addAList: 'Add a list',
  addALabel: 'Add a label',
  addSomebody: 'Add someone',
  attachAFile: 'Attach a file',
  callItWhatItIs: 'Give it a name',
  whatIsItAbout: 'What is it about?',
  whatIsThisAbout: 'What is this about?',
  whatIsItFor: 'What is it for?',
  whatGoesInIt: 'What goes in it?',
  nameForTheCopy: 'Name for the copy',
  subTaskTitle: 'Sub-task title',
  writeItHere: 'Write it here.',
  message: 'Message',
  cycleExample: 'Add a sprint',
})

/** A task's own facts — the rows in the panel beside it. */
export const FACTS = say('common', 'FACTS', {
  assignee: 'Assignee',
  priority: 'Priority',
  labels: 'Labels',
  due: 'Due',
  start: 'Start',
  starts: 'Starts',
  cycle: 'Sprint',
  role: 'Role',
  addADescription: 'Add a description',
  addDescription: 'Add description…',
})

/** What a project is called and what it looks like. */
export const PROJECT = say('common', 'PROJECT', {
  itsMark: 'Icon',
  itsColour: 'Colour',
  copyThisProject: 'Copy this project',
  workspaceName: 'Workspace name',
})

/** The toolbar over a document — `docs/specs/rich-text.md`. */
export const WRITING = say('common', 'WRITING', {
  bold: 'Bold',
  italic: 'Italic',
  underline: 'Underline',
  strike: 'Strike',
  code: 'Code',
  link: 'Link',
  quote: 'Quote',
  heading: 'Heading',
  subheading: 'Subheading',
  bulleted: 'Bulleted',
  numbered: 'Numbered',
  source: 'Source',
  addBlock: 'Add a block',
})

/** The two things done to anything: change it, or throw it away. */
export const ACTS = say('common', 'ACTS', {
  edit: 'Edit',
  delete: 'Delete',
  duplicate: 'Duplicate',
  undo: 'Undo',
  view: 'View',
  list: 'List',
  close: 'Close',
})

/**
 * The headings over a section, and the handful of bare words beside them.
 *
 * These are JSX text rather than attributes, which is why they were missed
 * by the first pass: a sweep for `label=` and `placeholder=` finds the
 * controls and not the words between the tags.
 */
export const HEADS = say('common', 'HEADS', {
  tasks: 'Tasks',
  activity: 'Activity',
  settings: 'Settings',
  tools: 'Tools',
  lists: 'Lists',
  cycles: 'Sprints',
  comments: 'Comments',
  replies: 'Replies',
  projects: 'Projects',
  everyProject: 'All projects',
  notifications: 'Notifications',
  tokens: 'Tokens',
  webhooks: 'Webhooks',
  hours: 'Hours',
  bin: 'Bin',
  archived: 'Archived',
  mentionedIn: 'Mentioned in',
  whoIsOnIt: 'People',
  theProject: 'The project',
  useAsATemplate: 'Use as a template',
  archiveAndDelete: 'Archive and delete',
  securityLog: 'Audit log',
  signedIn: 'Signed in',
  signIn: 'Sign in',
  signOut: 'Sign out',
  newWorkspace: 'New workspace',
  invitationsOut: 'Pending invitations',
  onThem: 'Open tasks',
  messageSomebody: 'Message someone',
  quietFrom: 'Quiet from',
  nobody: 'Nobody',
  none: 'None',
  noCycle: 'No sprint',
  importing: 'Import',
})

/**
 * The rest of the buttons, and the shortest of the empty states.
 *
 * A third group because the first two swept attributes and the words
 * between tags on one line, and these are the ones on a line of their own.
 * Three passes for one job, which is what a sweep by pattern costs when the
 * patterns are written after the code.
 */
export const MORE = say('common', 'MORE', {
  addCycle: 'Add sprint',
  addSubTask: 'Add a sub-task',
  addSomebody: 'Add someone',
  allFiles: 'All files',
  allOfIt: 'All of it',
  archive: 'Archive',
  assign: 'Assign',
  assigned: 'Assigned',
  backToTheLetter: 'Remove picture',
  backToTheChannel: 'Back to the channel',
  backToTheMark: 'Remove picture',
  backToTheProject: 'Back to the project',
  cancel: 'Cancel',
  clear: 'Clear',
  create: 'Create',
  deleteTask: 'Delete task',
  duplicateTask: 'Duplicate task',
  subscribe: 'Subscribe',
  subscribed: 'Subscribed',
  history: 'History',
  language: 'Language',
  logTime: 'Log time',
  makeALink: 'Create a link',
  makeATask: 'Create a task',
  markAllRead: 'Mark all as read',
  newChannel: 'New channel',
  openTheFile: 'Open the file',
  save: 'Save',
  putItBack: 'Unarchive',
  remove: 'Remove',
  removeTheList: 'Remove the list',
  reset: 'Reset',
  seeTheProjects: 'See your projects',
  setUp: 'Set up',
  showMeOne: 'Send a test',
  status: 'Status',
  upload: 'Upload',
  watching: 'Watching',
  yourPicture: 'Your picture',
  profile: 'Profile',
  subTasks: 'Sub-tasks',
  twoFactor: 'Two-factor',
  loading: 'Loading…',
  pickAPerson: 'Pick a person…',
  onlyHere: 'Only on this device.',
  searchTip: 'Search — ⌘K',
  newTaskTip: 'New task — c',
  make: 'Create',
})

/**
 * The sentences: what an empty screen says, and the short warnings.
 *
 * These were held back on the argument that the design asks for copy to be
 * written in the product's tone rather than translated, and a dictionary
 * key for three sentences is how that becomes a calque. That argument is
 * about *how* they are written, not about where they live — and a product
 * that speaks three languages everywhere except its empty screens speaks
 * three languages badly.
 *
 * So they are here, and the warning that applies to the rest applies
 * doubly: these are the lines a person reads when they are already
 * confused, and they are the ones most worth having a native speaker read.
 */
export const SAYS = say('common', 'SAYS', {
  nothingHereYet: 'Nothing here yet.',
  nobodyByThatName: 'No one found.',
  deleted: 'Deleted',
  sortedBy: 'Sorted by',
  nothingPostedYet: 'No announcements yet.',
  nothingSaidYet: 'No messages yet.',
  nothingLogged: 'No time logged yet.',
  nothingWaiting: 'No notifications.',
  nothingYet: 'Nothing yet.',
  nothingOpenHere: 'No open tasks here.',
  nothingHappenedHere: 'No activity yet.',
  noProjectsYet: 'No projects yet.',
  noConversations: 'No conversations.',
  noChannelHere: 'No channel here.',
  noLabelsYet: 'No labels yet.',
  noneYet: 'None yet.',
  none: 'None.',
  pickSomebody: 'Pick someone to see their profile.',
  whenSomethingNeedsYou: 'When something needs you, it shows up here.',
  projectNotHere: 'Project not found.',
  mayBeInAnother: 'It may have been deleted, or it may be in another project.',
  mayBeOneYouAreNotOn: 'It may have been deleted, or you may not have access to it.',
  clearedOutAfterThirty: 'Projects here are deleted for good after 30 days.',
  copyItNow: 'Copy it now. You won’t see it again.',
  singleUse: 'Works once and expires. You won’t see it again.',
  couldNotMakeIt: 'Couldn’t create it. Try again.',
  addToAuthenticator: 'Scan this code with your authenticator app, or add the key under it, then enter the 6-digit code it shows.',
  everyDeliverySigned: 'Each delivery is signed. The signature covers its timestamp, ID and body.',
  tooBigToSend: 'too large to upload',
  people: 'People',
  storage: 'Storage',
  browserWouldNotDraw: 'Your browser didn’t show it. Notifications are no longer allowed for this site.',
  nothingToDrawWith: 'Turn on notifications first.',
  tellMeAboutChat: 'Also notify me about chat messages',
  enterToKeep: 'Enter to save · Escape to cancel',
  nothingIsNumber: 'Nothing here has the number',
  chat: 'Chat',
  time: 'Time',
})

/** The switch's own word for letting the machine decide. */
export const TONGUE = say('common', 'TONGUE', { system: 'System' })

/**
 * Which of a triple `[en, fr, pt]` this page reads — the public site's words,
 * `sayOnSite`. Every other language reads the English there, and lays its
 * own file over it — `onSite` in `cloud/words/theirs.ts`.
 */
export const AT: 0 | 1 | 2 = now === 'fr' ? 1 : now === 'pt' ? 2 : 0

/** Which of the site's one-line triples this page reads: French, Portuguese, or English under every other language's own file. */
export const SITE_NOW: 'en' | 'fr' | 'pt' = now === 'fr' || now === 'pt' ? now : 'en'

/** The page's language as `<html lang>`, `hreflang` and a feed name it: the Portuguese is Brazil's. */
export const HTML_LANG = HTML_LANGS[now]

/**
 * Portuguese not written yet: the English, standing in the third place of a
 * triple until a translator replaces the whole call with the Portuguese.
 * It says the
 * English, so a page built before the translation reads as it did; and
 * `web/test/portuguese.test.ts` fails while one is left anywhere in the
 * repository, so none goes live by accident.
 */
export function todoPt<T>(en: T): T {
  return en
}

/**
 * The locale dates and numbers are written in, so a month is named in the
 * language the rest of the screen speaks. British English rather than the
 * machine's own: the product has always written "3 Mar", and a browser set
 * to American English was not asking for "Mar 3" on a screen that says
 * "Sprint" and "Colour". `LOCALES` in `data/tongues.ts`.
 */
export const LOCALE = LOCALES[now]

/**
 * Every date, time and number a screen writes, in the page's language —
 * `data/grammar.ts`, the one place that calls `Intl`, and that spells from
 * CLDR's own words where the browser was built without the locale
 * (Armenian in Chrome). A screen never calls `toLocaleDateString` or
 * `Intl` itself: in Chrome an Armenian page would read "Dec 19" and
 * "1:03 PM".
 *
 * The time of day (`time`) is the machine's clock in English, which knows
 * whether its person reads "14:05" or "2:05 PM"; every other language
 * writes its own locale's hours — the twenty-four in French, Portuguese,
 * Spanish and most of the rest, 오후 2:05 in Korean — whatever the
 * machine was set up for.
 */
export const {
  shortDay,
  longDay,
  fullDay,
  numericDay,
  dayFirst,
  weekday,
  monthName,
  time,
  dayTime,
  dayTimeRange,
  relative,
  count,
  number,
  compact,
  dollars,
} = GRAMMAR

const SHORT_MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  fr: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
  /* CLDR's pt-BR abbreviations. */
  pt: ['jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'],
}

/**
 * `5 Oct`, `5 oct.`, `5 de out.` — a day and its month, and the year when asked for.
 *
 * Written out for the first three rather than left to `toLocaleDateString`,
 * which in British English has started saying "Sept", and a product that
 * wrote "Sep" for a year changing its mind on a browser update is a screen
 * moving under the reader. Every language since is the locale's own —
 * `5 oct`, `10月5日`, `10월 5일`, `5 հոկ` — as `Intl` writes it (`shortDay`).
 */
export function dayMonth(d: Date, year = false): string {
  if (now !== 'en' && now !== 'fr' && now !== 'pt') return shortDay(d, { year })
  const months = SHORT_MONTHS[now]
  /* Portuguese joins them with "de", as CLDR's pt-BR does: 5 de out. de 2026. */
  if (now === 'pt') return `${d.getDate()} de ${months[d.getMonth()]}${year ? ` de ${d.getFullYear()}` : ''}`
  /* The first of the month is "1er" in French. */
  const day = now === 'fr' && d.getDate() === 1 ? '1er' : String(d.getDate())
  return `${day} ${months[d.getMonth()]}${year ? ` ${d.getFullYear()}` : ''}`
}

/** `5 October`, `5 octobre`, `5 de outubro`, `10月5日`, and the year when asked for. */
export function dayMonthLong(d: Date, year = false): string {
  const said = longDay(d, { year })
  /* "1er novembre": the locale writes the first of the month as any other day. */
  return now === 'fr' && d.getDate() === 1 ? said.replace(/^1(?=\D)/, '1er') : said
}

/**
 * The public site's words, each with its French and its Portuguese beside
 * it: `{ save: ['Save', 'Enregistrer', 'Salvar'] }`.
 *
 * How every word was kept before the product had more than three
 * languages. The site is still in those three (`docs/specs/languages.md`,
 * "What stays English"), so its words still are: a page of it read in any
 * other language reads the English. The app's own words are `say`'s.
 */
export function sayOnSite<T extends Record<string, unknown>>(words: { [K in keyof T]: readonly [T[K], NoInfer<T[K]>, NoInfer<T[K]>] }): T {
  const out = {} as T
  const at = AT
  for (const k in words) out[k] = words[k][at]
  return out
}

export { onLinuxApp } from './grammar.js'

/**
 * One or many, by the language's own rule (`Intl.PluralRules`): English
 * counts only one as one; French and Brazilian Portuguese count nothing
 * and one as one — "0 tâche", "1 tâche", "2 tâches"; Chinese, Korean and
 * Indonesian have no plural at all. A language with more forms than two
 * writes `plural` from its own `grammar.ts`.
 */
export const one = GRAMMAR.one

/** Names in a line as either tongue writes a choice: *Claude Code, Codex or Grok Build* — `or` is the tongue's own word. */
export const orList = (names: readonly string[], or: string): string =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} ${or} ${names[names.length - 1]}`

/**
 * What each language calls itself, for the switch: every language that is
 * written, each in its own words, whatever the page reads.
 */
export const TONGUES: { id: Chosen; said: string }[] = [
  { id: 'system', said: TONGUE.system },
  ...TONGUE_CODES.filter(written).map((t) => ({ id: t, said: SELF_NAMES[t] })),
]

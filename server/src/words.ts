import type { Context } from 'hono'
import { withoutActor, type Tx } from './db.js'
import { edition } from './edition.js'
import { ERRORS_ES } from './errors/es.js'
import { ERRORS_IT } from './errors/it.js'
import { ERRORS_RU } from './errors/ru.js'
import { ERRORS_UK } from './errors/uk.js'
import { ERRORS_TR } from './errors/tr.js'
import { ERRORS_ID } from './errors/id.js'
import { ERRORS_KO } from './errors/ko.js'
import { ERRORS_ZH_CN } from './errors/zh-CN.js'
import { ERRORS_ZH_TW } from './errors/zh-TW.js'
import { ERRORS_HY } from './errors/hy.js'
import { ERRORS_HI } from './errors/hi.js'
import { ERRORS_JA } from './errors/ja.js'
import { ERRORS_PL } from './errors/pl.js'

/**
 * What the server says in a person's language — `docs/specs/languages.md`.
 *
 * Three kinds of thing: the message an error carries, which a screen shows
 * as it is; what is sent to somebody who is not looking — a mail, a push,
 * the line a note carries (`sent/<code>.ts`); and what a template puts in a
 * new project. Each is in the language of whoever reads it, which is not
 * always whoever is asking: a push is composed while somebody else acts,
 * and an invitation is read by somebody with no account yet.
 *
 * What is not here: the MCP layer's tool descriptions and answers, which
 * an agent reads and which stay English whatever its person reads, and the
 * error codes, which are the contract.
 */
export type Language = 'en' | 'fr' | 'pt'

/**
 * Every language a screen can be in — `docs/specs/languages.md`. The server
 * answers an error and writes mail and pushes in every one; a new project's
 * contents are written in the first three (`Language`) and in English for
 * the rest. The web's list is `web/src/data/tongues.ts`; the column's is
 * migration 505, which also takes `pl`, `hi` and `ja` ahead of their words.
 */
export const TONGUES = ['en', 'fr', 'pt', 'es', 'it', 'ru', 'uk', 'tr', 'id', 'ko', 'zh-CN', 'zh-TW', 'hy', 'pl', 'hi', 'ja'] as const
export type Tongue = (typeof TONGUES)[number]

/**
 * A language tag as one of ours, or null: by the language, and Chinese by
 * its script or region — the web's `tongueOf`.
 */
export function tongueOf(tag: unknown): Tongue | null {
  if (typeof tag !== 'string') return null
  const parts = tag.trim().replace(/_/g, '-').toLowerCase().split('-')
  const lang = parts[0]
  if (lang === 'zh') return parts.some((p) => p === 'hant' || p === 'tw' || p === 'hk' || p === 'mo') ? 'zh-TW' : 'zh-CN'
  return (TONGUES as readonly string[]).includes(lang ?? '') ? (lang as Tongue) : null
}

/**
 * The language a screen asks to be answered in, by its `x-tongue` — an
 * error, and a mail to the person who pressed the button when their
 * account never said one.
 */
export const heardTongue = (c: Context): Tongue => tongueOf(c.req.header('x-tongue')) ?? 'en'

/**
 * An error table: the messages matched exactly, keyed by their English, and
 * those with something in them — a number, a name — matched whole. `again`
 * says a message inside the message in the same language.
 */
export type ErrorWords = {
  exact: Record<string, string>
  like: [RegExp, (m: RegExpExecArray, again: (message: string) => string) => string][]
}

/**
 * A language as a new project's contents are written in — a column, a
 * header — or English. By its first two letters, as the web reads a
 * browser: `pt-BR` and `pt-PT` are the one Portuguese the product writes,
 * Brazil's.
 */
export const asLanguage = (v: unknown): Language => {
  const said = typeof v === 'string' ? v.slice(0, 2).toLowerCase() : ''
  return said === 'fr' || said === 'pt' ? said : 'en'
}

/**
 * The language a request asks to be answered in. The web sends `x-tongue`
 * with every request; the native apps and agents send nothing and are
 * answered in English, which is what their own screens are written in.
 * Any of the sixteen — the same as `heardTongue`.
 */
export const heard = heardTongue

/**
 * Somebody's own language, for what is sent to them — `language_of`: any
 * of the sixteen, and English for an account that never said one.
 */
export async function languageOf(tx: Tx, actorId: string): Promise<Tongue> {
  const [row] = await tx<{ language: string }[]>`select language_of(${actorId}) as language`
  return tongueOf(row?.language) ?? 'en'
}

/**
 * Somebody's language for a mail, read outside any transaction — the
 * routes that send mail mostly have none.
 *
 * What the account said wins, whichever of the sixteen; an account that
 * never said is `fallback`, which is English for somebody who is not the
 * one asking and the screen's own language (`heard(c)`) for the person who
 * pressed the button — a reset, a confirmation, a code. An invitation is
 * in the inviter's. `language_said`, migration 143.
 */
export async function languageFor(actorId: string, fallback: Tongue = 'en'): Promise<Tongue> {
  const [row] = await withoutActor((tx) => tx<{ language: string | null }[]>`select language_said(${actorId}) as language`)
  return row?.language ? (tongueOf(row.language) ?? 'en') : fallback
}

/** The locale a language writes dates and numbers in, as the web's `LOCALE` — `docs/specs/languages.md`. */
export const LOCALES: Record<Tongue, string> = {
  en: 'en-GB',
  fr: 'fr-FR',
  pt: 'pt-BR',
  es: 'es-ES',
  it: 'it-IT',
  ru: 'ru-RU',
  uk: 'uk-UA',
  tr: 'tr-TR',
  id: 'id-ID',
  ko: 'ko-KR',
  'zh-CN': 'zh-CN',
  'zh-TW': 'zh-TW',
  hy: 'hy-AM',
  pl: 'pl-PL',
  hi: 'hi-IN',
  ja: 'ja-JP',
}

/** A language as an HTML `lang` names it: the Portuguese is Brazil's, the Chinese by region. */
export const HTML_LANG: Record<Tongue, string> = {
  en: 'en',
  fr: 'fr',
  pt: 'pt-BR',
  es: 'es',
  it: 'it',
  ru: 'ru',
  uk: 'uk',
  tr: 'tr',
  id: 'id',
  ko: 'ko',
  'zh-CN': 'zh-CN',
  'zh-TW': 'zh-TW',
  hy: 'hy',
  pl: 'pl',
  hi: 'hi',
  ja: 'ja',
}

/** Which of a triple `[en, fr, pt]` a language reads: any language but those two reads the English. */
export const atOf = (language: Tongue): 0 | 1 | 2 => (language === 'fr' ? 1 : language === 'pt' ? 2 : 0)

/**
 * Words with their French and Portuguese beside them, the web's `say` —
 * `data/words.ts` — for what a new project starts with, which is written
 * in those three and in English for the rest. Each takes the same
 * arguments as the English, and a key missing from one of them fails the
 * build.
 */
export function say<T extends Record<string, unknown>>(
  words: { [K in keyof T]: readonly [T[K], NoInfer<T[K]>, NoInfer<T[K]>] },
  language: Tongue,
): T {
  const out = {} as T
  const i = atOf(language)
  for (const k in words) out[k] = words[k][i]
  return out
}

/**
 * Portuguese not written yet: the English, in the third place of a triple
 * until a translator replaces the whole call.
 * `web/test/portuguese.test.ts` fails while one is left in the repository.
 */
export function todoPt<T>(en: T): T {
  return en
}

/**
 * The French for each message an error carries, keyed by its English.
 *
 * By the English rather than by a key at every call site: a hundred and
 * more `c.json({ error: { code, message } })` stay as they are, readable
 * where they are, and the one place that knows a second language is the
 * middleware that answers in it. A message missing here goes out in
 * English — a screen half in one language is worse than none, and
 * `server/test/words.test.ts` lists every message the code can send and
 * fails on one this table has not heard of.
 */
export const ERRORS_FR: Record<string, string> = {
  /* A board shared to the web. */
  'Unarchive this project before sharing its board.': 'Désarchivez ce projet avant de partager son tableau.',
  'Turn on Tasks before sharing the board.': 'Activez Tâches avant de partager le tableau.',
  'Use a password of 8 to 200 characters.': 'Utilisez un mot de passe de 8 à 200 caractères.',
  'Share the board to the web first.': 'Partagez d’abord le tableau sur le web.',
  'This board isn’t shared.': 'Ce tableau n’est pas partagé.',
  'Enter the password to see this board.': 'Saisissez le mot de passe pour voir ce tableau.',
  'Too many tries. Try again later.': 'Trop de tentatives. Réessayez plus tard.',
  'Wrong password.': 'Mot de passe incorrect.',
  /* A whole workspace moved. */
  'An export is already being made.': 'Une exportation est déjà en cours.',
  'Choose the .zip Tuff made.': 'Choisissez le fichier .zip créé par Tuff.',
  'Couldn’t read that file. Choose the .zip Tuff made.': 'Impossible de lire ce fichier. Choisissez le fichier .zip créé par Tuff.',
  'Only the owner can export the workspace.': 'Seul le propriétaire peut exporter l’espace de travail.',
  'Part of the archive is missing.': 'Une partie de l’archive est manquante.',
  'That archive is too large to import here.': 'Cette archive est trop volumineuse pour être importée ici.',
  'That isn’t a Tuff archive.': 'Ce n’est pas une archive Tuff.',
  'The file is still being read. Try again in a moment.': 'Le fichier est en cours de lecture. Réessayez dans un instant.',
  'There’s nothing in that archive to import.': 'Cette archive ne contient rien à importer.',
  'These people were already invited.': 'Ces personnes ont déjà été invitées.',
  'This archive is from a newer version of Tuff. Update this server and try again.':
    'Cette archive provient d’une version plus récente de Tuff. Mettez à jour ce serveur et réessayez.',
  'You can export three times a day. Try again tomorrow.': 'Vous pouvez exporter trois fois par jour. Réessayez demain.',
  /* Mark all as read. */
  'One to five hundred room ids': 'Indiquez de 1 à 500 identifiants de conversation.',
  'A schedule’s time is set by a person, in Tuff.': 'L’heure d’une planification est réglée par une personne, dans Tuff.',
  /* A workspace's own domain, and a session made on it. */
  'Passwords aren’t used here. Sign in with a code sent to your email.':
    'Les mots de passe ne sont pas utilisés ici. Connectez-vous avec un code envoyé par e-mail.',
  'Open Tuff at usetuff.com to change this.': 'Ouvrez Tuff sur usetuff.com pour modifier ceci.',
  /* A project's feedback page. */
  'This page doesn’t exist.': 'Cette page n’existe pas.',
  'This page is paused. Try again later.': 'Cette page est en pause. Réessayez plus tard.',
  'Send your request from the page.': 'Envoyez votre demande depuis la page.',
  'This page has had a lot of requests today. Try again tomorrow.': 'Cette page a reçu beaucoup de demandes aujourd’hui. Réessayez demain.',
  'Couldn’t check that you’re a person. Try again.': 'Impossible de vérifier que vous êtes une personne. Réessayez.',
  'Enter your email address.': 'Saisissez votre adresse e-mail.',
  'Too many requests. Try again later.': 'Trop de demandes. Réessayez plus tard.',
  'Add a title for your request.': 'Ajoutez un titre à votre demande.',
  'Enter your email address to send this.': 'Saisissez votre adresse e-mail pour l’envoyer.',
  'This link has expired or was already used.': 'Ce lien a expiré ou a déjà été utilisé.',
  'Couldn’t send your request. Try again.': 'Impossible d’envoyer votre demande. Réessayez.',
  'That address is taken.': 'Cette adresse est déjà prise.',
  'A page’s name and intro can’t contain web or email addresses.':
    'Le nom et l’introduction d’une page ne peuvent pas contenir d’adresse web ou e-mail.',
  'This page’s previous address still points here for 30 days. You can change it again after that.':
    'L’ancienne adresse de cette page y renvoie encore pendant 30 jours. Vous pourrez la modifier ensuite.',
  'Use 3 to 40 lowercase letters, numbers and dashes.': 'Utilisez de 3 à 40 lettres minuscules, chiffres et tirets.',
  /* Signing in, signing up and the links mail sends. */
  'Enter a code from your authenticator app.': 'Saisissez un code de votre application d’authentification.',
  'That didn’t send. Write to hello@usetuff.com.': 'L’envoi a échoué. Écrivez à hello@usetuff.com.',
  'Connected tools can’t import.': 'Les outils connectés ne peuvent pas importer.',
  'That doesn’t look like a Linear API key.': 'Cela ne ressemble pas à une clé d’API Linear.',
  'Linear didn’t accept that key.': 'Linear n’a pas accepté cette clé.',
  'Linear asked us to wait. Try again in a minute.': 'Linear nous demande de patienter. Réessayez dans une minute.',
  'Couldn’t reach Linear. Try again.': 'Impossible de joindre Linear. Réessayez.',
  /* An agent's run. */
  'This run is not running.': 'Cette exécution n’est pas en cours.',
  'This run has finished.': 'Cette exécution est terminée.',
  /* Pausing a run. */
  'Only a run working through a runner on a task can be paused.':
    'Seule une exécution en cours sur une tâche via un runner peut être mise en pause.',
  'This run is not paused.': 'Cette exécution n’est pas en pause.',
  'This agent can’t work on this task now.': 'Cet agent ne peut pas travailler sur cette tâche pour l’instant.',
  'This agent has too much work waiting. Try again later; it stays paused.':
    'Cet agent a trop de travail en attente. Réessayez plus tard ; il reste en pause.',
  'The agent is paused on this task. Press Continue to let it go on.':
    'L’agent est en pause sur cette tâche. Appuyez sur Reprendre pour qu’il continue.',
  'This agent’s runner is already waiting for work. Try again in a moment.':
    'Le runner de cet agent attend déjà du travail. Réessayez dans un instant.',
  /* Stopping an agent without a runner. */
  'Say the task_id or the conversation_id.': 'Indiquez le task_id ou le conversation_id.',
  'This agent is reached by a runner: stop its run instead.': 'Cet agent passe par un runner : arrêtez plutôt son exécution.',
  'Enter your Jira site, like acme.atlassian.net.': 'Indiquez votre site Jira, par exemple acme.atlassian.net.',
  'Enter the email and API token you use for Jira.': 'Indiquez l’e-mail et le jeton d’API que vous utilisez pour Jira.',
  'Jira didn’t accept that email and token.': 'Jira n’a pas accepté cet e-mail et ce jeton.',
  'Jira couldn’t find that.': 'Jira ne trouve pas cela.',
  'Jira asked us to wait. Try again in a minute.': 'Jira nous demande de patienter. Réessayez dans une minute.',
  'Couldn’t reach Jira. Try again.': 'Impossible de joindre Jira. Réessayez.',
  'That doesn’t look like an Asana token.': 'Cela ne ressemble pas à un jeton Asana.',
  'Asana didn’t accept that token.': 'Asana n’a pas accepté ce jeton.',
  'Asana couldn’t find that.': 'Asana ne trouve pas cela.',
  'Asana asked us to wait. Try again in a minute.': 'Asana nous demande de patienter. Réessayez dans une minute.',
  'Couldn’t reach Asana. Try again.': 'Impossible de joindre Asana. Réessayez.',
  'That doesn’t look like a Plane API key.': 'Cela ne ressemble pas à une clé d’API Plane.',
  'Enter your Plane workspace, as in app.plane.so/your-workspace.':
    'Indiquez votre espace de travail Plane, comme dans app.plane.so/votre-espace.',
  'Plane didn’t accept that key.': 'Plane n’a pas accepté cette clé.',
  'Plane couldn’t find that workspace.': 'Plane ne trouve pas cet espace de travail.',
  'Plane asked us to wait. Try again in a minute.': 'Plane nous demande de patienter. Réessayez dans une minute.',
  'Couldn’t reach Plane. Try again.': 'Impossible de joindre Plane. Réessayez.',
  'That doesn’t look like a ClickUp API token.': 'Cela ne ressemble pas à un jeton d’API ClickUp.',
  'ClickUp didn’t accept that token.': 'ClickUp n’a pas accepté ce jeton.',
  'ClickUp couldn’t find those lists.': 'ClickUp ne trouve pas ces listes.',
  'ClickUp asked us to wait. Try again in a minute.': 'ClickUp nous demande de patienter. Réessayez dans une minute.',
  'Couldn’t reach ClickUp. Try again.': 'Impossible de joindre ClickUp. Réessayez.',
  'Choose between one and fifty lists.': 'Choisissez entre une et cinquante listes.',
  'Choose at least one project.': 'Choisissez au moins un projet.',
  'Choose at least one team.': 'Choisissez au moins une équipe.',
  'An import is already running.': 'Une importation est déjà en cours.',
  /* What every import shares. */
  'Choose people who are in this workspace.': 'Choisissez des personnes de cet espace de travail.',
  'That isn’t the file this import started with.': 'Ce n’est pas le fichier avec lequel cette importation a commencé.',
  'Imports from a file are started from the web app.': 'Une importation depuis un fichier se lance depuis l’application web.',
  'You don’t have permission to create projects.': 'Vous n’avez pas l’autorisation de créer des projets.',
  'Only the workspace owner can import.': 'Seul le propriétaire de l’espace de travail peut importer.',
  'Choose a time for the reminder.': 'Choisissez une heure pour le rappel.',
  'That isn’t a valid time.': 'Cette heure n’est pas valide.',
  'That time has passed.': 'Cette heure est déjà passée.',
  'Only a muted room can come back on by itself.': 'Seule une conversation en sourdine peut se réactiver toute seule.',
  'You have too many reminders set. Remove some first.': 'Vous avez trop de rappels. Supprimez-en d’abord quelques-uns.',
  /* Scheduled messages. */
  'Choose a time to send it.': 'Choisissez quand l’envoyer.',
  'You have too many scheduled messages. Send or delete some first.':
    'Vous avez trop de messages programmés. Envoyez-en ou supprimez-en d’abord quelques-uns.',
  'You can’t send messages in that room.': 'Vous ne pouvez pas envoyer de messages dans cette discussion.',
  'The message it replies to was deleted.': 'Le message auquel il répond a été supprimé.',
  'This project is still being imported. Try again when it’s done.':
    'Ce projet est encore en cours d’importation. Réessayez quand ce sera fini.',
  'Some rows could not be read.': 'Certaines lignes n’ont pas pu être lues.',
  /* An import's page, and a body too tangled to read — `mcp/markdown.ts`. */
  'This is too much to import at once. Import fewer at a time.': 'C’est trop à importer en une fois. Importez-en moins à la fois.',
  'This text is too complex to read. Simplify it and try again.': 'Ce texte est trop complexe à lire. Simplifiez-le et réessayez.',
  'Too much is being read right now. Try again in a moment.': 'Trop de textes sont en cours de lecture. Réessayez dans un instant.',
  'Too many requests. Try again tomorrow.': 'Trop de demandes. Réessayez demain.',
  'Too many attempts. Try again in a few minutes.': 'Trop de tentatives. Réessayez dans quelques minutes.',
  'Too many attempts. Try again in a minute.': 'Trop de tentatives. Réessayez dans une minute.',
  'Too many requests. Try again in a minute.': 'Trop de requêtes. Réessayez dans une minute.',
  /* Link previews with every place taken — `http/preview.ts`. */
  'Too many links being read. Try again in a moment.': 'Trop de liens sont en cours de lecture. Réessayez dans un instant.',
  'Couldn’t create that workspace. Try again.': 'Impossible de créer cet espace de travail. Réessayez.',
  'Enter the code from your authenticator app.': 'Saisissez le code de votre application d’authentification.',
  'That code didn’t match. Try again.': 'Ce code est incorrect. Réessayez.',
  'Confirm your email first. Check your inbox for the link.':
    'Confirmez d’abord votre adresse e-mail. Le lien se trouve dans votre boîte de réception.',
  'They haven’t confirmed their email yet.': 'Cette personne n’a pas encore confirmé son adresse e-mail.',
  'That email address already has an account.': 'Un compte existe déjà avec cette adresse e-mail.',
  'This link has already been used or has expired.': 'Ce lien a déjà été utilisé ou a expiré.',
  'This invitation is no longer valid.': 'Cette invitation n’est plus valide.',
  'This link is no longer valid.': 'Ce lien n’est plus valide.',
  'This invitation is for a different email address.': 'Cette invitation est destinée à une autre adresse e-mail.',
  /* An invitation mailed to a workspace's own domain, taken only there. */
  'Accept this invitation from the link in its email.': 'Acceptez cette invitation depuis le lien de son e-mail.',
  'That email already has an account. Use its password to join.':
    'Un compte existe déjà avec cette adresse e-mail. Utilisez son mot de passe pour rejoindre l’espace de travail.',
  'Your password needs at least 12 characters.': 'Votre mot de passe doit comporter au moins 12 caractères.',
  'Connected tools can’t join workspaces.': 'Les outils connectés ne peuvent pas rejoindre d’espace de travail.',
  /* Account: the name, the password, the address, the second factor, the data. */
  'Enter your name.': 'Saisissez votre nom.',
  'Connected tools can’t change your password.': 'Les outils connectés ne peuvent pas changer votre mot de passe.',
  'You can only manage your calendar link from Tuff itself, signed in.':
    'Vous ne pouvez gérer votre lien de calendrier que depuis Tuff, connecté.',
  'Fill in both passwords.': 'Saisissez les deux mots de passe.',
  'Use at least 12 characters.': 'Utilisez au moins 12 caractères.',
  'Your account doesn’t have a password yet.': 'Votre compte n’a pas encore de mot de passe.',
  'That didn’t match. Try again.': 'Ce que vous avez saisi ne correspond pas. Réessayez.',
  'Connected tools can’t change your email address.': 'Les outils connectés ne peuvent pas changer votre adresse e-mail.',
  'Only the owner, or somebody the owner allows, can connect an agent.':
    'Seul le propriétaire, ou une personne qu’il autorise, peut connecter un agent.',
  'No workspace at that address.': 'Aucun espace de travail à cette adresse.',
  /* An agent's question with choices. */
  'Only a question with choices is answered.': 'Seule une question à choix peut recevoir une réponse.',
  'No such choice.': 'Ce choix n’existe pas.',
  'Someone already answered this question.': 'Quelqu’un a déjà répondu à cette question.',
  'This agent takes written answers only from the people it takes work from. Choose one of its answers.':
    'Cet agent n’accepte de réponses écrites que des personnes dont il prend le travail. Choisissez une de ses réponses.',
  'An approval is answered with a choice.': 'Une approbation se répond par un choix.',
  'A board keeps no templates.': 'Un tableau ne garde pas de modèles.',
  'Only an agent asks a question with choices.': 'Seul un agent pose une question à choix.',
  'No one who can see this task can be asked.': 'Personne qui voit cette tâche ne peut être interrogé.',
  /* An agent's approval. */
  'what (1–200 characters), kind (like github.merge) and ref are expected.':
    'what (1 à 200 caractères), kind (comme github.merge) et ref sont attendus.',
  'Only an agent asks for approval.': 'Seul un agent demande une autorisation.',
  'No one who may approve this can see this task.': 'Personne qui peut approuver ceci ne voit cette tâche.',
  'Only the agent that asked closes its question.': 'Seul l’agent qui l’a posée peut fermer sa question.',
  'This question is closed already.': 'Cette question est déjà fermée.',
  'An approval keeps the words it was asked with.': 'Une demande d’autorisation garde les mots avec lesquels elle a été posée.',
  'This question was closed without an answer.': 'Cette question a été fermée sans réponse.',
  /* An agent's live status. */
  'Say what you are doing, or null to stop.': 'Dites ce que vous faites, ou null pour arrêter.',
  'A thread needs its conversation_id.': 'Un fil de discussion a besoin de son conversation_id.',
  'Its owner’s account is gone, so there is nobody to give it back to.':
    'Le compte de son propriétaire n’existe plus : il n’y a personne à qui le rendre.',
  'The workspace wasn’t deleted. Try again.': 'L’espace de travail n’a pas été supprimé. Réessayez.',
  'It isn’t deleted, or its thirty days are over.': 'Il n’est pas supprimé, ou ses trente jours sont passés.',
  'Only the owner can delete the workspace.': 'Seul le propriétaire peut supprimer l’espace de travail.',
  'Type the workspace’s name as it’s written.': 'Saisissez le nom de l’espace de travail tel qu’il est écrit.',
  'An agent’s webhook needs a public https URL.': 'Le webhook d’un agent doit utiliser une URL https publique.',
  'An agent can only join projects the person who connected it is on.':
    'Un agent ne peut rejoindre que les projets dont fait partie la personne qui l’a connecté.',
  'Choose projects you are on.': 'Choisissez des projets dont vous faites partie.',
  'They’re no longer in this workspace.': 'Cette personne ne fait plus partie de cet espace de travail.',
  'You are no longer in this workspace.': 'Vous ne faites plus partie de cet espace de travail.',
  'Connected tools can’t change how you sign in.': 'Les outils connectés ne peuvent pas changer votre façon de vous connecter.',
  'This sign-in method isn’t set up.': 'Ce moyen de connexion n’est pas configuré.',
  'Only the Tuff app can do this.': 'Seule l’application Tuff peut faire cela.',
  'Start again.': 'Recommencez.',
  'This took too long. Try again.': 'Cela a pris trop de temps. Réessayez.',
  'That account already signs in to another Tuff account.': 'Ce compte permet déjà de se connecter à un autre compte Tuff.',
  'This is how you sign in. Set a password before removing it.':
    'C’est votre moyen de connexion. Définissez un mot de passe avant de le retirer.',
  'Enter a valid email address.': 'Saisissez une adresse e-mail valide.',
  'That’s already your email address.': 'C’est déjà votre adresse e-mail.',
  'Too many links sent this hour. Try again later.': 'Trop de liens envoyés en une heure. Réessayez plus tard.',
  'There’s no pending email change.': 'Aucun changement d’adresse e-mail n’est en attente.',
  'Your password is what’s asked for.': 'C’est votre mot de passe qui est demandé.',
  'There is no second factor to turn off.': 'Il n’y a pas de second facteur à désactiver.',
  'Too many codes sent this hour. Try again later.': 'Trop de codes envoyés en une heure. Réessayez plus tard.',
  'Two-factor authentication is already on.': 'L’authentification à deux facteurs est déjà activée.',
  'Enter your password.': 'Saisissez votre mot de passe.',
  'Set up two-factor authentication from Account in your browser, or update the app.':
    'Configurez l’authentification à deux facteurs depuis Compte dans votre navigateur, ou mettez l’application à jour.',
  'Enter the code we emailed you.': 'Saisissez le code que nous vous avons envoyé par e-mail.',
  'Turn off two-factor authentication first. You’ll need your password.':
    'Désactivez d’abord l’authentification à deux facteurs. Votre mot de passe vous sera demandé.',
  'Choose a valid time zone.': 'Choisissez un fuseau horaire valide.',
  'You’ve just downloaded your data. Try again in an hour.': 'Vous venez de télécharger vos données. Réessayez dans une heure.',
  'You’re the last owner of this server. Add another owner first.':
    'Vous êtes le dernier propriétaire de ce serveur. Ajoutez d’abord un autre propriétaire.',
  'Sign-up is closed on this server. Ask someone here for an invitation.':
    'Les inscriptions sont fermées sur ce serveur. Demandez une invitation à quelqu’un qui l’utilise.',
  'Deleting this workspace would leave this server with no owner who can sign in. Add another owner in Server settings first.':
    'Supprimer cet espace de travail laisserait ce serveur sans propriétaire capable de se connecter. Ajoutez d’abord un autre propriétaire dans les paramètres du serveur.',
  'That account hasn’t confirmed its email yet.': 'Ce compte n’a pas encore confirmé son adresse e-mail.',
  'No account has that email.': 'Aucun compte n’utilise cette adresse e-mail.',
  'The server needs at least one owner.': 'Le serveur doit avoir au moins un propriétaire.',
  'Your account has no email.': 'Votre compte n’a pas d’adresse e-mail.',
  'Hand over the workspaces you own first.': 'Transférez d’abord les espaces de travail dont vous êtes propriétaire.',
  /* Leaving. */
  'You’re not in any workspace.': 'Vous ne faites partie d’aucun espace de travail.',
  'You’re not in any workspace yet. Sign in on the web to create one or accept an invitation.':
    'Vous ne faites encore partie d’aucun espace de travail. Connectez-vous sur le web pour en créer un ou accepter une invitation.',
  'You can’t leave a direct message, but you can hide it.': 'Vous ne pouvez pas quitter un message direct, mais vous pouvez le masquer.',
  'You’re the only one in this channel. Delete it instead.': 'Vous êtes la seule personne de ce canal. Supprimez-le plutôt.',
  'You own this workspace. Hand it over to someone else before you leave.':
    'Vous êtes propriétaire de cet espace de travail. Transférez-le à quelqu’un d’autre avant de partir.',
  'This workspace isn’t waiting for an answer.': 'Cet espace de travail n’attend pas de réponse.',
  'Say join or leave.': 'Indiquez rejoindre ou quitter.',
  'You own this workspace, so you can’t leave it. Join it to hand it over.':
    'Vous êtes propriétaire de cet espace de travail, vous ne pouvez donc pas le quitter. Rejoignez-le pour le transférer.',
  'Connected tools can’t turn on notifications.': 'Les outils connectés ne peuvent pas activer les notifications.',
  'Connected tools can’t send notifications.': 'Les outils connectés ne peuvent pas envoyer de notifications.',
  'Connected tools can’t turn off notifications.': 'Les outils connectés ne peuvent pas désactiver les notifications.',
  'Connected tools can add people to a channel but not take anyone out.':
    'Les outils connectés peuvent ajouter des personnes à un canal, mais pas en retirer.',
  'Sign in again to turn on notifications on this device.': 'Reconnectez-vous pour activer les notifications sur cet appareil.',
  /* The workspace, its people and its owner. */
  'Too many new workspaces today. Try again tomorrow.': 'Trop de nouveaux espaces de travail aujourd’hui. Réessayez demain.',
  'That address was just taken. Try another one.': 'Cette adresse vient d’être prise. Essayez-en une autre.',
  'That can’t be used as an address.': 'Cette adresse ne peut pas être utilisée.',
  'A workspace has one owner. Hand it over in the workspace’s settings.':
    'Un espace de travail n’a qu’un propriétaire. Transférez-le dans les paramètres de l’espace de travail.',
  'You can’t change your own role or permissions.': 'Vous ne pouvez pas modifier votre propre rôle ni vos autorisations.',
  'You can’t remove yourself.': 'Vous ne pouvez pas vous retirer vous-même.',
  'Connected tools can’t invite people.': 'Les outils connectés ne peuvent pas inviter de personnes.',
  'You don’t have permission to invite people.': 'Vous n’avez pas l’autorisation d’inviter des personnes.',
  'A workspace has one owner. Invite them as a member, then hand the workspace over in its settings.':
    'Un espace de travail n’a qu’un propriétaire. Invitez cette personne comme membre, puis transférez-lui l’espace de travail dans ses paramètres.',
  'Choose at least one project for these permissions.': 'Choisissez au moins un projet pour ces autorisations.',
  'You can only give these permissions on projects you manage.':
    'Vous ne pouvez donner ces autorisations que sur les projets que vous gérez.',
  'Only the owner can set what someone may do in the workspace.':
    'Seul le propriétaire peut décider de ce qu’une personne peut faire dans l’espace de travail.',
  'Only the owner can hand the workspace over.': 'Seul le propriétaire peut transférer l’espace de travail.',
  'Choose who to hand it to.': 'Choisissez à qui le transférer.',
  'You’re the owner already.': 'Vous êtes déjà le propriétaire.',
  'They aren’t in this workspace any more.': 'Cette personne ne fait plus partie de cet espace de travail.',
  /* Agents and tokens. */
  'Only you can connect an agent, signed in here.': 'Pour connecter un agent, connectez-vous ici vous-même.',
  'You don’t have permission to connect agents.': 'Vous n’avez pas l’autorisation de connecter des agents.',
  'This connection link isn’t valid.': 'Ce lien de connexion n’est pas valide.',
  'You don’t manage this agent.': 'Vous ne gérez pas cet agent.',
  'Connected tools can’t manage tokens.': 'Les outils connectés ne peuvent pas gérer les jetons.',
  'You don’t have permission to manage tokens.': 'Vous n’avez pas l’autorisation de gérer les jetons.',
  'Tokens for specific projects aren’t available yet.': 'Les jetons limités à certains projets ne sont pas encore disponibles.',
  'Connected tools can’t revoke tokens.': 'Les outils connectés ne peuvent pas révoquer de jetons.',
  'Webhooks need a public https URL.': 'Les webhooks doivent utiliser une URL https publique.',
  'Give the webhook a name.': 'Donnez un nom au webhook.',
  'A room can have 20 webhooks.': 'Un canal peut avoir 20 webhooks.',
  /* A webhook that creates tasks. */
  'Choose what sends to it and a list.': 'Choisissez ce qui l’alimente et une liste.',
  'Only a project’s channel can have a webhook that creates tasks.': 'Seul le canal d’un projet peut avoir un webhook qui crée des tâches.',
  'Use a signing secret of 16 characters or more.': 'Utilisez un secret de signature d’au moins 16 caractères.',
  'Choose a list of this project that doesn’t finish tasks.': 'Choisissez une liste de ce projet qui ne termine pas les tâches.',
  'This webhook doesn’t take a signing secret.': 'Ce webhook ne prend pas de secret de signature.',
  'Paste the secret the tool shows you.': 'Collez le secret affiché par l’outil.',
  /* Projects, tasks, lists and sprints. */
  'Not a cursor': 'Ce curseur n’est pas valide.',
  'You can’t change your own permissions.': 'Vous ne pouvez pas modifier vos propres autorisations.',
  'Owners already have every permission.': 'Les propriétaires ont déjà toutes les autorisations.',
  'A subtask can’t have subtasks.': 'Une sous-tâche ne peut pas avoir de sous-tâches.',
  'A task with subtasks can’t be a subtask.': 'Une tâche qui a des sous-tâches ne peut pas devenir une sous-tâche.',
  'A subtask repeats with its task.': 'Une sous-tâche se répète avec sa tâche.',
  /* A time on a repeat, and Run now. */
  'A time needs the task to repeat on days, not counted from when it’s done.':
    'Une heure nécessite que la tâche se répète certains jours, pas à compter de sa fin.',
  'This task doesn’t run at a time.': 'Cette tâche ne s’exécute pas à heure fixe.',
  'No agent is on this task.': 'Aucun agent n’est sur cette tâche.',
  'A trial run can’t be paused. Stop it instead.': 'Un essai ne peut pas être mis en pause. Arrêtez-le plutôt.',
  'No agent here can take a trial now. One may already be working on this task, or its runner can’t do a trial.':
    'Aucun agent ne peut faire d’essai maintenant. Un agent travaille peut-être déjà sur cette tâche, ou son runner ne peut pas faire d’essai.',
  'An agent can run at most 20 tasks at a time.': 'Un agent peut exécuter au plus 20 tâches à heure fixe.',
  'A workspace can have at most 200 tasks that run at a time.':
    'Un espace de travail peut avoir au plus 200 tâches qui s’exécutent à heure fixe.',
  'It ran less than 15 minutes ago. Try again in a few minutes.':
    'Elle s’est exécutée il y a moins de 15 minutes. Réessayez dans quelques minutes.',
  'That label belongs to another project.': 'Cette étiquette appartient à un autre projet.',
  'Slack isn’t set up on this server.': 'Slack n’est pas configuré sur ce serveur.',
  'That link has run out. Connect Slack again.': 'Ce lien a expiré. Connectez Slack à nouveau.',
  'Slack didn’t confirm it. Try again.': 'Slack ne l’a pas confirmé. Réessayez.',
  'That Slack workspace is connected to another Tuff workspace.':
    'Cet espace de travail Slack est connecté à un autre espace de travail Tuff.',
  'Slack didn’t answer. Try again in a moment.': 'Slack n’a pas répondu. Réessayez dans un instant.',
  'Connect Slack in the workspace’s settings first.': 'Connectez d’abord Slack dans les paramètres de l’espace de travail.',
  'Slack stopped accepting Tuff. The owner connects it again in Settings.':
    'Slack n’accepte plus Tuff. Le propriétaire le reconnecte dans les paramètres.',
  'Tuff can’t post in that channel. In a private channel, add the app first.':
    'Tuff ne peut pas publier dans ce canal. Pour un canal privé, ajoutez d’abord l’application.',
  'GitHub isn’t set up on this server.': 'GitHub n’est pas configuré sur ce serveur.',
  'That link has run out. Connect GitHub again.': 'Ce lien a expiré. Connectez GitHub à nouveau.',
  'That installation isn’t one this workspace started.': 'Cette installation n’a pas été lancée depuis cet espace de travail.',
  'That GitHub account is connected to another workspace.': 'Ce compte GitHub est connecté à un autre espace de travail.',
  'Connect GitHub in the workspace’s settings first.': 'Connectez d’abord GitHub dans les paramètres de l’espace de travail.',
  'The Tuff app can’t see that repository.': 'L’application Tuff n’a pas accès à ce dépôt.',
  'Type the repository’s full name to confirm: it’s public, and so will everything synced to it be.':
    'Saisissez le nom complet du dépôt pour confirmer : il est public, et tout ce qui y sera synchronisé le sera aussi.',
  'GitHub didn’t confirm it. Try again.': 'GitHub ne l’a pas confirmé. Réessayez.',
  'That GitHub account is linked to somebody else.': 'Ce compte GitHub est lié à quelqu’un d’autre.',
  'Connect your own GitHub in Account settings first, so Tuff can see this installation is yours.':
    'Connectez d’abord votre propre GitHub dans les paramètres du compte, pour que Tuff voie que cette installation est la vôtre.',
  'Connect your own GitHub with access to that repository to link it.':
    'Connectez votre propre GitHub, avec accès à ce dépôt, pour le lier.',
  'Waiting for GitHub. Try again in a moment.': 'En attente de GitHub. Réessayez dans un instant.',
  /* `http/pullMerge.ts`: Approve & merge on a task's pull request. */
  'Only you can merge, signed in here.': 'Pour fusionner, connectez-vous ici en personne.',
  'Connect your GitHub to merge from Tuff.': 'Connectez votre GitHub pour fusionner depuis Tuff.',
  'Say merge: true, a method (squash, merge or rebase) and the head commit.':
    'Indiquez merge: true, une méthode (squash, merge ou rebase) et le commit de tête.',
  'This can’t be merged now.': 'Impossible de fusionner pour le moment.',
  'New commits were pushed. Look again before merging.': 'De nouveaux commits ont été poussés. Vérifiez à nouveau avant de fusionner.',
  'This repository doesn’t allow that way of merging.': 'Ce dépôt n’autorise pas cette méthode de fusion.',
  'Couldn’t reach GitHub. Try again.': 'Impossible de joindre GitHub. Réessayez.',
  'GitHub refused the merge.': 'GitHub a refusé la fusion.',
  'GitHub didn’t merge it.': 'GitHub ne l’a pas fusionnée.',
  'Your GitHub can’t see this repository.': 'Votre GitHub ne voit pas ce dépôt.',
  'This isn’t the project’s repository.': 'Ce n’est pas le dépôt du projet.',
  'Your GitHub can’t merge into this repository.': 'Votre GitHub ne peut pas fusionner dans ce dépôt.',
  'GitHub doesn’t have this pull request.': 'GitHub n’a pas cette pull request.',
  'This pull request isn’t into the project’s repository.': 'Cette pull request ne vise pas le dépôt du projet.',
  'This pull request is already merged.': 'Cette pull request est déjà fusionnée.',
  'This pull request is closed.': 'Cette pull request est fermée.',
  'This pull request is a draft.': 'Cette pull request est un brouillon.',
  'This pull request comes from a fork. Merge it on GitHub if you mean to.':
    'Cette pull request vient d’un fork. Fusionnez-la sur GitHub si c’est voulu.',
  'This pull request has conflicts. Resolve them on GitHub first.': 'Cette pull request a des conflits. Résolvez-les d’abord sur GitHub.',
  'Checks failed on this pull request.': 'Les vérifications ont échoué sur cette pull request.',
  'Checks are still running on this pull request.': 'Les vérifications sont encore en cours sur cette pull request.',
  'GitHub is still checking this pull request for conflicts. Try again in a moment.':
    'GitHub vérifie encore les conflits de cette pull request. Réessayez dans un instant.',
  'This branch is behind its base. Update it on GitHub first.':
    'Cette branche est en retard sur sa base. Mettez-la à jour d’abord sur GitHub.',
  'GitHub’s branch protection doesn’t allow merging this yet.': 'La protection de branche de GitHub ne permet pas encore de la fusionner.',
  'Only whoever installed the app on GitHub can connect it.':
    'Seule la personne qui a installé l’application sur GitHub peut la connecter.',
  'That repository is linked to another project.': 'Ce dépôt est lié à un autre projet.',
  'A sample project can’t be linked to a repository.': 'Un projet d’exemple ne peut pas être lié à un dépôt.',
  'Choose GitLab or Gitea, and give the repository’s address and an access token.':
    'Choisissez GitLab ou Gitea, puis indiquez l’adresse du dépôt et un jeton d’accès.',
  'That isn’t a repository address. Use one like https://gitlab.com/group/project.':
    'Ce n’est pas l’adresse d’un dépôt. Utilisez une adresse comme https://gitlab.com/group/project.',
  'Tuff can’t reach addresses on a private network from here.': 'Tuff ne peut pas joindre les adresses d’un réseau privé depuis ici.',
  'Use an https address.': 'Utilisez une adresse https.',
  'Couldn’t reach that server. Check the address and try again.': 'Impossible de joindre ce serveur. Vérifiez l’adresse et réessayez.',
  'That token wasn’t accepted.': 'Ce jeton n’a pas été accepté.',
  'Couldn’t find that repository with this token.': 'Impossible de trouver ce dépôt avec ce jeton.',
  'That server didn’t accept the request. Try again.': 'Ce serveur n’a pas accepté la demande. Réessayez.',
  'The token needs the Maintainer role (admin rights on Gitea) to add a webhook.':
    'Le jeton doit avoir le rôle Maintainer (droits d’administration sur Gitea) pour ajouter un webhook.',
  'This project is linked to a GitHub repository. Unlink it first.': 'Ce projet est lié à un dépôt GitHub. Dissociez-le d’abord.',
  'This project already has a repository. Disconnect it first.': 'Ce projet a déjà un dépôt. Déconnectez-le d’abord.',
  'This project is linked to a GitLab or Gitea repository. Disconnect it first.':
    'Ce projet est lié à un dépôt GitLab ou Gitea. Déconnectez-le d’abord.',
  'Somebody you chose isn’t on this project.': 'Une des personnes choisies ne fait pas partie de ce projet.',
  'A project needs at least one tool.': 'Un projet a besoin d’au moins un outil.',
  'A link starts with http:// or https://.': 'Un lien commence par http:// ou https://.',
  'An agent can’t be on an event.': 'Un agent ne peut pas participer à un événement.',
  'An all-day event has days, not times.': 'Un événement sur la journée a des jours, pas des heures.',
  'An all-day event needs its first day.': 'Un événement sur la journée a besoin de son premier jour.',
  'An event is never done: it repeats from its first day.':
    'Un événement n’est jamais terminé : il se répète à partir de son premier jour.',
  'An event lasts a year at most.': 'Un événement dure un an au plus.',
  'Choose dates within 25 years of today.': 'Choisissez des dates à moins de 25\u00a0ans d’aujourd’hui.',
  'A repeating event has to end before it starts again.': 'Un événement qui se répète doit se terminer avant de recommencer.',
  'An event needs its start and its end.': 'Un événement a besoin d’un début et d’une fin.',
  'An event with times has no days of its own.': 'Un événement avec des heures n’a pas de jours à lui.',
  'Not a reminder this event can have.': 'Ce rappel n’est pas possible pour cet événement.',
  'Not a time zone.': 'Ce n’est pas un fuseau horaire.',
  'This event can’t be saved as it is.': 'Cet événement ne peut pas être enregistré tel quel.',
  'The end is before the start.': 'La fin est avant le début.',
  'That sprint belongs to another project.': 'Ce sprint appartient à un autre projet.',
  'A task can’t wait on itself.': 'Une tâche ne peut pas s’attendre elle-même.',
  'That would make a loop: it already waits on this task.': 'Cela créerait une boucle : elle attend déjà cette tâche.',
  'A task can wait on fifty things at most.': 'Une tâche peut attendre cinquante tâches au plus.',
  'That project is archived.': 'Ce projet est archivé.',
  'That list belongs to another project.': 'Cette liste appartient à un autre projet.',
  'A subtask is copied with its task.': 'Une sous-tâche est copiée avec sa tâche.',
  'Couldn’t move the task there. Try again.': 'Impossible de déplacer la tâche à cet endroit. Réessayez.',
  'Couldn’t put the task there. Try again.': 'Impossible de placer la tâche à cet endroit. Réessayez.',
  'The end date can’t be before the start date.': 'La date de fin ne peut pas être antérieure à la date de début.',
  'A copied comment keeps the words it was copied with.': 'Un commentaire copié garde les mots avec lesquels il a été copié.',
  'A task with more than 1,000 comments can’t be copied with them.':
    'Une tâche de plus de 1 000 commentaires ne peut pas être copiée avec eux.',
  'Choose another list to move the tasks to.': 'Choisissez une autre liste où déplacer les tâches.',
  'Choose where to move this list’s tasks.': 'Choisissez où déplacer les tâches de cette liste.',
  'Import isn’t available yet.': 'L’importation n’est pas encore disponible.',
  'Unknown source': 'Source inconnue.',
  'Couldn’t read that export. Check the file and try again.': 'Impossible de lire cet export. Vérifiez le fichier et réessayez.',
  /* Chat. */
  'You can’t delete a direct conversation, but you can leave it.':
    'Vous ne pouvez pas supprimer une conversation directe, mais vous pouvez la quitter.',
  'You can only import into an empty chat.': 'Vous ne pouvez importer que dans une discussion vide.',
  'Only files from Slack can be imported.': 'Seuls les fichiers de Slack peuvent être importés.',
  'Couldn’t get that file from Slack.': 'Impossible de récupérer ce fichier depuis Slack.',
  'That id is taken': 'Cet identifiant est déjà pris.',
  'One emoji': 'Un seul emoji.',
  'You can put up to 20 reactions on a task.': 'Vous pouvez mettre jusqu’à 20 réactions sur une tâche.',
  'Only messages in a project can become tasks or posts.': 'Seuls les messages d’un projet peuvent devenir des tâches ou des annonces.',
  /* Docs, files and pictures. */
  'Too many picture uploads. Try again later.': 'Trop d’images importées. Réessayez plus tard.',
  /* An agent renamed. */
  'Give it a name.': 'Donnez-lui un nom.',
  /* A webhook's events and its test. */
  'Choose events from the list.': 'Choisissez des événements dans la liste.',
  'Turn the webhook on to send a test.': 'Activez le webhook pour envoyer un test.',
  'Too many tests. Try again later.': 'Trop de tests. Réessayez plus tard.',
  /* Twenty of a workspace's own — migration 294. */
  'A workspace can have up to 20 webhooks. Delete one you no longer use first.':
    'Un espace de travail peut avoir jusqu’à 20 webhooks. Supprimez-en un dont vous ne vous servez plus.',
  /* The receiver's own key, and a Claude Code routine. */
  'The Authorization header must be one line of plain text, up to 1 KB.':
    'L’en-tête Authorization doit tenir sur une ligne de texte simple, 1 Ko au plus.',
  'A routine’s URL is https://api.anthropic.com/v1/claude_code/routines/…/fire.':
    'L’URL d’une routine est https://api.anthropic.com/v1/claude_code/routines/…/fire.',
  'A Claude Code routine needs its token.': 'Une routine Claude Code a besoin de son jeton.',
  'This agent has no webhook.': 'Cet agent n’a pas de webhook.',
  /* A link's address — `docs/specs/docs.md`. */
  'Only a link has an address to change.': 'Seul un lien a une adresse à modifier.',
  /* An invitation sent again. */
  'Too many invitations sent today. Try again tomorrow.': 'Trop d’invitations envoyées aujourd’hui. Réessayez demain.',
  'Couldn’t send the invitation. Try again.': 'Impossible d’envoyer l’invitation. Réessayez.',
  'This invitation’s email address isn’t valid. Revoke it and invite again.':
    'L’adresse e-mail de cette invitation n’est pas valide. Révoquez-la et invitez à nouveau.',
  'You can only invite people onto projects you are on.':
    'Vous ne pouvez inviter des personnes que dans les projets dont vous faites partie.',
  'Use a PNG, JPEG, GIF or WebP image.': 'Utilisez une image PNG, JPEG, GIF ou WebP.',
  'Pick one of the faces.': 'Choisissez l’un des visages.',
  'Images can be up to 2 MB.': 'Les images ne doivent pas dépasser 2 Mo.',
  'Only this server’s owners can create workspaces.': 'Seuls les propriétaires de ce serveur peuvent créer des espaces de travail.',
  'Choose at least one person on this project.': 'Choisissez au moins une personne de ce projet.',
  'This is too long to send. Make it shorter or split it up.': 'C’est trop long pour être envoyé. Raccourcissez-le ou divisez-le.',
  'This is too long to save. Make it shorter or move part of it into a document.':
    'C’est trop long pour être enregistré. Raccourcissez-le ou déplacez-en une partie dans un document.',
  'This workspace is full.': 'Cet espace de travail est complet.',
  'Something changed in the meantime. Nothing was deleted. Try again.':
    'Quelque chose a changé entre-temps. Rien n’a été supprimé. Réessayez.',
  'This workspace is out of storage.': 'Cet espace de travail n’a plus d’espace de stockage.',
  'No file': 'Aucun fichier.',
  'The display version can be up to 2 MB.': 'La version d’affichage ne doit pas dépasser 2 Mo.',
  'Use a JPEG or WebP image.': 'Utilisez une image JPEG ou WebP.',
  'Only images can have a display version.': 'Seules les images peuvent avoir une version d’affichage.',
  'Give 1 to 100 file ids, separated by commas.': 'Indiquez de 1 à 100 identifiants de fichier, séparés par des virgules.',
  'This is a document, not an uploaded file. Read it with read_doc.': 'C’est un document, pas un fichier importé. Lisez-le avec read_doc.',
  'Give a project or a conversation, and 1 to 50 task handles like ACM-41, separated by commas.':
    'Indiquez un projet ou une conversation, et de 1 à 50 identifiants de tâche comme ACM-41, séparés par des virgules.',
  'Only a written document can be shared to the web.': 'Seul un document rédigé peut être partagé sur le Web.',
  /* An announcement kept as a draft. */
  'A draft has no schedule.': 'Un brouillon ne peut pas être programmé.',
  'Publish it before anyone can reply.': 'Publiez-la avant que quiconque puisse y répondre.',
  /* Seen by. */
  'Only a written document says who saw it.': 'Seul un document rédigé indique qui l’a vu.',
  'A draft isn’t seen by anyone yet.': 'Personne d’autre ne voit encore un brouillon.',
  /* Who a document is for. */
  'Publish this document to everyone on the project before sharing it to the web.':
    'Publiez ce document pour toutes les personnes du projet avant de le partager sur le Web.',
  'Only a written document can be kept to some people.': 'Seul un document rédigé peut être réservé à certaines personnes.',
  'Choose people who are on this project.': 'Choisissez des personnes qui font partie de ce projet.',
  /* Who can edit a document. */
  'Only a written document can be kept to some editors.': 'Seul un document rédigé peut limiter qui le modifie.',
  'Choose people who can see this document.': 'Choisissez des personnes qui peuvent voir ce document.',
  // A list an agent takes.
  'Choose an agent on this project.': 'Choisissez un agent de ce projet.',
  /* Whom an agent takes work from. */
  'Choose who can give it work.': 'Choisissez qui peut lui confier du travail.',
  /* An agent's settings. */
  'Choose up to 100 people.': 'Choisissez jusqu’à 100 personnes.',
  'Choose a CLI from the list.': 'Choisissez une CLI dans la liste.',
  'A model’s ID can only have letters, digits, dots, dashes, colons, slashes and underscores.':
    'L’identifiant d’un modèle ne peut contenir que des lettres, des chiffres, des points, des tirets, des deux-points, des barres obliques et des tirets bas.',
  'Choose how hard it thinks.': 'Choisissez avec quelle intensité il réfléchit.',
  'Choose from 1 to 8 at once.': 'Choisissez de 1 à 8 en parallèle.',
  'Keep the description under 255 characters.': 'Limitez la description à 255 caractères.',
  'Keep the instructions under 4,000 characters.': 'Limitez les instructions à 4 000 caractères.',
  'This agent is running as many tasks as it takes at once. Try again in a moment.':
    'Cet agent traite déjà autant de tâches qu’il en accepte à la fois. Réessayez dans un instant.',
  'A list that finishes tasks can’t have an agent.': 'Une liste qui termine les tâches ne peut pas avoir d’agent.',
  'This link is for another account. Sign in to the account that asked for the change, then confirm.':
    'Ce lien est destiné à un autre compte. Connectez-vous au compte qui a demandé le changement, puis confirmez.',
  'Open this link in a browser and confirm the change there.': 'Ouvrez ce lien dans un navigateur et confirmez le changement.',
  'Open this link in a browser signed in to the account that asked for the change, and confirm it there.':
    'Ouvrez ce lien dans un navigateur connecté au compte qui a demandé le changement, et confirmez-le.',
  'Open this link in a browser and approve the change there.': 'Ouvrez ce lien dans un navigateur et approuvez le changement.',
  'Open the link from the email and press Confirm.': 'Ouvrez le lien de l’e-mail et appuyez sur Confirmer.',
  'a list is taken only by an agent of its workspace': 'Seul un agent de cet espace de travail peut prendre une liste.',
  'Only a written document holds pictures and files.': 'Seul un document rédigé peut contenir des images et des fichiers.',
  'Only a written document can be a template.': 'Seul un document rédigé peut servir de modèle.',
  // A project's instructions for agents.
  'Only a written document can be the instructions for agents.': 'Seul un document rédigé peut servir d’instructions pour les agents.',
  'Publish this document to everyone on the project first. Agents read only what the whole project can.':
    'Publiez d’abord ce document pour toutes les personnes du projet. Les agents ne lisent que ce que tout le projet peut lire.',
  'Not yours to say what agents read here.': 'Ce n’est pas à vous de choisir ce que les agents lisent ici.',
  'A project can have up to 20 documents for agents.': 'Un projet peut avoir jusqu’à 20 documents pour les agents.',
  'Only a written document has a colour and an icon.': 'Seul un document rédigé a une couleur et une icône.',
  'A folder takes a colour, not an icon.': 'Un dossier prend une couleur, pas une icône.',
  'Say which file is to go for good.': 'Indiquez quel fichier supprimer définitivement.',
  'No such template.': 'Ce modèle n’existe pas.',
  'This document isn’t shared.': 'Ce document n’est pas partagé.',
  /* A comment on words. */
  'Those words are no longer in the document.': 'Ce texte ne figure plus dans le document.',
  'Choose some words to comment on.': 'Sélectionnez le texte à commenter.',
  'Only a comment on words in a document is resolved.': 'Seul un commentaire sur un texte d’un document peut être résolu.',
  /* Writing a document together. */
  'This document changed since it was read. Read it again, then make the change.':
    'Ce document a changé depuis sa lecture. Relisez-le, puis faites la modification.',
  'This document is too large to add more. Remove something first.':
    'Ce document est trop volumineux pour en ajouter davantage. Supprimez d’abord du contenu.',
  /* Some words changed in place. */
  'Send a body or edits, not both.': 'Envoyez un contenu ou des modifications, pas les deux.',
  'Only a written document’s words can be edited.': 'Seuls les mots d’un document rédigé peuvent être modifiés.',
  'This edit_id was used for different edits in the last ten minutes. Give these edits a new edit_id.':
    'Cet edit_id a servi pour d’autres modifications ces dix dernières minutes. Donnez un nouvel edit_id à ces modifications.',
  /* Writing on what was read. */
  'This task changed after you read it. Read it again and write the description on what it says now.':
    'Cette tâche a changé depuis votre lecture. Relisez-la et rédigez la description à partir de son contenu actuel.',
  'This announcement changed after you read it. Read it again and write the body on what it says now.':
    'Cette annonce a changé depuis votre lecture. Relisez-la et rédigez le contenu à partir de son contenu actuel.',
  'This event changed after you read it. Read it again and write its notes or its people on what it says now.':
    'Cet événement a changé depuis votre lecture. Relisez-le et rédigez ses notes ou ses participants à partir de son contenu actuel.',
  'Send the whole set or what to add and take off, not both.':
    'Envoyez l’ensemble complet ou ce qu’il faut ajouter et retirer, pas les deux.',
  'Read the document first and send its rev as base_rev.': 'Lisez d’abord le document et envoyez sa rev comme base_rev.',
  'Couldn’t move it there. Try again.': 'Impossible de le déplacer à cet endroit. Réessayez.',
  'No preview for that link.': 'Aucun aperçu pour ce lien.',
  /* One person on a task, unless the project says several. */
  'A task in this project can have one assignee. To add more, turn on Several people on a task in the project’s settings.':
    'Une tâche de ce projet ne peut avoir qu’un seul responsable. Pour en ajouter d’autres, activez Plusieurs personnes sur une tâche dans les paramètres du projet.',
  /* A client older than the server. */
  'Update the server': 'Mettez à jour le serveur.',
  /* The database's own refusals, which `onError` answers as `invalid`
     with the words it raised them with — `109_what_the_audit_found.sql`,
     `116_an_import_speaks_only_for_the_room.sql`. A caller's mistake rather
     than a person's, but a screen shows whatever comes back. */
  'a list from another project': 'Cette liste appartient à un autre projet.',
  'a sprint from another project': 'Ce sprint appartient à un autre projet.',
  'a task from another project': 'Cette tâche appartient à un autre projet.',
  'a folder from another project': 'Ce dossier appartient à un autre projet.',
  'Say on: true or false.': 'Indiquez on : true ou false.',
  'Only an agent with a runner can do this.': 'Seul un agent doté d’un runner peut faire cela.',
  'Only whoever connected this agent or the owner can change this.':
    'Seule la personne qui a connecté cet agent ou le propriétaire peut modifier cela.',
  'a copied comment keeps the words it was copied with': 'Un commentaire copié garde les mots avec lesquels il a été copié.',
  /* A tree that would not be one — migration 353. */
  'not a folder': 'Ce n’est pas un dossier.',
  'a deleted folder': 'Ce dossier a été supprimé.',
  'a folder inside itself': 'Un dossier ne peut pas être placé dans lui-même.',
  'folders nested too deep': 'Les dossiers vont jusqu’à quatre niveaux au plus.',
  'A folder can’t go inside itself or a folder in it.':
    'Un dossier ne peut pas être placé dans lui-même ni dans un dossier qu’il contient.',
  'Folders go four levels deep at most.': 'Les dossiers vont jusqu’à quatre niveaux au plus.',
  'That isn’t a folder.': 'Ce n’est pas un dossier.',
  /* A document downloaded. */
  'Ask for format=md or format=html.': 'Demandez format=md ou format=html.',
  'This is an uploaded file. Download it as it is.': 'C’est un fichier importé. Téléchargez-le tel quel.',
  'A link has nothing to download.': 'Un lien n’a rien à télécharger.',
  'A folder can’t be downloaded.': 'Un dossier ne peut pas être téléchargé.',
  'You’ve downloaded a lot just now. Try again in an hour.': 'Vous avez beaucoup téléchargé à l’instant. Réessayez dans une heure.',
  'Another download is still being made. Try again in a moment.':
    'Un autre téléchargement est encore en préparation. Réessayez dans un instant.',
  'A folder holds files, not words.': 'Un dossier contient des fichiers, pas du texte.',
  'a message from another room': 'Ce message appartient à une autre conversation.',
  'a comment on something else': 'Ce commentaire porte sur autre chose.',
  'not said yet': 'Un message ne peut pas être daté dans le futur.',
  /* Your own server's first opening, and its mail. */
  'This setup link doesn’t work. Use the link from the server’s log or setup.sh.':
    'Ce lien de configuration ne fonctionne pas. Utilisez le lien du journal du serveur ou de setup.sh.',
  'This server already has an owner. Sign in.': 'Ce serveur a déjà un propriétaire. Connectez-vous.',
  'Fill in every field.': 'Remplissez tous les champs.',
  'Enter an email address to send it to.': 'Saisissez l’adresse e-mail à laquelle l’envoyer.',
  'Enter your name, your email and a password of at least 12 characters.':
    'Saisissez votre nom, votre adresse e-mail et un mot de passe d’au moins 12 caractères.',
  'This server is set up for another email. Use the one in OWNER_EMAIL.':
    'Ce serveur est configuré pour une autre adresse e-mail. Utilisez celle d’OWNER_EMAIL.',
  'That’s the development account. Use your own email.': 'C’est le compte de développement. Utilisez votre propre adresse e-mail.',
  'Write the sender as tuff@example.com or Tuff <tuff@example.com>.':
    'Écrivez l’expéditeur sous la forme tuff@exemple.com ou Tuff <tuff@exemple.com>.',
  'That isn’t a Resend API key.': 'Ce n’est pas une clé API Resend.',
  'Write the server as smtp.example.com, without smtp:// or a port.':
    'Écrivez le serveur sous la forme smtp.exemple.com, sans smtp:// ni port.',
  'Use port 465, 587, 25 or 2525.': 'Utilisez le port 465, 587, 25 ou 2525.',
  'Without TLS, Tuff only sends through a server on this machine or its own network, with no user or password.':
    'Sans TLS, Tuff n’envoie que par un serveur sur cette machine ou son réseau, sans nom d’utilisateur ni mot de passe.',
  'Mail is set by the server’s environment. Change SMTP_URL or RESEND_API_KEY there.':
    'L’envoi d’e-mails est défini par l’environnement du serveur. Modifiez-y SMTP_URL ou RESEND_API_KEY.',
  'Enter the password. It’s asked again when the server or the user changes.':
    'Saisissez le mot de passe. Il est redemandé quand le serveur ou le nom d’utilisateur change.',
  'Enter the API key.': 'Saisissez la clé API.',
  'Couldn’t find that server. Check its name.': 'Impossible de trouver ce serveur. Vérifiez son nom.',
  'That server is on a private network. Tuff sends only to public mail servers unless SMTP_ALLOW_PRIVATE=1 is set on the server.':
    'Ce serveur se trouve sur un réseau privé. Tuff n’envoie qu’à des serveurs de messagerie publics, sauf si SMTP_ALLOW_PRIVATE=1 est défini sur le serveur.',
  'Not allowed.': 'Action non autorisée.',
  /* Read only, and a project's AI budget. */
  'Only whoever connected this agent can give it full access.':
    'Seule la personne qui a connecté cet agent peut lui donner un accès complet.',
  'This connection can only read. Whoever connected it can give it full access.':
    'Cette connexion peut seulement lire. La personne qui l’a connectée peut lui donner un accès complet.',
  'A session can’t start with “run:”. Those lines are written by the runner.':
    'Une session ne peut pas commencer par « run: ». Ces lignes sont écrites par le runner.',
  'One report can say at most 1,000,000,000 tokens and $10,000.': 'Un relevé peut indiquer au plus 1 000 000 000 de tokens et 10 000 $.',
  'Give tokens, dollars or both, or null to take the budget off.':
    'Indiquez des tokens, des dollars ou les deux, ou null pour retirer le budget.',
  /* An agent's memory, and a message that restarts a run. */
  'Only an agent keeps a memory, through its own token.': 'Seul un agent tient une mémoire, avec son propre jeton.',
  'Say what to remember.': 'Dites ce qu’il faut retenir.',
  'Only someone who can stop this agent here can restart it.': 'Seule une personne qui peut arrêter cet agent ici peut le relancer.',
}

/* The Portuguese, keyed the same way. */
export const ERRORS_PT: Record<string, string> = {
  /* A board shared to the web. */
  'Unarchive this project before sharing its board.': 'Desarquive este projeto antes de compartilhar o quadro.',
  'Turn on Tasks before sharing the board.': 'Ative Tarefas antes de compartilhar o quadro.',
  'Use a password of 8 to 200 characters.': 'Use uma senha de 8 a 200 caracteres.',
  'Share the board to the web first.': 'Compartilhe o quadro na web primeiro.',
  'This board isn’t shared.': 'Este quadro não está compartilhado.',
  'Enter the password to see this board.': 'Digite a senha para ver este quadro.',
  'Too many tries. Try again later.': 'Muitas tentativas. Tente novamente mais tarde.',
  'Wrong password.': 'Senha incorreta.',
  /* A whole workspace moved. */
  'An export is already being made.': 'Já há uma exportação em andamento.',
  'Choose the .zip Tuff made.': 'Escolha o arquivo .zip criado pelo Tuff.',
  'Couldn’t read that file. Choose the .zip Tuff made.': 'Não foi possível ler esse arquivo. Escolha o arquivo .zip criado pelo Tuff.',
  'Only the owner can export the workspace.': 'Somente o proprietário pode exportar o espaço de trabalho.',
  'Part of the archive is missing.': 'Falta uma parte do arquivo compactado.',
  'That archive is too large to import here.': 'Esse arquivo compactado é grande demais para importar aqui.',
  'That isn’t a Tuff archive.': 'Esse não é um arquivo compactado do Tuff.',
  'The file is still being read. Try again in a moment.': 'O arquivo ainda está sendo lido. Tente de novo em instantes.',
  'There’s nothing in that archive to import.': 'Não há nada para importar nesse arquivo compactado.',
  'These people were already invited.': 'Essas pessoas já foram convidadas.',
  'This archive is from a newer version of Tuff. Update this server and try again.':
    'Esse arquivo compactado é de uma versão mais recente do Tuff. Atualize este servidor e tente de novo.',
  'You can export three times a day. Try again tomorrow.': 'Você pode exportar três vezes por dia. Tente de novo amanhã.',
  /* Mark all as read. */
  'One to five hundred room ids': 'Informe de 1 a 500 ids de conversa.',
  'A schedule’s time is set by a person, in Tuff.': 'O horário de um agendamento é definido por uma pessoa, no Tuff.',
  /* A workspace's own domain, and a session made on it. */
  'Passwords aren’t used here. Sign in with a code sent to your email.':
    'Senhas não são usadas aqui. Entre com um código enviado para o seu e-mail.',
  'Open Tuff at usetuff.com to change this.': 'Abra o Tuff em usetuff.com para mudar isso.',
  /* A project's feedback page. */
  'This page doesn’t exist.': 'Esta página não existe.',
  'This page is paused. Try again later.': 'Esta página está pausada. Tente novamente mais tarde.',
  'Send your request from the page.': 'Envie seu pedido pela página.',
  'This page has had a lot of requests today. Try again tomorrow.': 'Esta página recebeu muitos pedidos hoje. Tente novamente amanhã.',
  'Couldn’t check that you’re a person. Try again.': 'Não foi possível verificar se você é uma pessoa. Tente novamente.',
  'Enter your email address.': 'Digite seu endereço de e-mail.',
  'Too many requests. Try again later.': 'Muitas solicitações. Tente novamente mais tarde.',
  'Add a title for your request.': 'Adicione um título ao seu pedido.',
  'Enter your email address to send this.': 'Digite seu endereço de e-mail para enviar.',
  'This link has expired or was already used.': 'Este link expirou ou já foi usado.',
  'Couldn’t send your request. Try again.': 'Não foi possível enviar seu pedido. Tente novamente.',
  'That address is taken.': 'Esse endereço já está em uso.',
  'A page’s name and intro can’t contain web or email addresses.':
    'O nome e a introdução de uma página não podem conter endereços da web ou de e-mail.',
  'This page’s previous address still points here for 30 days. You can change it again after that.':
    'O endereço anterior desta página continua levando para cá por 30 dias. Depois disso, você pode mudá-lo de novo.',
  'Use 3 to 40 lowercase letters, numbers and dashes.': 'Use de 3 a 40 letras minúsculas, números e hifens.',
  /* Signing in, signing up and the links mail sends. */
  'Enter a code from your authenticator app.': 'Digite um código do seu app autenticador.',
  'That didn’t send. Write to hello@usetuff.com.': 'Não foi enviado. Escreva para hello@usetuff.com.',
  'Connected tools can’t import.': 'Ferramentas conectadas não podem importar.',
  'That doesn’t look like a Linear API key.': 'Isso não parece uma chave de API do Linear.',
  'Linear didn’t accept that key.': 'O Linear não aceitou essa chave.',
  'Linear asked us to wait. Try again in a minute.': 'O Linear pediu para esperarmos. Tente novamente em um minuto.',
  'Couldn’t reach Linear. Try again.': 'Não foi possível acessar o Linear. Tente novamente.',
  /* An agent's run. */
  'This run is not running.': 'Esta execução não está em andamento.',
  'This run has finished.': 'Esta execução já terminou.',
  /* Pausing a run. */
  'Only a run working through a runner on a task can be paused.':
    'Só uma execução que trabalha por meio de um runner em uma tarefa pode ser pausada.',
  'This run is not paused.': 'Esta execução não está pausada.',
  'This agent can’t work on this task now.': 'Este agente não pode trabalhar nesta tarefa agora.',
  'This agent has too much work waiting. Try again later; it stays paused.':
    'Este agente tem trabalho demais na fila. Tente novamente mais tarde; ele continua pausado.',
  'The agent is paused on this task. Press Continue to let it go on.':
    'O agente está pausado nesta tarefa. Clique em Continuar para deixá-lo seguir.',
  'This agent’s runner is already waiting for work. Try again in a moment.':
    'O runner deste agente já está esperando trabalho. Tente novamente em instantes.',
  /* Stopping an agent without a runner. */
  'Say the task_id or the conversation_id.': 'Informe o task_id ou o conversation_id.',
  'This agent is reached by a runner: stop its run instead.': 'Este agente é acessado por um runner: pare a execução dele.',
  'Enter your Jira site, like acme.atlassian.net.': 'Digite o seu site do Jira, como acme.atlassian.net.',
  'Enter the email and API token you use for Jira.': 'Digite o e-mail e o token de API que você usa no Jira.',
  'Jira didn’t accept that email and token.': 'O Jira não aceitou esse e-mail e token.',
  'Jira couldn’t find that.': 'O Jira não encontrou isso.',
  'Jira asked us to wait. Try again in a minute.': 'O Jira pediu para esperarmos. Tente novamente em um minuto.',
  'Couldn’t reach Jira. Try again.': 'Não foi possível acessar o Jira. Tente novamente.',
  'That doesn’t look like an Asana token.': 'Isso não parece um token do Asana.',
  'Asana didn’t accept that token.': 'O Asana não aceitou esse token.',
  'Asana couldn’t find that.': 'O Asana não encontrou isso.',
  'Asana asked us to wait. Try again in a minute.': 'O Asana pediu para esperarmos. Tente novamente em um minuto.',
  'Couldn’t reach Asana. Try again.': 'Não foi possível acessar o Asana. Tente novamente.',
  'That doesn’t look like a Plane API key.': 'Isso não parece uma chave de API do Plane.',
  'Enter your Plane workspace, as in app.plane.so/your-workspace.':
    'Digite o seu espaço de trabalho do Plane, como em app.plane.so/seu-espaco.',
  'Plane didn’t accept that key.': 'O Plane não aceitou essa chave.',
  'Plane couldn’t find that workspace.': 'O Plane não encontrou esse espaço de trabalho.',
  'Plane asked us to wait. Try again in a minute.': 'O Plane pediu para esperarmos. Tente novamente em um minuto.',
  'Couldn’t reach Plane. Try again.': 'Não foi possível acessar o Plane. Tente novamente.',
  'That doesn’t look like a ClickUp API token.': 'Isso não parece um token de API do ClickUp.',
  'ClickUp didn’t accept that token.': 'O ClickUp não aceitou esse token.',
  'ClickUp couldn’t find those lists.': 'O ClickUp não encontrou essas listas.',
  'ClickUp asked us to wait. Try again in a minute.': 'O ClickUp pediu para esperarmos. Tente novamente em um minuto.',
  'Couldn’t reach ClickUp. Try again.': 'Não foi possível acessar o ClickUp. Tente novamente.',
  'Choose between one and fifty lists.': 'Escolha de uma a cinquenta listas.',
  'Choose at least one project.': 'Escolha pelo menos um projeto.',
  'Choose at least one team.': 'Escolha pelo menos uma equipe.',
  'An import is already running.': 'Já há uma importação em andamento.',
  /* What every import shares. */
  'Choose people who are in this workspace.': 'Escolha pessoas que estão neste espaço de trabalho.',
  'That isn’t the file this import started with.': 'Este não é o arquivo com que esta importação começou.',
  'Imports from a file are started from the web app.': 'Importações de um arquivo são iniciadas no app web.',
  'You don’t have permission to create projects.': 'Você não tem permissão para criar projetos.',
  'Only the workspace owner can import.': 'Só o proprietário do espaço de trabalho pode importar.',
  'Choose a time for the reminder.': 'Escolha um horário para o lembrete.',
  'That isn’t a valid time.': 'Esse horário não é válido.',
  'That time has passed.': 'Esse horário já passou.',
  'Only a muted room can come back on by itself.': 'Só uma sala silenciada pode voltar a notificar sozinha.',
  'You have too many reminders set. Remove some first.': 'Você tem lembretes demais. Remova alguns primeiro.',
  /* Scheduled messages. */
  'Choose a time to send it.': 'Escolha um horário para enviar.',
  'You have too many scheduled messages. Send or delete some first.':
    'Você tem mensagens agendadas demais. Envie ou exclua algumas primeiro.',
  'You can’t send messages in that room.': 'Você não pode enviar mensagens nessa sala.',
  'The message it replies to was deleted.': 'A mensagem a que ela responde foi excluída.',
  'This project is still being imported. Try again when it’s done.':
    'Este projeto ainda está sendo importado. Tente novamente quando terminar.',
  'Some rows could not be read.': 'Algumas linhas não puderam ser lidas.',
  /* An import's page, and a body too tangled to read — `mcp/markdown.ts`. */
  'This is too much to import at once. Import fewer at a time.': 'Isso é demais para importar de uma vez. Importe menos de cada vez.',
  'This text is too complex to read. Simplify it and try again.': 'Este texto é complexo demais para ler. Simplifique-o e tente novamente.',
  'Too much is being read right now. Try again in a moment.': 'Há muita coisa sendo lida agora. Tente novamente em instantes.',
  'Too many requests. Try again tomorrow.': 'Muitas solicitações. Tente novamente amanhã.',
  'Too many attempts. Try again in a few minutes.': 'Muitas tentativas. Tente novamente em alguns minutos.',
  'Too many attempts. Try again in a minute.': 'Muitas tentativas. Tente novamente em um minuto.',
  'Too many requests. Try again in a minute.': 'Muitas solicitações. Tente novamente em um minuto.',
  /* Link previews with every place taken — `http/preview.ts`. */
  'Too many links being read. Try again in a moment.': 'Muitos links sendo lidos. Tente novamente em instantes.',
  'Couldn’t create that workspace. Try again.': 'Não foi possível criar esse espaço de trabalho. Tente novamente.',
  'Enter the code from your authenticator app.': 'Digite o código do seu app autenticador.',
  'That code didn’t match. Try again.': 'Esse código não confere. Tente novamente.',
  'Confirm your email first. Check your inbox for the link.': 'Confirme seu e-mail primeiro. Procure o link na sua caixa de entrada.',
  'They haven’t confirmed their email yet.': 'Essa pessoa ainda não confirmou o e-mail.',
  'That email address already has an account.': 'Esse endereço de e-mail já tem uma conta.',
  'This link has already been used or has expired.': 'Este link já foi usado ou expirou.',
  'This invitation is no longer valid.': 'Este convite não é mais válido.',
  'This link is no longer valid.': 'Este link não é mais válido.',
  'This invitation is for a different email address.': 'Este convite é para outro endereço de e-mail.',
  /* An invitation mailed to a workspace's own domain, taken only there. */
  'Accept this invitation from the link in its email.': 'Aceite este convite pelo link do e-mail dele.',
  'That email already has an account. Use its password to join.': 'Esse e-mail já tem uma conta. Use a senha dela para entrar.',
  'Your password needs at least 12 characters.': 'Sua senha precisa ter pelo menos 12 caracteres.',
  'Connected tools can’t join workspaces.': 'Ferramentas conectadas não podem entrar em espaços de trabalho.',
  /* Account: the name, the password, the address, the second factor, the data. */
  'Enter your name.': 'Digite seu nome.',
  'Connected tools can’t change your password.': 'Ferramentas conectadas não podem mudar sua senha.',
  'You can only manage your calendar link from Tuff itself, signed in.':
    'Você só pode gerenciar seu link do calendário pelo próprio Tuff, com a sessão iniciada.',
  'Fill in both passwords.': 'Preencha as duas senhas.',
  'Use at least 12 characters.': 'Use pelo menos 12 caracteres.',
  'Your account doesn’t have a password yet.': 'Sua conta ainda não tem senha.',
  'That didn’t match. Try again.': 'Não confere. Tente novamente.',
  'Connected tools can’t change your email address.': 'Ferramentas conectadas não podem mudar seu endereço de e-mail.',
  'Only the owner, or somebody the owner allows, can connect an agent.':
    'Só o proprietário, ou alguém que ele autorize, pode conectar um agente.',
  'No workspace at that address.': 'Nenhum espaço de trabalho nesse endereço.',
  /* An agent's question with choices. */
  'Only a question with choices is answered.': 'Só uma pergunta com opções pode ser respondida.',
  'No such choice.': 'Essa opção não existe.',
  'Someone already answered this question.': 'Alguém já respondeu a esta pergunta.',
  'This agent takes written answers only from the people it takes work from. Choose one of its answers.':
    'Este agente só aceita respostas escritas das pessoas de quem recebe trabalho. Escolha uma das respostas dele.',
  'An approval is answered with a choice.': 'Uma aprovação é respondida com uma opção.',
  'A board keeps no templates.': 'Um quadro não guarda modelos.',
  'Only an agent asks a question with choices.': 'Só um agente faz uma pergunta com opções.',
  'No one who can see this task can be asked.': 'Ninguém que possa ver esta tarefa pode ser consultado.',
  /* An agent's approval. */
  'what (1–200 characters), kind (like github.merge) and ref are expected.':
    'São esperados what (1–200 caracteres), kind (como github.merge) e ref.',
  'Only an agent asks for approval.': 'Só um agente pede aprovação.',
  'No one who may approve this can see this task.': 'Ninguém que possa aprovar isso consegue ver esta tarefa.',
  'Only the agent that asked closes its question.': 'Só o agente que perguntou pode encerrar a pergunta.',
  'This question is closed already.': 'Esta pergunta já está encerrada.',
  'An approval keeps the words it was asked with.': 'Uma aprovação mantém as palavras com que foi pedida.',
  'This question was closed without an answer.': 'Esta pergunta foi encerrada sem resposta.',
  /* An agent's live status. */
  'Say what you are doing, or null to stop.': 'Diga o que você está fazendo, ou null para parar.',
  'A thread needs its conversation_id.': 'Um tópico precisa do seu conversation_id.',
  'Its owner’s account is gone, so there is nobody to give it back to.':
    'A conta do proprietário não existe mais, então não há a quem devolver.',
  'The workspace wasn’t deleted. Try again.': 'O espaço de trabalho não foi excluído. Tente novamente.',
  'It isn’t deleted, or its thirty days are over.': 'Não está excluído, ou os trinta dias já acabaram.',
  'Only the owner can delete the workspace.': 'Só o proprietário pode excluir o espaço de trabalho.',
  'Type the workspace’s name as it’s written.': 'Digite o nome do espaço de trabalho exatamente como está escrito.',
  'An agent’s webhook needs a public https URL.': 'O webhook de um agente precisa de uma URL https pública.',
  'An agent can only join projects the person who connected it is on.':
    'Um agente só pode entrar em projetos dos quais a pessoa que o conectou participa.',
  'Choose projects you are on.': 'Escolha projetos dos quais você participa.',
  'They’re no longer in this workspace.': 'Essa pessoa não está mais neste espaço de trabalho.',
  'You are no longer in this workspace.': 'Você não está mais neste espaço de trabalho.',
  'Connected tools can’t change how you sign in.': 'Ferramentas conectadas não podem mudar a forma como você entra.',
  'This sign-in method isn’t set up.': 'Esta forma de entrar não está configurada.',
  'Only the Tuff app can do this.': 'Só o app do Tuff pode fazer isso.',
  'Start again.': 'Comece de novo.',
  'This took too long. Try again.': 'Demorou demais. Tente novamente.',
  'That account already signs in to another Tuff account.': 'Essa conta já entra em outra conta do Tuff.',
  'This is how you sign in. Set a password before removing it.': 'É assim que você entra. Defina uma senha antes de remover.',
  'Enter a valid email address.': 'Digite um endereço de e-mail válido.',
  'That’s already your email address.': 'Esse já é o seu endereço de e-mail.',
  'Too many links sent this hour. Try again later.': 'Muitos links enviados nesta hora. Tente novamente mais tarde.',
  'There’s no pending email change.': 'Não há nenhuma troca de e-mail pendente.',
  'Your password is what’s asked for.': 'É a sua senha que é pedida.',
  'There is no second factor to turn off.': 'Não há segundo fator para desativar.',
  'Too many codes sent this hour. Try again later.': 'Muitos códigos enviados nesta hora. Tente novamente mais tarde.',
  'Two-factor authentication is already on.': 'A autenticação de dois fatores já está ativada.',
  'Enter your password.': 'Digite sua senha.',
  'Set up two-factor authentication from Account in your browser, or update the app.':
    'Configure a autenticação de dois fatores em Conta, no navegador, ou atualize o app.',
  'Enter the code we emailed you.': 'Digite o código que enviamos por e-mail.',
  'Turn off two-factor authentication first. You’ll need your password.':
    'Desative a autenticação de dois fatores primeiro. Você vai precisar da sua senha.',
  'Choose a valid time zone.': 'Escolha um fuso horário válido.',
  'You’ve just downloaded your data. Try again in an hour.': 'Você acabou de baixar seus dados. Tente novamente em uma hora.',
  'You’re the last owner of this server. Add another owner first.':
    'Você é o último proprietário deste servidor. Adicione outro proprietário primeiro.',
  'Sign-up is closed on this server. Ask someone here for an invitation.':
    'O cadastro está fechado neste servidor. Peça um convite a alguém daqui.',
  'Deleting this workspace would leave this server with no owner who can sign in. Add another owner in Server settings first.':
    'Excluir este espaço de trabalho deixaria este servidor sem nenhum proprietário que consiga entrar. Adicione outro proprietário nas configurações do servidor primeiro.',
  'That account hasn’t confirmed its email yet.': 'Essa conta ainda não confirmou o e-mail.',
  'No account has that email.': 'Nenhuma conta tem esse e-mail.',
  'The server needs at least one owner.': 'O servidor precisa de pelo menos um proprietário.',
  'Your account has no email.': 'Sua conta não tem e-mail.',
  'Hand over the workspaces you own first.': 'Transfira primeiro os espaços de trabalho dos quais você é proprietário.',
  /* Leaving. */
  'You’re not in any workspace.': 'Você não está em nenhum espaço de trabalho.',
  'You’re not in any workspace yet. Sign in on the web to create one or accept an invitation.':
    'Você ainda não está em nenhum espaço de trabalho. Entre pela web para criar um ou aceitar um convite.',
  'You can’t leave a direct message, but you can hide it.': 'Você não pode sair de uma mensagem direta, mas pode ocultá-la.',
  'You’re the only one in this channel. Delete it instead.': 'Você é a única pessoa neste canal. Exclua o canal.',
  'You own this workspace. Hand it over to someone else before you leave.':
    'Você é o proprietário deste espaço de trabalho. Transfira-o para outra pessoa antes de sair.',
  'This workspace isn’t waiting for an answer.': 'Este espaço de trabalho não está esperando uma resposta.',
  'Say join or leave.': 'Informe join ou leave.',
  'You own this workspace, so you can’t leave it. Join it to hand it over.':
    'Você é o proprietário deste espaço de trabalho e não pode sair dele. Entre nele para transferi-lo.',
  'Connected tools can’t turn on notifications.': 'Ferramentas conectadas não podem ativar notificações.',
  'Connected tools can’t send notifications.': 'Ferramentas conectadas não podem enviar notificações.',
  'Connected tools can’t turn off notifications.': 'Ferramentas conectadas não podem desativar notificações.',
  'Connected tools can add people to a channel but not take anyone out.':
    'Ferramentas conectadas podem adicionar pessoas a um canal, mas não remover ninguém.',
  'Sign in again to turn on notifications on this device.': 'Entre de novo para ativar as notificações neste dispositivo.',
  /* The workspace, its people and its owner. */
  'Too many new workspaces today. Try again tomorrow.': 'Muitos espaços de trabalho novos hoje. Tente novamente amanhã.',
  'That address was just taken. Try another one.': 'Esse endereço acabou de ser usado. Tente outro.',
  'That can’t be used as an address.': 'Isso não pode ser usado como endereço.',
  'A workspace has one owner. Hand it over in the workspace’s settings.':
    'Um espaço de trabalho tem um único proprietário. Transfira-o nas configurações do espaço de trabalho.',
  'You can’t change your own role or permissions.': 'Você não pode mudar sua própria função ou suas permissões.',
  'You can’t remove yourself.': 'Você não pode remover a si mesmo.',
  'Connected tools can’t invite people.': 'Ferramentas conectadas não podem convidar pessoas.',
  'You don’t have permission to invite people.': 'Você não tem permissão para convidar pessoas.',
  'A workspace has one owner. Invite them as a member, then hand the workspace over in its settings.':
    'Um espaço de trabalho tem um único proprietário. Convide a pessoa como membro e depois transfira o espaço de trabalho nas configurações dele.',
  'Choose at least one project for these permissions.': 'Escolha pelo menos um projeto para essas permissões.',
  'You can only give these permissions on projects you manage.': 'Você só pode dar essas permissões em projetos que você gerencia.',
  'Only the owner can set what someone may do in the workspace.':
    'Só o proprietário pode decidir o que alguém pode fazer no espaço de trabalho.',
  'Only the owner can hand the workspace over.': 'Só o proprietário pode transferir o espaço de trabalho.',
  'Choose who to hand it to.': 'Escolha para quem transferir.',
  'You’re the owner already.': 'Você já é o proprietário.',
  'They aren’t in this workspace any more.': 'Essa pessoa não está mais neste espaço de trabalho.',
  /* Agents and tokens. */
  'Only you can connect an agent, signed in here.': 'Só você pode conectar um agente, com a sua sessão aqui.',
  'You don’t have permission to connect agents.': 'Você não tem permissão para conectar agentes.',
  'This connection link isn’t valid.': 'Este link de conexão não é válido.',
  'You don’t manage this agent.': 'Você não gerencia este agente.',
  'Connected tools can’t manage tokens.': 'Ferramentas conectadas não podem gerenciar tokens.',
  'You don’t have permission to manage tokens.': 'Você não tem permissão para gerenciar tokens.',
  'Tokens for specific projects aren’t available yet.': 'Tokens para projetos específicos ainda não estão disponíveis.',
  'Connected tools can’t revoke tokens.': 'Ferramentas conectadas não podem revogar tokens.',
  'Webhooks need a public https URL.': 'Webhooks precisam de uma URL https pública.',
  'Give the webhook a name.': 'Dê um nome ao webhook.',
  'A room can have 20 webhooks.': 'Uma sala pode ter 20 webhooks.',
  /* A webhook that creates tasks. */
  'Choose what sends to it and a list.': 'Escolha o que envia para ele e uma lista.',
  'Only a project’s channel can have a webhook that creates tasks.': 'Só o canal de um projeto pode ter um webhook que cria tarefas.',
  'Use a signing secret of 16 characters or more.': 'Use um segredo de assinatura com 16 caracteres ou mais.',
  'Choose a list of this project that doesn’t finish tasks.': 'Escolha uma lista deste projeto que não conclua tarefas.',
  'This webhook doesn’t take a signing secret.': 'Este webhook não aceita segredo de assinatura.',
  'Paste the secret the tool shows you.': 'Cole o segredo que a ferramenta mostra.',
  /* Projects, tasks, lists and sprints. */
  'Not a cursor': 'Não é um cursor.',
  'You can’t change your own permissions.': 'Você não pode mudar suas próprias permissões.',
  'Owners already have every permission.': 'Proprietários já têm todas as permissões.',
  'A subtask can’t have subtasks.': 'Uma subtarefa não pode ter subtarefas.',
  'A task with subtasks can’t be a subtask.': 'Uma tarefa com subtarefas não pode ser uma subtarefa.',
  'A subtask repeats with its task.': 'Uma subtarefa se repete com a tarefa dela.',
  /* A time on a repeat, and Run now. */
  'A time needs the task to repeat on days, not counted from when it’s done.':
    'Um horário exige que a tarefa se repita em dias definidos, não contados a partir da conclusão.',
  'This task doesn’t run at a time.': 'Esta tarefa não é executada em um horário.',
  'No agent is on this task.': 'Nenhum agente está nesta tarefa.',
  'A trial run can’t be paused. Stop it instead.': 'Um teste não pode ser pausado. Pare o teste.',
  'No agent here can take a trial now. One may already be working on this task, or its runner can’t do a trial.':
    'Nenhum agente pode fazer um teste agora. Talvez um já esteja trabalhando nesta tarefa, ou o runner dele não faz testes.',
  'An agent can run at most 20 tasks at a time.': 'Um agente pode executar no máximo 20 tarefas com horário.',
  'A workspace can have at most 200 tasks that run at a time.':
    'Um espaço de trabalho pode ter no máximo 200 tarefas executadas em um horário.',
  'It ran less than 15 minutes ago. Try again in a few minutes.':
    'Ela foi executada há menos de 15 minutos. Tente novamente em alguns minutos.',
  'That label belongs to another project.': 'Essa etiqueta pertence a outro projeto.',
  'Slack isn’t set up on this server.': 'O Slack não está configurado neste servidor.',
  'That link has run out. Connect Slack again.': 'Esse link expirou. Conecte o Slack de novo.',
  'Slack didn’t confirm it. Try again.': 'O Slack não confirmou. Tente novamente.',
  'That Slack workspace is connected to another Tuff workspace.':
    'Esse espaço de trabalho do Slack está conectado a outro espaço de trabalho do Tuff.',
  'Slack didn’t answer. Try again in a moment.': 'O Slack não respondeu. Tente novamente em instantes.',
  'Connect Slack in the workspace’s settings first.': 'Conecte o Slack nas configurações do espaço de trabalho primeiro.',
  'Slack stopped accepting Tuff. The owner connects it again in Settings.':
    'O Slack deixou de aceitar o Tuff. O proprietário pode conectá-lo de novo em Configurações.',
  'Tuff can’t post in that channel. In a private channel, add the app first.':
    'O Tuff não pode publicar nesse canal. Em um canal privado, adicione o app primeiro.',
  'GitHub isn’t set up on this server.': 'O GitHub não está configurado neste servidor.',
  'That link has run out. Connect GitHub again.': 'Esse link expirou. Conecte o GitHub de novo.',
  'That installation isn’t one this workspace started.': 'Essa instalação não foi iniciada por este espaço de trabalho.',
  'That GitHub account is connected to another workspace.': 'Essa conta do GitHub está conectada a outro espaço de trabalho.',
  'Connect GitHub in the workspace’s settings first.': 'Conecte o GitHub nas configurações do espaço de trabalho primeiro.',
  'The Tuff app can’t see that repository.': 'O app do Tuff não consegue ver esse repositório.',
  'Type the repository’s full name to confirm: it’s public, and so will everything synced to it be.':
    'Digite o nome completo do repositório para confirmar: ele é público, e tudo o que for sincronizado com ele também será.',
  'GitHub didn’t confirm it. Try again.': 'O GitHub não confirmou. Tente novamente.',
  'That GitHub account is linked to somebody else.': 'Essa conta do GitHub está vinculada a outra pessoa.',
  'Connect your own GitHub in Account settings first, so Tuff can see this installation is yours.':
    'Conecte primeiro o seu próprio GitHub nas configurações da conta, para que o Tuff veja que esta instalação é sua.',
  'Connect your own GitHub with access to that repository to link it.':
    'Conecte o seu próprio GitHub com acesso a esse repositório para vinculá-lo.',
  'Waiting for GitHub. Try again in a moment.': 'Aguardando o GitHub. Tente novamente em instantes.',
  /* `http/pullMerge.ts`: Approve & merge on a task's pull request. */
  'Only you can merge, signed in here.': 'Só você pode fazer o merge, com a sua sessão aqui.',
  'Connect your GitHub to merge from Tuff.': 'Conecte o seu GitHub para fazer merge pelo Tuff.',
  'Say merge: true, a method (squash, merge or rebase) and the head commit.':
    'Informe merge: true, um método (squash, merge ou rebase) e o commit mais recente.',
  'This can’t be merged now.': 'Não é possível fazer o merge agora.',
  'New commits were pushed. Look again before merging.': 'Novos commits foram enviados. Confira de novo antes do merge.',
  'This repository doesn’t allow that way of merging.': 'Este repositório não permite essa forma de merge.',
  'Couldn’t reach GitHub. Try again.': 'Não foi possível acessar o GitHub. Tente novamente.',
  'GitHub refused the merge.': 'O GitHub recusou o merge.',
  'GitHub didn’t merge it.': 'O GitHub não fez o merge.',
  'Your GitHub can’t see this repository.': 'O seu GitHub não consegue ver este repositório.',
  'This isn’t the project’s repository.': 'Este não é o repositório do projeto.',
  'Your GitHub can’t merge into this repository.': 'O seu GitHub não pode fazer merge neste repositório.',
  'GitHub doesn’t have this pull request.': 'O GitHub não tem este pull request.',
  'This pull request isn’t into the project’s repository.': 'Este pull request não é para o repositório do projeto.',
  'This pull request is already merged.': 'Este pull request já foi mesclado.',
  'This pull request is closed.': 'Este pull request está fechado.',
  'This pull request is a draft.': 'Este pull request é um rascunho.',
  'This pull request comes from a fork. Merge it on GitHub if you mean to.':
    'Este pull request vem de um fork. Faça o merge no GitHub, se for essa a intenção.',
  'This pull request has conflicts. Resolve them on GitHub first.': 'Este pull request tem conflitos. Resolva-os no GitHub primeiro.',
  'Checks failed on this pull request.': 'As verificações falharam neste pull request.',
  'Checks are still running on this pull request.': 'As verificações ainda estão em andamento neste pull request.',
  'GitHub is still checking this pull request for conflicts. Try again in a moment.':
    'O GitHub ainda está verificando conflitos neste pull request. Tente novamente em instantes.',
  'This branch is behind its base. Update it on GitHub first.': 'Este branch está atrás da base. Atualize-o no GitHub primeiro.',
  'GitHub’s branch protection doesn’t allow merging this yet.': 'A proteção de branch do GitHub ainda não permite o merge.',
  'Only whoever installed the app on GitHub can connect it.': 'Só quem instalou o app no GitHub pode conectá-lo.',
  'That repository is linked to another project.': 'Esse repositório está vinculado a outro projeto.',
  'A sample project can’t be linked to a repository.': 'Um projeto de exemplo não pode ser vinculado a um repositório.',
  'Choose GitLab or Gitea, and give the repository’s address and an access token.':
    'Escolha GitLab ou Gitea e informe o endereço do repositório e um token de acesso.',
  'That isn’t a repository address. Use one like https://gitlab.com/group/project.':
    'Isso não é o endereço de um repositório. Use um como https://gitlab.com/group/project.',
  'Tuff can’t reach addresses on a private network from here.': 'O Tuff não consegue acessar endereços de uma rede privada daqui.',
  'Use an https address.': 'Use um endereço https.',
  'Couldn’t reach that server. Check the address and try again.':
    'Não foi possível acessar esse servidor. Verifique o endereço e tente de novo.',
  'That token wasn’t accepted.': 'Esse token não foi aceito.',
  'Couldn’t find that repository with this token.': 'Não foi possível encontrar esse repositório com este token.',
  'That server didn’t accept the request. Try again.': 'Esse servidor não aceitou a solicitação. Tente de novo.',
  'The token needs the Maintainer role (admin rights on Gitea) to add a webhook.':
    'O token precisa do papel Maintainer (direitos de administrador no Gitea) para adicionar um webhook.',
  'This project is linked to a GitHub repository. Unlink it first.':
    'Este projeto está vinculado a um repositório do GitHub. Desvincule-o primeiro.',
  'This project already has a repository. Disconnect it first.': 'Este projeto já tem um repositório. Desconecte-o primeiro.',
  'This project is linked to a GitLab or Gitea repository. Disconnect it first.':
    'Este projeto está vinculado a um repositório do GitLab ou do Gitea. Desconecte-o primeiro.',
  'Somebody you chose isn’t on this project.': 'Alguém que você escolheu não está neste projeto.',
  'A project needs at least one tool.': 'Um projeto precisa de pelo menos uma ferramenta.',
  'A link starts with http:// or https://.': 'Um link começa com http:// ou https://.',
  'An agent can’t be on an event.': 'Um agente não pode participar de um evento.',
  'An all-day event has days, not times.': 'Um evento de dia inteiro tem dias, não horários.',
  'An all-day event needs its first day.': 'Um evento de dia inteiro precisa do primeiro dia.',
  'An event is never done: it repeats from its first day.': 'Um evento nunca é concluído: ele se repete a partir do primeiro dia.',
  'An event lasts a year at most.': 'Um evento dura no máximo um ano.',
  'Choose dates within 25 years of today.': 'Escolha datas dentro de 25 anos a partir de hoje.',
  'A repeating event has to end before it starts again.': 'Um evento que se repete precisa terminar antes de começar de novo.',
  'An event needs its start and its end.': 'Um evento precisa de início e fim.',
  'An event with times has no days of its own.': 'Um evento com horários não tem dias próprios.',
  'Not a reminder this event can have.': 'Este evento não pode ter esse lembrete.',
  'Not a time zone.': 'Não é um fuso horário.',
  'This event can’t be saved as it is.': 'Não é possível salvar este evento assim.',
  'The end is before the start.': 'O fim é antes do início.',
  'That sprint belongs to another project.': 'Esse sprint pertence a outro projeto.',
  'A task can’t wait on itself.': 'Uma tarefa não pode aguardar a si mesma.',
  'That would make a loop: it already waits on this task.': 'Isso criaria um ciclo: ela já aguarda esta tarefa.',
  'A task can wait on fifty things at most.': 'Uma tarefa pode aguardar no máximo cinquenta itens.',
  'That project is archived.': 'Esse projeto está arquivado.',
  'That list belongs to another project.': 'Essa lista pertence a outro projeto.',
  'A subtask is copied with its task.': 'Uma subtarefa é copiada com a tarefa dela.',
  'Couldn’t move the task there. Try again.': 'Não foi possível mover a tarefa para lá. Tente novamente.',
  'Couldn’t put the task there. Try again.': 'Não foi possível colocar a tarefa lá. Tente novamente.',
  'The end date can’t be before the start date.': 'A data de término não pode ser anterior à data de início.',
  'A copied comment keeps the words it was copied with.': 'Um comentário copiado mantém as palavras com que foi copiado.',
  'A task with more than 1,000 comments can’t be copied with them.':
    'Uma tarefa com mais de 1.000 comentários não pode ser copiada com eles.',
  'Choose another list to move the tasks to.': 'Escolha outra lista para onde mover as tarefas.',
  'Choose where to move this list’s tasks.': 'Escolha para onde mover as tarefas desta lista.',
  'Import isn’t available yet.': 'A importação ainda não está disponível.',
  'Unknown source': 'Origem desconhecida.',
  'Couldn’t read that export. Check the file and try again.':
    'Não foi possível ler essa exportação. Verifique o arquivo e tente novamente.',
  /* Chat. */
  'You can’t delete a direct conversation, but you can leave it.': 'Você não pode excluir uma conversa direta, mas pode sair dela.',
  'You can only import into an empty chat.': 'Você só pode importar para um chat vazio.',
  'Only files from Slack can be imported.': 'Só arquivos do Slack podem ser importados.',
  'Couldn’t get that file from Slack.': 'Não foi possível obter esse arquivo do Slack.',
  'That id is taken': 'Esse id já está em uso.',
  'One emoji': 'Um emoji.',
  'You can put up to 20 reactions on a task.': 'Você pode colocar até 20 reações em uma tarefa.',
  'Only messages in a project can become tasks or posts.': 'Só mensagens de um projeto podem virar tarefas ou comunicados.',
  /* Docs, files and pictures. */
  'Too many picture uploads. Try again later.': 'Muitos envios de imagens. Tente novamente mais tarde.',
  /* An agent renamed. */
  'Give it a name.': 'Dê um nome.',
  /* A webhook's events and its test. */
  'Choose events from the list.': 'Escolha eventos da lista.',
  'Turn the webhook on to send a test.': 'Ative o webhook para enviar um teste.',
  'Too many tests. Try again later.': 'Muitos testes. Tente novamente mais tarde.',
  /* Twenty of a workspace's own — migration 294. */
  'A workspace can have up to 20 webhooks. Delete one you no longer use first.':
    'Um espaço de trabalho pode ter até 20 webhooks. Exclua primeiro um que você não usa mais.',
  /* The receiver's own key, and a Claude Code routine. */
  'The Authorization header must be one line of plain text, up to 1 KB.':
    'O cabeçalho Authorization precisa ser uma linha de texto simples, de até 1 KB.',
  'A routine’s URL is https://api.anthropic.com/v1/claude_code/routines/…/fire.':
    'A URL de uma rotina é https://api.anthropic.com/v1/claude_code/routines/…/fire.',
  'A Claude Code routine needs its token.': 'Uma rotina do Claude Code precisa do token dela.',
  'This agent has no webhook.': 'Este agente não tem webhook.',
  /* A link's address — `docs/specs/docs.md`. */
  'Only a link has an address to change.': 'Só um link tem um endereço para mudar.',
  /* An invitation sent again. */
  'Too many invitations sent today. Try again tomorrow.': 'Muitos convites enviados hoje. Tente novamente amanhã.',
  'Couldn’t send the invitation. Try again.': 'Não foi possível enviar o convite. Tente novamente.',
  'This invitation’s email address isn’t valid. Revoke it and invite again.':
    'O endereço de e-mail deste convite não é válido. Revogue-o e convide de novo.',
  'You can only invite people onto projects you are on.': 'Você só pode convidar pessoas para projetos dos quais você participa.',
  'Use a PNG, JPEG, GIF or WebP image.': 'Use uma imagem PNG, JPEG, GIF ou WebP.',
  'Pick one of the faces.': 'Escolha um dos rostos.',
  'Images can be up to 2 MB.': 'As imagens podem ter até 2 MB.',
  'Only this server’s owners can create workspaces.': 'Só os proprietários deste servidor podem criar espaços de trabalho.',
  'Choose at least one person on this project.': 'Escolha pelo menos uma pessoa deste projeto.',
  'This is too long to send. Make it shorter or split it up.': 'Isso é longo demais para enviar. Encurte ou divida em partes.',
  'This is too long to save. Make it shorter or move part of it into a document.':
    'Isso é longo demais para salvar. Encurte ou mova parte para um documento.',
  'This workspace is full.': 'Este espaço de trabalho está cheio.',
  'Something changed in the meantime. Nothing was deleted. Try again.': 'Algo mudou nesse meio-tempo. Nada foi excluído. Tente novamente.',
  'This workspace is out of storage.': 'Este espaço de trabalho ficou sem armazenamento.',
  'No file': 'Nenhum arquivo.',
  'The display version can be up to 2 MB.': 'A versão de exibição pode ter até 2 MB.',
  'Use a JPEG or WebP image.': 'Use uma imagem JPEG ou WebP.',
  'Only images can have a display version.': 'Só imagens podem ter uma versão de exibição.',
  'Give 1 to 100 file ids, separated by commas.': 'Informe de 1 a 100 ids de arquivo, separados por vírgulas.',
  'This is a document, not an uploaded file. Read it with read_doc.': 'Isto é um documento, não um arquivo enviado. Leia-o com read_doc.',
  'Give a project or a conversation, and 1 to 50 task handles like ACM-41, separated by commas.':
    'Informe um projeto ou uma conversa e de 1 a 50 identificadores de tarefa como ACM-41, separados por vírgulas.',
  'Only a written document can be shared to the web.': 'Só um documento escrito pode ser compartilhado na web.',
  /* An announcement kept as a draft. */
  'A draft has no schedule.': 'Um rascunho não tem agendamento.',
  'Publish it before anyone can reply.': 'Publique antes que alguém possa responder.',
  /* Seen by. */
  'Only a written document says who saw it.': 'Só um documento escrito mostra quem o viu.',
  'A draft isn’t seen by anyone yet.': 'Um rascunho ainda não foi visto por ninguém.',
  /* Who a document is for. */
  'Publish this document to everyone on the project before sharing it to the web.':
    'Publique este documento para todos do projeto antes de compartilhá-lo na web.',
  'Only a written document can be kept to some people.': 'Só um documento escrito pode ficar restrito a algumas pessoas.',
  'Choose people who are on this project.': 'Escolha pessoas que estão neste projeto.',
  /* Who can edit a document. */
  'Only a written document can be kept to some editors.': 'Só um documento escrito pode ficar restrito a alguns editores.',
  'Choose people who can see this document.': 'Escolha pessoas que podem ver este documento.',
  // A list an agent takes.
  'Choose an agent on this project.': 'Escolha um agente deste projeto.',
  /* Whom an agent takes work from. */
  'Choose who can give it work.': 'Escolha quem pode dar trabalho a ele.',
  /* An agent's settings. */
  'Choose up to 100 people.': 'Escolha até 100 pessoas.',
  'Choose a CLI from the list.': 'Escolha uma CLI da lista.',
  'A model’s ID can only have letters, digits, dots, dashes, colons, slashes and underscores.':
    'O ID de um modelo só pode ter letras, dígitos, pontos, hifens, dois-pontos, barras e sublinhados.',
  'Choose how hard it thinks.': 'Escolha o quanto ele pensa.',
  'Choose from 1 to 8 at once.': 'Escolha de 1 a 8 ao mesmo tempo.',
  'Keep the description under 255 characters.': 'Mantenha a descrição com menos de 255 caracteres.',
  'Keep the instructions under 4,000 characters.': 'Mantenha as instruções com menos de 4.000 caracteres.',
  'This agent is running as many tasks as it takes at once. Try again in a moment.':
    'Este agente já está executando o máximo de tarefas ao mesmo tempo. Tente novamente em instantes.',
  'A list that finishes tasks can’t have an agent.': 'Uma lista que conclui tarefas não pode ter um agente.',
  'This link is for another account. Sign in to the account that asked for the change, then confirm.':
    'Este link é de outra conta. Entre na conta que pediu a mudança e depois confirme.',
  'Open this link in a browser and confirm the change there.': 'Abra este link em um navegador e confirme a mudança lá.',
  'Open this link in a browser signed in to the account that asked for the change, and confirm it there.':
    'Abra este link em um navegador conectado à conta que pediu a mudança e confirme lá.',
  'Open this link in a browser and approve the change there.': 'Abra este link em um navegador e aprove a mudança lá.',
  'Open the link from the email and press Confirm.': 'Abra o link do e-mail e clique em Confirmar.',
  'a list is taken only by an agent of its workspace': 'Só um agente deste espaço de trabalho pode assumir uma lista.',
  'Only a written document holds pictures and files.': 'Só um documento escrito contém imagens e arquivos.',
  'Only a written document can be a template.': 'Só um documento escrito pode ser um modelo.',
  // A project's instructions for agents.
  'Only a written document can be the instructions for agents.': 'Só um documento escrito pode ser as instruções para agentes.',
  'Publish this document to everyone on the project first. Agents read only what the whole project can.':
    'Publique este documento para todos do projeto primeiro. Os agentes só leem o que o projeto inteiro pode ler.',
  'Not yours to say what agents read here.': 'Não cabe a você decidir o que os agentes leem aqui.',
  'A project can have up to 20 documents for agents.': 'Um projeto pode ter até 20 documentos para agentes.',
  'Only a written document has a colour and an icon.': 'Só um documento escrito tem cor e ícone.',
  'A folder takes a colour, not an icon.': 'Uma pasta aceita uma cor, não um ícone.',
  'Say which file is to go for good.': 'Diga qual arquivo deve ser excluído permanentemente.',
  'No such template.': 'Esse modelo não existe.',
  'This document isn’t shared.': 'Este documento não está compartilhado.',
  /* A comment on words. */
  'Those words are no longer in the document.': 'Essas palavras não estão mais no documento.',
  'Choose some words to comment on.': 'Escolha algumas palavras para comentar.',
  'Only a comment on words in a document is resolved.': 'Só um comentário sobre palavras de um documento pode ser resolvido.',
  /* Writing a document together. */
  'This document changed since it was read. Read it again, then make the change.':
    'Este documento mudou desde a leitura. Leia-o de novo e depois faça a mudança.',
  'This document is too large to add more. Remove something first.':
    'Este documento é grande demais para receber mais conteúdo. Remova algo primeiro.',
  /* Some words changed in place. */
  'Send a body or edits, not both.': 'Envie um body ou edits, não os dois.',
  'Only a written document’s words can be edited.': 'Só as palavras de um documento escrito podem ser editadas.',
  'This edit_id was used for different edits in the last ten minutes. Give these edits a new edit_id.':
    'Este edit_id foi usado para outras edições nos últimos dez minutos. Dê um novo edit_id a estas edições.',
  /* Writing on what was read. */
  'This task changed after you read it. Read it again and write the description on what it says now.':
    'Esta tarefa mudou depois que você a leu. Leia-a de novo e escreva a descrição sobre o que ela diz agora.',
  'This announcement changed after you read it. Read it again and write the body on what it says now.':
    'Este comunicado mudou depois que você o leu. Leia-o de novo e escreva o corpo sobre o que ele diz agora.',
  'This event changed after you read it. Read it again and write its notes or its people on what it says now.':
    'Este evento mudou depois que você o leu. Leia-o de novo e escreva as notas ou as pessoas sobre o que ele diz agora.',
  'Send the whole set or what to add and take off, not both.': 'Envie o conjunto inteiro ou o que adicionar e remover, não os dois.',
  'Read the document first and send its rev as base_rev.': 'Leia o documento primeiro e envie a rev dele como base_rev.',
  'Couldn’t move it there. Try again.': 'Não foi possível mover para lá. Tente novamente.',
  'No preview for that link.': 'Nenhuma prévia para esse link.',
  /* One person on a task, unless the project says several. */
  'A task in this project can have one assignee. To add more, turn on Several people on a task in the project’s settings.':
    'Uma tarefa neste projeto pode ter um único responsável. Para adicionar mais, ative Várias pessoas em uma tarefa nas configurações do projeto.',
  /* A client older than the server. */
  'Update the server': 'Atualize o servidor.',
  /* The database's own refusals, which `onError` answers as `invalid`
     with the words it raised them with — `109_what_the_audit_found.sql`,
     `116_an_import_speaks_only_for_the_room.sql`. A caller's mistake rather
     than a person's, but a screen shows whatever comes back. */
  'a list from another project': 'Essa lista pertence a outro projeto.',
  'a sprint from another project': 'Esse sprint pertence a outro projeto.',
  'a task from another project': 'Essa tarefa pertence a outro projeto.',
  'a folder from another project': 'Essa pasta pertence a outro projeto.',
  'Say on: true or false.': 'Informe on: true ou false.',
  'Only an agent with a runner can do this.': 'Só um agente com runner pode fazer isso.',
  'Only whoever connected this agent or the owner can change this.': 'Só quem conectou este agente ou o proprietário pode alterar isso.',
  'a copied comment keeps the words it was copied with': 'Um comentário copiado mantém as palavras com que foi copiado.',
  /* A tree that would not be one — migration 353. */
  'not a folder': 'Isso não é uma pasta.',
  'a deleted folder': 'Essa pasta foi excluída.',
  'a folder inside itself': 'Uma pasta não pode ficar dentro de si mesma.',
  'folders nested too deep': 'As pastas vão até quatro níveis, no máximo.',
  'A folder can’t go inside itself or a folder in it.': 'Uma pasta não pode ficar dentro de si mesma nem de uma pasta que ela contém.',
  'Folders go four levels deep at most.': 'As pastas vão até quatro níveis, no máximo.',
  'That isn’t a folder.': 'Isso não é uma pasta.',
  /* A document downloaded. */
  'Ask for format=md or format=html.': 'Peça format=md ou format=html.',
  'This is an uploaded file. Download it as it is.': 'Este é um arquivo enviado. Baixe-o como está.',
  'A link has nothing to download.': 'Um link não tem nada para baixar.',
  'A folder can’t be downloaded.': 'Uma pasta não pode ser baixada.',
  'You’ve downloaded a lot just now. Try again in an hour.': 'Você baixou muita coisa agora há pouco. Tente novamente em uma hora.',
  'Another download is still being made. Try again in a moment.':
    'Outro download ainda está sendo preparado. Tente novamente em instantes.',
  'A folder holds files, not words.': 'Uma pasta contém arquivos, não texto.',
  'a message from another room': 'Essa mensagem pertence a outra conversa.',
  'a comment on something else': 'Esse comentário é sobre outra coisa.',
  'not said yet': 'Uma mensagem não pode ter data no futuro.',
  /* Your own server's first opening, and its mail. */
  'This setup link doesn’t work. Use the link from the server’s log or setup.sh.':
    'Este link de configuração não funciona. Use o link do log do servidor ou do setup.sh.',
  'This server already has an owner. Sign in.': 'Este servidor já tem um proprietário. Entre.',
  'Fill in every field.': 'Preencha todos os campos.',
  'Enter an email address to send it to.': 'Digite um endereço de e-mail para onde enviar.',
  'Enter your name, your email and a password of at least 12 characters.':
    'Digite seu nome, seu e-mail e uma senha de pelo menos 12 caracteres.',
  'This server is set up for another email. Use the one in OWNER_EMAIL.':
    'Este servidor está configurado para outro e-mail. Use o que está em OWNER_EMAIL.',
  'That’s the development account. Use your own email.': 'Essa é a conta de desenvolvimento. Use o seu próprio e-mail.',
  'Write the sender as tuff@example.com or Tuff <tuff@example.com>.':
    'Escreva o remetente como tuff@example.com ou Tuff <tuff@example.com>.',
  'That isn’t a Resend API key.': 'Isso não é uma chave de API do Resend.',
  'Write the server as smtp.example.com, without smtp:// or a port.': 'Escreva o servidor como smtp.example.com, sem smtp:// nem porta.',
  'Use port 465, 587, 25 or 2525.': 'Use a porta 465, 587, 25 ou 2525.',
  'Without TLS, Tuff only sends through a server on this machine or its own network, with no user or password.':
    'Sem TLS, o Tuff só envia por um servidor nesta máquina ou na rede dela, sem usuário nem senha.',
  'Mail is set by the server’s environment. Change SMTP_URL or RESEND_API_KEY there.':
    'O e-mail é definido pelo ambiente do servidor. Mude SMTP_URL ou RESEND_API_KEY lá.',
  'Enter the password. It’s asked again when the server or the user changes.':
    'Digite a senha. Ela é pedida de novo quando o servidor ou o usuário muda.',
  'Enter the API key.': 'Digite a chave de API.',
  'Couldn’t find that server. Check its name.': 'Não foi possível encontrar esse servidor. Verifique o nome.',
  'That server is on a private network. Tuff sends only to public mail servers unless SMTP_ALLOW_PRIVATE=1 is set on the server.':
    'Esse servidor está em uma rede privada. O Tuff só envia para servidores de e-mail públicos, a menos que SMTP_ALLOW_PRIVATE=1 esteja definido no servidor.',
  'Not allowed.': 'Não permitido.',
  /* Read only, and a project's AI budget. */
  'Only whoever connected this agent can give it full access.': 'Só quem conectou este agente pode dar acesso total a ele.',
  'This connection can only read. Whoever connected it can give it full access.':
    'Esta conexão só pode ler. Quem a conectou pode dar acesso total a ela.',
  'A session can’t start with “run:”. Those lines are written by the runner.':
    'Uma sessão não pode começar com “run:”. Essas linhas são escritas pelo runner.',
  'One report can say at most 1,000,000,000 tokens and $10,000.': 'Um relatório pode informar no máximo 1.000.000.000 tokens e US$ 10.000.',
  'Give tokens, dollars or both, or null to take the budget off.': 'Informe tokens, dólares ou ambos, ou null para remover o orçamento.',
  /* An agent's memory, and a message that restarts a run. */
  'Only an agent keeps a memory, through its own token.': 'Só um agente guarda uma memória, pelo próprio token.',
  'Say what to remember.': 'Diga o que lembrar.',
  'Only someone who can stop this agent here can restart it.': 'Só quem pode parar este agente aqui pode reiniciá-lo.',
}

/** Messages with something in them — a number, a name — matched whole. */
/* Each refusal of `applyEdits`, with its `Edit N: ` when it has one. */
const edit = (m: RegExpExecArray) => (m[1] ? `Modification ${m[1]} : ` : '')
const EDIT_REFUSALS: [RegExp, (m: RegExpExecArray) => string][] = [
  [/^(?:Edit (\d+): )?old is empty: give the words to replace\.$/, (m) => `${edit(m)}old est vide : donnez les mots à remplacer.`],
  [
    /^(?:Edit (\d+): )?old and new are at most (\d+) characters each\. For more, write the whole body\.$/,
    (m) => `${edit(m)}old et new font au plus ${m[2]} caractères chacun. Pour davantage, écrivez le contenu entier.`,
  ],
  [
    /^(?:Edit (\d+): )?(".*") runs across more than one paragraph, heading, list item or cell\. Change one block at a time: an edit for each, or the whole body\.$/s,
    (m) =>
      `${edit(m)}${m[2]} s’étend sur plus d’un paragraphe, titre, élément de liste ou cellule. Modifiez un bloc à la fois : une modification pour chacun, ou le contenu entier.`,
  ],
  [
    /^(?:Edit (\d+): )?(".*") is not in the body\. old is matched against the words as they read, exactly — spaces and capitals included, without Markdown \(no \*\*, backticks, # or link addresses\)\. Read it again and copy the words\.$/s,
    (m) =>
      `${edit(m)}${m[2]} ne figure pas dans le contenu. old est comparé aux mots tels qu’ils se lisent, exactement — espaces et majuscules compris, sans Markdown (ni **, ni accents graves, ni #, ni adresses de liens). Relisez-le et copiez les mots.`,
  ],
  [
    /^(?:Edit (\d+): )?(".*") is in the body (\d+) times\. Give more of the words around it so it is found once, or pass all: true to replace every one\.$/s,
    (m) =>
      `${edit(m)}${m[2]} figure ${m[3]} fois dans le contenu. Donnez davantage de mots autour pour qu’il soit trouvé une seule fois, ou passez all: true pour tous les remplacer.`,
  ],
  [
    /^(?:Edit (\d+): )?This would replace (\d+) places; one call replaces at most (\d+)\.$/,
    (m) => `${edit(m)}Cela remplacerait ${m[2]} endroits ; un appel en remplace au plus ${m[3]}.`,
  ],
  [
    /^This would make the body too large to save\. Change fewer places, or with fewer words\.$/,
    () => 'Le contenu deviendrait trop volumineux pour être enregistré. Modifiez moins d’endroits, ou avec moins de mots.',
  ],
  [
    /^Two of the places cut into the same mention or task\. Give the words around each so they are found apart\.$/,
    () => 'Deux des endroits coupent la même mention ou tâche. Donnez les mots autour de chacun pour qu’ils soient trouvés séparément.',
  ],
  [/^At most (\d+) edits at once\.$/, (m) => `Au plus ${m[1]} modifications à la fois.`],
]

/* The Portuguese, keyed the same way. */
const EDIT_REFUSALS_PT: [RegExp, (m: RegExpExecArray) => string][] = [
  [
    /^(?:Edit (\d+): )?old is empty: give the words to replace\.$/,
    (m) => `${m[1] ? `Edição ${m[1]}: ` : ''}old está vazio: informe as palavras a substituir.`,
  ],
  [
    /^(?:Edit (\d+): )?old and new are at most (\d+) characters each\. For more, write the whole body\.$/,
    (m) => `${m[1] ? `Edição ${m[1]}: ` : ''}old e new têm no máximo ${m[2]} caracteres cada. Para mais, escreva o corpo inteiro.`,
  ],
  [
    /^(?:Edit (\d+): )?(".*") runs across more than one paragraph, heading, list item or cell\. Change one block at a time: an edit for each, or the whole body\.$/s,
    (m) =>
      `${m[1] ? `Edição ${m[1]}: ` : ''}${m[2]} se estende por mais de um parágrafo, título, item de lista ou célula. Mude um bloco de cada vez: uma edição para cada um, ou o corpo inteiro.`,
  ],
  [
    /^(?:Edit (\d+): )?(".*") is not in the body\. old is matched against the words as they read, exactly — spaces and capitals included, without Markdown \(no \*\*, backticks, # or link addresses\)\. Read it again and copy the words\.$/s,
    (m) =>
      `${m[1] ? `Edição ${m[1]}: ` : ''}${m[2]} não está no corpo. old é comparado com as palavras como elas se leem, exatamente — incluindo espaços e maiúsculas, sem Markdown (sem **, crases, # nem endereços de links). Leia de novo e copie as palavras.`,
  ],
  [
    /^(?:Edit (\d+): )?(".*") is in the body (\d+) times\. Give more of the words around it so it is found once, or pass all: true to replace every one\.$/s,
    (m) =>
      `${m[1] ? `Edição ${m[1]}: ` : ''}${m[2]} aparece ${m[3]} vezes no corpo. Inclua mais palavras ao redor para que seja encontrado uma única vez, ou passe all: true para substituir todos.`,
  ],
  [
    /^(?:Edit (\d+): )?This would replace (\d+) places; one call replaces at most (\d+)\.$/,
    (m) => `${m[1] ? `Edição ${m[1]}: ` : ''}Isso substituiria ${m[2]} trechos; uma chamada substitui no máximo ${m[3]}.`,
  ],
  [
    /^This would make the body too large to save\. Change fewer places, or with fewer words\.$/,
    () => 'O corpo ficaria grande demais para salvar. Mude menos trechos, ou com menos palavras.',
  ],
  [
    /^Two of the places cut into the same mention or task\. Give the words around each so they are found apart\.$/,
    () =>
      'Dois dos trechos cortam a mesma menção ou tarefa. Inclua as palavras ao redor de cada um para que sejam encontrados separadamente.',
  ],
  [/^At most (\d+) edits at once\.$/, (m) => `No máximo ${m[1]} edições de uma vez.`],
]

export const ERRORS_FR_LIKE: [RegExp, (m: RegExpExecArray) => string][] = [
  /* `files.ts`: the ceiling on one file, in megabytes. */
  [
    /^That file is too big\. Files can be up to (.+) MB\.$/,
    (m) => `Ce fichier est trop volumineux. Les fichiers ne doivent pas dépasser ${m[1]!.replace('.', ',')} Mo.`,
  ],
  /* `tokens.ts`: how many live tokens a person may hold (`MAX_LIVE_TOKENS`). */
  [
    /^You can have (\d+) tokens at a time\. Revoke one you don’t use to make another\.$/,
    (m) => `Vous pouvez avoir ${m[1]} jetons à la fois. Révoquez-en un que vous n’utilisez pas pour en créer un autre.`,
  ],
  /* `tasks.ts` and `labels.ts`: how many lists and labels a project may hold (`LISTS_A_PROJECT`, `LABELS_A_PROJECT`). */
  [
    /^A project can have up to (\d+) lists\. Remove one you don’t use to add another\.$/,
    (m) => `Un projet peut avoir jusqu’à ${m[1]} listes. Supprimez-en une que vous n’utilisez pas pour en ajouter une autre.`,
  ],
  [
    /^A project can have up to (\d+) labels\. Remove one you don’t use to add another\.$/,
    (m) => `Un projet peut avoir jusqu’à ${m[1]} étiquettes. Supprimez-en une que vous n’utilisez pas pour en ajouter une autre.`,
  ],
  /* `overview.ts`: how many copies of a project a token may make in an hour (`COPIES_A_TOKEN_AN_HOUR`). */
  [
    /^A connected tool can copy (\d+) projects an hour\. Try again later\.$/,
    (m) => `Un outil connecté peut copier ${m[1]} projets par heure. Réessayez plus tard.`,
  ],
  /* `memory.ts`: an agent's memory at its ceiling, and one line past its own (`AGENT_MEMORY_MOST`, `AGENT_MEMORY_NOTE_MOST`). */
  [
    /^Your memory is full: it holds up to ([\d,]+) characters\. Rewrite it shorter with update_doc, keeping what still matters, then remember again\.$/,
    (m) =>
      `Votre mémoire est pleine : elle contient au plus ${m[1]!.replace(/,/g, '\u202f')} caractères. Réécrivez-la plus courte avec update_doc, en gardant ce qui compte encore, puis retenez à nouveau.`,
  ],
  [/^Keep one line under ([\d,]+) characters\.$/, (m) => `Tenez-vous à une ligne de moins de ${m[1]!.replace(/,/g, '\u202f')} caractères.`],
  /* `waysIn.ts`: a server's own provider that could not be read, by its name (`OIDC_NAME`). */
  [/^Couldn’t reach (.+)\. Try again later\.$/, (m) => `Impossible de joindre ${m[1]}. Réessayez plus tard.`],
  /* `intake.ts`: an agent that takes work from chosen people, by its connector's name and how many more. */
  [
    /^This agent takes work only from (.+) and (\d+) others?\.$/,
    (m) => `Cet agent n’accepte du travail que de ${m[1]} et ${m[2] === '1' ? 'd’une autre personne' : `de ${m[2]} autres personnes`}.`,
  ],
  /* `intake.ts`: an agent that takes work from its connector alone, by its connector's name. */
  [/^This agent takes work only from (.+)\.$/, (m) => `Cet agent n’accepte du travail que de ${m[1]}.`],
  /* `mcp/edits.ts`: an edit refused, its words quoted as the caller sent them, after `Edit N: ` when there are several. */
  ...EDIT_REFUSALS,
  /* `files.ts`: an edit refused once the document moved past the revision read. */
  [
    /^(.*) The document changed since it was read: read it again\.$/s,
    (m) => `${frenchError(m[1]!)} Le document a changé depuis sa lecture : relisez-le.`,
  ],
]

/* The Portuguese, keyed the same way. */
export const ERRORS_PT_LIKE: [RegExp, (m: RegExpExecArray) => string][] = [
  /* `files.ts`: the ceiling on one file, in megabytes. */
  [
    /^That file is too big\. Files can be up to (.+) MB\.$/,
    (m) => `Esse arquivo é grande demais. Os arquivos podem ter até ${m[1]!.replace('.', ',')} MB.`,
  ],
  /* `tokens.ts`: how many live tokens a person may hold (`MAX_LIVE_TOKENS`). */
  [
    /^You can have (\d+) tokens at a time\. Revoke one you don’t use to make another\.$/,
    (m) => `Você pode ter ${m[1]} tokens ao mesmo tempo. Revogue um que você não usa para criar outro.`,
  ],
  /* `tasks.ts` and `labels.ts`: how many lists and labels a project may hold (`LISTS_A_PROJECT`, `LABELS_A_PROJECT`). */
  [
    /^A project can have up to (\d+) lists\. Remove one you don’t use to add another\.$/,
    (m) => `Um projeto pode ter até ${m[1]} listas. Remova uma que você não usa para adicionar outra.`,
  ],
  [
    /^A project can have up to (\d+) labels\. Remove one you don’t use to add another\.$/,
    (m) => `Um projeto pode ter até ${m[1]} etiquetas. Remova uma que você não usa para adicionar outra.`,
  ],
  /* `overview.ts`: how many copies of a project a token may make in an hour (`COPIES_A_TOKEN_AN_HOUR`). */
  [
    /^A connected tool can copy (\d+) projects an hour\. Try again later\.$/,
    (m) => `Uma ferramenta conectada pode copiar ${m[1]} projetos por hora. Tente novamente mais tarde.`,
  ],
  /* `memory.ts`: an agent's memory at its ceiling, and one line past its own (`AGENT_MEMORY_MOST`, `AGENT_MEMORY_NOTE_MOST`). */
  [
    /^Your memory is full: it holds up to ([\d,]+) characters\. Rewrite it shorter with update_doc, keeping what still matters, then remember again\.$/,
    (m) =>
      `Sua memória está cheia: ela comporta até ${m[1]!.replace(/,/g, '.')} caracteres. Reescreva-a mais curta com update_doc, mantendo o que ainda importa, e depois lembre de novo.`,
  ],
  [/^Keep one line under ([\d,]+) characters\.$/, (m) => `Mantenha cada linha com menos de ${m[1]!.replace(/,/g, '.')} caracteres.`],
  /* `waysIn.ts`: a server's own provider that could not be read, by its name (`OIDC_NAME`). */
  [/^Couldn’t reach (.+)\. Try again later\.$/, (m) => `Não foi possível acessar ${m[1]}. Tente novamente mais tarde.`],
  /* `intake.ts`: an agent that takes work from chosen people, by its connector's name and how many more. */
  [
    /^This agent takes work only from (.+) and (\d+) others?\.$/,
    (m) => `Este agente só aceita trabalho de ${m[1]} e ${m[2] === '1' ? 'de mais uma pessoa' : `de mais ${m[2]} pessoas`}.`,
  ],
  /* `intake.ts`: an agent that takes work from its connector alone, by its connector's name. */
  [/^This agent takes work only from (.+)\.$/, (m) => `Este agente só aceita trabalho de ${m[1]}.`],
  /* `mcp/edits.ts`: an edit refused, its words quoted as the caller sent them, after `Edit N: ` when there are several. */
  ...EDIT_REFUSALS_PT,
  /* `files.ts`: an edit refused once the document moved past the revision read. */
  [
    /^(.*) The document changed since it was read: read it again\.$/s,
    (m) => `${portugueseError(m[1]!)} O documento mudou desde a leitura: leia-o de novo.`,
  ],
]

/* And the edition's own routes' (`edition.errorsFr`); on your own server,
   none. Read on each call,
   not at load: the edition imports routes that import this file. */
export function frenchError(message: string): string {
  const exact = ERRORS_FR[message] ?? edition.errorsFr[message]
  if (exact) return exact
  for (const [pattern, write] of [...ERRORS_FR_LIKE, ...edition.errorsFrLike]) {
    const m = pattern.exec(message)
    if (m) return write(m)
  }
  return message
}

/* The same in Portuguese; the edition's own as `edition.errorsPt`. */
export function portugueseError(message: string): string {
  const exact = ERRORS_PT[message] ?? edition.errorsPt[message]
  if (exact) return exact
  for (const [pattern, write] of [...ERRORS_PT_LIKE, ...edition.errorsPtLike]) {
    const m = pattern.exec(message)
    if (m) return write(m)
  }
  return message
}

/**
 * The error tables of every language since Portuguese, a file each under
 * `errors/` — `docs/specs/languages.md`. French and Portuguese are the
 * tables above, kept where they were written. A language not here answers
 * in English; one here has every key `ERRORS_FR` has
 * (`server/test/languages.test.ts`).
 */
export const ERRORS: Partial<Record<Tongue, ErrorWords>> = {
  es: ERRORS_ES,
  it: ERRORS_IT,
  ru: ERRORS_RU,
  uk: ERRORS_UK,
  tr: ERRORS_TR,
  id: ERRORS_ID,
  ko: ERRORS_KO,
  'zh-CN': ERRORS_ZH_CN,
  'zh-TW': ERRORS_ZH_TW,
  hy: ERRORS_HY,
  pl: ERRORS_PL,
  hi: ERRORS_HI,
  ja: ERRORS_JA,
}

/** An error's message in a language: the English as it is, or looked up by it. */
export function errorIn(message: string, language: Tongue): string {
  if (language === 'fr') return frenchError(message)
  if (language === 'pt') return portugueseError(message)
  const core = ERRORS[language]
  if (!core) return message
  /* And the edition's own routes' — `edition.errors`. */
  const own = edition.errors[language]
  const exact = core.exact[message] ?? own?.exact[message]
  if (exact) return exact
  for (const [pattern, write] of [...core.like, ...(own?.like ?? [])]) {
    const m = pattern.exec(message)
    if (m) return write(m, (inner) => errorIn(inner, language))
  }
  return message
}

/**
 * The language a browser asks for first, by its `q` — `fr-CA;q=0.9` is
 * French — or '' when it says nothing.
 */
export function firstLanguage(header: string): string {
  let best = ''
  let at = -1
  for (const part of header.split(',')) {
    const [tag, ...params] = part.trim().split(';')
    if (!tag || tag === '*') continue
    const q = Number(
      params
        .find((p) => p.trim().startsWith('q='))
        ?.trim()
        .slice(2) ?? '1',
    )
    if (Number.isFinite(q) && q > at) {
      best = tag.slice(0, 2).toLowerCase()
      at = q
    }
  }
  return best
}

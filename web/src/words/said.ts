import { say } from '../data/words.js'

/** What an activity event says — `data/said.ts`, for the feed and a task's history. */

/** The same words whatever the thing is called — English does not agree. */
const both = (s: string): readonly [string, string] => [s, s]

/**
 * What somebody did, by the action's own name, with what it was done to
 * coming straight after: "Sam commented on Fix the login", "Sam a commenté
 * Fix the login". Each French line is written so that the object can follow
 * the verb, which is where the screen puts it.
 */
export const DONE = say<Record<string, string>>('said', 'DONE', {
  'project.create': 'created the project',
  'project.copy': 'created the project as a copy',
  'project.import': 'imported the project from another tool',
  'cycle.create': 'added a sprint',
  'project.update': 'changed the project',
  'project.icon': 'updated the project’s picture',
  'project.icon.remove': 'removed the project’s picture',
  'project.archive': 'archived the project',
  'project.unarchive': 'unarchived the project',
  'project.github': 'linked a GitHub repository to the project',
  'project.forge': 'connected the project to a GitLab or Gitea repository',
  'project.forge.remove': 'disconnected the project’s GitLab or Gitea repository',
  'project.ai_budget': 'changed the project’s AI budget',
  'github.install': 'connected GitHub',
  'project.slack': 'chose the project’s Slack channel',
  'project.feedback.on': 'turned on the project’s feedback page',
  'project.feedback.off': 'turned off the project’s feedback page',
  'project.public.on': 'shared the project’s board to the web',
  'project.public.off': 'stopped sharing the project’s board',
  'project.public.password': 'changed the password of the project’s shared board',
  'project.slack.stop': 'stopped posting the project to Slack',
  'slack.connect': 'connected Slack',
  'slack.disconnect': 'disconnected Slack',
  /* Work brought across from another product. */
  'import.start': 'started an import',
  'import.stop': 'stopped an import',
  'import.end': 'finished an import',
  'project.member.add': 'added someone to the project',
  'project.member.remove': 'removed someone from the project',
  'project.leave': 'left the project',
  'project.member.rights': 'changed someone’s permissions',
  'task.create': 'created',
  'task.update': 'changed',
  'task.delete': 'deleted',
  /* A copy, and the original it came from. */
  'task.copy': 'copied',
  'task.copied': 'copied',
  /* The next one of a series, made when the last was done. */
  'task.repeat': 'made the next one of',
  'task.comment': 'commented on',
  /* Approve & merge on the task. */
  'task.merge': 'merged a pull request of',
  'task.comment.edit': 'edited a comment on',
  'task.comment.delete': 'deleted a comment on',
  /* Undo, after a delete. */
  'task.comment.restore': 'restored a comment on',
  /* An event. */
  'event.create': 'added the event',
  'event.update': 'changed the event',
  'event.delete': 'deleted the event',
  'event.restore': 'restored the event',
  'post.create': 'announced',
  'post.update': 'edited',
  'post.delete': 'deleted',
  'post.restore': 'restored',
  'post.comment': 'replied to',
  'post.comment.edit': 'edited a reply to',
  'post.comment.delete': 'deleted a reply to',
  'post.comment.restore': 'restored a reply to',
  'file.create': 'wrote',
  'file.upload': 'uploaded',
  'file.update': 'edited',
  'file.public': 'shared to the web',
  'file.private': 'stopped sharing to the web',
  /* Saved as a template, and taken back. */
  'file.template': 'saved as a template',
  'file.untemplate': 'stopped using as a template',
  /* The project's instructions for agents. */
  'file.for_agents': 'marked for agents',
  'file.not_for_agents': 'stopped marking for agents',
  /* Published, and who it is for changed. */
  'file.publish': 'published',
  'file.access': 'changed who can see',
  /* Who may change it. */
  'file.editors': 'changed who can edit',
  'file.delete': 'deleted',
  /* Undo, after a delete. */
  'file.restore': 'restored',
  /* For good, from Recently Deleted. */
  'file.purge': 'deleted forever',
  'file.comment': 'commented on',
  'file.comment.edit': 'edited a comment on',
  'file.comment.delete': 'deleted a comment on',
  'file.comment.restore': 'restored a comment on',
  'conversation.create': 'created the channel',
  'conversation.delete': 'deleted the channel',
  'conversation.restore': 'restored the channel',
  'conversation.rename': 'renamed the channel',
  'conversation.members': 'changed the members of',
  'conversation.import': 'imported Slack history into',
  'list.progress': 'updated a list’s progress',
  'list.delete': 'deleted a list',
  /* Who takes a list's new tasks. */
  'list.agent': 'changed which agent takes a list’s new tasks',
  'task.import': 'imported tasks from a spreadsheet',
  /* Stop pressed on an agent's run. */
  'agent.run_stopped': 'stopped an agent working on',
  /* And on the work of an agent without a runner — the same words. */
  'agent.work_stopped': 'stopped an agent working on',
  /* Pause and Continue on a run. */
  'agent.run_paused': 'paused an agent working on',
  'agent.run_continued': 'let an agent continue on',
  'time.log': 'logged time',
  'time.remove': 'removed logged time',
  'time.edit': 'changed logged time',
  'people.role': 'changed someone’s role',
  'people.rights': 'changed what someone can create',
  'people.remove': 'removed someone',
  'people.leave': 'left the workspace',
  'conversation.leave': 'left the channel',
})

/** The verb, where one action is several things — `task.update` above all. */
export const VERBS = say('said', 'VERBS', {
  moved: 'moved',
  assigned: 'assigned',
  /* "a retiré l’attribution de Fix the login à Sam": the task in the
     middle, where French has it. */
  unassigned: 'unassigned',
  setDue: 'set the due date on',
  clearedDue: 'cleared the due date on',
  /* The start, and both at once — a bar moved on the timeline. */
  setStart: 'set the start date on',
  clearedStart: 'cleared the start date on',
  setDates: 'changed the dates of',
  prioritised: 'prioritised',
  unprioritised: 'removed the priority from',
  renamed: 'renamed',
  finished: 'finished',
  reopened: 'reopened',
  scheduled: 'scheduled',
  wroteBody: 'edited the description of',
  reordered: 'reordered',
  setRepeat: 'set a repeat on',
  clearedRepeat: 'stopped repeating',
  labelled: 'labelled',
  unlabelled: 'removed the labels from',
  loggedTimeOn: 'logged time on',
  removedTimeFrom: 'removed time from',
  changedTimeOn: 'changed time on',
  changedEventLink: 'changed the link of the event',
  movedEvent: 'moved the event',
  renamedProject: 'renamed the project',
  changedTools: 'changed the project’s tools',
  reorderedTools: 'reordered the project’s tools',
  wroteProjectBody: 'wrote the project description',
  clearedProjectBody: 'cleared the project description',
  /* Several people on a task, or one. */
  severalOn: 'allowed several people on a task',
  severalOff: 'limited tasks to one assignee',
  /* A project's home turned on or off. */
  homeOn: 'turned on the project home',
  homeOff: 'turned off the project home',
  /* The day the project's week starts on, or its weekend. */
  changedWeek: 'changed the project’s week',
  /* An earlier version put back. */
  restoredVersion: 'restored an earlier version of',
  /* A folder made in Files. */
  madeFolder: 'made the folder',
})

/**
 * The verb beside the thing itself, where nothing follows it. French puts
 * the pronoun before the verb and agrees with it — `l’a créée` for a task
 * or an announcement, `l’a créé` for a document — so each line is a pair:
 * what it says of a masculine thing, then of a feminine one.
 */
export const ALONE = say<Record<string, readonly [string, string]>>('said', 'ALONE', {
  'task.create': both('created it'),
  'task.update': both('changed it'),
  'task.delete': both('deleted it'),
  'task.copy': both('made it as a copy'),
  'task.copied': both('copied it'),
  'task.repeat': both('made it as the next one'),
  setRepeat: both('set it to repeat'),
  clearedRepeat: both('stopped it repeating'),
  'post.delete': both('deleted it'),
  'post.restore': both('restored it'),
  'file.delete': both('deleted it'),
  'file.restore': both('restored it'),
  'file.purge': both('deleted it forever'),
  restoredVersion: both('restored an earlier version'),
  madeFolder: both('made it'),
  moved: both('moved it'),
  assigned: both('assigned it'),
  unassigned: both('unassigned it'),
  setDue: both('set its due date'),
  setStart: both('set its start date'),
  clearedStart: both('cleared its start date'),
  setDates: both('changed its dates'),
  prioritised: both('prioritised it'),
  renamed: both('renamed it'),
  finished: both('finished it'),
  reopened: both('reopened it'),
  scheduled: both('scheduled it'),
  reordered: both('reordered it'),
  labelled: both('labelled it'),
  'post.update': both('edited it'),
  'file.update': both('edited it'),
  'post.create': both('announced it'),
  'file.create': both('wrote it'),
  'file.upload': both('uploaded it'),
  wroteBody: both('edited its description'),
  'task.comment': both('commented on it'),
  'task.merge': both('merged its pull request'),
  'file.comment': both('commented on it'),
  'task.comment.edit': both('edited a comment on it'),
  'file.comment.edit': both('edited a comment on it'),
  'task.comment.delete': both('deleted a comment on it'),
  'file.comment.delete': both('deleted a comment on it'),
  'task.comment.restore': both('restored a comment on it'),
  'file.comment.restore': both('restored a comment on it'),
  'post.comment': both('replied to it'),
  'post.comment.edit': both('edited a reply to it'),
  'post.comment.delete': both('deleted a reply to it'),
  'post.comment.restore': both('restored a reply to it'),
  clearedDue: both('cleared its due date'),
  unprioritised: both('removed its priority'),
  unlabelled: both('removed its labels'),
  loggedTimeOn: both('logged time on it'),
  removedTimeFrom: both('removed time from it'),
  changedTimeOn: both('changed time on it'),
})

/** The rest of the sentence: what was changed, and to what. */
export const DETAIL = say('said', 'DETAIL', {
  movedTo: (to: string) => `to ${to}`,
  /* A copy names the other task by its handle, or the other project as
     "another project" to whoever is not on it. */
  copiedFrom: (from: string) => `from ${from}`,
  copiedTo: (to: string) => `to ${to}`,
  /* A task put under another, or out from under it, by its handle. */
  under: (parent: string) => `under ${parent}`,
  outOf: (parent: string) => `out of ${parent}`,
  repeatedFrom: (from: string) => `after ${from}`,
  /* A pull request merged from a task, and the branch it went into. */
  pullInto: (n: number, base: string) => `#${n} into ${base}`,
  dueFor: (day: string) => `due ${day}`,
  anotherProject: 'another project',
  movedFromTo: (to: string, from: string) => `to ${to}, from ${from}`,
  givenTo: (who: string) => `to ${who}`,
  takenOff: (who: string) => `from ${who}`,
  dueOn: (day: string) => `to ${day}`,
  priorityAs: (p: string) => `as ${p}`,
  between: (from: string, to: string) => `${from} – ${to}`,
  startsOn: (from: string) => from,
  until: (to: string) => `until ${to}`,
  taskWas: (was: string) => `from “${was}”`,
  /* Only ever about a task, which is feminine. */
  taskRenamed: 'renamed',
  renamedTo: (to: string, was: string) => `to “${to}”, from “${was}”`,
  renamedToOnly: (to: string) => `to “${to}”`,
  andDescription: 'and the description',
  andClearedDescription: 'and cleared the description',
  labelledAs: (names: string) => `as ${names}`,
  toolsTo: (names: string) => `to ${names}`,
  spent: (hours: string) => hours,
  /* A changed entry, what it was. */
  wasSpent: (hours: string) => `was ${hours}`,
  roleTo: (role: string) => `to ${role}`,
})

/** When, and who did it. */
export const SAID = say('said', 'SAID', {
  today: 'Today',
  yesterday: 'Yesterday',
  /** "Today at 11:30", "12 Oct at 14:05". */
  dayAt: (day: string, clock: string) => `${day} at ${clock}`,
  /** Under a line of a task's history: "Today 11:30". */
  stamp: (day: string, clock: string) => `${day} ${clock}`,
  /** A person's own action, told from one an AI agent took for them with
      their token — Claude, ChatGPT, Cursor. Linear and Notion say "via"
      and the app's name; the name is not kept, so this says what kind. */
  viaAgent: 'via AI agent',
  /** Beside an agent's own name, as Slack puts APP beside an app's: what it
      wrote is an agent's, and "via" anything would say it twice. */
  agent: 'Agent',
  /** A change GitHub caused, made as the person who linked the repository. */
  viaGithub: 'via GitHub',
  viaGitlab: 'via GitLab',
  viaGitea: 'via Gitea',
  imported: 'imported',
  /** Whether a thing — task, post, file — is feminine, for `ALONE`'s pairs. English does not agree. */
  feminine: (_thing: string): boolean => false,
})

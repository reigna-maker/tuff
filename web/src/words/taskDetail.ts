import { one, say } from '../data/words.js'

/** A task's own screen — `ui/TaskDetail.tsx`. A task is feminine. */
export const TASK_DETAIL = say('taskDetail', 'TASK_DETAIL', {
  agentWorking: (who: string) => `${who} is working on it`,
  /* An agent given it while it was still being written waits for it to be
     quiet. */
  agentStarts: (who: string) => `${who} starts soon`,
  agentStartsWhy: (who: string) => `${who} starts once the task hasn’t changed for a minute.`,
  backToTasks: 'Back to Tasks',
  notFound: 'Can’t find this task. It may have been deleted, or it’s in a project you’re not a member of.',
  couldNotCopy: 'Couldn’t copy. Try again.',
  more: 'More',
  /* The task as a prompt for an agent. */
  viewAsPrompt: 'View as prompt',
  promptTitle: (handle: string) => `${handle} as a prompt`,
  promptCopy: 'Copy',
  promptCopied: 'Copied',
  promptFailed: 'Couldn’t load the prompt. Close this and try again.',
  copyLink: 'Copy link',
  linkCopied: 'Link copied',
  exportPdf: 'Export PDF',
  /* A copy in a project. */
  copyToProject: 'Copy to project…',
  copyTitle: (handle: string) => `Copy ${handle} to a project`,
  copyThisProject: 'This project',
  copyNowhere: 'There’s no project you can add tasks to.',
  copyPick: 'Choose a project to see what the copy will be.',
  copyHere: 'A copy with its own number, beside the original.',
  copyThere: (p: string) => `A copy in ${p}, with its own number. The original stays where it is.`,
  copyList: (l: string) => `Goes to ${l}.`,
  copyParts: (n: number) => (n === 1 ? '1 subtask is copied, done or not as it is.' : `${n} subtasks are copied, done or not as they are.`),
  copyFiles: (n: number) => (n === 1 ? '1 file in the description is copied.' : `${n} files in the description are copied.`),
  copyLabels: (names: string) => `Labels left off: ${names}.`,
  copyUnassigned: (names: string, p: string) => `Not assigned to ${names}. They aren’t on ${p}.`,
  copyNotCarried: 'Comments, history, time and the sprint stay with the original.',
  /* With "Copy the comments too" on. */
  copyNotCarriedButComments: 'History, time and the sprint stay with the original.',
  copyComments: 'Copy the comments too',
  copyCommentsGo: (n: number) =>
    n === 1
      ? '1 comment is copied, under its author’s name. No one is notified.'
      : `${n} comments are copied, under their authors’ names. No one is notified.`,
  copyCommentFiles: (n: number) => (n === 1 ? '1 file in the comments is copied.' : `${n} files in the comments are copied.`),
  copyTooManyComments: 'Too many comments to copy. Copy the task without them.',
  /* Words somebody other than their author changed last stay behind. */
  copyCommentsEdited: (n: number) =>
    n === 1 ? '1 comment edited by someone else stays with the original.' : `${n} comments edited by someone else stay with the original.`,
  /* Its repeat goes with it, not its schedule. */
  copyRepeats: 'It repeats like the original. If the copy replaces it, set the original to “Doesn’t repeat”, or both will keep repeating.',
  copyRepeatTime: 'The schedule stays with the original. Set it again on the copy.',
  copyRepeatDropped: (l: string) => `It arrives done in ${l}, so it won’t repeat.`,
  copyGithubTo: (p: string) => `It becomes an issue in ${p}’s GitHub repository.`,
  copy: 'Copy',
  copying: 'Copying…',
  couldntCopy: 'Couldn’t copy the task. Try again.',
  /* The facts at the head of the PDF. */
  done: 'Done',
  assignedTo: (who: string) => `Assigned to ${who}`,
  dueOn: (day: string) => `Due ${day}`,
  noList: 'No list',
  noOne: 'No one',
  nLabels: (n: number) => (one(n) ? `${n} label` : `${n} labels`),
  /* No priority — a priority is feminine. */
  noPriority: 'None',
  dueDateOf: (title: string) => `Due date of ${title}`,
  startDateOf: (title: string) => `Start date of ${title}`,
  noHistory: 'No history yet',
  seeMoreInActivity: 'See more in Activity',
  /* No time logged — a time is masculine. */
  noTime: 'None',
  removeHours: (hours: string) => `Remove ${hours}`,
  dayOfTheTime: 'Date the time was spent',
  /* Changing your own entry. */
  changeHours: (hours: string) => `Change ${hours}`,
  addNote: 'Add a note',
  noteOfTheTime: 'Note',
  /* What AI tools reported spending on it. */
  aiUsage: 'AI usage',
  tokens: (n: string) => `${n} tokens`,
  removeSpend: (what: string) => `Remove ${what}`,
  /* What the pickers on the new sub-task's form name it after: "Priority
     of the new sub-task", "Priorité de la nouvelle sous-tâche". */
  theNewSubTask: 'the new sub-task',
  triageHead: 'In Triage',
  triageWaits: 'Nobody has accepted this yet.',
  triageMarkAs: 'Mark as duplicate',
  triageAccept: 'Accept',
  triageDeclined: 'Declined in Triage.',
  triageDeclinedBecause: (why: string) => `Declined in Triage: ${why}`,
  triageCanceled: 'Canceled',
  triageNotSaid: 'Moved, but the comment couldn’t be added.',
  triageDecline: 'Decline',
  triageDuplicate: 'Duplicate',
  triageWhy: 'Why (optional)',
  triageWhichOne: 'Choose the task it repeats',
  triageFind: 'Find the task it repeats',
  triageDuplicateOf: (of: string) => `Duplicate of ${of}.`,
  /* What it waits on and what waits on it. */
  blockedBy: 'Blocked by',
  blocks: 'Blocks',
  addBlocker: 'Add a blocker',
  findBlocker: 'Find the task it waits on',
  removeBlocker: (handle: string) => `Remove ${handle}`,
  blockerLoop: 'That would make a loop: it already waits on this task.',
  blockerFailed: 'Couldn’t add it. Try again.',
  noTaskFound: 'No task found.',
  triageFoldedIn: (it: string) => `${it} was a duplicate of this and was closed.`,
})

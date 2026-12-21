import { one, say } from '../data/words.js'

/** A project's tasks, the list and the board — `ui/Tasks.tsx`. */
export const TASKS = say('tasks', 'TASKS', {
  /* What each order is called, said on a column while a card is held over
     it: "Sorted by due date". */
  sortDue: 'due date',
  sortRecent: 'last updated',
  sortPriority: 'priority',
  sortTitle: 'title',
  sortCycle: 'sprint',
  sortCreated: 'created date',
  sortStart: 'start date',
  sortStatus: 'status',

  /* The card. */
  age: (n: number) => `${n}d`,
  sprintFor: (title: string) => `Sprint for ${title}`,
  created: (date: string) => `Created ${date}`,
  updated: (date: string) => `Updated ${date}`,

  /* The way back after a delete. */
  deletedOne: (title: string) => `Deleted ${title}`,
  deletedMany: (n: number) => `Deleted ${one(n) ? '1 task' : `${n} tasks`}`,

  /* The bar that says what is taken. */
  selected: (n: number) => `${n} selected`,
  /** What a menu over the selection is about: "Assignee of 3 tasks". */
  nTasks: (n: number) => (one(n) ? `${n} task` : `${n} tasks`),

  /* The bands a list is grouped into, when the band has nothing to be named by. */
  noAssignee: 'No assignee',
  noLabels: 'No labels',
  noPriority: 'No priority',
  noDueDate: 'No due date',
  dueByToday: 'Due today or earlier',
  dueLater: 'Due later',
  noList: 'No list',

  /* The bar over the work. */
  board: 'Board',
  /* What a board's columns are, in its View menu: the lists, or the members.
     Members, as the project's own people are
     called on its Settings and in Linear's and Asana's grouping. */
  columns: 'Columns',
  columnsLists: 'Status',
  columnsMembers: 'Members',
  columnsLabels: 'Labels',
  /* The ring before a card's title on the board of members, for whoever
     cannot see it: the list the task is in. */
  statusIs: (list: string) => `Status: ${list}`,

  /* A column in the people view. */
  notOnProject: 'Not on this project',
  doneCount: (n: number) => `${n} done`,
  openCount: (n: number) => (one(n) ? '1 open task' : `${n} open tasks`),

  /* A column on the board. */
  expand: (name: string) => `Expand ${name}`,
  collapse: (name: string) => `Collapse ${name}`,
  /* The face beside a list an agent takes. */
  takesHere: (name: string) => `${name} takes tasks here`,

  noTasks: 'No tasks yet',
  noTasksBody: 'Create a task for anything someone needs to do.',

  /* The View panel. */
  allLists: 'All lists',
  grouping: 'Grouping',
  label: 'Label',
  dueDate: 'Due date',
  startDate: 'Start date',
  ordering: 'Ordering',
  manual: 'Manual',
  /* The project's lists, in their order. */
  status: 'Status',
  title: 'Title',
  lastUpdated: 'Last updated',
  /* When it was made, newest first. */
  createdOrder: 'Created',
  direction: 'Direction',
  firstToLast: 'First to last',
  lastToFirst: 'Last to first',
  /* Whether a parent's sub-tasks are drawn under it, for the whole list —
     ClickUp's words for the same choice. */
  subTasks: 'Sub-tasks',
  expandAll: 'Expand all',
  collapseAll: 'Collapse all',
  /* The arrow at the left of a parent's row, for whoever cannot see it. */
  subTasksOf: (title: string) => `Sub-tasks of ${title}`,
  /* A band's own menu in the list, and what it does to the parents in
     that band alone. Collapse while any is
     open, Expand once they all are folded. */
  bandMenu: (name: string) => `More for ${name}`,
  collapseSubTasks: 'Collapse sub-tasks',
  expandSubTasks: 'Expand sub-tasks',
  showOnRow: 'Show on each row',
  showOnCard: 'Show on each card',
  number: 'Number',
  taskNumber: 'Task number',
  dates: 'Dates',
  ageSwitch: 'Age',
  /* The task's first picture at the head of its card. */
  images: 'Images',
  /* The start of the task's description under its title. */
  description: 'Description',
  /* A line under the title while an agent's runner works on the task. */
  agentAtWork: 'Agent at work',

  /* Whose work, in the View panel. */
  assignedTo: 'Assigned to',
  everyone: 'Everyone',
  mine: 'Mine',
  noOne: 'No one',
  noOneByThatName: 'No one by that name.',
  /* A row's and a card's mark while what it waits on is open.
     Asana's "En attente de". */
  waitingOn: (handle: string) => `Waiting on ${handle}`,
  waitingOnMore: (handle: string, more: number) => `Waiting on ${handle} +${more}`,

  /* A list dropped on the tasks or pasted into a new task's title.
     Asana's "Create 5 tasks?". */
  dropAList: 'Drop a list to make tasks',
  makeTasksAsk: (n: number) => (one(n) ? 'Make 1 task?' : `Make ${n} tasks?`),
  makeTasks: (n: number) => (one(n) ? 'Make 1 task' : `Make ${n} tasks`),
  listSays: (tasks: number, parts: number, list: string) =>
    `${one(tasks) ? '1 task' : `${tasks} tasks`}${parts ? ` and ${one(parts) ? '1 subtask' : `${parts} subtasks`}` : ''}, in ${list}.`,
  tickedGo: (list: string) => `Ticked items go in ${list}.`,
  listTooLong: (n: number, most: number) => `This list has ${n} items. Up to ${most} can be made at once.`,
  listTooLarge: 'This file is too large to read as a list.',
  listEmpty: 'There are no items in this file.',
  fromAList: 'Tasks from a list',
  makingTasks: (made: number, n: number) => `Making ${made} of ${n}…`,
  listStopped: (made: number, n: number) => `Stopped after ${made} of ${n}. The rest were not made.`,
  pasteAsOne: 'Paste as one task',
  cancel: 'Cancel',

  /* The 👍 on a task. Said on a column while a
     card is held over it, "Sorted by votes"; the View menu's order and the
     task's fact; the button for whoever cannot see it; under the pointer,
     "You and Sam voted". */
  sortVotes: 'votes',
  votesWord: 'Votes',
  voteFor: (title: string) => `Vote for ${title}`,
  unvoteFor: (title: string) => `Remove your vote for ${title}`,
  nVotes: (n: number) => (one(n) ? '1 vote' : `${n} votes`),
  noVotes: 'No votes',
  voted: (_you: boolean, _many: boolean): string => ' voted',
})

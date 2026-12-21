import { one, say } from '../data/words.js'

/**
 * Reports — `ui/Reports.tsx`, `ui/reports/`. The
 * screen's name is `PLACES.reports`, the same word its row in the column
 * says.
 */
export const REPORTS = say('reports', 'REPORTS', {
  /* The five numbers at the top, and the line under each. */
  open: 'Open',
  inProjects: (n: number) => (one(n) ? 'In 1 project' : `In ${n} projects`),
  overdue: 'Overdue',
  oldest: (days: number) => (one(days) ? 'Oldest is 1 day late' : `Oldest is ${days} days late`),
  noneLate: 'Nothing late',
  dueThisWeek: 'Due this week',
  unassignedOf: (n: number) => `${n} unassigned`,
  unassigned: 'Unassigned',
  withDate: (n: number) => (one(n) ? '1 has a due date' : `${n} have a due date`),
  doneWeek: 'Done in 7 days',
  weekBefore: (n: number) => `${n} the week before`,

  /* Workload: one bar a person, split by when their work is due. */
  workload: 'Workload',
  partOverdue: 'Overdue',
  partWeek: 'This week',
  partLater: 'Later',
  partUndated: 'No due date',
  /* A segment, said to a screen reader and in its tooltip. */
  partOf: (name: string, part: string, n: number) => `${name}: ${part}, ${n}`,
  /* The total at the end of a person's bar, to a screen reader. */
  openCount: (n: number) => `${n} open`,
  showAll: (n: number) => `Show all ${n}`,
  showFewer: 'Show fewer',
  /* Handing work out: the queue of what nobody has, a person's row
     opened into their tasks, and what a drop says. */
  queue: 'Unassigned Tasks',
  laneNumbers: 'Overview',
  lanePeople: 'Team',
  laneCharts: 'Progress',
  queueSay: (n: number) => (one(n) ? '1 open task has nobody on it.' : `${n} open tasks have nobody on them.`),
  queueHint: 'Drag a task onto a person to assign it.',
  queueFind: 'Find in the queue',
  queueAnyProject: 'All projects',
  queueNoMatch: 'No tasks match.',
  theirTasks: (name: string) => `${name}’s open tasks`,
  showTheirs: (name: string) => `Show ${name}’s tasks`,
  hideTheirs: (name: string) => `Hide ${name}’s tasks`,
  openPage: 'Open their page',
  noneOnThem: (name: string) => `Nothing open on ${name}.`,
  gaveTo: (name: string) => `Assigned to ${name}.`,
  gaveToNobody: 'Now on nobody.',
  undone: 'Undone.',
  notGiven: 'Couldn’t assign it. Everything is back as it was.',

  /* Finished and new, a column each a week. */
  weeks: 'Finished and new',
  weeksNote: (n: number) => (one(n) ? 'Tasks this week' : `Tasks a week, last ${n} weeks`),
  done: 'Done',
  added: 'New',
  finished: 'Finished',
  weeksSay: (done: number, added: number) => `Last 7 days: ${done} finished, ${added} new.`,
  inflow: 'More is coming in than getting done.',
  weekOf: (from: string, to: string) => `${from} – ${to}`,

  /* Projects. */
  projects: 'Projects',
  doneOf: (done: number, total: number) => `${done} of ${total} done`,
  late: (n: number) => `${n} late`,
  lateHead: 'Late',
  progressOf: (name: string, done: number, total: number, late: number) =>
    `${name}: ${done} of ${total} done${late ? `, ${late} late` : ''}`,

  /* The next two weeks' deadlines. */
  next: 'Next two weeks',
  allUpcoming: 'All upcoming',
  today: 'Today',
  dueOn: (n: number, day: string) => (one(n) ? `${day}: 1 due` : `${day}: ${n} due`),
  noDeadlines: 'Nothing is due in the next two weeks.',
  nextSay: (n: number, week: number) =>
    one(n)
      ? week
        ? '1 task due, this week.'
        : '1 task due, after this week.'
      : week === 0
        ? `${n} tasks due, none this week.`
        : `${n} tasks due, ${week} of them this week.`,
  andMore: (n: number) => `and ${n} more`,

  /* The table each chart reads as to a screen reader. */
  person: 'Person',
  week: 'Week',
  day: 'Day',
  project: 'Project',
  task: 'Task',

  /* The list a press opened, under the numbers: its name. */
  listOpen: 'Open tasks',
  listOverdue: 'Overdue',
  listWeek: 'Due this week',
  listLater: 'Due later',
  listUndated: 'No due date',
  listUpcoming: 'Upcoming',
  listUnassigned: 'Unassigned',
  listDone: 'Done in the last 7 days',
  listDay: (day: string) => `Due ${day}`,
  close: 'Back to Reports',
  /* A list narrowed to one person or to nobody, and the way back to everyone. */
  assignedTo: (name: string) => `Assigned to ${name}`,
  nobody: 'Unassigned',
  showEveryone: 'Show everyone',
  /* What each list says when it is empty. */
  noneOpen: 'Nothing is open.',
  noneOverdue: 'Nothing is overdue.',
  noneWeek: 'Nothing is due this week.',
  noneLater: 'Nothing is due after this week.',
  noneUndated: 'Every open task has a due date.',
  noneUpcoming: 'Nothing is due ahead.',
  noneUnassigned: 'Every open task has someone on it.',
  noneDone: 'Nothing was done in the last 7 days.',
  noneDay: 'Nothing open is due that day.',
  noneForThem: (name: string) => `Nothing here is assigned to ${name}.`,
  loadMore: 'Load more',
  /* Under the title, for someone who may not see every project: the
     numbers are a slice, and a colleague at 0 may be busy elsewhere. */
  onlyYours: "Counted across the projects you're on.",
  loadFailed: "Couldn't load more. Check your connection and try again.",
})

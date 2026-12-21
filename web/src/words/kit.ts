import { count, one, say } from '../data/words.js'

/** The shared pieces — `ui/kit.tsx`: the pickers, the calendar, the marks. */
export const KIT = say('kit', 'KIT', {
  /* A list's mark, said as the stage it is — a task's, so feminine. */
  backlog: 'Backlog',
  notStarted: 'Not started',
  started: 'Started',
  inProgress: 'In progress',
  almostDone: 'Almost done',
  finished: 'Finished',
  stopped: 'Stopped',

  /* What a project's mark is about. */
  website: 'Website',
  launch: 'Launch',
  client: 'Client',
  code: 'Code',
  design: 'Design',
  photo: 'Photo',
  writing: 'Writing',
  growth: 'Growth',
  goal: 'Goal',
  sprint: 'Sprint',
  favourite: 'Favourite',
  care: 'Care',
  home: 'Home',
  shop: 'Shop',
  nature: 'Nature',
  music: 'Music',

  /* The ten colours, by the name a label stores. */
  red: 'red',
  orange: 'orange',
  yellow: 'yellow',
  green: 'green',
  teal: 'teal',
  blue: 'blue',
  indigo: 'indigo',
  purple: 'purple',
  pink: 'pink',
  grey: 'grey',

  active: 'Active',
  doNotDisturb: 'Do not disturb',
  away: 'Away',

  clear: 'Clear',
  sortBy: 'Sort by',
  makeNamed: (name: string) => `Create “${name}”`,
  labelsOn: (what: string) => `Labels on ${what}`,
  assigneeOf: (what: string) => `Assignee of ${what}`,
  agentWorking: (who: string) => `${who} is working on it`,
  /* What an agent says it is doing now. */
  workingFor: (time: string) => `Working · ${time}`,
  minutes: (n: number) => `${n} min`,
  hours: (h: number, m: number) => (m ? `${h} h ${m} min` : `${h} h`),
  noOne: 'No one',
  /* Beside each name in the assign menu: how much is on them. */
  loadOf: (open: number, late: number) => (late ? `${open} open · ${late} late` : `${open} open`),
  agent: 'Agent',
  agentAwaySince: (when: string) => `Agent · away since ${when}`,
  agentNotYet: 'Agent · not connected yet',
  /* An agent that takes work from its connector alone, or from chosen
     people besides — *Yuri and 2 others*, as the server's refusal says it —
     to anybody else. */
  takesOnlyFrom: (name: string, others = 0) =>
    others > 0 ? `Takes work only from ${name} and ${others} ${others === 1 ? 'other' : 'others'}` : `Takes work only from ${name}`,
  notTold: 'Won’t be told',
  /* Under an agent in the assignee menu while another agent has the task:
     both work at once, each on its own. */
  alsoOnIt: (names: string[]) => (names.length === 1 ? `${names[0]} is on it too` : `${names.length} other agents are on it`),
  alsoOnItWhy: 'They work at the same time, each on its own, and don’t see each other’s work.',
  projectIs: (name: string) => `Project: ${name}`,
  chooseAProject: 'Choose a project',
  findAProject: 'Find a project',
  noMatchingProjects: 'No matching projects.',

  urgent: 'Urgent',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  noPriority: 'No priority',
  priorityOf: (what: string) => `Priority of ${what}`,

  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  today: 'Today',
  dueDateOf: (what: string) => `Due date of ${what}`,

  sprintOf: (what: string) => `Sprint of ${what}`,
  noMatchingSprints: 'No matching sprints.',
  /* A sprint's dates from `2026-10-29`: month first in English, the day
     first in French. */
  sprintDates: (from: string, to: string) => `${from.slice(5).replace('-', '.')}–${to.slice(5).replace('-', '.')}`,

  uploading: (name: string) => `Uploading ${name}`,
  removeNamed: (name: string) => `Remove ${name}`,
  nLines: (n: number) => `${count(n)} ${one(n) ? 'line' : 'lines'}`,
  /* A long paste held as a file, put back as words. */
  pasteAsText: 'Paste as text',
  pastedText: 'Pasted text',

  couldNotSendCode: 'Couldn’t send the code. Try again.',
  sixDigitCode: '6-digit code',
  sendAgain: 'Send again',
  emailMeACode: 'Email me a code',
  sentTo: (to: string) => `Sent to ${to}. It works for ten minutes.`,
  wellEmailYou: 'We’ll email you a code to confirm it’s you.',
})

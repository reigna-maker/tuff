import { one, say } from '../data/words.js'
import { ordinal } from './repeat.js'

/** An agent's runs on a task, and its runner — `ui/taskDetail/runs.tsx`. */
export const RUNS = say('runs', 'RUNS', {
  head: 'Runs',
  /* What the run is doing now, at the head of the block. */
  queued: 'Waiting for its runner',
  heldBudget: 'Waiting: this project’s AI budget for the month is used up',
  running: (time: string) => `Working · ${time}`,
  stopping: 'Stopping…',
  done: (time: string) => `Done in ${time}`,
  failed: 'Failed',
  stopped: 'Stopped',
  /* The outcome, short, in the list of runs. */
  outcomeQueued: 'Waiting',
  outcomeRunning: 'Working',
  outcomeDone: 'Done',
  outcomeFailed: 'Failed',
  outcomeStopped: 'Stopped',
  stop: 'Stop',
  stopOf: (name: string) => `Stop ${name}`,
  couldntStop: 'Couldn’t stop it. Try again.',
  stoppedBy: (name: string) => `Stopped by ${name}`,
  /* Pausing a run, and letting it go on. */
  pause: 'Pause',
  pauseOf: (name: string) => `Pause ${name}`,
  continue: 'Continue',
  continueOf: (name: string) => `Let ${name} continue`,
  paused: 'Paused',
  outcomePaused: 'Paused',
  pausedBy: (name: string, time: string) => `Paused by ${name} · ${time}`,
  couldntPause: 'Couldn’t pause it. Try again.',
  couldntContinue: 'Couldn’t let it continue. Try again.',
  tooMuchWaiting: 'It has too much work waiting. It stays paused; try again later.',
  continuedBy: (name: string) => `Continued by ${name}`,
  /* Why it ran. */
  assigned: (name: string) => `Given the task by ${name}`,
  mentioned: (name: string) => `Mentioned by ${name}`,
  answered: (name: string) => `Answered by ${name}`,
  /* Nobody woke it: somebody started it in a terminal, and its CLI's hooks said its work. */
  inTerminal: 'Started in a terminal',
  inTerminalOn: (machine: string) => `Started in a terminal on ${machine}`,
  /* Why it failed, when Tuff knows. */
  runnerLost: 'Its runner stopped answering',
  reachChanged: 'It’s no longer reached by a runner',
  nowRunner: 'It’s reached by a runner now',
  disconnected: 'It was disconnected',
  tooOld: 'Its CLI is too old to run',
  /* The person's own Tuff is in its CLI's MCP settings, and the run could not keep it out. */
  yourTuffServer: 'Its CLI has another Tuff connection the run couldn’t keep out',
  unaskedTool: 'Its CLI used a tool without asking, so the run was stopped',
  otherMcp: 'Its CLI connected another MCP server, so the run was stopped',
  /* Grok Build under careful: it runs only with “Run commands without asking” on, for now. */
  needsTrusted: 'Grok Build runs only with “Run commands without asking” on. Turn it on for this agent on the computer it runs on.',
  /* Careful, and a setting of the person's lets the CLI run tools without asking. */
  autoAllowed: 'Its CLI is set to use tools without asking, so the run didn’t start',
  escapedRun: 'Its CLI tried to start work outside the run, so the run was stopped',
  notSignedIn: 'Its CLI isn’t signed in on that computer',
  /* An earlier careful run changed a file that runs things by itself in its folder, and the runner holds it. */
  folderHeld: 'An earlier run changed a file in its folder that runs things by itself. Check it on that computer',
  /* The person's git config pushes past the runner's lock, under a CLI with no hook. */
  pushUnlocked:
    'Its git config on that computer pushes past the runner’s lock, so the run didn’t start. Remove the pushInsteadOf or pushurl there, or approve the push',
  /* A git older than 2.38, which ignores `safe.bareRepository`. */
  gitTooOld: 'Git on that computer is older than 2.38, so the run didn’t start. Update git there, then try again',
  /* The CLI its manager chose is not on the machine that took the run. */
  cliMissing: (cli: string, machine: string | null) => (machine ? `${cli} isn’t installed on ${machine}` : `${cli} isn’t installed`),
  /* There, and the system would not start it. */
  cliBroken: (cli: string, machine: string | null) =>
    machine ? `${cli} is installed on ${machine} but won’t start` : `${cli} is installed but won’t start`,
  /* A finished run's session, copied to continue it in a terminal.
     The button says what it is for; the pointer says the exact text it copies and where to run it. */
  resumeButton: 'Continue in terminal',
  resumeIdButton: 'Copy session ID',
  resume: (text: string, machine: string | null) =>
    machine ? `Copies ${text} to run in a terminal on ${machine}` : `Copies ${text} to run in a terminal`,
  resumeId: (machine: string | null) =>
    machine ? `Copies this run’s session ID, to continue it on ${machine}` : 'Copies this run’s session ID',
  copied: 'Copied',
  steps: (n: number) => (one(n) ? `${n} step` : `${n} steps`),
  showSteps: 'Show steps',
  hideSteps: 'Hide steps',
  noSteps: 'Nothing yet.',
  /* A run started in a terminal with no steps: its computer has them off, since one that sends them sends the bind's own. */
  stepsOff: 'That computer sends no steps. To send them, run this there:',
  stepsKept: 'Steps are kept for 30 days.',
  showMore: 'Show more',
  /* Scheduled runs in a row that left no comment, as one line. */
  quietRuns: (n: number) => `${n} runs with nothing to report`,
  seconds: (n: number) => `${n} s`,
  minutes: (n: number) => `${n} min`,
  hours: (h: number, m: number) => (m ? `${h} h ${m} min` : `${h} h`),
  tokens: (n: string) => `${n} tokens`,
  /* The agent's page. */
  agentRuns: 'Runs',
  noRuns: 'No runs yet.',
  onTask: (handle: string) => `on ${handle}`,
  /* Under a room's line, while it works on a message there — `ui/chat/roomRuns.tsx`. */
  roomQueued: (name: string) => `${name} will start soon`,
  /* A message handed to the run under way: its CLI reads it between steps. */
  roomHanded: (name: string) => `${name} will read the message between steps`,
  /* A message waiting behind the run under way, for a CLI that takes none while it works. */
  roomBehind: (name: string) => `${name} will read the message when it’s done`,
  /* Waiting behind as many runs as its agent may run at once: its place in line — 1 the next to start. */
  roomInLine: (name: string, place: number) => (place <= 1 ? `${name} is next in line` : `${name} is ${ordinal(place)} in line`),
  roomWorking: (name: string, time: string | null) => (time ? `${name} is working… · ${time}` : `${name} is working…`),
  roomStopping: (name: string) => `${name} is stopping…`,
  roomStopped: (name: string) => `${name} stopped`,
  roomFailed: (name: string, why: string | null) => (why ? `${name} couldn’t finish: ${why}` : `${name} couldn’t finish`),
  roomSteps: (name: string) => `What ${name} is doing`,
  /* Under a task's title on the board and the list — `ui/tasks/runLine.tsx`. Joined with " · ". */
  lineQueued: 'will start soon',
  lineWorking: 'working…',
  lineStopped: 'stopped',
  linePaused: 'paused',
  lineFailed: 'couldn’t finish',
})

import { one, say, count } from '../data/words.js'

/* "a, b and c". */
const andList = (parts: string[]) => (parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`)

/** Exporting the whole workspace, Settings › Export — `ui/WorkspaceExport.tsx`. */
export const WORKSPACE_EXPORT = say('workspaceMove', 'WORKSPACE_EXPORT', {
  line: 'Export workspace',
  hint: 'Download everything as one .zip file. Tuff can import it here or on your own server.',
  exportEllipsis: 'Export…',
  title: 'Export workspace',
  what: (projects: number, people: number) =>
    `The file has ${one(projects) ? 'the project' : `all ${count(projects)} projects`} with their tasks, comments, documents, files, events, announcements and chat, and the name and email of ${count(people)} ${one(people) ? 'person' : 'people'}.`,
  notIn: 'Direct messages, passwords, sign-in details, tokens, agents, webhooks, integrations and anything in the bin aren’t included.',
  whoSees: 'Anyone with the file can read all of it. Keep it somewhere safe.',
  go: 'Export',
  starting: 'Starting…',
  making: 'Making the file…',
  ready: (size: string, until: string) => `Ready · ${size} · available until ${until}`,
  download: 'Download',
  leftOut: (n: number) => `${count(n)} ${one(n) ? 'file was' : 'files were'} too large to include.`,
  failed: 'The export stopped. Try again.',
  expired: 'Expired. Export again to get a new file.',
  couldNotStart: 'Couldn’t start the export. Try again.',
  couldNotDownload: 'Couldn’t download the file. Try again.',
})

/** Importing another Tuff's export, Settings › Import › Tuff — `ui/import/Tuff.tsx`. */
export const IMPORT_TUFF = say('workspaceMove', 'IMPORT_TUFF', {
  title: 'Tuff export',
  where: 'Choose the .zip file Tuff made when the workspace was exported. Nothing is imported until you press Import.',
  hint: 'Each project comes with its tasks, documents, files, events, announcements and chat, at the same addresses and numbers.',
  choose: 'Choose file',
  uploading: 'Uploading…',
  reading: 'Reading the file…',
  couldNotSend: 'Couldn’t upload the file. Try again.',
  tooLarge: 'That archive is too large to import here.',
  from: (name: string) => `From ${name}`,
  sameAddress: (slug: string) => `Links to /${slug}/… open here.`,
  otherAddress: (slug: string) => `Links to /${slug}/… will open here only if this workspace’s address is ${slug}.`,
  counts: (tasks: number, docs: number, events: number, messages: number) =>
    [
      `${count(tasks)} ${one(tasks) ? 'task' : 'tasks'}`,
      `${count(docs)} ${one(docs) ? 'file' : 'files'}`,
      `${count(events)} ${one(events) ? 'event' : 'events'}`,
      `${count(messages)} ${one(messages) ? 'message' : 'messages'}`,
    ].join(' · '),
  newAddress: 'a new address',
  exists: 'Already here from this archive. Only what’s missing is added.',
  added: (name: string, rights: string) => `${name} · ${rights}`,
  noRights: 'can view',
  nobodyAdded: 'Nobody here is added to it.',
  notHere: (n: number, names: string) =>
    `${count(n)} ${one(n) ? 'person from the archive isn’t' : 'people from the archive aren’t'} in this workspace: ${names}. Their names stay on what they wrote. You can invite them after the import.`,
  partial: 'The archive is large, so this list may not name everyone.',
  notBrought: (parts: string[]) => `Not brought: ${andList(parts)}. Set them up again in Settings.`,
  agents: (n: number) => `${count(n)} ${one(n) ? 'agent' : 'agents'}`,
  webhooks: (n: number) => `${count(n)} ${one(n) ? 'webhook' : 'webhooks'}`,
  integrations: (n: number) => `${count(n)} ${one(n) ? 'integration' : 'integrations'}`,
  roomHooks: (n: number) => `${count(n)} ${one(n) ? 'channel webhook' : 'channel webhooks'}`,
  feedbackPages: (n: number) => `${count(n)} ${one(n) ? 'feedback page' : 'feedback pages'}`,
  publicLinks: (n: number) => `${count(n)} ${one(n) ? 'shared link' : 'shared links'}`,
  timeEntries: (n: number) => `${count(n)} ${one(n) ? 'time entry' : 'time entries'}`,
  import: 'Import',
  cancel: 'Cancel',
  importing: (done: number, of: number) => `Importing… ${count(done)} of ${count(of)} projects`,
  imported: 'Imported.',
  stopped: 'The import stopped.',
  nProjects: (n: number) => `${count(n)} ${one(n) ? 'project' : 'projects'}`,
  nEvents: (n: number) => `${count(n)} ${one(n) ? 'event' : 'events'}`,
  nMessages: (n: number) => `${count(n)} ${one(n) ? 'message' : 'messages'}`,
  nPosts: (n: number) => `${count(n)} ${one(n) ? 'announcement' : 'announcements'}`,
  noRoom: (n: number) => `${count(n)} ${one(n) ? 'file' : 'files'} there was no room for`,
  notInArchive: (n: number) => `${count(n)} ${one(n) ? 'file' : 'files'} not in the archive`,
  numbersTaken: (n: number) => `${count(n)} ${one(n) ? 'thing' : 'things'} whose number was taken, given the next one`,
  draftsLeft: (n: number) => `${count(n)} ${one(n) ? 'draft announcement' : 'draft announcements'}`,
  eventsLeft: (n: number) => `${count(n)} ${one(n) ? 'event' : 'events'} that couldn’t be read`,
  invite: (n: number) => `Invite ${count(n)} ${one(n) ? 'person' : 'people'}`,
  inviteWho: 'Each gets an email inviting them to the projects they were on, with the rights they had there.',
  inviting: 'Inviting…',
  invited: (n: number) => `${count(n)} ${one(n) ? 'person' : 'people'} invited.`,
  notSent: (n: number) =>
    `${count(n)} ${one(n) ? 'invitation wasn’t' : 'invitations weren’t'} sent. Send ${one(n) ? 'it' : 'them'} again from People & Agents.`,
  couldNotInvite: 'Couldn’t send the invitations. Try again.',
})

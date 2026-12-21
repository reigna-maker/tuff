import { say } from '../data/words.js'

/** What each permission on a project is called — `data/rights.ts`. */
export const RIGHTS_SAID = say('rights', 'RIGHTS_SAID', {
  createTasks: 'Create tasks',
  deleteTasks: 'Delete tasks',
  createChannels: 'Create channels',
  deleteChannels: 'Delete channels',
  editOthers: 'Edit others’ tasks',
  changeSettings: 'Change settings',
  editOthersHint: 'Also their announcements, documents and comments',
  /* The same right deletes others' rows in Docs. */
  deleteTasksHint: 'Also others’ documents, files and links',
  /* What each one lets somebody do, said under its name where it is a
     switch — the invitation's rows, `ui/InviteDialog.tsx`. */
  createTasksLine: 'Can add tasks to the project.',
  deleteTasksLine: 'Can delete others’ tasks, documents, files and links.',
  createChannelsLine: 'Can start channels in the project’s chat.',
  deleteChannelsLine: 'Can delete the project’s channels.',
  editOthersLine: 'Can edit others’ tasks, announcements, documents and comments.',
  changeSettingsLine: 'Can change the project’s tools and who is on it, and archive or delete it.',
})

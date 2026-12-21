import { one, say } from '../data/words.js'

/** A project's tools — `ui/Project.tsx`: the tab menu, Announcements and Files. */
export const PROJECT_SAID = say('project', 'PROJECT_SAID', {
  tooLarge: (mb: number) => `Too large. Files can be up to ${mb} MB.`,
  couldNotUpload: 'Couldn’t upload. Try again.',
  switchTab: 'Switch tab',
  postsHint: 'Use announcements for news and decisions.',
  postsWait: 'When someone posts an announcement, it appears here.',
  asked: (when: string) => ` · asked ${when}`,
  replies: (n: number) => `${n} ${one(n) ? 'reply' : 'replies'}`,
  findInDocs: 'Find in files',
  addToDocs: 'Add to files',
  uploadFile: 'Upload file',
  docsHint: 'Write a document, upload a file or add a link.',
  docsWait: 'When someone adds a document, it appears here.',
  noResults: (q: string) => `No results for “${q}”.`,
  noDocuments: 'No documents here yet.',
  noImages: 'No images here yet.',
  noLinks: 'No links here yet. Paste a link anywhere on this page to add it.',
  noFiles: 'No uploads here yet.',
  /* Whose, when it narrows a kind to nothing. */
  noneMine: 'Nothing you added here yet.',
  noneShared: 'Nothing from others here yet.',
  /* A project's home. */
  viewActivity: 'View activity',
  activeLately: 'Active in the last 30 days',
  homeNoTasks: 'No tasks yet.',
  homeNoMessages: 'No messages yet.',
  homeNoEvents: 'Nothing coming up.',
  homeNoFiles: 'No files yet.',
  homeNoPosts: 'No announcements yet.',
  homeAttachment: 'Attachment',
  /* Leaving a project. */
  leaveProject: 'Leave project',
  /* The project's column folded into the sidebar and back.
     Said as where the tools go, which is
     what the press does. */
  toolsToSidebar: 'Show in sidebar',
  toolsToColumn: 'Show as a column',
  leaveName: (name: string) => `Leave ${name}?`,
  leaveSays: 'You’ll no longer see its tasks, chat, files or announcements. Anyone on the project or the workspace owner can add you back.',
  leaveSaysOwner: 'You’ll come off its list of people. As the workspace owner, you can still open it and add yourself back.',
  leave: 'Leave',
  leaving: 'Leaving…',
  couldntLeave: 'Couldn’t leave the project. Try again.',
})

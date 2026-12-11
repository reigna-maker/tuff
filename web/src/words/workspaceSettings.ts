import { say } from '../data/words.js'

/** The workspace's settings — `ui/WorkspaceSettings.tsx`: its name and look, the switches, the handover. */
export const WORKSPACE_SETTINGS = say('workspaceSettings', 'WORKSPACE_SETTINGS', {
  couldNotSave: 'Couldn’t save. Try again.',
  couldNotUpload: 'Couldn’t upload. Try again.',
  workspace: 'Workspace',
  changeIcon: 'Change icon',
  workspaceName: 'Workspace name',
  uploading: 'Uploading…',
  changePicture: 'Change picture',
  uploadPicture: 'Upload picture',
  removePicture: 'Remove picture',
  symbol: 'Symbol',
  firstLetter: 'First letter',
  colour: 'Colour',
  /* On a plan that wears the workspace's own name and mark. */
  branded: 'Shared documents, feedback pages and emails show this name and picture instead of Compound.',

  creatingProjects: 'Creating projects',
  creatingProjectsHint: 'Who can create projects. The owner always can, and you can allow specific people in People & Agents.',
  invitingPeople: 'Inviting people',
  invitingPeopleHint: 'Who can invite people to the workspace.',
  editingOthers: 'Editing what others wrote',
  editingOthersHint:
    'Whether members can edit documents and task descriptions written by someone else. Messages and comments can only be edited by their author.',
  membersPage: 'People & Agents page',
  membersPageHint:
    'Who can open People & Agents, with everyone’s work, weeks and hours. Everyone can still assign tasks to anyone and add them to projects.',
  everyone: 'Everyone',
  onlyTheOwner: 'Only the owner',
  allowed: 'Allowed',
  notAllowed: 'Not allowed',
  permissions: 'Permissions',

  owner: 'Owner',
  deleteWorkspace: 'Delete workspace',
  deleteWorkspaceEllipsis: 'Delete workspace…',
  /* Your own server's last owner who can sign in. */
  deleteLastOwner: 'This is the last workspace of this server’s only owner. Add another owner in Server settings first.',
  deleteHint: 'For everybody in it, at once. We keep it for 30 days in case you change your mind.',
  deleteName: (name: string) => `Delete “${name}”?`,
  deleteWhat: (projects: number, people: number, agents: number) =>
    `${projects} ${projects === 1 ? 'project' : 'projects'} with their tasks, chats and files, for ${people} ${people === 1 ? 'person' : 'people'}${agents ? ` and ${agents} ${agents === 1 ? 'agent' : 'agents'}` : ''}. Everybody loses it at once and is told by email.`,
  deleteBack: (support: string) => `We keep it for 30 days: to bring it back, write to ${support}. After that it’s gone for good.`,
  /* Your own server, whose owner sets how long it is kept (`PURGE_AFTER_DAYS`). */
  deleteBackOwn: 'It isn’t gone for good straight away: to bring it back, ask the owner of this server.',
  typeName: (name: string) => `Type “${name}” to confirm`,
  deleting: 'Deleting…',
  deleteGo: 'Delete workspace',
  couldNotDelete: 'Couldn’t delete the workspace. Try again.',
  handOver: 'Hand over the workspace',
  handOverHint: 'Make someone else the owner. You’ll stay as a member, on every project you can open now.',
  inviteFirst: 'Invite someone first. A workspace can only be handed to someone in it.',
  handOverEllipsis: 'Hand over…',
  wrongPasswordOrCode: 'Incorrect password or code. Try again.',
  codeDidNotMatch: 'That code didn’t match. Try again, or email yourself a new one.',
  wrongPassword: 'Incorrect password. Try again.',
  tooManyAttempts: 'Too many attempts. Wait a few minutes and try again.',
  couldNotHandOver: 'Couldn’t hand it over. Try again.',
  handingOver: 'Handing over…',
  makeTheOwner: (name: string | null) => `Make ${name ?? 'them'} the owner`,
  whatTheyWillDo: 'They’ll manage the people and every project. You’ll become a member, and only they can make you the owner again.',
  newOwner: 'New owner',
  yourPassword: 'Your password',
  password: 'Password',
  codeFromAuthenticator: 'Code from your authenticator, or a recovery code',
  codeFromEmail: 'Code from your email',
})

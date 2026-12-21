// Generated from shared-schema. Do not edit by hand.
// Source: docs/api.md, API version 1.
// Regenerate with: pnpm generate (swift)

import Foundation

public enum API {
    // This file was generated from JSON Schema using quicktype, do not modify it directly.
    // To parse the JSON, add this file to your project and do:
    //
    //   let contract = try? JSONDecoder().decode(Contract.self, from: jsonData)


    // MARK: - Contract
    public struct Contract: Codable, Sendable {
        public let activityEvent: ActivityEvent?
        public let activityLine: ActivityLine?
        public let activityPage: ActivityPage?
        public let actor: Actor?
        public let addressLink: AddressLink?
        public let addressLinkAccount: AddressLinkAccount?
        public let addressLinkKind: AddressLinkKind?
        public let agentAllow: AgentAllow?
        public let agentAllowList: AgentAllowList?
        public let agentDeliveryMode: AgentDeliveryMode?
        public let agentFacePick: AgentFacePick?
        public let agentInRoom: AgentInRoom?
        public let agentInRoomList: AgentInRoomList?
        public let agentList: AgentList?
        public let agentMade: AgentMade?
        public let agentMemoryKept: AgentMemoryKept?
        public let agentMessage: AgentMessage?
        public let agentMessageList: AgentMessageList?
        public let agentPauseOnTask: AgentPauseOnTask?
        public let agentReachChanged: AgentReachChanged?
        public let agentRow: AgentRow?
        public let agentStatus: AgentStatus?
        public let agentStatusList: AgentStatusList?
        public let agentStatusSet: AgentStatusSet?
        public let agentStopOnTask: AgentStopOnTask?
        public let agentTokenMade: AgentTokenMade?
        public let agentWork: AgentWork?
        public let agentWorkStopped: AgentWorkStopped?
        public let agentWorkTask: AgentWorkTask?
        public let agentWorkTasks: AgentWorkTasks?
        public let aiBudget: AIBudget?
        public let apiError: APIError?
        public let apiToken: APIToken?
        public let approvalAsked: ApprovalAsked?
        public let atNumber: AtNumber?
        public let audienceChanged: AudienceChanged?
        public let auditEvent: AuditEvent?
        public let auditPage: AuditPage?
        public let auditPeople: AuditPeople?
        public let blockerAdded: BlockerAdded?
        public let blockPair: BlockPair?
        public let blockPairs: BlockPairs?
        public let brand: Brand?
        public let calendarFeed: CalendarFeed?
        public let calendarFeedMade: CalendarFeedMade?
        public let changeOnTask: ChangeOnTask?
        public let comment: Comment?
        public let commentOnObject: CommentOnObject?
        public let commentRead: CommentRead?
        public let commentsPage: CommentsPage?
        public let conversation: Conversation?
        public let conversationInList: ConversationInList?
        public let conversationList: ConversationList?
        public let count: Count?
        public let countOrNone: CountOrNone?
        public let created: Created?
        public let cycleInProject: CycleInProject?
        public let cyclesInProject: CyclesInProject?
        public let deletedFile: DeletedFile?
        public let deletedFilesPage: DeletedFilesPage?
        public let deletionPlan: DeletionPlan?
        public let desktopPush: DesktopPush?
        public let directMade: DirectMade?
        public let docVersion: DocVersion?
        public let docVersionPage: DocVersionPage?
        public let docVersionRead: DocVersionRead?
        public let docVersionRestored: DocVersionRestored?
        public let editorsChanged: EditorsChanged?
        public let event: Event?
        public let eventChanged: EventChanged?
        public let eventInDetail: EventInDetail?
        public let eventInList: EventInList?
        public let eventOccurrence: EventOccurrence?
        public let eventPage: EventPage?
        public let eventRead: EventRead?
        public let exportLeftOut: ExportLeftOut?
        public let feedbackPublic: FeedbackPublic?
        public let feedbackSettings: FeedbackSettings?
        public let file: File?
        public let fileChanged: FileChanged?
        public let fileImported: FileImported?
        public let fileInDetail: FileInDetail?
        public let fileInList: FileInList?
        public let fileLink: FileLink?
        public let fileRead: FileRead?
        public let filesInProject: FilesInProject?
        public let folderPlace: FolderPlace?
        public let folderStep: FolderStep?
        public let forAgentsChanged: ForAgentsChanged?
        public let forgeConnected: ForgeConnected?
        public let forgeLink: ForgeLink?
        public let gifKey: GIFKey?
        public let githubHello: GithubHello?
        public let githubLink: GithubLink?
        public let githubRepo: GithubRepo?
        public let githubRepos: GithubRepos?
        public let homeCalendar: HomeCalendar?
        public let homeChat: HomeChat?
        public let homeDueDay: HomeDueDay?
        public let homeFace: HomeFace?
        public let homeFile: HomeFile?
        public let homeList: HomeList?
        public let homeMessage: HomeMessage?
        public let homePost: HomePost?
        public let homeRoom: HomeRoom?
        public let homeTask: HomeTask?
        public let homeTasks: HomeTasks?
        public let hookAnswer: HookAnswer?
        public let hoursByPerson: HoursByPerson?
        public let hoursList: HoursList?
        public let importProgress: ImportProgress?
        public let importReport: [String: Int]?
        public let importRun: ImportRun?
        public let importRuns: ImportRuns?
        public let importSource: ImportSource?
        public let importTeam: ImportTeam?
        public let importTeams: ImportTeams?
        public let importWaiting: ImportWaiting?
        public let inbox: Inbox?
        public let inboxCodeSent: InboxCodeSent?
        public let inboxSettings: InboxSettings?
        public let instance: Instance?
        public let instanceHealth: InstanceHealth?
        public let instanceLetter: InstanceLetter?
        public let instanceOwner: InstanceOwner?
        public let invite: Invite?
        public let inviteForMe: InviteForMe?
        public let inviteList: InviteList?
        public let inviteMade: InviteMade?
        public let invitePreview: InvitePreview?
        public let inviteRow: InviteRow?
        public let labelInProject: LabelInProject?
        public let labelOnTask: LabelOnTask?
        public let labelsInProject: LabelsInProject?
        public let leftWorkspace: LeftWorkspace?
        public let linkBack: LinkBack?
        public let linkPreview: LinkPreview?
        public let linksBack: LinksBack?
        public let listInProject: ListInProject?
        public let listPage: ListPage?
        public let listsInProject: ListsInProject?
        public let mailSetup: MailSetup?
        public let me: Me?
        public let meActor: MeActor?
        public let meEmail: MeEmail?
        public let membership: Membership?
        public let message: Message?
        public let messageInRoom: MessageInRoom?
        public let messagePage: MessagePage?
        public let messageRead: MessageRead?
        public let messageReader: MessageReader?
        public let messageSeen: MessageSeen?
        public let messagesImported: MessagesImported?
        public let messageUnread: MessageUnread?
        public let meWorkspace: MeWorkspace?
        public let moveStarted: MoveStarted?
        public let myTask: MyTask?
        public let myTaskList: MyTaskList?
        public let nameable: Nameable?
        public let nameables: Nameables?
        public let notification: Notification?
        public let notificationInInbox: NotificationInInbox?
        public let nowhereMe: NowhereMe?
        public let nowhereSession: NowhereSession?
        public let objectLink: ObjectLink?
        public let openOnPerson: OpenOnPerson?
        public let openRun: OpenRun?
        public let openRunList: OpenRunList?
        public let passwordChanged: PasswordChanged?
        public let passwordSet: PasswordSet?
        public let pausedRun: PausedRun?
        public let pending: PendingClass?
        public let peopleList: PeopleList?
        public let personDay: PersonDay?
        public let personHours: PersonHours?
        public let personInProject: PersonInProject?
        public let personInWorkspace: PersonInWorkspace?
        public let personOnPage: PersonOnPage?
        public let personPage: PersonPage?
        public let personWeek: PersonWeek?
        public let post: Post?
        public let postInList: PostInList?
        public let postInProject: PostInProject?
        public let postPage: PostPage?
        public let postPublished: PostPublished?
        public let postRead: PostRead?
        public let project: Project?
        public let projectBin: ProjectBin?
        public let projectForge: ProjectForge?
        public let projectGithub: ProjectGithub?
        public let projectHome: ProjectHome?
        public let projectInBin: ProjectInBin?
        public let projectInList: ProjectInList?
        public let projectMember: ProjectMember?
        public let projectMembers: ProjectMembers?
        public let projectPage: ProjectPage?
        public let projectSlack: ProjectSlack?
        public let providers: Providers?
        public let publicBoard: PublicBoardClass?
        public let publicBoardPage: PublicBoardPage?
        public let publicBoardPassword: PublicBoardPassword?
        public let publicBoardShared: PublicBoardShared?
        public let publicBoardTask: PublicBoardTaskClass?
        public let publicDocument: PublicDocument?
        public let publicShare: PublicShare?
        public let pullMerged: PullMerged?
        public let pullOnTask: PullOnTask?
        public let pullToMerge: PullToMerge?
        public let pushDevice: PushDevice?
        public let pushDevices: PushDevices?
        public let pushTried: PushTried?
        public let pushTriedDevice: PushTriedDevice?
        public let questionAnswer: QuestionAnswer?
        public let questionApproval: QuestionApproval?
        public let questionChoice: QuestionChoice?
        public let questionInInbox: QuestionInInbox?
        public let realtimeEvent: RealtimeEvent?
        public let recoveryCodes: RecoveryCodes?
        public let removedFrom: RemovedFrom?
        public let contractRepeat: Repeat?
        public let repeatAt: RepeatAt?
        public let report: Report?
        public let reportDashboard: ReportDashboard?
        public let reportDay: ReportDay?
        public let reportDeadline: ReportDeadline?
        public let reportPerson: ReportPerson?
        public let reportProject: ReportProject?
        public let reportTask: ReportTask?
        public let reportWeek: ReportWeek?
        public let rewait: Rewait?
        public let roomHook: RoomHook?
        public let roomHookAddress: RoomHookAddress?
        public let roomHookList: RoomHookList?
        public let roomHooks: RoomHooks?
        public let roomPeople: RoomPeople?
        public let roomPerson: RoomPerson?
        public let runDetail: RunDetail?
        public let runHeld: RunHeld?
        public let runList: RunList?
        public let runnerClaimed: RunnerClaimed?
        public let runnerCLI: RunnerCLI?
        public let runnerHelloAnswer: RunnerHelloAnswer?
        public let runnerPresence: RunnerPresence?
        public let runnerRun: RunnerRun?
        public let runnerStepsAnswer: RunnerStepsAnswer?
        public let runnerWaitingMessage: RunnerWaitingMessage?
        public let runRow: RunRow?
        public let runStep: RunStep?
        public let runStopped: RunStopped?
        public let savedTemplate: SavedTemplate?
        public let savedTemplates: SavedTemplates?
        public let scheduledMessage: ScheduledMessage?
        public let scheduledMessagePage: ScheduledMessagePage?
        public let scheduledMessageSaved: ScheduledMessageSaved?
        public let scheduledMessageSent: ScheduledMessageSent?
        public let searchResult: SearchResult?
        public let searchResults: SearchResults?
        public let seen: Seen?
        public let seenMarked: SeenMarked?
        public let seenPerson: SeenPerson?
        public let seenRead: SeenRead?
        public let serverRelease: ServerRelease?
        public let serverUpdate: ServerUpdate?
        public let serverVersion: ServerVersion?
        public let session: SessionClass?
        public let sessionRow: SessionRow?
        public let sessions: Sessions?
        public let setupMail: SetupMail?
        public let setupState: SetupState?
        public let sharedInRoom: SharedInRoom?
        public let sharedInRoomPage: SharedInRoomPage?
        public let sharedProject: SharedProject?
        public let signInCodeAsked: SignInCodeAsked?
        public let slackChannel: SlackChannel?
        public let slackChannels: SlackChannels?
        public let slackHello: SlackHello?
        public let slackLink: SlackLink?
        public let spendList: SpendList?
        public let spendOnTask: SpendOnTask?
        public let step: Step?
        public let stepChanged: StepChanged?
        public let stepMade: StepMade?
        public let stoppedHere: StoppedHere?
        public let subscription: Subscription?
        public let task: Task?
        public let taskCard: TaskCard?
        public let taskCardFace: TaskCardFace?
        public let taskChanged: TaskChanged?
        public let taskCopied: TaskCopied?
        public let taskDeleted: TaskDeleted?
        public let taskDuplicated: TaskDuplicated?
        public let taskFromHook: TaskFromHook?
        public let taskInDetail: TaskInDetail?
        public let taskInList: TaskInList?
        public let taskInProject: TaskInProject?
        public let taskList: TaskList?
        public let taskPage: TaskPage?
        public let taskPicture: TaskPicture?
        public let taskPrompt: TaskPrompt?
        public let taskRead: TaskRead?
        public let taskRelated: TaskRelated?
        public let taskReminder: TaskReminder?
        public let taskReminderSet: TaskReminderSet?
        public let taskRunNow: TaskRunNow?
        public let tasksImported: TasksImported?
        public let taskTemplate: TaskTemplate?
        public let taskTemplatePart: TaskTemplatePart?
        public let taskTemplates: TaskTemplates?
        public let taskTryRun: TaskTryRun?
        public let taskVoted: TaskVoted?
        public let templateChanged: TemplateChanged?
        public let timeLogEntry: TimeLogEntry?
        public let timeLogPage: TimeLogPage?
        public let timeLogPerson: TimeLogPerson?
        public let timeOnObject: TimeOnObject?
        public let tokenMade: TokenMade?
        public let tokenRow: TokenRow?
        public let tokens: TokensClass?
        public let tuffImport: TuffImport?
        public let tuffImports: TuffImports?
        public let tuffInvited: TuffInvited?
        public let tuffPreview: TuffPreview?
        public let twoFactor: TwoFactor?
        public let twoFactorBegun: TwoFactorBegun?
        public let unconfirmedAnswered: UnconfirmedAnswered?
        public let unconfirmedWorkspaces: UnconfirmedWorkspaces?
        public let user: User?
        public let verified: Verified?
        public let versionContributor: VersionContributor?
        public let waitingInvitations: WaitingInvitations?
        public let wayIn: WayIn?
        public let wayInAdded: WayInAdded?
        public let wayInStart: WayInStart?
        public let waysIn: WaysIn?
        public let webhookChanged: WebhookChanged?
        public let webhookMade: WebhookMade?
        public let webhookRow: WebhookRow?
        public let webhooks: Webhooks?
        public let workspace: WorkspaceClass?
        public let workspaceAddress: WorkspaceAddress?
        public let workspaceErasing: WorkspaceErasing?
        public let workspaceExport: WorkspaceExport?
        public let workspaceExportFacts: WorkspaceExportFacts?
        public let workspaceExportLink: WorkspaceExportLink?
        public let workspaceExports: WorkspaceExports?
        public let workspaceImport: WorkspaceImport?
        public let workspaceImports: WorkspaceImports?
        public let workspaceImportState: WorkspaceImportState?
        public let workspaceInList: WorkspaceInList?
        public let workspaceList: WorkspaceList?
        public let workspaceMade: WorkspaceMade?
        public let workspaceSettings: WorkspaceSettings?

        public enum CodingKeys: String, CodingKey {
            case activityEvent = "ActivityEvent"
            case activityLine = "ActivityLine"
            case activityPage = "ActivityPage"
            case actor = "Actor"
            case addressLink = "AddressLink"
            case addressLinkAccount = "AddressLinkAccount"
            case addressLinkKind = "AddressLinkKind"
            case agentAllow = "AgentAllow"
            case agentAllowList = "AgentAllowList"
            case agentDeliveryMode = "AgentDeliveryMode"
            case agentFacePick = "AgentFacePick"
            case agentInRoom = "AgentInRoom"
            case agentInRoomList = "AgentInRoomList"
            case agentList = "AgentList"
            case agentMade = "AgentMade"
            case agentMemoryKept = "AgentMemoryKept"
            case agentMessage = "AgentMessage"
            case agentMessageList = "AgentMessageList"
            case agentPauseOnTask = "AgentPauseOnTask"
            case agentReachChanged = "AgentReachChanged"
            case agentRow = "AgentRow"
            case agentStatus = "AgentStatus"
            case agentStatusList = "AgentStatusList"
            case agentStatusSet = "AgentStatusSet"
            case agentStopOnTask = "AgentStopOnTask"
            case agentTokenMade = "AgentTokenMade"
            case agentWork = "AgentWork"
            case agentWorkStopped = "AgentWorkStopped"
            case agentWorkTask = "AgentWorkTask"
            case agentWorkTasks = "AgentWorkTasks"
            case aiBudget = "AiBudget"
            case apiError = "ApiError"
            case apiToken = "ApiToken"
            case approvalAsked = "ApprovalAsked"
            case atNumber = "AtNumber"
            case audienceChanged = "AudienceChanged"
            case auditEvent = "AuditEvent"
            case auditPage = "AuditPage"
            case auditPeople = "AuditPeople"
            case blockerAdded = "BlockerAdded"
            case blockPair = "BlockPair"
            case blockPairs = "BlockPairs"
            case brand = "Brand"
            case calendarFeed = "CalendarFeed"
            case calendarFeedMade = "CalendarFeedMade"
            case changeOnTask = "ChangeOnTask"
            case comment = "Comment"
            case commentOnObject = "CommentOnObject"
            case commentRead = "CommentRead"
            case commentsPage = "CommentsPage"
            case conversation = "Conversation"
            case conversationInList = "ConversationInList"
            case conversationList = "ConversationList"
            case count = "Count"
            case countOrNone = "CountOrNone"
            case created = "Created"
            case cycleInProject = "CycleInProject"
            case cyclesInProject = "CyclesInProject"
            case deletedFile = "DeletedFile"
            case deletedFilesPage = "DeletedFilesPage"
            case deletionPlan = "DeletionPlan"
            case desktopPush = "DesktopPush"
            case directMade = "DirectMade"
            case docVersion = "DocVersion"
            case docVersionPage = "DocVersionPage"
            case docVersionRead = "DocVersionRead"
            case docVersionRestored = "DocVersionRestored"
            case editorsChanged = "EditorsChanged"
            case event = "Event"
            case eventChanged = "EventChanged"
            case eventInDetail = "EventInDetail"
            case eventInList = "EventInList"
            case eventOccurrence = "EventOccurrence"
            case eventPage = "EventPage"
            case eventRead = "EventRead"
            case exportLeftOut = "ExportLeftOut"
            case feedbackPublic = "FeedbackPublic"
            case feedbackSettings = "FeedbackSettings"
            case file = "File"
            case fileChanged = "FileChanged"
            case fileImported = "FileImported"
            case fileInDetail = "FileInDetail"
            case fileInList = "FileInList"
            case fileLink = "FileLink"
            case fileRead = "FileRead"
            case filesInProject = "FilesInProject"
            case folderPlace = "FolderPlace"
            case folderStep = "FolderStep"
            case forAgentsChanged = "ForAgentsChanged"
            case forgeConnected = "ForgeConnected"
            case forgeLink = "ForgeLink"
            case gifKey = "GifKey"
            case githubHello = "GithubHello"
            case githubLink = "GithubLink"
            case githubRepo = "GithubRepo"
            case githubRepos = "GithubRepos"
            case homeCalendar = "HomeCalendar"
            case homeChat = "HomeChat"
            case homeDueDay = "HomeDueDay"
            case homeFace = "HomeFace"
            case homeFile = "HomeFile"
            case homeList = "HomeList"
            case homeMessage = "HomeMessage"
            case homePost = "HomePost"
            case homeRoom = "HomeRoom"
            case homeTask = "HomeTask"
            case homeTasks = "HomeTasks"
            case hookAnswer = "HookAnswer"
            case hoursByPerson = "HoursByPerson"
            case hoursList = "HoursList"
            case importProgress = "ImportProgress"
            case importReport = "ImportReport"
            case importRun = "ImportRun"
            case importRuns = "ImportRuns"
            case importSource = "ImportSource"
            case importTeam = "ImportTeam"
            case importTeams = "ImportTeams"
            case importWaiting = "ImportWaiting"
            case inbox = "Inbox"
            case inboxCodeSent = "InboxCodeSent"
            case inboxSettings = "InboxSettings"
            case instance = "Instance"
            case instanceHealth = "InstanceHealth"
            case instanceLetter = "InstanceLetter"
            case instanceOwner = "InstanceOwner"
            case invite = "Invite"
            case inviteForMe = "InviteForMe"
            case inviteList = "InviteList"
            case inviteMade = "InviteMade"
            case invitePreview = "InvitePreview"
            case inviteRow = "InviteRow"
            case labelInProject = "LabelInProject"
            case labelOnTask = "LabelOnTask"
            case labelsInProject = "LabelsInProject"
            case leftWorkspace = "LeftWorkspace"
            case linkBack = "LinkBack"
            case linkPreview = "LinkPreview"
            case linksBack = "LinksBack"
            case listInProject = "ListInProject"
            case listPage = "ListPage"
            case listsInProject = "ListsInProject"
            case mailSetup = "MailSetup"
            case me = "Me"
            case meActor = "MeActor"
            case meEmail = "MeEmail"
            case membership = "Membership"
            case message = "Message"
            case messageInRoom = "MessageInRoom"
            case messagePage = "MessagePage"
            case messageRead = "MessageRead"
            case messageReader = "MessageReader"
            case messageSeen = "MessageSeen"
            case messagesImported = "MessagesImported"
            case messageUnread = "MessageUnread"
            case meWorkspace = "MeWorkspace"
            case moveStarted = "MoveStarted"
            case myTask = "MyTask"
            case myTaskList = "MyTaskList"
            case nameable = "Nameable"
            case nameables = "Nameables"
            case notification = "Notification"
            case notificationInInbox = "NotificationInInbox"
            case nowhereMe = "NowhereMe"
            case nowhereSession = "NowhereSession"
            case objectLink = "ObjectLink"
            case openOnPerson = "OpenOnPerson"
            case openRun = "OpenRun"
            case openRunList = "OpenRunList"
            case passwordChanged = "PasswordChanged"
            case passwordSet = "PasswordSet"
            case pausedRun = "PausedRun"
            case pending = "Pending"
            case peopleList = "PeopleList"
            case personDay = "PersonDay"
            case personHours = "PersonHours"
            case personInProject = "PersonInProject"
            case personInWorkspace = "PersonInWorkspace"
            case personOnPage = "PersonOnPage"
            case personPage = "PersonPage"
            case personWeek = "PersonWeek"
            case post = "Post"
            case postInList = "PostInList"
            case postInProject = "PostInProject"
            case postPage = "PostPage"
            case postPublished = "PostPublished"
            case postRead = "PostRead"
            case project = "Project"
            case projectBin = "ProjectBin"
            case projectForge = "ProjectForge"
            case projectGithub = "ProjectGithub"
            case projectHome = "ProjectHome"
            case projectInBin = "ProjectInBin"
            case projectInList = "ProjectInList"
            case projectMember = "ProjectMember"
            case projectMembers = "ProjectMembers"
            case projectPage = "ProjectPage"
            case projectSlack = "ProjectSlack"
            case providers = "Providers"
            case publicBoard = "PublicBoard"
            case publicBoardPage = "PublicBoardPage"
            case publicBoardPassword = "PublicBoardPassword"
            case publicBoardShared = "PublicBoardShared"
            case publicBoardTask = "PublicBoardTask"
            case publicDocument = "PublicDocument"
            case publicShare = "PublicShare"
            case pullMerged = "PullMerged"
            case pullOnTask = "PullOnTask"
            case pullToMerge = "PullToMerge"
            case pushDevice = "PushDevice"
            case pushDevices = "PushDevices"
            case pushTried = "PushTried"
            case pushTriedDevice = "PushTriedDevice"
            case questionAnswer = "QuestionAnswer"
            case questionApproval = "QuestionApproval"
            case questionChoice = "QuestionChoice"
            case questionInInbox = "QuestionInInbox"
            case realtimeEvent = "RealtimeEvent"
            case recoveryCodes = "RecoveryCodes"
            case removedFrom = "RemovedFrom"
            case contractRepeat = "Repeat"
            case repeatAt = "RepeatAt"
            case report = "Report"
            case reportDashboard = "ReportDashboard"
            case reportDay = "ReportDay"
            case reportDeadline = "ReportDeadline"
            case reportPerson = "ReportPerson"
            case reportProject = "ReportProject"
            case reportTask = "ReportTask"
            case reportWeek = "ReportWeek"
            case rewait = "Rewait"
            case roomHook = "RoomHook"
            case roomHookAddress = "RoomHookAddress"
            case roomHookList = "RoomHookList"
            case roomHooks = "RoomHooks"
            case roomPeople = "RoomPeople"
            case roomPerson = "RoomPerson"
            case runDetail = "RunDetail"
            case runHeld = "RunHeld"
            case runList = "RunList"
            case runnerClaimed = "RunnerClaimed"
            case runnerCLI = "RunnerCli"
            case runnerHelloAnswer = "RunnerHelloAnswer"
            case runnerPresence = "RunnerPresence"
            case runnerRun = "RunnerRun"
            case runnerStepsAnswer = "RunnerStepsAnswer"
            case runnerWaitingMessage = "RunnerWaitingMessage"
            case runRow = "RunRow"
            case runStep = "RunStep"
            case runStopped = "RunStopped"
            case savedTemplate = "SavedTemplate"
            case savedTemplates = "SavedTemplates"
            case scheduledMessage = "ScheduledMessage"
            case scheduledMessagePage = "ScheduledMessagePage"
            case scheduledMessageSaved = "ScheduledMessageSaved"
            case scheduledMessageSent = "ScheduledMessageSent"
            case searchResult = "SearchResult"
            case searchResults = "SearchResults"
            case seen = "Seen"
            case seenMarked = "SeenMarked"
            case seenPerson = "SeenPerson"
            case seenRead = "SeenRead"
            case serverRelease = "ServerRelease"
            case serverUpdate = "ServerUpdate"
            case serverVersion = "ServerVersion"
            case session = "Session"
            case sessionRow = "SessionRow"
            case sessions = "Sessions"
            case setupMail = "SetupMail"
            case setupState = "SetupState"
            case sharedInRoom = "SharedInRoom"
            case sharedInRoomPage = "SharedInRoomPage"
            case sharedProject = "SharedProject"
            case signInCodeAsked = "SignInCodeAsked"
            case slackChannel = "SlackChannel"
            case slackChannels = "SlackChannels"
            case slackHello = "SlackHello"
            case slackLink = "SlackLink"
            case spendList = "SpendList"
            case spendOnTask = "SpendOnTask"
            case step = "Step"
            case stepChanged = "StepChanged"
            case stepMade = "StepMade"
            case stoppedHere = "StoppedHere"
            case subscription = "Subscription"
            case task = "Task"
            case taskCard = "TaskCard"
            case taskCardFace = "TaskCardFace"
            case taskChanged = "TaskChanged"
            case taskCopied = "TaskCopied"
            case taskDeleted = "TaskDeleted"
            case taskDuplicated = "TaskDuplicated"
            case taskFromHook = "TaskFromHook"
            case taskInDetail = "TaskInDetail"
            case taskInList = "TaskInList"
            case taskInProject = "TaskInProject"
            case taskList = "TaskList"
            case taskPage = "TaskPage"
            case taskPicture = "TaskPicture"
            case taskPrompt = "TaskPrompt"
            case taskRead = "TaskRead"
            case taskRelated = "TaskRelated"
            case taskReminder = "TaskReminder"
            case taskReminderSet = "TaskReminderSet"
            case taskRunNow = "TaskRunNow"
            case tasksImported = "TasksImported"
            case taskTemplate = "TaskTemplate"
            case taskTemplatePart = "TaskTemplatePart"
            case taskTemplates = "TaskTemplates"
            case taskTryRun = "TaskTryRun"
            case taskVoted = "TaskVoted"
            case templateChanged = "TemplateChanged"
            case timeLogEntry = "TimeLogEntry"
            case timeLogPage = "TimeLogPage"
            case timeLogPerson = "TimeLogPerson"
            case timeOnObject = "TimeOnObject"
            case tokenMade = "TokenMade"
            case tokenRow = "TokenRow"
            case tokens = "Tokens"
            case tuffImport = "TuffImport"
            case tuffImports = "TuffImports"
            case tuffInvited = "TuffInvited"
            case tuffPreview = "TuffPreview"
            case twoFactor = "TwoFactor"
            case twoFactorBegun = "TwoFactorBegun"
            case unconfirmedAnswered = "UnconfirmedAnswered"
            case unconfirmedWorkspaces = "UnconfirmedWorkspaces"
            case user = "User"
            case verified = "Verified"
            case versionContributor = "VersionContributor"
            case waitingInvitations = "WaitingInvitations"
            case wayIn = "WayIn"
            case wayInAdded = "WayInAdded"
            case wayInStart = "WayInStart"
            case waysIn = "WaysIn"
            case webhookChanged = "WebhookChanged"
            case webhookMade = "WebhookMade"
            case webhookRow = "WebhookRow"
            case webhooks = "Webhooks"
            case workspace = "Workspace"
            case workspaceAddress = "WorkspaceAddress"
            case workspaceErasing = "WorkspaceErasing"
            case workspaceExport = "WorkspaceExport"
            case workspaceExportFacts = "WorkspaceExportFacts"
            case workspaceExportLink = "WorkspaceExportLink"
            case workspaceExports = "WorkspaceExports"
            case workspaceImport = "WorkspaceImport"
            case workspaceImports = "WorkspaceImports"
            case workspaceImportState = "WorkspaceImportState"
            case workspaceInList = "WorkspaceInList"
            case workspaceList = "WorkspaceList"
            case workspaceMade = "WorkspaceMade"
            case workspaceSettings = "WorkspaceSettings"
        }

        public init(activityEvent: ActivityEvent?, activityLine: ActivityLine?, activityPage: ActivityPage?, actor: Actor?, addressLink: AddressLink?, addressLinkAccount: AddressLinkAccount?, addressLinkKind: AddressLinkKind?, agentAllow: AgentAllow?, agentAllowList: AgentAllowList?, agentDeliveryMode: AgentDeliveryMode?, agentFacePick: AgentFacePick?, agentInRoom: AgentInRoom?, agentInRoomList: AgentInRoomList?, agentList: AgentList?, agentMade: AgentMade?, agentMemoryKept: AgentMemoryKept?, agentMessage: AgentMessage?, agentMessageList: AgentMessageList?, agentPauseOnTask: AgentPauseOnTask?, agentReachChanged: AgentReachChanged?, agentRow: AgentRow?, agentStatus: AgentStatus?, agentStatusList: AgentStatusList?, agentStatusSet: AgentStatusSet?, agentStopOnTask: AgentStopOnTask?, agentTokenMade: AgentTokenMade?, agentWork: AgentWork?, agentWorkStopped: AgentWorkStopped?, agentWorkTask: AgentWorkTask?, agentWorkTasks: AgentWorkTasks?, aiBudget: AIBudget?, apiError: APIError?, apiToken: APIToken?, approvalAsked: ApprovalAsked?, atNumber: AtNumber?, audienceChanged: AudienceChanged?, auditEvent: AuditEvent?, auditPage: AuditPage?, auditPeople: AuditPeople?, blockerAdded: BlockerAdded?, blockPair: BlockPair?, blockPairs: BlockPairs?, brand: Brand?, calendarFeed: CalendarFeed?, calendarFeedMade: CalendarFeedMade?, changeOnTask: ChangeOnTask?, comment: Comment?, commentOnObject: CommentOnObject?, commentRead: CommentRead?, commentsPage: CommentsPage?, conversation: Conversation?, conversationInList: ConversationInList?, conversationList: ConversationList?, count: Count?, countOrNone: CountOrNone?, created: Created?, cycleInProject: CycleInProject?, cyclesInProject: CyclesInProject?, deletedFile: DeletedFile?, deletedFilesPage: DeletedFilesPage?, deletionPlan: DeletionPlan?, desktopPush: DesktopPush?, directMade: DirectMade?, docVersion: DocVersion?, docVersionPage: DocVersionPage?, docVersionRead: DocVersionRead?, docVersionRestored: DocVersionRestored?, editorsChanged: EditorsChanged?, event: Event?, eventChanged: EventChanged?, eventInDetail: EventInDetail?, eventInList: EventInList?, eventOccurrence: EventOccurrence?, eventPage: EventPage?, eventRead: EventRead?, exportLeftOut: ExportLeftOut?, feedbackPublic: FeedbackPublic?, feedbackSettings: FeedbackSettings?, file: File?, fileChanged: FileChanged?, fileImported: FileImported?, fileInDetail: FileInDetail?, fileInList: FileInList?, fileLink: FileLink?, fileRead: FileRead?, filesInProject: FilesInProject?, folderPlace: FolderPlace?, folderStep: FolderStep?, forAgentsChanged: ForAgentsChanged?, forgeConnected: ForgeConnected?, forgeLink: ForgeLink?, gifKey: GIFKey?, githubHello: GithubHello?, githubLink: GithubLink?, githubRepo: GithubRepo?, githubRepos: GithubRepos?, homeCalendar: HomeCalendar?, homeChat: HomeChat?, homeDueDay: HomeDueDay?, homeFace: HomeFace?, homeFile: HomeFile?, homeList: HomeList?, homeMessage: HomeMessage?, homePost: HomePost?, homeRoom: HomeRoom?, homeTask: HomeTask?, homeTasks: HomeTasks?, hookAnswer: HookAnswer?, hoursByPerson: HoursByPerson?, hoursList: HoursList?, importProgress: ImportProgress?, importReport: [String: Int]?, importRun: ImportRun?, importRuns: ImportRuns?, importSource: ImportSource?, importTeam: ImportTeam?, importTeams: ImportTeams?, importWaiting: ImportWaiting?, inbox: Inbox?, inboxCodeSent: InboxCodeSent?, inboxSettings: InboxSettings?, instance: Instance?, instanceHealth: InstanceHealth?, instanceLetter: InstanceLetter?, instanceOwner: InstanceOwner?, invite: Invite?, inviteForMe: InviteForMe?, inviteList: InviteList?, inviteMade: InviteMade?, invitePreview: InvitePreview?, inviteRow: InviteRow?, labelInProject: LabelInProject?, labelOnTask: LabelOnTask?, labelsInProject: LabelsInProject?, leftWorkspace: LeftWorkspace?, linkBack: LinkBack?, linkPreview: LinkPreview?, linksBack: LinksBack?, listInProject: ListInProject?, listPage: ListPage?, listsInProject: ListsInProject?, mailSetup: MailSetup?, me: Me?, meActor: MeActor?, meEmail: MeEmail?, membership: Membership?, message: Message?, messageInRoom: MessageInRoom?, messagePage: MessagePage?, messageRead: MessageRead?, messageReader: MessageReader?, messageSeen: MessageSeen?, messagesImported: MessagesImported?, messageUnread: MessageUnread?, meWorkspace: MeWorkspace?, moveStarted: MoveStarted?, myTask: MyTask?, myTaskList: MyTaskList?, nameable: Nameable?, nameables: Nameables?, notification: Notification?, notificationInInbox: NotificationInInbox?, nowhereMe: NowhereMe?, nowhereSession: NowhereSession?, objectLink: ObjectLink?, openOnPerson: OpenOnPerson?, openRun: OpenRun?, openRunList: OpenRunList?, passwordChanged: PasswordChanged?, passwordSet: PasswordSet?, pausedRun: PausedRun?, pending: PendingClass?, peopleList: PeopleList?, personDay: PersonDay?, personHours: PersonHours?, personInProject: PersonInProject?, personInWorkspace: PersonInWorkspace?, personOnPage: PersonOnPage?, personPage: PersonPage?, personWeek: PersonWeek?, post: Post?, postInList: PostInList?, postInProject: PostInProject?, postPage: PostPage?, postPublished: PostPublished?, postRead: PostRead?, project: Project?, projectBin: ProjectBin?, projectForge: ProjectForge?, projectGithub: ProjectGithub?, projectHome: ProjectHome?, projectInBin: ProjectInBin?, projectInList: ProjectInList?, projectMember: ProjectMember?, projectMembers: ProjectMembers?, projectPage: ProjectPage?, projectSlack: ProjectSlack?, providers: Providers?, publicBoard: PublicBoardClass?, publicBoardPage: PublicBoardPage?, publicBoardPassword: PublicBoardPassword?, publicBoardShared: PublicBoardShared?, publicBoardTask: PublicBoardTaskClass?, publicDocument: PublicDocument?, publicShare: PublicShare?, pullMerged: PullMerged?, pullOnTask: PullOnTask?, pullToMerge: PullToMerge?, pushDevice: PushDevice?, pushDevices: PushDevices?, pushTried: PushTried?, pushTriedDevice: PushTriedDevice?, questionAnswer: QuestionAnswer?, questionApproval: QuestionApproval?, questionChoice: QuestionChoice?, questionInInbox: QuestionInInbox?, realtimeEvent: RealtimeEvent?, recoveryCodes: RecoveryCodes?, removedFrom: RemovedFrom?, contractRepeat: Repeat?, repeatAt: RepeatAt?, report: Report?, reportDashboard: ReportDashboard?, reportDay: ReportDay?, reportDeadline: ReportDeadline?, reportPerson: ReportPerson?, reportProject: ReportProject?, reportTask: ReportTask?, reportWeek: ReportWeek?, rewait: Rewait?, roomHook: RoomHook?, roomHookAddress: RoomHookAddress?, roomHookList: RoomHookList?, roomHooks: RoomHooks?, roomPeople: RoomPeople?, roomPerson: RoomPerson?, runDetail: RunDetail?, runHeld: RunHeld?, runList: RunList?, runnerClaimed: RunnerClaimed?, runnerCLI: RunnerCLI?, runnerHelloAnswer: RunnerHelloAnswer?, runnerPresence: RunnerPresence?, runnerRun: RunnerRun?, runnerStepsAnswer: RunnerStepsAnswer?, runnerWaitingMessage: RunnerWaitingMessage?, runRow: RunRow?, runStep: RunStep?, runStopped: RunStopped?, savedTemplate: SavedTemplate?, savedTemplates: SavedTemplates?, scheduledMessage: ScheduledMessage?, scheduledMessagePage: ScheduledMessagePage?, scheduledMessageSaved: ScheduledMessageSaved?, scheduledMessageSent: ScheduledMessageSent?, searchResult: SearchResult?, searchResults: SearchResults?, seen: Seen?, seenMarked: SeenMarked?, seenPerson: SeenPerson?, seenRead: SeenRead?, serverRelease: ServerRelease?, serverUpdate: ServerUpdate?, serverVersion: ServerVersion?, session: SessionClass?, sessionRow: SessionRow?, sessions: Sessions?, setupMail: SetupMail?, setupState: SetupState?, sharedInRoom: SharedInRoom?, sharedInRoomPage: SharedInRoomPage?, sharedProject: SharedProject?, signInCodeAsked: SignInCodeAsked?, slackChannel: SlackChannel?, slackChannels: SlackChannels?, slackHello: SlackHello?, slackLink: SlackLink?, spendList: SpendList?, spendOnTask: SpendOnTask?, step: Step?, stepChanged: StepChanged?, stepMade: StepMade?, stoppedHere: StoppedHere?, subscription: Subscription?, task: Task?, taskCard: TaskCard?, taskCardFace: TaskCardFace?, taskChanged: TaskChanged?, taskCopied: TaskCopied?, taskDeleted: TaskDeleted?, taskDuplicated: TaskDuplicated?, taskFromHook: TaskFromHook?, taskInDetail: TaskInDetail?, taskInList: TaskInList?, taskInProject: TaskInProject?, taskList: TaskList?, taskPage: TaskPage?, taskPicture: TaskPicture?, taskPrompt: TaskPrompt?, taskRead: TaskRead?, taskRelated: TaskRelated?, taskReminder: TaskReminder?, taskReminderSet: TaskReminderSet?, taskRunNow: TaskRunNow?, tasksImported: TasksImported?, taskTemplate: TaskTemplate?, taskTemplatePart: TaskTemplatePart?, taskTemplates: TaskTemplates?, taskTryRun: TaskTryRun?, taskVoted: TaskVoted?, templateChanged: TemplateChanged?, timeLogEntry: TimeLogEntry?, timeLogPage: TimeLogPage?, timeLogPerson: TimeLogPerson?, timeOnObject: TimeOnObject?, tokenMade: TokenMade?, tokenRow: TokenRow?, tokens: TokensClass?, tuffImport: TuffImport?, tuffImports: TuffImports?, tuffInvited: TuffInvited?, tuffPreview: TuffPreview?, twoFactor: TwoFactor?, twoFactorBegun: TwoFactorBegun?, unconfirmedAnswered: UnconfirmedAnswered?, unconfirmedWorkspaces: UnconfirmedWorkspaces?, user: User?, verified: Verified?, versionContributor: VersionContributor?, waitingInvitations: WaitingInvitations?, wayIn: WayIn?, wayInAdded: WayInAdded?, wayInStart: WayInStart?, waysIn: WaysIn?, webhookChanged: WebhookChanged?, webhookMade: WebhookMade?, webhookRow: WebhookRow?, webhooks: Webhooks?, workspace: WorkspaceClass?, workspaceAddress: WorkspaceAddress?, workspaceErasing: WorkspaceErasing?, workspaceExport: WorkspaceExport?, workspaceExportFacts: WorkspaceExportFacts?, workspaceExportLink: WorkspaceExportLink?, workspaceExports: WorkspaceExports?, workspaceImport: WorkspaceImport?, workspaceImports: WorkspaceImports?, workspaceImportState: WorkspaceImportState?, workspaceInList: WorkspaceInList?, workspaceList: WorkspaceList?, workspaceMade: WorkspaceMade?, workspaceSettings: WorkspaceSettings?) {
            self.activityEvent = activityEvent
            self.activityLine = activityLine
            self.activityPage = activityPage
            self.actor = actor
            self.addressLink = addressLink
            self.addressLinkAccount = addressLinkAccount
            self.addressLinkKind = addressLinkKind
            self.agentAllow = agentAllow
            self.agentAllowList = agentAllowList
            self.agentDeliveryMode = agentDeliveryMode
            self.agentFacePick = agentFacePick
            self.agentInRoom = agentInRoom
            self.agentInRoomList = agentInRoomList
            self.agentList = agentList
            self.agentMade = agentMade
            self.agentMemoryKept = agentMemoryKept
            self.agentMessage = agentMessage
            self.agentMessageList = agentMessageList
            self.agentPauseOnTask = agentPauseOnTask
            self.agentReachChanged = agentReachChanged
            self.agentRow = agentRow
            self.agentStatus = agentStatus
            self.agentStatusList = agentStatusList
            self.agentStatusSet = agentStatusSet
            self.agentStopOnTask = agentStopOnTask
            self.agentTokenMade = agentTokenMade
            self.agentWork = agentWork
            self.agentWorkStopped = agentWorkStopped
            self.agentWorkTask = agentWorkTask
            self.agentWorkTasks = agentWorkTasks
            self.aiBudget = aiBudget
            self.apiError = apiError
            self.apiToken = apiToken
            self.approvalAsked = approvalAsked
            self.atNumber = atNumber
            self.audienceChanged = audienceChanged
            self.auditEvent = auditEvent
            self.auditPage = auditPage
            self.auditPeople = auditPeople
            self.blockerAdded = blockerAdded
            self.blockPair = blockPair
            self.blockPairs = blockPairs
            self.brand = brand
            self.calendarFeed = calendarFeed
            self.calendarFeedMade = calendarFeedMade
            self.changeOnTask = changeOnTask
            self.comment = comment
            self.commentOnObject = commentOnObject
            self.commentRead = commentRead
            self.commentsPage = commentsPage
            self.conversation = conversation
            self.conversationInList = conversationInList
            self.conversationList = conversationList
            self.count = count
            self.countOrNone = countOrNone
            self.created = created
            self.cycleInProject = cycleInProject
            self.cyclesInProject = cyclesInProject
            self.deletedFile = deletedFile
            self.deletedFilesPage = deletedFilesPage
            self.deletionPlan = deletionPlan
            self.desktopPush = desktopPush
            self.directMade = directMade
            self.docVersion = docVersion
            self.docVersionPage = docVersionPage
            self.docVersionRead = docVersionRead
            self.docVersionRestored = docVersionRestored
            self.editorsChanged = editorsChanged
            self.event = event
            self.eventChanged = eventChanged
            self.eventInDetail = eventInDetail
            self.eventInList = eventInList
            self.eventOccurrence = eventOccurrence
            self.eventPage = eventPage
            self.eventRead = eventRead
            self.exportLeftOut = exportLeftOut
            self.feedbackPublic = feedbackPublic
            self.feedbackSettings = feedbackSettings
            self.file = file
            self.fileChanged = fileChanged
            self.fileImported = fileImported
            self.fileInDetail = fileInDetail
            self.fileInList = fileInList
            self.fileLink = fileLink
            self.fileRead = fileRead
            self.filesInProject = filesInProject
            self.folderPlace = folderPlace
            self.folderStep = folderStep
            self.forAgentsChanged = forAgentsChanged
            self.forgeConnected = forgeConnected
            self.forgeLink = forgeLink
            self.gifKey = gifKey
            self.githubHello = githubHello
            self.githubLink = githubLink
            self.githubRepo = githubRepo
            self.githubRepos = githubRepos
            self.homeCalendar = homeCalendar
            self.homeChat = homeChat
            self.homeDueDay = homeDueDay
            self.homeFace = homeFace
            self.homeFile = homeFile
            self.homeList = homeList
            self.homeMessage = homeMessage
            self.homePost = homePost
            self.homeRoom = homeRoom
            self.homeTask = homeTask
            self.homeTasks = homeTasks
            self.hookAnswer = hookAnswer
            self.hoursByPerson = hoursByPerson
            self.hoursList = hoursList
            self.importProgress = importProgress
            self.importReport = importReport
            self.importRun = importRun
            self.importRuns = importRuns
            self.importSource = importSource
            self.importTeam = importTeam
            self.importTeams = importTeams
            self.importWaiting = importWaiting
            self.inbox = inbox
            self.inboxCodeSent = inboxCodeSent
            self.inboxSettings = inboxSettings
            self.instance = instance
            self.instanceHealth = instanceHealth
            self.instanceLetter = instanceLetter
            self.instanceOwner = instanceOwner
            self.invite = invite
            self.inviteForMe = inviteForMe
            self.inviteList = inviteList
            self.inviteMade = inviteMade
            self.invitePreview = invitePreview
            self.inviteRow = inviteRow
            self.labelInProject = labelInProject
            self.labelOnTask = labelOnTask
            self.labelsInProject = labelsInProject
            self.leftWorkspace = leftWorkspace
            self.linkBack = linkBack
            self.linkPreview = linkPreview
            self.linksBack = linksBack
            self.listInProject = listInProject
            self.listPage = listPage
            self.listsInProject = listsInProject
            self.mailSetup = mailSetup
            self.me = me
            self.meActor = meActor
            self.meEmail = meEmail
            self.membership = membership
            self.message = message
            self.messageInRoom = messageInRoom
            self.messagePage = messagePage
            self.messageRead = messageRead
            self.messageReader = messageReader
            self.messageSeen = messageSeen
            self.messagesImported = messagesImported
            self.messageUnread = messageUnread
            self.meWorkspace = meWorkspace
            self.moveStarted = moveStarted
            self.myTask = myTask
            self.myTaskList = myTaskList
            self.nameable = nameable
            self.nameables = nameables
            self.notification = notification
            self.notificationInInbox = notificationInInbox
            self.nowhereMe = nowhereMe
            self.nowhereSession = nowhereSession
            self.objectLink = objectLink
            self.openOnPerson = openOnPerson
            self.openRun = openRun
            self.openRunList = openRunList
            self.passwordChanged = passwordChanged
            self.passwordSet = passwordSet
            self.pausedRun = pausedRun
            self.pending = pending
            self.peopleList = peopleList
            self.personDay = personDay
            self.personHours = personHours
            self.personInProject = personInProject
            self.personInWorkspace = personInWorkspace
            self.personOnPage = personOnPage
            self.personPage = personPage
            self.personWeek = personWeek
            self.post = post
            self.postInList = postInList
            self.postInProject = postInProject
            self.postPage = postPage
            self.postPublished = postPublished
            self.postRead = postRead
            self.project = project
            self.projectBin = projectBin
            self.projectForge = projectForge
            self.projectGithub = projectGithub
            self.projectHome = projectHome
            self.projectInBin = projectInBin
            self.projectInList = projectInList
            self.projectMember = projectMember
            self.projectMembers = projectMembers
            self.projectPage = projectPage
            self.projectSlack = projectSlack
            self.providers = providers
            self.publicBoard = publicBoard
            self.publicBoardPage = publicBoardPage
            self.publicBoardPassword = publicBoardPassword
            self.publicBoardShared = publicBoardShared
            self.publicBoardTask = publicBoardTask
            self.publicDocument = publicDocument
            self.publicShare = publicShare
            self.pullMerged = pullMerged
            self.pullOnTask = pullOnTask
            self.pullToMerge = pullToMerge
            self.pushDevice = pushDevice
            self.pushDevices = pushDevices
            self.pushTried = pushTried
            self.pushTriedDevice = pushTriedDevice
            self.questionAnswer = questionAnswer
            self.questionApproval = questionApproval
            self.questionChoice = questionChoice
            self.questionInInbox = questionInInbox
            self.realtimeEvent = realtimeEvent
            self.recoveryCodes = recoveryCodes
            self.removedFrom = removedFrom
            self.contractRepeat = contractRepeat
            self.repeatAt = repeatAt
            self.report = report
            self.reportDashboard = reportDashboard
            self.reportDay = reportDay
            self.reportDeadline = reportDeadline
            self.reportPerson = reportPerson
            self.reportProject = reportProject
            self.reportTask = reportTask
            self.reportWeek = reportWeek
            self.rewait = rewait
            self.roomHook = roomHook
            self.roomHookAddress = roomHookAddress
            self.roomHookList = roomHookList
            self.roomHooks = roomHooks
            self.roomPeople = roomPeople
            self.roomPerson = roomPerson
            self.runDetail = runDetail
            self.runHeld = runHeld
            self.runList = runList
            self.runnerClaimed = runnerClaimed
            self.runnerCLI = runnerCLI
            self.runnerHelloAnswer = runnerHelloAnswer
            self.runnerPresence = runnerPresence
            self.runnerRun = runnerRun
            self.runnerStepsAnswer = runnerStepsAnswer
            self.runnerWaitingMessage = runnerWaitingMessage
            self.runRow = runRow
            self.runStep = runStep
            self.runStopped = runStopped
            self.savedTemplate = savedTemplate
            self.savedTemplates = savedTemplates
            self.scheduledMessage = scheduledMessage
            self.scheduledMessagePage = scheduledMessagePage
            self.scheduledMessageSaved = scheduledMessageSaved
            self.scheduledMessageSent = scheduledMessageSent
            self.searchResult = searchResult
            self.searchResults = searchResults
            self.seen = seen
            self.seenMarked = seenMarked
            self.seenPerson = seenPerson
            self.seenRead = seenRead
            self.serverRelease = serverRelease
            self.serverUpdate = serverUpdate
            self.serverVersion = serverVersion
            self.session = session
            self.sessionRow = sessionRow
            self.sessions = sessions
            self.setupMail = setupMail
            self.setupState = setupState
            self.sharedInRoom = sharedInRoom
            self.sharedInRoomPage = sharedInRoomPage
            self.sharedProject = sharedProject
            self.signInCodeAsked = signInCodeAsked
            self.slackChannel = slackChannel
            self.slackChannels = slackChannels
            self.slackHello = slackHello
            self.slackLink = slackLink
            self.spendList = spendList
            self.spendOnTask = spendOnTask
            self.step = step
            self.stepChanged = stepChanged
            self.stepMade = stepMade
            self.stoppedHere = stoppedHere
            self.subscription = subscription
            self.task = task
            self.taskCard = taskCard
            self.taskCardFace = taskCardFace
            self.taskChanged = taskChanged
            self.taskCopied = taskCopied
            self.taskDeleted = taskDeleted
            self.taskDuplicated = taskDuplicated
            self.taskFromHook = taskFromHook
            self.taskInDetail = taskInDetail
            self.taskInList = taskInList
            self.taskInProject = taskInProject
            self.taskList = taskList
            self.taskPage = taskPage
            self.taskPicture = taskPicture
            self.taskPrompt = taskPrompt
            self.taskRead = taskRead
            self.taskRelated = taskRelated
            self.taskReminder = taskReminder
            self.taskReminderSet = taskReminderSet
            self.taskRunNow = taskRunNow
            self.tasksImported = tasksImported
            self.taskTemplate = taskTemplate
            self.taskTemplatePart = taskTemplatePart
            self.taskTemplates = taskTemplates
            self.taskTryRun = taskTryRun
            self.taskVoted = taskVoted
            self.templateChanged = templateChanged
            self.timeLogEntry = timeLogEntry
            self.timeLogPage = timeLogPage
            self.timeLogPerson = timeLogPerson
            self.timeOnObject = timeOnObject
            self.tokenMade = tokenMade
            self.tokenRow = tokenRow
            self.tokens = tokens
            self.tuffImport = tuffImport
            self.tuffImports = tuffImports
            self.tuffInvited = tuffInvited
            self.tuffPreview = tuffPreview
            self.twoFactor = twoFactor
            self.twoFactorBegun = twoFactorBegun
            self.unconfirmedAnswered = unconfirmedAnswered
            self.unconfirmedWorkspaces = unconfirmedWorkspaces
            self.user = user
            self.verified = verified
            self.versionContributor = versionContributor
            self.waitingInvitations = waitingInvitations
            self.wayIn = wayIn
            self.wayInAdded = wayInAdded
            self.wayInStart = wayInStart
            self.waysIn = waysIn
            self.webhookChanged = webhookChanged
            self.webhookMade = webhookMade
            self.webhookRow = webhookRow
            self.webhooks = webhooks
            self.workspace = workspace
            self.workspaceAddress = workspaceAddress
            self.workspaceErasing = workspaceErasing
            self.workspaceExport = workspaceExport
            self.workspaceExportFacts = workspaceExportFacts
            self.workspaceExportLink = workspaceExportLink
            self.workspaceExports = workspaceExports
            self.workspaceImport = workspaceImport
            self.workspaceImports = workspaceImports
            self.workspaceImportState = workspaceImportState
            self.workspaceInList = workspaceInList
            self.workspaceList = workspaceList
            self.workspaceMade = workspaceMade
            self.workspaceSettings = workspaceSettings
        }
    }

    // MARK: - ActivityEvent
    public struct ActivityEvent: Codable, Sendable {
        public let action: String
        public let actorID: String
        public let at: String
        public let id: String
        public let meta: [String: JSONAny]
        public let objectID: String?
        public let objectType: String?
        public let origin: Origin
        public let projectID: String?
        public let workspaceID: String

        public enum CodingKeys: String, CodingKey {
            case action
            case actorID = "actor_id"
            case at, id, meta
            case objectID = "object_id"
            case objectType = "object_type"
            case origin
            case projectID = "project_id"
            case workspaceID = "workspace_id"
        }

        public init(action: String, actorID: String, at: String, id: String, meta: [String: JSONAny], objectID: String?, objectType: String?, origin: Origin, projectID: String?, workspaceID: String) {
            self.action = action
            self.actorID = actorID
            self.at = at
            self.id = id
            self.meta = meta
            self.objectID = objectID
            self.objectType = objectType
            self.origin = origin
            self.projectID = projectID
            self.workspaceID = workspaceID
        }
    }

    public enum Origin: String, Codable, Sendable {
        case android = "android"
        case gitea = "gitea"
        case github = "github"
        case gitlab = "gitlab"
        case ios = "ios"
        case macos = "macos"
        case mcp = "mcp"
        case originImport = "import"
        case system = "system"
        case web = "web"
    }

    // MARK: - ActivityLine
    public struct ActivityLine: Codable, Sendable {
        public let action: String
        public let actorAvatarURL: String?
        public let actorID: String?
        public let actorName: String?
        public let at: String
        public let id: String
        public let meta: JSONAny?
        public let objectID: String?
        public let objectNumber: CountOrNone?
        public let objectTitle, objectType, origin: String?
        public let projectID: String?
        public let projectKey, projectName, projectSlug: String?

        public enum CodingKeys: String, CodingKey {
            case action
            case actorAvatarURL = "actor_avatar_url"
            case actorID = "actor_id"
            case actorName = "actor_name"
            case at, id, meta
            case objectID = "object_id"
            case objectNumber = "object_number"
            case objectTitle = "object_title"
            case objectType = "object_type"
            case origin
            case projectID = "project_id"
            case projectKey = "project_key"
            case projectName = "project_name"
            case projectSlug = "project_slug"
        }

        public init(action: String, actorAvatarURL: String?, actorID: String?, actorName: String?, at: String, id: String, meta: JSONAny?, objectID: String?, objectNumber: CountOrNone?, objectTitle: String?, objectType: String?, origin: String?, projectID: String?, projectKey: String?, projectName: String?, projectSlug: String?) {
            self.action = action
            self.actorAvatarURL = actorAvatarURL
            self.actorID = actorID
            self.actorName = actorName
            self.at = at
            self.id = id
            self.meta = meta
            self.objectID = objectID
            self.objectNumber = objectNumber
            self.objectTitle = objectTitle
            self.objectType = objectType
            self.origin = origin
            self.projectID = projectID
            self.projectKey = projectKey
            self.projectName = projectName
            self.projectSlug = projectSlug
        }
    }

    public enum CountOrNone: Codable, Sendable {
        case double(Double)
        case string(String)
        case null

        public init(from decoder: Decoder) throws {
            let container = try decoder.singleValueContainer()
            if let x = try? container.decode(Double.self) {
                self = .double(x)
                return
            }
            if let x = try? container.decode(String.self) {
                self = .string(x)
                return
            }
            if container.decodeNil() {
                self = .null
                return
            }
            throw DecodingError.typeMismatch(CountOrNone.self, DecodingError.Context(codingPath: decoder.codingPath, debugDescription: "Wrong type for CountOrNone"))
        }

        public func encode(to encoder: Encoder) throws {
            var container = encoder.singleValueContainer()
            switch self {
            case .double(let x):
                try container.encode(x)
            case .string(let x):
                try container.encode(x)
            case .null:
                try container.encodeNil()
            }
        }
    }

    // MARK: - ActivityPage
    public struct ActivityPage: Codable, Sendable {
        public let events: [ActivityLine]
        public let nextCursor: String?

        public enum CodingKeys: String, CodingKey {
            case events
            case nextCursor = "next_cursor"
        }

        public init(events: [ActivityLine], nextCursor: String?) {
            self.events = events
            self.nextCursor = nextCursor
        }
    }

    // MARK: - Actor
    public struct Actor: Codable, Sendable {
        public let avatarURL: String?
        public let createdAt: String
        public let deletedAt: String?
        public let id: String
        public let name: String
        public let title: String?
        public let updatedAt: String

        public enum CodingKeys: String, CodingKey {
            case avatarURL = "avatar_url"
            case createdAt = "created_at"
            case deletedAt = "deleted_at"
            case id, name, title
            case updatedAt = "updated_at"
        }

        public init(avatarURL: String?, createdAt: String, deletedAt: String?, id: String, name: String, title: String?, updatedAt: String) {
            self.avatarURL = avatarURL
            self.createdAt = createdAt
            self.deletedAt = deletedAt
            self.id = id
            self.name = name
            self.title = title
            self.updatedAt = updatedAt
        }
    }

    // MARK: - AddressLink
    public struct AddressLink: Codable, Sendable {
        public let account: AddressLinkAccount
        public let email: String
        public let kind: AddressLinkKind
        public let needsSession: Bool

        public enum CodingKeys: String, CodingKey {
            case account, email, kind
            case needsSession = "needs_session"
        }

        public init(account: AddressLinkAccount, email: String, kind: AddressLinkKind, needsSession: Bool) {
            self.account = account
            self.email = email
            self.kind = kind
            self.needsSession = needsSession
        }
    }

    // MARK: - AddressLinkAccount
    public struct AddressLinkAccount: Codable, Sendable {
        public let email: String
        public let id: String
        public let name: String

        public init(email: String, id: String, name: String) {
            self.email = email
            self.id = id
            self.name = name
        }
    }

    public enum AddressLinkKind: String, Codable, Sendable {
        case approve = "approve"
        case email = "email"
    }

    // MARK: - AgentAllow
    public struct AgentAllow: Codable, Sendable {
        public let id: String
        public let kind, madeAt: String
        public let madeBy: String?
        public let madeByName: String?
        public let projectID: String
        public let projectName: String

        public enum CodingKeys: String, CodingKey {
            case id, kind
            case madeAt = "made_at"
            case madeBy = "made_by"
            case madeByName = "made_by_name"
            case projectID = "project_id"
            case projectName = "project_name"
        }

        public init(id: String, kind: String, madeAt: String, madeBy: String?, madeByName: String?, projectID: String, projectName: String) {
            self.id = id
            self.kind = kind
            self.madeAt = madeAt
            self.madeBy = madeBy
            self.madeByName = madeByName
            self.projectID = projectID
            self.projectName = projectName
        }
    }

    // MARK: - AgentAllowList
    public struct AgentAllowList: Codable, Sendable {
        public let allows: [AgentAllow]

        public init(allows: [AgentAllow]) {
            self.allows = allows
        }
    }

    public enum AgentDeliveryMode: String, Codable, Sendable {
        case next = "next"
        case now = "now"
        case restart = "restart"
    }

    // MARK: - AgentFacePick
    public struct AgentFacePick: Codable, Sendable {
        public let preset: Preset
        public let tint: Tint?

        public init(preset: Preset, tint: Tint?) {
            self.preset = preset
            self.tint = tint
        }
    }

    public enum Preset: String, Codable, Sendable {
        case blob1 = "blob-1"
        case blob2 = "blob-2"
        case blob3 = "blob-3"
        case blob4 = "blob-4"
        case bot1 = "bot-1"
        case bot10 = "bot-10"
        case bot2 = "bot-2"
        case bot3 = "bot-3"
        case bot4 = "bot-4"
        case bot5 = "bot-5"
        case bot6 = "bot-6"
        case bot7 = "bot-7"
        case bot8 = "bot-8"
        case bot9 = "bot-9"
        case geo1 = "geo-1"
        case geo2 = "geo-2"
        case geo3 = "geo-3"
        case geo4 = "geo-4"
    }

    public enum Tint: String, Codable, Sendable {
        case blue = "blue"
        case graphite = "graphite"
        case green = "green"
        case indigo = "indigo"
        case mint = "mint"
        case orange = "orange"
        case pink = "pink"
        case porcelain = "porcelain"
        case purple = "purple"
        case red = "red"
        case teal = "teal"
        case yellow = "yellow"
    }

    // MARK: - AgentInRoom
    public struct AgentInRoom: Codable, Sendable {
        public let agentID: String
        public let canStop: Bool?
        public let doing: String?
        public let messageID: String?
        public let name: String
        public let threadID: String?
        public let until: String

        public enum CodingKeys: String, CodingKey {
            case agentID = "agent_id"
            case canStop = "can_stop"
            case doing
            case messageID = "message_id"
            case name
            case threadID = "thread_id"
            case until
        }

        public init(agentID: String, canStop: Bool?, doing: String?, messageID: String?, name: String, threadID: String?, until: String) {
            self.agentID = agentID
            self.canStop = canStop
            self.doing = doing
            self.messageID = messageID
            self.name = name
            self.threadID = threadID
            self.until = until
        }
    }

    // MARK: - AgentInRoomList
    public struct AgentInRoomList: Codable, Sendable {
        public let working: [AgentInRoom]

        public init(working: [AgentInRoom]) {
            self.working = working
        }
    }

    // MARK: - AgentList
    public struct AgentList: Codable, Sendable {
        public let agents: [AgentRow]

        public init(agents: [AgentRow]) {
            self.agents = agents
        }
    }

    // MARK: - AgentRow
    public struct AgentRow: Codable, Sendable {
        public let activeAt: String?
        public let actorID: String
        public let authorizationSet: Bool?
        public let avatarTint, avatarURL: String?
        public let canDisconnect: Bool
        public let canGitWithoutAsking, canGitWithoutAskingOff: Bool?
        public let canManage: Bool
        public let chosenPeople: [ChosenPerson]?
        public let cli: String?
        public let concurrency: Int?
        public let connections: [ConnectionElement]?
        public let createdAt: String
        public let createdBy: String
        public let createdByName: String
        public let description: String?
        public let gitWithoutAsking: Bool?
        public let instructions: String?
        public let mayGiveWork: Bool?
        public let memory: [AgentRowMemory]?
        public let model: String?
        public let name: String
        public let offeredProjectIDS, projectIDS: [String]
        public let reach: String
        public let readOnly: Bool?
        public let runner: RunnerPresence?
        public let status: AgentStatus?
        public let stopped: Bool?
        public let takesWorkFrom: TakesWorkFrom?
        public let thinking: String?
        public let webhookShape: String?
        public let webhookStopped: Bool?
        public let webhookURL: String?

        public enum CodingKeys: String, CodingKey {
            case activeAt = "active_at"
            case actorID = "actor_id"
            case authorizationSet = "authorization_set"
            case avatarTint = "avatar_tint"
            case avatarURL = "avatar_url"
            case canDisconnect = "can_disconnect"
            case canGitWithoutAsking = "can_git_without_asking"
            case canGitWithoutAskingOff = "can_git_without_asking_off"
            case canManage = "can_manage"
            case chosenPeople = "chosen_people"
            case cli, concurrency, connections
            case createdAt = "created_at"
            case createdBy = "created_by"
            case createdByName = "created_by_name"
            case description
            case gitWithoutAsking = "git_without_asking"
            case instructions
            case mayGiveWork = "may_give_work"
            case memory, model, name
            case offeredProjectIDS = "offered_project_ids"
            case projectIDS = "project_ids"
            case reach
            case readOnly = "read_only"
            case runner, status, stopped
            case takesWorkFrom = "takes_work_from"
            case thinking
            case webhookShape = "webhook_shape"
            case webhookStopped = "webhook_stopped"
            case webhookURL = "webhook_url"
        }

        public init(activeAt: String?, actorID: String, authorizationSet: Bool?, avatarTint: String?, avatarURL: String?, canDisconnect: Bool, canGitWithoutAsking: Bool?, canGitWithoutAskingOff: Bool?, canManage: Bool, chosenPeople: [ChosenPerson]?, cli: String?, concurrency: Int?, connections: [ConnectionElement]?, createdAt: String, createdBy: String, createdByName: String, description: String?, gitWithoutAsking: Bool?, instructions: String?, mayGiveWork: Bool?, memory: [AgentRowMemory]?, model: String?, name: String, offeredProjectIDS: [String], projectIDS: [String], reach: String, readOnly: Bool?, runner: RunnerPresence?, status: AgentStatus?, stopped: Bool?, takesWorkFrom: TakesWorkFrom?, thinking: String?, webhookShape: String?, webhookStopped: Bool?, webhookURL: String?) {
            self.activeAt = activeAt
            self.actorID = actorID
            self.authorizationSet = authorizationSet
            self.avatarTint = avatarTint
            self.avatarURL = avatarURL
            self.canDisconnect = canDisconnect
            self.canGitWithoutAsking = canGitWithoutAsking
            self.canGitWithoutAskingOff = canGitWithoutAskingOff
            self.canManage = canManage
            self.chosenPeople = chosenPeople
            self.cli = cli
            self.concurrency = concurrency
            self.connections = connections
            self.createdAt = createdAt
            self.createdBy = createdBy
            self.createdByName = createdByName
            self.description = description
            self.gitWithoutAsking = gitWithoutAsking
            self.instructions = instructions
            self.mayGiveWork = mayGiveWork
            self.memory = memory
            self.model = model
            self.name = name
            self.offeredProjectIDS = offeredProjectIDS
            self.projectIDS = projectIDS
            self.reach = reach
            self.readOnly = readOnly
            self.runner = runner
            self.status = status
            self.stopped = stopped
            self.takesWorkFrom = takesWorkFrom
            self.thinking = thinking
            self.webhookShape = webhookShape
            self.webhookStopped = webhookStopped
            self.webhookURL = webhookURL
        }
    }

    // MARK: - ChosenPerson
    public struct ChosenPerson: Codable, Sendable {
        public let actorID: String
        public let name: String

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case name
        }

        public init(actorID: String, name: String) {
            self.actorID = actorID
            self.name = name
        }
    }

    // MARK: - ConnectionElement
    public struct ConnectionElement: Codable, Sendable {
        public let client, createdAt: String
        public let id: String
        public let linkedByName: String

        public enum CodingKeys: String, CodingKey {
            case client
            case createdAt = "created_at"
            case id
            case linkedByName = "linked_by_name"
        }

        public init(client: String, createdAt: String, id: String, linkedByName: String) {
            self.client = client
            self.createdAt = createdAt
            self.id = id
            self.linkedByName = linkedByName
        }
    }

    // MARK: - AgentRowMemory
    public struct AgentRowMemory: Codable, Sendable {
        public let id: String
        public let name: String
        public let number: Int
        public let projectID: String

        public enum CodingKeys: String, CodingKey {
            case id, name, number
            case projectID = "project_id"
        }

        public init(id: String, name: String, number: Int, projectID: String) {
            self.id = id
            self.name = name
            self.number = number
            self.projectID = projectID
        }
    }

    // MARK: - RunnerPresence
    public struct RunnerPresence: Codable, Sendable {
        public let clis: [RunnerCLI]
        public let lastSeen, machine: String
        public let mcp: [String: [MCP]]?
        public let onAir: Bool
        public let skills: [String: [Skill]]?
        public let version: String

        public enum CodingKeys: String, CodingKey {
            case clis
            case lastSeen = "last_seen"
            case machine, mcp
            case onAir = "on_air"
            case skills, version
        }

        public init(clis: [RunnerCLI], lastSeen: String, machine: String, mcp: [String: [MCP]]?, onAir: Bool, skills: [String: [Skill]]?, version: String) {
            self.clis = clis
            self.lastSeen = lastSeen
            self.machine = machine
            self.mcp = mcp
            self.onAir = onAir
            self.skills = skills
            self.version = version
        }
    }

    // MARK: - RunnerCLI
    public struct RunnerCLI: Codable, Sendable {
        public let broken: Bool?
        public let models: [Model]?
        public let name: String
        public let others: [String]?
        public let outdated: Bool
        public let path: String?
        public let version: String?

        public init(broken: Bool?, models: [Model]?, name: String, others: [String]?, outdated: Bool, path: String?, version: String?) {
            self.broken = broken
            self.models = models
            self.name = name
            self.others = others
            self.outdated = outdated
            self.path = path
            self.version = version
        }
    }

    // MARK: - Model
    public struct Model: Codable, Sendable {
        public let id, name: String

        public init(id: String, name: String) {
            self.id = id
            self.name = name
        }
    }

    // MARK: - MCP
    public struct MCP: Codable, Sendable {
        public let name: String
        public let ours: Bool
        public let source, transport: String

        public init(name: String, ours: Bool, source: String, transport: String) {
            self.name = name
            self.ours = ours
            self.source = source
            self.transport = transport
        }
    }

    // MARK: - Skill
    public struct Skill: Codable, Sendable {
        public let name, source: String

        public init(name: String, source: String) {
            self.name = name
            self.source = source
        }
    }

    // MARK: - AgentStatus
    public struct AgentStatus: Codable, Sendable {
        public let agentID: String
        public let at: String
        public let canStop: Bool?
        public let conversationID: String?
        public let doing: String
        public let projectID: String?
        public let since: String
        public let taskID: String?
        public let taskNumber: Int?
        public let threadID: String?
        public let until: String

        public enum CodingKeys: String, CodingKey {
            case agentID = "agent_id"
            case at
            case canStop = "can_stop"
            case conversationID = "conversation_id"
            case doing
            case projectID = "project_id"
            case since
            case taskID = "task_id"
            case taskNumber = "task_number"
            case threadID = "thread_id"
            case until
        }

        public init(agentID: String, at: String, canStop: Bool?, conversationID: String?, doing: String, projectID: String?, since: String, taskID: String?, taskNumber: Int?, threadID: String?, until: String) {
            self.agentID = agentID
            self.at = at
            self.canStop = canStop
            self.conversationID = conversationID
            self.doing = doing
            self.projectID = projectID
            self.since = since
            self.taskID = taskID
            self.taskNumber = taskNumber
            self.threadID = threadID
            self.until = until
        }
    }

    public enum TakesWorkFrom: String, Codable, Sendable {
        case connector = "connector"
        case project = "project"
    }

    // MARK: - AgentMade
    public struct AgentMade: Codable, Sendable {
        public let agentID: String
        public let secret: String?
        public let token: String

        public enum CodingKeys: String, CodingKey {
            case agentID = "agent_id"
            case secret, token
        }

        public init(agentID: String, secret: String?, token: String) {
            self.agentID = agentID
            self.secret = secret
            self.token = token
        }
    }

    // MARK: - AgentMemoryKept
    public struct AgentMemoryKept: Codable, Sendable {
        public let characters: Int
        public let id: String
        public let made: Bool
        public let most: Int
        public let number: Int?
        public let ok: Bool

        public init(characters: Int, id: String, made: Bool, most: Int, number: Int?, ok: Bool) {
            self.characters = characters
            self.id = id
            self.made = made
            self.most = most
            self.number = number
            self.ok = ok
        }
    }

    // MARK: - AgentMessage
    public struct AgentMessage: Codable, Sendable {
        public let agentID: String
        public let agentName: String
        public let byID: String?
        public let byName: String?
        public let canRemove: Bool
        public let commentID: String?
        public let excerpt: String?
        public let handedAt: String
        public let id: String
        public let messageID: String?
        public let mode: AgentDeliveryMode
        public let runID: String
        public let state: AgentMessageState
        public let takenAt: String?
        public let threadID: String?

        public enum CodingKeys: String, CodingKey {
            case agentID = "agent_id"
            case agentName = "agent_name"
            case byID = "by_id"
            case byName = "by_name"
            case canRemove = "can_remove"
            case commentID = "comment_id"
            case excerpt
            case handedAt = "handed_at"
            case id
            case messageID = "message_id"
            case mode
            case runID = "run_id"
            case state
            case takenAt = "taken_at"
            case threadID = "thread_id"
        }

        public init(agentID: String, agentName: String, byID: String?, byName: String?, canRemove: Bool, commentID: String?, excerpt: String?, handedAt: String, id: String, messageID: String?, mode: AgentDeliveryMode, runID: String, state: AgentMessageState, takenAt: String?, threadID: String?) {
            self.agentID = agentID
            self.agentName = agentName
            self.byID = byID
            self.byName = byName
            self.canRemove = canRemove
            self.commentID = commentID
            self.excerpt = excerpt
            self.handedAt = handedAt
            self.id = id
            self.messageID = messageID
            self.mode = mode
            self.runID = runID
            self.state = state
            self.takenAt = takenAt
            self.threadID = threadID
        }
    }

    public enum AgentMessageState: String, Codable, Sendable {
        case dropped = "dropped"
        case handed = "handed"
        case removed = "removed"
        case returned = "returned"
        case taken = "taken"
        case waiting = "waiting"
    }

    // MARK: - AgentMessageList
    public struct AgentMessageList: Codable, Sendable {
        public let messages: [AgentMessage]
        public let nextCursor: String?

        public enum CodingKeys: String, CodingKey {
            case messages
            case nextCursor = "next_cursor"
        }

        public init(messages: [AgentMessage], nextCursor: String?) {
            self.messages = messages
            self.nextCursor = nextCursor
        }
    }

    // MARK: - AgentPauseOnTask
    public struct AgentPauseOnTask: Codable, Sendable {
        public let agentID: String
        public let agentName, at: String
        public let byName: String?
        public let canContinue: Bool
        public let runID: String

        public enum CodingKeys: String, CodingKey {
            case agentID = "agent_id"
            case agentName = "agent_name"
            case at
            case byName = "by_name"
            case canContinue = "can_continue"
            case runID = "run_id"
        }

        public init(agentID: String, agentName: String, at: String, byName: String?, canContinue: Bool, runID: String) {
            self.agentID = agentID
            self.agentName = agentName
            self.at = at
            self.byName = byName
            self.canContinue = canContinue
            self.runID = runID
        }
    }

    // MARK: - AgentReachChanged
    public struct AgentReachChanged: Codable, Sendable {
        public let authorizationCleared, ok: Bool
        public let secret: String?

        public enum CodingKeys: String, CodingKey {
            case authorizationCleared = "authorization_cleared"
            case ok, secret
        }

        public init(authorizationCleared: Bool, ok: Bool, secret: String?) {
            self.authorizationCleared = authorizationCleared
            self.ok = ok
            self.secret = secret
        }
    }

    // MARK: - AgentStatusList
    public struct AgentStatusList: Codable, Sendable {
        public let working: [AgentStatus]

        public init(working: [AgentStatus]) {
            self.working = working
        }
    }

    // MARK: - AgentStatusSet
    public struct AgentStatusSet: Codable, Sendable {
        public let status: AgentStatus?
        public let stopped: StoppedHere?

        public init(status: AgentStatus?, stopped: StoppedHere?) {
            self.status = status
            self.stopped = stopped
        }
    }

    // MARK: - StoppedHere
    public struct StoppedHere: Codable, Sendable {
        public let at: String
        public let byName: String?

        public enum CodingKeys: String, CodingKey {
            case at
            case byName = "by_name"
        }

        public init(at: String, byName: String?) {
            self.at = at
            self.byName = byName
        }
    }

    // MARK: - AgentStopOnTask
    public struct AgentStopOnTask: Codable, Sendable {
        public let agentID: String
        public let agentName, at: String
        public let byName: String?

        public enum CodingKeys: String, CodingKey {
            case agentID = "agent_id"
            case agentName = "agent_name"
            case at
            case byName = "by_name"
        }

        public init(agentID: String, agentName: String, at: String, byName: String?) {
            self.agentID = agentID
            self.agentName = agentName
            self.at = at
            self.byName = byName
        }
    }

    // MARK: - AgentTokenMade
    public struct AgentTokenMade: Codable, Sendable {
        public let token: String

        public init(token: String) {
            self.token = token
        }
    }

    // MARK: - AgentWork
    public struct AgentWork: Codable, Sendable {
        public let answered, asked: Count
        public let costUsd: Double?
        public let events: [ActivityLine]
        public let finished, agentWorkOpen: Count
        public let period: Period
        public let since: String
        public let spentOn: Count
        public let tokens: Double
        public let took: Count

        public enum CodingKeys: String, CodingKey {
            case answered, asked
            case costUsd = "cost_usd"
            case events, finished
            case agentWorkOpen = "open"
            case period, since
            case spentOn = "spent_on"
            case tokens, took
        }

        public init(answered: Count, asked: Count, costUsd: Double?, events: [ActivityLine], finished: Count, agentWorkOpen: Count, period: Period, since: String, spentOn: Count, tokens: Double, took: Count) {
            self.answered = answered
            self.asked = asked
            self.costUsd = costUsd
            self.events = events
            self.finished = finished
            self.agentWorkOpen = agentWorkOpen
            self.period = period
            self.since = since
            self.spentOn = spentOn
            self.tokens = tokens
            self.took = took
        }
    }

    public enum Count: Codable, Sendable {
        case double(Double)
        case string(String)

        public init(from decoder: Decoder) throws {
            let container = try decoder.singleValueContainer()
            if let x = try? container.decode(Double.self) {
                self = .double(x)
                return
            }
            if let x = try? container.decode(String.self) {
                self = .string(x)
                return
            }
            throw DecodingError.typeMismatch(Count.self, DecodingError.Context(codingPath: decoder.codingPath, debugDescription: "Wrong type for Count"))
        }

        public func encode(to encoder: Encoder) throws {
            var container = encoder.singleValueContainer()
            switch self {
            case .double(let x):
                try container.encode(x)
            case .string(let x):
                try container.encode(x)
            }
        }
    }

    public enum Period: String, Codable, Sendable {
        case month = "month"
        case week = "week"
    }

    // MARK: - AgentWorkStopped
    public struct AgentWorkStopped: Codable, Sendable {
        public let ok: Bool

        public init(ok: Bool) {
            self.ok = ok
        }
    }

    // MARK: - AgentWorkTask
    public struct AgentWorkTask: Codable, Sendable {
        public let color, completedAt: String?
        public let costUsd: Double?
        public let dueOn, icon: String?
        public let id: String
        public let number: Int?
        public let overdue: Bool?
        public let projectID: String
        public let projectKey, projectName, projectSlug: String?
        public let questions: Count?
        public let title: String
        public let tokens: Double?

        public enum CodingKeys: String, CodingKey {
            case color
            case completedAt = "completed_at"
            case costUsd = "cost_usd"
            case dueOn = "due_on"
            case icon, id, number, overdue
            case projectID = "project_id"
            case projectKey = "project_key"
            case projectName = "project_name"
            case projectSlug = "project_slug"
            case questions, title, tokens
        }

        public init(color: String?, completedAt: String?, costUsd: Double?, dueOn: String?, icon: String?, id: String, number: Int?, overdue: Bool?, projectID: String, projectKey: String?, projectName: String?, projectSlug: String?, questions: Count?, title: String, tokens: Double?) {
            self.color = color
            self.completedAt = completedAt
            self.costUsd = costUsd
            self.dueOn = dueOn
            self.icon = icon
            self.id = id
            self.number = number
            self.overdue = overdue
            self.projectID = projectID
            self.projectKey = projectKey
            self.projectName = projectName
            self.projectSlug = projectSlug
            self.questions = questions
            self.title = title
            self.tokens = tokens
        }
    }

    // MARK: - AgentWorkTasks
    public struct AgentWorkTasks: Codable, Sendable {
        public let nextCursor: String?
        public let tasks: [AgentWorkTask]

        public enum CodingKeys: String, CodingKey {
            case nextCursor = "next_cursor"
            case tasks
        }

        public init(nextCursor: String?, tasks: [AgentWorkTask]) {
            self.nextCursor = nextCursor
            self.tasks = tasks
        }
    }

    // MARK: - AIBudget
    public struct AIBudget: Codable, Sendable {
        public let budget: Budget?
        public let byActor: [ByActor]
        public let byClient: [ByClient]
        public let canChange: Bool
        public let month: String
        public let reached: Bool
        public let spent: Spent
        public let used: Double?

        public enum CodingKeys: String, CodingKey {
            case budget
            case byActor = "by_actor"
            case byClient = "by_client"
            case canChange = "can_change"
            case month, reached, spent, used
        }

        public init(budget: Budget?, byActor: [ByActor], byClient: [ByClient], canChange: Bool, month: String, reached: Bool, spent: Spent, used: Double?) {
            self.budget = budget
            self.byActor = byActor
            self.byClient = byClient
            self.canChange = canChange
            self.month = month
            self.reached = reached
            self.spent = spent
            self.used = used
        }
    }

    // MARK: - Budget
    public struct Budget: Codable, Sendable {
        public let costUsd, tokens: Double?

        public enum CodingKeys: String, CodingKey {
            case costUsd = "cost_usd"
            case tokens
        }

        public init(costUsd: Double?, tokens: Double?) {
            self.costUsd = costUsd
            self.tokens = tokens
        }
    }

    // MARK: - ByActor
    public struct ByActor: Codable, Sendable {
        public let actorID: String
        public let agent: Bool
        public let connectorName: String?
        public let costUsd: Double?
        public let name: String
        public let tokens: Double

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case agent
            case connectorName = "connector_name"
            case costUsd = "cost_usd"
            case name, tokens
        }

        public init(actorID: String, agent: Bool, connectorName: String?, costUsd: Double?, name: String, tokens: Double) {
            self.actorID = actorID
            self.agent = agent
            self.connectorName = connectorName
            self.costUsd = costUsd
            self.name = name
            self.tokens = tokens
        }
    }

    // MARK: - ByClient
    public struct ByClient: Codable, Sendable {
        public let client: String
        public let costUsd: Double?
        public let tokens: Double

        public enum CodingKeys: String, CodingKey {
            case client
            case costUsd = "cost_usd"
            case tokens
        }

        public init(client: String, costUsd: Double?, tokens: Double) {
            self.client = client
            self.costUsd = costUsd
            self.tokens = tokens
        }
    }

    // MARK: - Spent
    public struct Spent: Codable, Sendable {
        public let costUsd, tokens: Double

        public enum CodingKeys: String, CodingKey {
            case costUsd = "cost_usd"
            case tokens
        }

        public init(costUsd: Double, tokens: Double) {
            self.costUsd = costUsd
            self.tokens = tokens
        }
    }

    // MARK: - APIError
    public struct APIError: Codable, Sendable {
        public let error: Error

        public init(error: Error) {
            self.error = error
        }
    }

    // MARK: - Error
    public struct Error: Codable, Sendable {
        public let code: String
        public let message: String?
        public let workspace: RemovedFrom?

        public init(code: String, message: String?, workspace: RemovedFrom?) {
            self.code = code
            self.message = message
            self.workspace = workspace
        }
    }

    // MARK: - RemovedFrom
    public struct RemovedFrom: Codable, Sendable {
        public let id: String
        public let name: String

        public init(id: String, name: String) {
            self.id = id
            self.name = name
        }
    }

    // MARK: - APIToken
    public struct APIToken: Codable, Sendable {
        public let actorID: String
        public let createdAt: String
        public let deletedAt: String?
        public let expiresAt: String
        public let id: String
        public let lastUsedAt: String?
        public let lastUsedIP: String?
        public let name: String
        public let projectIDS: [String]
        public let revokedAt: String?
        public let updatedAt: String
        public let workspaceID: String

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case createdAt = "created_at"
            case deletedAt = "deleted_at"
            case expiresAt = "expires_at"
            case id
            case lastUsedAt = "last_used_at"
            case lastUsedIP = "last_used_ip"
            case name
            case projectIDS = "project_ids"
            case revokedAt = "revoked_at"
            case updatedAt = "updated_at"
            case workspaceID = "workspace_id"
        }

        public init(actorID: String, createdAt: String, deletedAt: String?, expiresAt: String, id: String, lastUsedAt: String?, lastUsedIP: String?, name: String, projectIDS: [String], revokedAt: String?, updatedAt: String, workspaceID: String) {
            self.actorID = actorID
            self.createdAt = createdAt
            self.deletedAt = deletedAt
            self.expiresAt = expiresAt
            self.id = id
            self.lastUsedAt = lastUsedAt
            self.lastUsedIP = lastUsedIP
            self.name = name
            self.projectIDS = projectIDS
            self.revokedAt = revokedAt
            self.updatedAt = updatedAt
            self.workspaceID = workspaceID
        }
    }

    // MARK: - ApprovalAsked
    public struct ApprovalAsked: Codable, Sendable {
        public let approved: Bool?
        public let asked: [String]
        public let id: String
        public let replaced: [String]
        public let standing: Bool

        public init(approved: Bool?, asked: [String], id: String, replaced: [String], standing: Bool) {
            self.approved = approved
            self.asked = asked
            self.id = id
            self.replaced = replaced
            self.standing = standing
        }
    }

    // MARK: - AtNumber
    public struct AtNumber: Codable, Sendable {
        public let id: String
        public let kind: String

        public init(id: String, kind: String) {
            self.id = id
            self.kind = kind
        }
    }

    // MARK: - AudienceChanged
    public struct AudienceChanged: Codable, Sendable {
        public let audience: String
        public let ok: Bool
        public let readerIDS: [String]

        public enum CodingKeys: String, CodingKey {
            case audience, ok
            case readerIDS = "reader_ids"
        }

        public init(audience: String, ok: Bool, readerIDS: [String]) {
            self.audience = audience
            self.ok = ok
            self.readerIDS = readerIDS
        }
    }

    // MARK: - AuditEvent
    public struct AuditEvent: Codable, Sendable {
        public let actorID: String?
        public let actorName: String?
        public let at: String
        public let id: String
        public let ip: String?
        public let kind: String
        public let meta: JSONAny?
        public let origin: String?
        public let projectID: String?
        public let projectName: String?
        public let subjectID: String?
        public let subjectName, toName, userAgent: String?

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case actorName = "actor_name"
            case at, id, ip, kind, meta, origin
            case projectID = "project_id"
            case projectName = "project_name"
            case subjectID = "subject_id"
            case subjectName = "subject_name"
            case toName = "to_name"
            case userAgent = "user_agent"
        }

        public init(actorID: String?, actorName: String?, at: String, id: String, ip: String?, kind: String, meta: JSONAny?, origin: String?, projectID: String?, projectName: String?, subjectID: String?, subjectName: String?, toName: String?, userAgent: String?) {
            self.actorID = actorID
            self.actorName = actorName
            self.at = at
            self.id = id
            self.ip = ip
            self.kind = kind
            self.meta = meta
            self.origin = origin
            self.projectID = projectID
            self.projectName = projectName
            self.subjectID = subjectID
            self.subjectName = subjectName
            self.toName = toName
            self.userAgent = userAgent
        }
    }

    // MARK: - AuditPage
    public struct AuditPage: Codable, Sendable {
        public let events: [AuditEvent]
        public let nextCursor: String?

        public enum CodingKeys: String, CodingKey {
            case events
            case nextCursor = "next_cursor"
        }

        public init(events: [AuditEvent], nextCursor: String?) {
            self.events = events
            self.nextCursor = nextCursor
        }
    }

    // MARK: - AuditPeople
    public struct AuditPeople: Codable, Sendable {
        public let people: [AuditPeoplePerson]

        public init(people: [AuditPeoplePerson]) {
            self.people = people
        }
    }

    // MARK: - AuditPeoplePerson
    public struct AuditPeoplePerson: Codable, Sendable {
        public let actorID: String
        public let here: Bool
        public let name: String

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case here, name
        }

        public init(actorID: String, here: Bool, name: String) {
            self.actorID = actorID
            self.here = here
            self.name = name
        }
    }

    // MARK: - BlockPair
    public struct BlockPair: Codable, Sendable {
        public let blockedBy, taskID: String

        public enum CodingKeys: String, CodingKey {
            case blockedBy = "blocked_by"
            case taskID = "task_id"
        }

        public init(blockedBy: String, taskID: String) {
            self.blockedBy = blockedBy
            self.taskID = taskID
        }
    }

    // MARK: - BlockPairs
    public struct BlockPairs: Codable, Sendable {
        public let nextCursor: String?
        public let pairs: [BlockPair]

        public enum CodingKeys: String, CodingKey {
            case nextCursor = "next_cursor"
            case pairs
        }

        public init(nextCursor: String?, pairs: [BlockPair]) {
            self.nextCursor = nextCursor
            self.pairs = pairs
        }
    }

    // MARK: - BlockerAdded
    public struct BlockerAdded: Codable, Sendable {
        public let blocker: TaskRelated

        public init(blocker: TaskRelated) {
            self.blocker = blocker
        }
    }

    // MARK: - TaskRelated
    public struct TaskRelated: Codable, Sendable {
        public let completedAt: String?
        public let id: String
        public let listColor, listIcon: String?
        public let number: Int
        public let projectID: String
        public let projectKey: String
        public let projectSlug: String?
        public let title: String

        public enum CodingKeys: String, CodingKey {
            case completedAt = "completed_at"
            case id
            case listColor = "list_color"
            case listIcon = "list_icon"
            case number
            case projectID = "project_id"
            case projectKey = "project_key"
            case projectSlug = "project_slug"
            case title
        }

        public init(completedAt: String?, id: String, listColor: String?, listIcon: String?, number: Int, projectID: String, projectKey: String, projectSlug: String?, title: String) {
            self.completedAt = completedAt
            self.id = id
            self.listColor = listColor
            self.listIcon = listIcon
            self.number = number
            self.projectID = projectID
            self.projectKey = projectKey
            self.projectSlug = projectSlug
            self.title = title
        }
    }

    // MARK: - Brand
    public struct Brand: Codable, Sendable {
        public let iconURL, markIcon: String?
        public let markTint: Int
        public let name: String

        public enum CodingKeys: String, CodingKey {
            case iconURL = "icon_url"
            case markIcon = "mark_icon"
            case markTint = "mark_tint"
            case name
        }

        public init(iconURL: String?, markIcon: String?, markTint: Int, name: String) {
            self.iconURL = iconURL
            self.markIcon = markIcon
            self.markTint = markTint
            self.name = name
        }
    }

    // MARK: - CalendarFeed
    public struct CalendarFeed: Codable, Sendable {
        public let feed: Feed?

        public init(feed: Feed?) {
            self.feed = feed
        }
    }

    // MARK: - Feed
    public struct Feed: Codable, Sendable {
        public let createdAt: String
        public let lastReadAt: String?

        public enum CodingKeys: String, CodingKey {
            case createdAt = "created_at"
            case lastReadAt = "last_read_at"
        }

        public init(createdAt: String, lastReadAt: String?) {
            self.createdAt = createdAt
            self.lastReadAt = lastReadAt
        }
    }

    // MARK: - CalendarFeedMade
    public struct CalendarFeedMade: Codable, Sendable {
        public let createdAt, url, webcal: String

        public enum CodingKeys: String, CodingKey {
            case createdAt = "created_at"
            case url, webcal
        }

        public init(createdAt: String, url: String, webcal: String) {
            self.createdAt = createdAt
            self.url = url
            self.webcal = webcal
        }
    }

    // MARK: - ChangeOnTask
    public struct ChangeOnTask: Codable, Sendable {
        public let authorLogin, checks: String?
        public let closes, draft: Bool
        public let headRef: String?
        public let host: String
        public let number: Int
        public let repoName: String
        public let review: String?
        public let state, title, url: String

        public enum CodingKeys: String, CodingKey {
            case authorLogin = "author_login"
            case checks, closes, draft
            case headRef = "head_ref"
            case host, number
            case repoName = "repo_name"
            case review, state, title, url
        }

        public init(authorLogin: String?, checks: String?, closes: Bool, draft: Bool, headRef: String?, host: String, number: Int, repoName: String, review: String?, state: String, title: String, url: String) {
            self.authorLogin = authorLogin
            self.checks = checks
            self.closes = closes
            self.draft = draft
            self.headRef = headRef
            self.host = host
            self.number = number
            self.repoName = repoName
            self.review = review
            self.state = state
            self.title = title
            self.url = url
        }
    }

    // MARK: - Comment
    public struct Comment: Codable, Sendable {
        public let authorID: String
        public let body: [String: JSONAny]
        public let createdAt: String
        public let deletedAt: String?
        public let id, objectID: String
        public let objectType: ObjectTypeEnum
        public let origin: Origin
        public let updatedAt: String
        public let workspaceID: String

        public enum CodingKeys: String, CodingKey {
            case authorID = "author_id"
            case body
            case createdAt = "created_at"
            case deletedAt = "deleted_at"
            case id
            case objectID = "object_id"
            case objectType = "object_type"
            case origin
            case updatedAt = "updated_at"
            case workspaceID = "workspace_id"
        }

        public init(authorID: String, body: [String: JSONAny], createdAt: String, deletedAt: String?, id: String, objectID: String, objectType: ObjectTypeEnum, origin: Origin, updatedAt: String, workspaceID: String) {
            self.authorID = authorID
            self.body = body
            self.createdAt = createdAt
            self.deletedAt = deletedAt
            self.id = id
            self.objectID = objectID
            self.objectType = objectType
            self.origin = origin
            self.updatedAt = updatedAt
            self.workspaceID = workspaceID
        }
    }

    public enum ObjectTypeEnum: String, Codable, Sendable {
        case file = "file"
        case message = "message"
        case post = "post"
        case task = "task"
    }

    // MARK: - CommentOnObject
    public struct CommentOnObject: Codable, Sendable {
        public let answer: Int?
        public let answerText, answeredAt: String?
        public let answeredBy: String?
        public let answeredByName: String?
        public let approval: QuestionApproval?
        public let asked: [String]?
        public let authorAvatarURL: String?
        public let authorID: String
        public let authorName: String
        public let body: [String: JSONAny]
        public let canAnswerText: Bool?
        public let choices: [QuestionChoice]?
        public let closedAt, closedByName: String?
        public let closedMerged: Bool?
        public let closedWhy: ClosedWhy?
        public let copied: Bool?
        public let copiedFrom: String?
        public let createdAt: String
        public let deletedAt: String?
        public let editedAt: String?
        public let id: String
        public let mergedPull: Int?
        public let note: Bool?
        public let objectID: String?
        public let objectType: ObjectTypeEnum?
        public let onDeletedText: Bool?
        public let origin: Origin
        public let parentID, quote: String?
        public let reactions: [CommentOnObjectReaction]?
        public let resolvedAt, resolvedBy, resolvedByName: String?
        public let updatedAt: String?
        public let workspaceID: String?

        public enum CodingKeys: String, CodingKey {
            case answer
            case answerText = "answer_text"
            case answeredAt = "answered_at"
            case answeredBy = "answered_by"
            case answeredByName = "answered_by_name"
            case approval, asked
            case authorAvatarURL = "author_avatar_url"
            case authorID = "author_id"
            case authorName = "author_name"
            case body
            case canAnswerText = "can_answer_text"
            case choices
            case closedAt = "closed_at"
            case closedByName = "closed_by_name"
            case closedMerged = "closed_merged"
            case closedWhy = "closed_why"
            case copied
            case copiedFrom = "copied_from"
            case createdAt = "created_at"
            case deletedAt = "deleted_at"
            case editedAt = "edited_at"
            case id
            case mergedPull = "merged_pull"
            case note
            case objectID = "object_id"
            case objectType = "object_type"
            case onDeletedText = "on_deleted_text"
            case origin
            case parentID = "parent_id"
            case quote, reactions
            case resolvedAt = "resolved_at"
            case resolvedBy = "resolved_by"
            case resolvedByName = "resolved_by_name"
            case updatedAt = "updated_at"
            case workspaceID = "workspace_id"
        }

        public init(answer: Int?, answerText: String?, answeredAt: String?, answeredBy: String?, answeredByName: String?, approval: QuestionApproval?, asked: [String]?, authorAvatarURL: String?, authorID: String, authorName: String, body: [String: JSONAny], canAnswerText: Bool?, choices: [QuestionChoice]?, closedAt: String?, closedByName: String?, closedMerged: Bool?, closedWhy: ClosedWhy?, copied: Bool?, copiedFrom: String?, createdAt: String, deletedAt: String?, editedAt: String?, id: String, mergedPull: Int?, note: Bool?, objectID: String?, objectType: ObjectTypeEnum?, onDeletedText: Bool?, origin: Origin, parentID: String?, quote: String?, reactions: [CommentOnObjectReaction]?, resolvedAt: String?, resolvedBy: String?, resolvedByName: String?, updatedAt: String?, workspaceID: String?) {
            self.answer = answer
            self.answerText = answerText
            self.answeredAt = answeredAt
            self.answeredBy = answeredBy
            self.answeredByName = answeredByName
            self.approval = approval
            self.asked = asked
            self.authorAvatarURL = authorAvatarURL
            self.authorID = authorID
            self.authorName = authorName
            self.body = body
            self.canAnswerText = canAnswerText
            self.choices = choices
            self.closedAt = closedAt
            self.closedByName = closedByName
            self.closedMerged = closedMerged
            self.closedWhy = closedWhy
            self.copied = copied
            self.copiedFrom = copiedFrom
            self.createdAt = createdAt
            self.deletedAt = deletedAt
            self.editedAt = editedAt
            self.id = id
            self.mergedPull = mergedPull
            self.note = note
            self.objectID = objectID
            self.objectType = objectType
            self.onDeletedText = onDeletedText
            self.origin = origin
            self.parentID = parentID
            self.quote = quote
            self.reactions = reactions
            self.resolvedAt = resolvedAt
            self.resolvedBy = resolvedBy
            self.resolvedByName = resolvedByName
            self.updatedAt = updatedAt
            self.workspaceID = workspaceID
        }
    }

    // MARK: - QuestionApproval
    public struct QuestionApproval: Codable, Sendable {
        public let kind: String
        public let mine: Bool
        public let ref: String?
        public let standing: Bool
        public let standingAt, standingByName, usedAt: String?
        public let what: String

        public enum CodingKeys: String, CodingKey {
            case kind, mine, ref, standing
            case standingAt = "standing_at"
            case standingByName = "standing_by_name"
            case usedAt = "used_at"
            case what
        }

        public init(kind: String, mine: Bool, ref: String?, standing: Bool, standingAt: String?, standingByName: String?, usedAt: String?, what: String) {
            self.kind = kind
            self.mine = mine
            self.ref = ref
            self.standing = standing
            self.standingAt = standingAt
            self.standingByName = standingByName
            self.usedAt = usedAt
            self.what = what
        }
    }

    // MARK: - QuestionChoice
    public struct QuestionChoice: Codable, Sendable {
        public let label: String
        public let recommended: Bool

        public init(label: String, recommended: Bool) {
            self.label = label
            self.recommended = recommended
        }
    }

    public enum ClosedWhy: String, Codable, Sendable {
        case closed = "closed"
        case replaced = "replaced"
    }

    // MARK: - CommentOnObjectReaction
    public struct CommentOnObjectReaction: Codable, Sendable {
        public let actors: [String]
        public let emoji: String
        public let names: [String]?

        public init(actors: [String], emoji: String, names: [String]?) {
            self.actors = actors
            self.emoji = emoji
            self.names = names
        }
    }

    // MARK: - CommentRead
    public struct CommentRead: Codable, Sendable {
        public let comment: CommentClass

        public init(comment: CommentClass) {
            self.comment = comment
        }
    }

    // MARK: - CommentClass
    public struct CommentClass: Codable, Sendable {
        public let authorID: String?
        public let body: [String: JSONAny]
        public let createdAt: String
        public let id, objectID: String
        public let objectType: ObjectTypeEnum
        public let parentID, projectID: String?
        public let updatedAt: String

        public enum CodingKeys: String, CodingKey {
            case authorID = "author_id"
            case body
            case createdAt = "created_at"
            case id
            case objectID = "object_id"
            case objectType = "object_type"
            case parentID = "parent_id"
            case projectID = "project_id"
            case updatedAt = "updated_at"
        }

        public init(authorID: String?, body: [String: JSONAny], createdAt: String, id: String, objectID: String, objectType: ObjectTypeEnum, parentID: String?, projectID: String?, updatedAt: String) {
            self.authorID = authorID
            self.body = body
            self.createdAt = createdAt
            self.id = id
            self.objectID = objectID
            self.objectType = objectType
            self.parentID = parentID
            self.projectID = projectID
            self.updatedAt = updatedAt
        }
    }

    // MARK: - CommentsPage
    public struct CommentsPage: Codable, Sendable {
        public let comments: [CommentOnObject]
        public let nextCursor: String?

        public enum CodingKeys: String, CodingKey {
            case comments
            case nextCursor = "next_cursor"
        }

        public init(comments: [CommentOnObject], nextCursor: String?) {
            self.comments = comments
            self.nextCursor = nextCursor
        }
    }

    // MARK: - Repeat
    public struct Repeat: Codable, Sendable {
        public let day: Int?
        public let every: Every
        public let from: From?
        public let interval: Int?
        public let month: Int?
        public let weekdays: [Int]?

        public init(day: Int?, every: Every, from: From?, interval: Int?, month: Int?, weekdays: [Int]?) {
            self.day = day
            self.every = every
            self.from = from
            self.interval = interval
            self.month = month
            self.weekdays = weekdays
        }
    }

    public enum Every: String, Codable, Sendable {
        case day = "day"
        case month = "month"
        case week = "week"
        case year = "year"
    }

    public enum From: String, Codable, Sendable {
        case done = "done"
        case due = "due"
    }

    // MARK: - Conversation
    public struct Conversation: Codable, Sendable {
        public let createdAt: String
        public let deletedAt: String?
        public let id: String
        public let name: String?
        public let projectID: String?
        public let updatedAt: String
        public let workspaceID: String

        public enum CodingKeys: String, CodingKey {
            case createdAt = "created_at"
            case deletedAt = "deleted_at"
            case id, name
            case projectID = "project_id"
            case updatedAt = "updated_at"
            case workspaceID = "workspace_id"
        }

        public init(createdAt: String, deletedAt: String?, id: String, name: String?, projectID: String?, updatedAt: String, workspaceID: String) {
            self.createdAt = createdAt
            self.deletedAt = deletedAt
            self.id = id
            self.name = name
            self.projectID = projectID
            self.updatedAt = updatedAt
            self.workspaceID = workspaceID
        }
    }

    // MARK: - ConversationInList
    public struct ConversationInList: Codable, Sendable {
        public let can: [String]?
        public let channel, chosen: Bool?
        public let createdAt: String?
        public let hidden: Bool?
        public let id: String
        public let conversationInListLeft: Bool?
        public let mentions: Count?
        public let mutedUntil: String?
        public let name: String?
        public let notify: String?
        public let otherAvatarURL: String?
        public let otherID: String?
        public let otherPresence, others: String?
        public let othersGone: Bool?
        public let projectArchived: Bool?
        public let projectID: String?
        public let projectSlug, readThrough: String?
        public let unread: Count?

        public enum CodingKeys: String, CodingKey {
            case can, channel, chosen
            case createdAt = "created_at"
            case hidden, id
            case conversationInListLeft = "left"
            case mentions
            case mutedUntil = "muted_until"
            case name, notify
            case otherAvatarURL = "other_avatar_url"
            case otherID = "other_id"
            case otherPresence = "other_presence"
            case others
            case othersGone = "others_gone"
            case projectArchived = "project_archived"
            case projectID = "project_id"
            case projectSlug = "project_slug"
            case readThrough = "read_through"
            case unread
        }

        public init(can: [String]?, channel: Bool?, chosen: Bool?, createdAt: String?, hidden: Bool?, id: String, conversationInListLeft: Bool?, mentions: Count?, mutedUntil: String?, name: String?, notify: String?, otherAvatarURL: String?, otherID: String?, otherPresence: String?, others: String?, othersGone: Bool?, projectArchived: Bool?, projectID: String?, projectSlug: String?, readThrough: String?, unread: Count?) {
            self.can = can
            self.channel = channel
            self.chosen = chosen
            self.createdAt = createdAt
            self.hidden = hidden
            self.id = id
            self.conversationInListLeft = conversationInListLeft
            self.mentions = mentions
            self.mutedUntil = mutedUntil
            self.name = name
            self.notify = notify
            self.otherAvatarURL = otherAvatarURL
            self.otherID = otherID
            self.otherPresence = otherPresence
            self.others = others
            self.othersGone = othersGone
            self.projectArchived = projectArchived
            self.projectID = projectID
            self.projectSlug = projectSlug
            self.readThrough = readThrough
            self.unread = unread
        }
    }

    // MARK: - ConversationList
    public struct ConversationList: Codable, Sendable {
        public let conversations: [ConversationInList]

        public init(conversations: [ConversationInList]) {
            self.conversations = conversations
        }
    }

    // MARK: - Created
    public struct Created: Codable, Sendable {
        public let id: String
        public let number: Int?

        public init(id: String, number: Int?) {
            self.id = id
            self.number = number
        }
    }

    // MARK: - CycleInProject
    public struct CycleInProject: Codable, Sendable {
        public let endsOn: String?
        public let id: String
        public let name: String
        public let startsOn: String?
        public let tasks: Count?

        public enum CodingKeys: String, CodingKey {
            case endsOn = "ends_on"
            case id, name
            case startsOn = "starts_on"
            case tasks
        }

        public init(endsOn: String?, id: String, name: String, startsOn: String?, tasks: Count?) {
            self.endsOn = endsOn
            self.id = id
            self.name = name
            self.startsOn = startsOn
            self.tasks = tasks
        }
    }

    // MARK: - CyclesInProject
    public struct CyclesInProject: Codable, Sendable {
        public let cycles: [CycleInProject]

        public init(cycles: [CycleInProject]) {
            self.cycles = cycles
        }
    }

    // MARK: - DeletedFile
    public struct DeletedFile: Codable, Sendable {
        public let authorID: String?
        public let authorName, contentType: String?
        public let deletedAt: String
        public let deletedBy: String?
        public let deletedByName: String?
        public let heldFiles: Int?
        public let id: String
        public let inside: Int?
        public let kind: String
        public let markIcon: String?
        public let markTint: Int?
        public let name: String
        public let number: Int?
        public let purgeAt: String
        public let sizeBytes: CountOrNone?
        public let thumbURL, url: String?

        public enum CodingKeys: String, CodingKey {
            case authorID = "author_id"
            case authorName = "author_name"
            case contentType = "content_type"
            case deletedAt = "deleted_at"
            case deletedBy = "deleted_by"
            case deletedByName = "deleted_by_name"
            case heldFiles = "held_files"
            case id, inside, kind
            case markIcon = "mark_icon"
            case markTint = "mark_tint"
            case name, number
            case purgeAt = "purge_at"
            case sizeBytes = "size_bytes"
            case thumbURL = "thumb_url"
            case url
        }

        public init(authorID: String?, authorName: String?, contentType: String?, deletedAt: String, deletedBy: String?, deletedByName: String?, heldFiles: Int?, id: String, inside: Int?, kind: String, markIcon: String?, markTint: Int?, name: String, number: Int?, purgeAt: String, sizeBytes: CountOrNone?, thumbURL: String?, url: String?) {
            self.authorID = authorID
            self.authorName = authorName
            self.contentType = contentType
            self.deletedAt = deletedAt
            self.deletedBy = deletedBy
            self.deletedByName = deletedByName
            self.heldFiles = heldFiles
            self.id = id
            self.inside = inside
            self.kind = kind
            self.markIcon = markIcon
            self.markTint = markTint
            self.name = name
            self.number = number
            self.purgeAt = purgeAt
            self.sizeBytes = sizeBytes
            self.thumbURL = thumbURL
            self.url = url
        }
    }

    // MARK: - DeletedFilesPage
    public struct DeletedFilesPage: Codable, Sendable {
        public let files: [DeletedFile]
        public let keptDays: Int
        public let nextCursor: String?

        public enum CodingKeys: String, CodingKey {
            case files
            case keptDays = "kept_days"
            case nextCursor = "next_cursor"
        }

        public init(files: [DeletedFile], keptDays: Int, nextCursor: String?) {
            self.files = files
            self.keptDays = keptDays
            self.nextCursor = nextCursor
        }
    }

    // MARK: - DeletionPlan
    public struct DeletionPlan: Codable, Sendable {
        public let alone: [Alone]?
        public let asks: String?
        public let blocked: [Blocked]?
        public let leaves: [Leaf]?
        public let ok: Bool
        public let why: String?

        public init(alone: [Alone]?, asks: String?, blocked: [Blocked]?, leaves: [Leaf]?, ok: Bool, why: String?) {
            self.alone = alone
            self.asks = asks
            self.blocked = blocked
            self.leaves = leaves
            self.ok = ok
            self.why = why
        }
    }

    // MARK: - Alone
    public struct Alone: Codable, Sendable {
        public let name: String

        public init(name: String) {
            self.name = name
        }
    }

    // MARK: - Blocked
    public struct Blocked: Codable, Sendable {
        public let name: String
        public let people: Int

        public init(name: String, people: Int) {
            self.name = name
            self.people = people
        }
    }

    // MARK: - Leaf
    public struct Leaf: Codable, Sendable {
        public let name: String

        public init(name: String) {
            self.name = name
        }
    }

    // MARK: - DesktopPush
    public struct DesktopPush: Codable, Sendable {
        public let body: String
        public let join: String?
        public let reason, tag: String?
        public let title: String
        public let unread: Int?
        public let url: String
        public let workspaceID: String

        public enum CodingKeys: String, CodingKey {
            case body, join, reason, tag, title, unread, url
            case workspaceID = "workspace_id"
        }

        public init(body: String, join: String?, reason: String?, tag: String?, title: String, unread: Int?, url: String, workspaceID: String) {
            self.body = body
            self.join = join
            self.reason = reason
            self.tag = tag
            self.title = title
            self.unread = unread
            self.url = url
            self.workspaceID = workspaceID
        }
    }

    // MARK: - DirectMade
    public struct DirectMade: Codable, Sendable {
        public let id: String

        public init(id: String) {
            self.id = id
        }
    }

    // MARK: - DocVersion
    public struct DocVersion: Codable, Sendable {
        public let contributors: [VersionContributor]
        public let createdAt: String
        public let id: String
        public let restoredVersion: Int?
        public let version: Int

        public enum CodingKeys: String, CodingKey {
            case contributors
            case createdAt = "created_at"
            case id
            case restoredVersion = "restored_version"
            case version
        }

        public init(contributors: [VersionContributor], createdAt: String, id: String, restoredVersion: Int?, version: Int) {
            self.contributors = contributors
            self.createdAt = createdAt
            self.id = id
            self.restoredVersion = restoredVersion
            self.version = version
        }
    }

    // MARK: - VersionContributor
    public struct VersionContributor: Codable, Sendable {
        public let actorID: String
        public let avatarURL: String?
        public let name: String

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case avatarURL = "avatar_url"
            case name
        }

        public init(actorID: String, avatarURL: String?, name: String) {
            self.actorID = actorID
            self.avatarURL = avatarURL
            self.name = name
        }
    }

    // MARK: - DocVersionPage
    public struct DocVersionPage: Codable, Sendable {
        public let nextCursor: String?
        public let versions: [DocVersion]

        public enum CodingKeys: String, CodingKey {
            case nextCursor = "next_cursor"
            case versions
        }

        public init(nextCursor: String?, versions: [DocVersion]) {
            self.nextCursor = nextCursor
            self.versions = versions
        }
    }

    // MARK: - DocVersionRead
    public struct DocVersionRead: Codable, Sendable {
        public let version: Version

        public init(version: Version) {
            self.version = version
        }
    }

    // MARK: - Version
    public struct Version: Codable, Sendable {
        public let body: [String: JSONAny]
        public let contributors: [VersionContributor]
        public let createdAt: String
        public let id: String
        public let restoredVersion: Int?
        public let version: Int

        public enum CodingKeys: String, CodingKey {
            case body, contributors
            case createdAt = "created_at"
            case id
            case restoredVersion = "restored_version"
            case version
        }

        public init(body: [String: JSONAny], contributors: [VersionContributor], createdAt: String, id: String, restoredVersion: Int?, version: Int) {
            self.body = body
            self.contributors = contributors
            self.createdAt = createdAt
            self.id = id
            self.restoredVersion = restoredVersion
            self.version = version
        }
    }

    // MARK: - DocVersionRestored
    public struct DocVersionRestored: Codable, Sendable {
        public let ok: Bool
        public let version: Int

        public init(ok: Bool, version: Int) {
            self.ok = ok
            self.version = version
        }
    }

    // MARK: - EditorsChanged
    public struct EditorsChanged: Codable, Sendable {
        public let editorIDS: [String]
        public let editors: String
        public let ok: Bool

        public enum CodingKeys: String, CodingKey {
            case editorIDS = "editor_ids"
            case editors, ok
        }

        public init(editorIDS: [String], editors: String, ok: Bool) {
            self.editorIDS = editorIDS
            self.editors = editors
            self.ok = ok
        }
    }

    // MARK: - Event
    public struct Event: Codable, Sendable {
        public let allDay: Bool
        public let authorID: String
        public let body: [String: JSONAny]?
        public let createdAt: String
        public let deletedAt, endsAt: String?
        public let endsOn: String?
        public let id: String
        public let link: String?
        public let number: Int
        public let participantIDS: [String]
        public let projectID: String
        public let reminderMinutes: Int?
        public let eventRepeat: Repeat?
        public let startsAt: String?
        public let startsOn: String?
        public let timeZone: String
        public let title: String
        public let updatedAt: String
        public let workspaceID: String

        public enum CodingKeys: String, CodingKey {
            case allDay = "all_day"
            case authorID = "author_id"
            case body
            case createdAt = "created_at"
            case deletedAt = "deleted_at"
            case endsAt = "ends_at"
            case endsOn = "ends_on"
            case id, link, number
            case participantIDS = "participant_ids"
            case projectID = "project_id"
            case reminderMinutes = "reminder_minutes"
            case eventRepeat = "repeat"
            case startsAt = "starts_at"
            case startsOn = "starts_on"
            case timeZone = "time_zone"
            case title
            case updatedAt = "updated_at"
            case workspaceID = "workspace_id"
        }

        public init(allDay: Bool, authorID: String, body: [String: JSONAny]?, createdAt: String, deletedAt: String?, endsAt: String?, endsOn: String?, id: String, link: String?, number: Int, participantIDS: [String], projectID: String, reminderMinutes: Int?, eventRepeat: Repeat?, startsAt: String?, startsOn: String?, timeZone: String, title: String, updatedAt: String, workspaceID: String) {
            self.allDay = allDay
            self.authorID = authorID
            self.body = body
            self.createdAt = createdAt
            self.deletedAt = deletedAt
            self.endsAt = endsAt
            self.endsOn = endsOn
            self.id = id
            self.link = link
            self.number = number
            self.participantIDS = participantIDS
            self.projectID = projectID
            self.reminderMinutes = reminderMinutes
            self.eventRepeat = eventRepeat
            self.startsAt = startsAt
            self.startsOn = startsOn
            self.timeZone = timeZone
            self.title = title
            self.updatedAt = updatedAt
            self.workspaceID = workspaceID
        }
    }

    // MARK: - EventChanged
    public struct EventChanged: Codable, Sendable {
        public let event: EventInDetail
        public let ok: Bool

        public init(event: EventInDetail, ok: Bool) {
            self.event = event
            self.ok = ok
        }
    }

    // MARK: - EventInDetail
    public struct EventInDetail: Codable, Sendable {
        public let allDay: Bool
        public let authorID: String
        public let authorName: String?
        public let body: [String: JSONAny]?
        public let createdAt: String
        public let endsAt, endsOn: String?
        public let id: String
        public let link: String?
        public let mayDelete, mayEdit: Bool
        public let number: Int
        public let participantIDS: [String]
        public let projectID: String
        public let projectName, projectSlug: String?
        public let reminderMinutes: Int?
        public let eventInDetailRepeat: Repeat?
        public let startsAt, startsOn: String?
        public let timeZone, title, updatedAt: String

        public enum CodingKeys: String, CodingKey {
            case allDay = "all_day"
            case authorID = "author_id"
            case authorName = "author_name"
            case body
            case createdAt = "created_at"
            case endsAt = "ends_at"
            case endsOn = "ends_on"
            case id, link
            case mayDelete = "may_delete"
            case mayEdit = "may_edit"
            case number
            case participantIDS = "participant_ids"
            case projectID = "project_id"
            case projectName = "project_name"
            case projectSlug = "project_slug"
            case reminderMinutes = "reminder_minutes"
            case eventInDetailRepeat = "repeat"
            case startsAt = "starts_at"
            case startsOn = "starts_on"
            case timeZone = "time_zone"
            case title
            case updatedAt = "updated_at"
        }

        public init(allDay: Bool, authorID: String, authorName: String?, body: [String: JSONAny]?, createdAt: String, endsAt: String?, endsOn: String?, id: String, link: String?, mayDelete: Bool, mayEdit: Bool, number: Int, participantIDS: [String], projectID: String, projectName: String?, projectSlug: String?, reminderMinutes: Int?, eventInDetailRepeat: Repeat?, startsAt: String?, startsOn: String?, timeZone: String, title: String, updatedAt: String) {
            self.allDay = allDay
            self.authorID = authorID
            self.authorName = authorName
            self.body = body
            self.createdAt = createdAt
            self.endsAt = endsAt
            self.endsOn = endsOn
            self.id = id
            self.link = link
            self.mayDelete = mayDelete
            self.mayEdit = mayEdit
            self.number = number
            self.participantIDS = participantIDS
            self.projectID = projectID
            self.projectName = projectName
            self.projectSlug = projectSlug
            self.reminderMinutes = reminderMinutes
            self.eventInDetailRepeat = eventInDetailRepeat
            self.startsAt = startsAt
            self.startsOn = startsOn
            self.timeZone = timeZone
            self.title = title
            self.updatedAt = updatedAt
        }
    }

    // MARK: - EventInList
    public struct EventInList: Codable, Sendable {
        public let allDay: Bool
        public let authorID: String
        public let endsAt, endsOn: String?
        public let id: String
        public let link: String?
        public let mayDelete, mayEdit: Bool
        public let number: Int
        public let occurrences: [EventOccurrence]
        public let participantIDS: [String]
        public let projectID: String
        public let projectName, projectSlug: String?
        public let reminderMinutes: Int?
        public let eventInListRepeat: Repeat?
        public let startsAt, startsOn: String?
        public let timeZone, title: String

        public enum CodingKeys: String, CodingKey {
            case allDay = "all_day"
            case authorID = "author_id"
            case endsAt = "ends_at"
            case endsOn = "ends_on"
            case id, link
            case mayDelete = "may_delete"
            case mayEdit = "may_edit"
            case number, occurrences
            case participantIDS = "participant_ids"
            case projectID = "project_id"
            case projectName = "project_name"
            case projectSlug = "project_slug"
            case reminderMinutes = "reminder_minutes"
            case eventInListRepeat = "repeat"
            case startsAt = "starts_at"
            case startsOn = "starts_on"
            case timeZone = "time_zone"
            case title
        }

        public init(allDay: Bool, authorID: String, endsAt: String?, endsOn: String?, id: String, link: String?, mayDelete: Bool, mayEdit: Bool, number: Int, occurrences: [EventOccurrence], participantIDS: [String], projectID: String, projectName: String?, projectSlug: String?, reminderMinutes: Int?, eventInListRepeat: Repeat?, startsAt: String?, startsOn: String?, timeZone: String, title: String) {
            self.allDay = allDay
            self.authorID = authorID
            self.endsAt = endsAt
            self.endsOn = endsOn
            self.id = id
            self.link = link
            self.mayDelete = mayDelete
            self.mayEdit = mayEdit
            self.number = number
            self.occurrences = occurrences
            self.participantIDS = participantIDS
            self.projectID = projectID
            self.projectName = projectName
            self.projectSlug = projectSlug
            self.reminderMinutes = reminderMinutes
            self.eventInListRepeat = eventInListRepeat
            self.startsAt = startsAt
            self.startsOn = startsOn
            self.timeZone = timeZone
            self.title = title
        }
    }

    // MARK: - EventOccurrence
    public struct EventOccurrence: Codable, Sendable {
        public let endsAt, endsOn, startsAt, startsOn: String?

        public enum CodingKeys: String, CodingKey {
            case endsAt = "ends_at"
            case endsOn = "ends_on"
            case startsAt = "starts_at"
            case startsOn = "starts_on"
        }

        public init(endsAt: String?, endsOn: String?, startsAt: String?, startsOn: String?) {
            self.endsAt = endsAt
            self.endsOn = endsOn
            self.startsAt = startsAt
            self.startsOn = startsOn
        }
    }

    // MARK: - EventPage
    public struct EventPage: Codable, Sendable {
        public let events: [EventInList]
        public let nextCursor: String?

        public enum CodingKeys: String, CodingKey {
            case events
            case nextCursor = "next_cursor"
        }

        public init(events: [EventInList], nextCursor: String?) {
            self.events = events
            self.nextCursor = nextCursor
        }
    }

    // MARK: - EventRead
    public struct EventRead: Codable, Sendable {
        public let event: EventInDetail

        public init(event: EventInDetail) {
            self.event = event
        }
    }

    // MARK: - ExportLeftOut
    public struct ExportLeftOut: Codable, Sendable {
        public let name, ref: String
        public let size: Double?
        public let why: Why

        public init(name: String, ref: String, size: Double?, why: Why) {
            self.name = name
            self.ref = ref
            self.size = size
            self.why = why
        }
    }

    public enum Why: String, Codable, Sendable {
        case missing = "missing"
        case tooLarge = "too_large"
    }

    // MARK: - FeedbackPublic
    public struct FeedbackPublic: Codable, Sendable {
        public let available: Bool
        public let brand: Brand?
        public let intro: String?
        public let mark: FeedbackPublicMark
        public let movedTo: String?
        public let name, slug: String
        public let turnstileSiteKey: String?

        public enum CodingKeys: String, CodingKey {
            case available, brand, intro, mark
            case movedTo = "moved_to"
            case name, slug
            case turnstileSiteKey = "turnstile_site_key"
        }

        public init(available: Bool, brand: Brand?, intro: String?, mark: FeedbackPublicMark, movedTo: String?, name: String, slug: String, turnstileSiteKey: String?) {
            self.available = available
            self.brand = brand
            self.intro = intro
            self.mark = mark
            self.movedTo = movedTo
            self.name = name
            self.slug = slug
            self.turnstileSiteKey = turnstileSiteKey
        }
    }

    // MARK: - FeedbackPublicMark
    public struct FeedbackPublicMark: Codable, Sendable {
        public let icon: String
        public let tint: Int
        public let url: String?

        public init(icon: String, tint: Int, url: String?) {
            self.icon = icon
            self.tint = tint
            self.url = url
        }
    }

    // MARK: - FeedbackSettings
    public struct FeedbackSettings: Codable, Sendable {
        public let following, may: Bool
        public let page: Page?
        public let paid: Bool
        public let suggestedSlug: String
        public let triage: Bool

        public enum CodingKeys: String, CodingKey {
            case following, may, page, paid
            case suggestedSlug = "suggested_slug"
            case triage
        }

        public init(following: Bool, may: Bool, page: Page?, paid: Bool, suggestedSlug: String, triage: Bool) {
            self.following = following
            self.may = may
            self.page = page
            self.paid = paid
            self.suggestedSlug = suggestedSlug
            self.triage = triage
        }
    }

    // MARK: - Page
    public struct Page: Codable, Sendable {
        public let id: String
        public let intro: String?
        public let live: Bool
        public let name, slug: String

        public init(id: String, intro: String?, live: Bool, name: String, slug: String) {
            self.id = id
            self.intro = intro
            self.live = live
            self.name = name
            self.slug = slug
        }
    }

    // MARK: - File
    public struct File: Codable, Sendable {
        public let authorID: String
        public let body: [String: JSONAny]?
        public let contentType: String?
        public let createdAt: String
        public let deletedAt: String?
        public let folderID: String?
        public let id: String
        public let markIcon: String?
        public let markTint: Int?
        public let mayEdit: Bool?
        public let name: String
        public let number: Int
        public let pixelHeight, pixelWidth: Int?
        public let projectID: String
        public let rev: Int?
        public let sizeBytes: Int?
        public let updatedAt: String
        public let upload: Bool
        public let version: Int
        public let workspaceID: String

        public enum CodingKeys: String, CodingKey {
            case authorID = "author_id"
            case body
            case contentType = "content_type"
            case createdAt = "created_at"
            case deletedAt = "deleted_at"
            case folderID = "folder_id"
            case id
            case markIcon = "mark_icon"
            case markTint = "mark_tint"
            case mayEdit = "may_edit"
            case name, number
            case pixelHeight = "pixel_height"
            case pixelWidth = "pixel_width"
            case projectID = "project_id"
            case rev
            case sizeBytes = "size_bytes"
            case updatedAt = "updated_at"
            case upload, version
            case workspaceID = "workspace_id"
        }

        public init(authorID: String, body: [String: JSONAny]?, contentType: String?, createdAt: String, deletedAt: String?, folderID: String?, id: String, markIcon: String?, markTint: Int?, mayEdit: Bool?, name: String, number: Int, pixelHeight: Int?, pixelWidth: Int?, projectID: String, rev: Int?, sizeBytes: Int?, updatedAt: String, upload: Bool, version: Int, workspaceID: String) {
            self.authorID = authorID
            self.body = body
            self.contentType = contentType
            self.createdAt = createdAt
            self.deletedAt = deletedAt
            self.folderID = folderID
            self.id = id
            self.markIcon = markIcon
            self.markTint = markTint
            self.mayEdit = mayEdit
            self.name = name
            self.number = number
            self.pixelHeight = pixelHeight
            self.pixelWidth = pixelWidth
            self.projectID = projectID
            self.rev = rev
            self.sizeBytes = sizeBytes
            self.updatedAt = updatedAt
            self.upload = upload
            self.version = version
            self.workspaceID = workspaceID
        }
    }

    // MARK: - FileChanged
    public struct FileChanged: Codable, Sendable {
        public let conflicts: Int?
        public let ok: Bool
        public let rev, version: Int?

        public init(conflicts: Int?, ok: Bool, rev: Int?, version: Int?) {
            self.conflicts = conflicts
            self.ok = ok
            self.rev = rev
            self.version = version
        }
    }

    // MARK: - FileImported
    public struct FileImported: Codable, Sendable {
        public let contentType: String
        public let id: String
        public let name: String
        public let size: Int

        public enum CodingKeys: String, CodingKey {
            case contentType = "content_type"
            case id, name, size
        }

        public init(contentType: String, id: String, name: String, size: Int) {
            self.contentType = contentType
            self.id = id
            self.name = name
            self.size = size
        }
    }

    // MARK: - FileInDetail
    public struct FileInDetail: Codable, Sendable {
        public let audience: String?
        public let authorID: String?
        public let authorName: String?
        public let body: [String: JSONAny]?
        public let contentType: String?
        public let conversationID: String?
        public let createdAt: String?
        public let editorIDS: [String]?
        public let editors: String?
        public let forAgents, forAgentsMain: Bool?
        public let id: String
        public let looseFiles: Int?
        public let markIcon: String?
        public let markTint: Int?
        public let mayChooseEditors, mayEdit, mayForAgents, mayShare: Bool?
        public let name: String
        public let number: Int?
        public let originID: String?
        public let originType, pinnedAt: String?
        public let pixelHeight, pixelWidth: Int?
        public let projectID: String?
        public let publicToken: String?
        public let readerIDS: [String]?
        public let seen: Seen?
        public let sizeBytes: CountOrNone?
        public let subscribed: Bool?
        public let templateAt, updatedAt: String?
        public let upload: Bool?
        public let url: String?
        public let version: Int?

        public enum CodingKeys: String, CodingKey {
            case audience
            case authorID = "author_id"
            case authorName = "author_name"
            case body
            case contentType = "content_type"
            case conversationID = "conversation_id"
            case createdAt = "created_at"
            case editorIDS = "editor_ids"
            case editors
            case forAgents = "for_agents"
            case forAgentsMain = "for_agents_main"
            case id
            case looseFiles = "loose_files"
            case markIcon = "mark_icon"
            case markTint = "mark_tint"
            case mayChooseEditors = "may_choose_editors"
            case mayEdit = "may_edit"
            case mayForAgents = "may_for_agents"
            case mayShare = "may_share"
            case name, number
            case originID = "origin_id"
            case originType = "origin_type"
            case pinnedAt = "pinned_at"
            case pixelHeight = "pixel_height"
            case pixelWidth = "pixel_width"
            case projectID = "project_id"
            case publicToken = "public_token"
            case readerIDS = "reader_ids"
            case seen
            case sizeBytes = "size_bytes"
            case subscribed
            case templateAt = "template_at"
            case updatedAt = "updated_at"
            case upload, url, version
        }

        public init(audience: String?, authorID: String?, authorName: String?, body: [String: JSONAny]?, contentType: String?, conversationID: String?, createdAt: String?, editorIDS: [String]?, editors: String?, forAgents: Bool?, forAgentsMain: Bool?, id: String, looseFiles: Int?, markIcon: String?, markTint: Int?, mayChooseEditors: Bool?, mayEdit: Bool?, mayForAgents: Bool?, mayShare: Bool?, name: String, number: Int?, originID: String?, originType: String?, pinnedAt: String?, pixelHeight: Int?, pixelWidth: Int?, projectID: String?, publicToken: String?, readerIDS: [String]?, seen: Seen?, sizeBytes: CountOrNone?, subscribed: Bool?, templateAt: String?, updatedAt: String?, upload: Bool?, url: String?, version: Int?) {
            self.audience = audience
            self.authorID = authorID
            self.authorName = authorName
            self.body = body
            self.contentType = contentType
            self.conversationID = conversationID
            self.createdAt = createdAt
            self.editorIDS = editorIDS
            self.editors = editors
            self.forAgents = forAgents
            self.forAgentsMain = forAgentsMain
            self.id = id
            self.looseFiles = looseFiles
            self.markIcon = markIcon
            self.markTint = markTint
            self.mayChooseEditors = mayChooseEditors
            self.mayEdit = mayEdit
            self.mayForAgents = mayForAgents
            self.mayShare = mayShare
            self.name = name
            self.number = number
            self.originID = originID
            self.originType = originType
            self.pinnedAt = pinnedAt
            self.pixelHeight = pixelHeight
            self.pixelWidth = pixelWidth
            self.projectID = projectID
            self.publicToken = publicToken
            self.readerIDS = readerIDS
            self.seen = seen
            self.sizeBytes = sizeBytes
            self.subscribed = subscribed
            self.templateAt = templateAt
            self.updatedAt = updatedAt
            self.upload = upload
            self.url = url
            self.version = version
        }
    }

    // MARK: - Seen
    public struct Seen: Codable, Sendable {
        public let by, notYet: [SeenPerson]

        public enum CodingKeys: String, CodingKey {
            case by
            case notYet = "not_yet"
        }

        public init(by: [SeenPerson], notYet: [SeenPerson]) {
            self.by = by
            self.notYet = notYet
        }
    }

    // MARK: - SeenPerson
    public struct SeenPerson: Codable, Sendable {
        public let actorID: String
        public let avatarURL: String?
        public let name: String
        public let seenAt: String?

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case avatarURL = "avatar_url"
            case name
            case seenAt = "seen_at"
        }

        public init(actorID: String, avatarURL: String?, name: String, seenAt: String?) {
            self.actorID = actorID
            self.avatarURL = avatarURL
            self.name = name
            self.seenAt = seenAt
        }
    }

    // MARK: - FileInList
    public struct FileInList: Codable, Sendable {
        public let audience: String?
        public let authorID: String?
        public let authorName, contentType: String?
        public let createdAt, editors: String?
        public let folderID: String?
        public let forAgents, forAgentsMain: Bool?
        public let id: String
        public let isDocument, isPublic: Bool?
        public let kind: String
        public let markIcon: String?
        public let markTint: Int?
        public let name: String
        public let number: Int?
        public let originID: String?
        public let originPostTitle: String?
        public let originRoom: String?
        public let originRoomChannel: Bool?
        public let originRoomName, originRoomProjectSlug, originTaskKey: String?
        public let originTaskNumber: Int?
        public let originTaskTitle, originType, pinnedAt: String?
        public let preview: Preview?
        public let sizeBytes: CountOrNone?
        public let templateAt, thumbURL, updatedAt, url: String?
        public let version: Int?

        public enum CodingKeys: String, CodingKey {
            case audience
            case authorID = "author_id"
            case authorName = "author_name"
            case contentType = "content_type"
            case createdAt = "created_at"
            case editors
            case folderID = "folder_id"
            case forAgents = "for_agents"
            case forAgentsMain = "for_agents_main"
            case id
            case isDocument = "is_document"
            case isPublic = "is_public"
            case kind
            case markIcon = "mark_icon"
            case markTint = "mark_tint"
            case name, number
            case originID = "origin_id"
            case originPostTitle = "origin_post_title"
            case originRoom = "origin_room"
            case originRoomChannel = "origin_room_channel"
            case originRoomName = "origin_room_name"
            case originRoomProjectSlug = "origin_room_project_slug"
            case originTaskKey = "origin_task_key"
            case originTaskNumber = "origin_task_number"
            case originTaskTitle = "origin_task_title"
            case originType = "origin_type"
            case pinnedAt = "pinned_at"
            case preview
            case sizeBytes = "size_bytes"
            case templateAt = "template_at"
            case thumbURL = "thumb_url"
            case updatedAt = "updated_at"
            case url, version
        }

        public init(audience: String?, authorID: String?, authorName: String?, contentType: String?, createdAt: String?, editors: String?, folderID: String?, forAgents: Bool?, forAgentsMain: Bool?, id: String, isDocument: Bool?, isPublic: Bool?, kind: String, markIcon: String?, markTint: Int?, name: String, number: Int?, originID: String?, originPostTitle: String?, originRoom: String?, originRoomChannel: Bool?, originRoomName: String?, originRoomProjectSlug: String?, originTaskKey: String?, originTaskNumber: Int?, originTaskTitle: String?, originType: String?, pinnedAt: String?, preview: Preview?, sizeBytes: CountOrNone?, templateAt: String?, thumbURL: String?, updatedAt: String?, url: String?, version: Int?) {
            self.audience = audience
            self.authorID = authorID
            self.authorName = authorName
            self.contentType = contentType
            self.createdAt = createdAt
            self.editors = editors
            self.folderID = folderID
            self.forAgents = forAgents
            self.forAgentsMain = forAgentsMain
            self.id = id
            self.isDocument = isDocument
            self.isPublic = isPublic
            self.kind = kind
            self.markIcon = markIcon
            self.markTint = markTint
            self.name = name
            self.number = number
            self.originID = originID
            self.originPostTitle = originPostTitle
            self.originRoom = originRoom
            self.originRoomChannel = originRoomChannel
            self.originRoomName = originRoomName
            self.originRoomProjectSlug = originRoomProjectSlug
            self.originTaskKey = originTaskKey
            self.originTaskNumber = originTaskNumber
            self.originTaskTitle = originTaskTitle
            self.originType = originType
            self.pinnedAt = pinnedAt
            self.preview = preview
            self.sizeBytes = sizeBytes
            self.templateAt = templateAt
            self.thumbURL = thumbURL
            self.updatedAt = updatedAt
            self.url = url
            self.version = version
        }
    }

    // MARK: - Preview
    public struct Preview: Codable, Sendable {
        public let lines: [Line]
        public let picture: String?
        public let pictureURL: String?

        public enum CodingKeys: String, CodingKey {
            case lines, picture
            case pictureURL = "picture_url"
        }

        public init(lines: [Line], picture: String?, pictureURL: String?) {
            self.lines = lines
            self.picture = picture
            self.pictureURL = pictureURL
        }
    }

    // MARK: - Line
    public struct Line: Codable, Sendable {
        public let h: Int
        public let t: String

        public init(h: Int, t: String) {
            self.h = h
            self.t = t
        }
    }

    // MARK: - FileLink
    public struct FileLink: Codable, Sendable {
        public let displayURL: String?
        public let expiresIn: Double?
        public let name: String?
        public let size: Double?
        public let url: String

        public enum CodingKeys: String, CodingKey {
            case displayURL = "display_url"
            case expiresIn = "expires_in"
            case name, size, url
        }

        public init(displayURL: String?, expiresIn: Double?, name: String?, size: Double?, url: String) {
            self.displayURL = displayURL
            self.expiresIn = expiresIn
            self.name = name
            self.size = size
            self.url = url
        }
    }

    // MARK: - FileRead
    public struct FileRead: Codable, Sendable {
        public let comments: [CommentOnObject]?
        public let commentsEarlier: String?
        public let file: FileInDetail

        public enum CodingKeys: String, CodingKey {
            case comments
            case commentsEarlier = "comments_earlier"
            case file
        }

        public init(comments: [CommentOnObject]?, commentsEarlier: String?, file: FileInDetail) {
            self.comments = comments
            self.commentsEarlier = commentsEarlier
            self.file = file
        }
    }

    // MARK: - FilesInProject
    public struct FilesInProject: Codable, Sendable {
        public let files: [FileInList]
        public let folder: FolderPlace?
        public let kinds: [String]?
        public let nextCursor: String?

        public enum CodingKeys: String, CodingKey {
            case files, folder, kinds
            case nextCursor = "next_cursor"
        }

        public init(files: [FileInList], folder: FolderPlace?, kinds: [String]?, nextCursor: String?) {
            self.files = files
            self.folder = folder
            self.kinds = kinds
            self.nextCursor = nextCursor
        }
    }

    // MARK: - FolderPlace
    public struct FolderPlace: Codable, Sendable {
        public let folderID: String?
        public let id: String
        public let markTint: Int?
        public let name: String
        public let number: Int?
        public let path: [FolderStep]

        public enum CodingKeys: String, CodingKey {
            case folderID = "folder_id"
            case id
            case markTint = "mark_tint"
            case name, number, path
        }

        public init(folderID: String?, id: String, markTint: Int?, name: String, number: Int?, path: [FolderStep]) {
            self.folderID = folderID
            self.id = id
            self.markTint = markTint
            self.name = name
            self.number = number
            self.path = path
        }
    }

    // MARK: - FolderStep
    public struct FolderStep: Codable, Sendable {
        public let id: String
        public let markTint: Int?
        public let name: String
        public let number: Int?

        public enum CodingKeys: String, CodingKey {
            case id
            case markTint = "mark_tint"
            case name, number
        }

        public init(id: String, markTint: Int?, name: String, number: Int?) {
            self.id = id
            self.markTint = markTint
            self.name = name
            self.number = number
        }
    }

    // MARK: - ForAgentsChanged
    public struct ForAgentsChanged: Codable, Sendable {
        public let editors: String?
        public let forAgents: Bool
        public let main: Bool?
        public let ok: Bool
        public let replaced: String?

        public enum CodingKeys: String, CodingKey {
            case editors
            case forAgents = "for_agents"
            case main, ok, replaced
        }

        public init(editors: String?, forAgents: Bool, main: Bool?, ok: Bool, replaced: String?) {
            self.editors = editors
            self.forAgents = forAgents
            self.main = main
            self.ok = ok
            self.replaced = replaced
        }
    }

    // MARK: - ForgeConnected
    public struct ForgeConnected: Codable, Sendable {
        public let host, repoName, webURL: String

        public enum CodingKeys: String, CodingKey {
            case host
            case repoName = "repo_name"
            case webURL = "web_url"
        }

        public init(host: String, repoName: String, webURL: String) {
            self.host = host
            self.repoName = repoName
            self.webURL = webURL
        }
    }

    // MARK: - ForgeLink
    public struct ForgeLink: Codable, Sendable {
        public let baseURL, createdAt, host: String
        public let linkedBy: String
        public let linkedByName: String
        public let forgeLinkPrivate: Bool
        public let repoName: String
        public let stoppedAt: String?
        public let webURL: String

        public enum CodingKeys: String, CodingKey {
            case baseURL = "base_url"
            case createdAt = "created_at"
            case host
            case linkedBy = "linked_by"
            case linkedByName = "linked_by_name"
            case forgeLinkPrivate = "private"
            case repoName = "repo_name"
            case stoppedAt = "stopped_at"
            case webURL = "web_url"
        }

        public init(baseURL: String, createdAt: String, host: String, linkedBy: String, linkedByName: String, forgeLinkPrivate: Bool, repoName: String, stoppedAt: String?, webURL: String) {
            self.baseURL = baseURL
            self.createdAt = createdAt
            self.host = host
            self.linkedBy = linkedBy
            self.linkedByName = linkedByName
            self.forgeLinkPrivate = forgeLinkPrivate
            self.repoName = repoName
            self.stoppedAt = stoppedAt
            self.webURL = webURL
        }
    }

    // MARK: - GIFKey
    public struct GIFKey: Codable, Sendable {
        public let key: String?

        public init(key: String?) {
            self.key = key
        }
    }

    // MARK: - GithubHello
    public struct GithubHello: Codable, Sendable {
        public let canInstall, configured: Bool
        public let install: Install?

        public enum CodingKeys: String, CodingKey {
            case canInstall = "can_install"
            case configured, install
        }

        public init(canInstall: Bool, configured: Bool, install: Install?) {
            self.canInstall = canInstall
            self.configured = configured
            self.install = install
        }
    }

    // MARK: - Install
    public struct Install: Codable, Sendable {
        public let accountLogin: String
        public let accountType: String?

        public enum CodingKeys: String, CodingKey {
            case accountLogin = "account_login"
            case accountType = "account_type"
        }

        public init(accountLogin: String, accountType: String?) {
            self.accountLogin = accountLogin
            self.accountType = accountType
        }
    }

    // MARK: - GithubLink
    public struct GithubLink: Codable, Sendable {
        public let issues: Bool
        public let linkedBy: String
        public let linkedByName: String
        public let githubLinkPrivate: Bool
        public let repoID, repoName: String
        public let stoppedAt: String?

        public enum CodingKeys: String, CodingKey {
            case issues
            case linkedBy = "linked_by"
            case linkedByName = "linked_by_name"
            case githubLinkPrivate = "private"
            case repoID = "repo_id"
            case repoName = "repo_name"
            case stoppedAt = "stopped_at"
        }

        public init(issues: Bool, linkedBy: String, linkedByName: String, githubLinkPrivate: Bool, repoID: String, repoName: String, stoppedAt: String?) {
            self.issues = issues
            self.linkedBy = linkedBy
            self.linkedByName = linkedByName
            self.githubLinkPrivate = githubLinkPrivate
            self.repoID = repoID
            self.repoName = repoName
            self.stoppedAt = stoppedAt
        }
    }

    // MARK: - GithubRepo
    public struct GithubRepo: Codable, Sendable {
        public let id: Int
        public let name: String
        public let githubRepoPrivate: Bool
        public let projectID: String?

        public enum CodingKeys: String, CodingKey {
            case id, name
            case githubRepoPrivate = "private"
            case projectID = "project_id"
        }

        public init(id: Int, name: String, githubRepoPrivate: Bool, projectID: String?) {
            self.id = id
            self.name = name
            self.githubRepoPrivate = githubRepoPrivate
            self.projectID = projectID
        }
    }

    // MARK: - GithubRepos
    public struct GithubRepos: Codable, Sendable {
        public let repos: [GithubRepo]

        public init(repos: [GithubRepo]) {
            self.repos = repos
        }
    }

    // MARK: - HomeCalendar
    public struct HomeCalendar: Codable, Sendable {
        public let due: [HomeDueDay]
        public let events: [EventInList]

        public init(due: [HomeDueDay], events: [EventInList]) {
            self.due = due
            self.events = events
        }
    }

    // MARK: - HomeDueDay
    public struct HomeDueDay: Codable, Sendable {
        public let day: String
        public let tasks: Count

        public init(day: String, tasks: Count) {
            self.day = day
            self.tasks = tasks
        }
    }

    // MARK: - HomeChat
    public struct HomeChat: Codable, Sendable {
        public let messages: [HomeMessage]
        public let room: HomeRoom?

        public init(messages: [HomeMessage], room: HomeRoom?) {
            self.messages = messages
            self.room = room
        }
    }

    // MARK: - HomeMessage
    public struct HomeMessage: Codable, Sendable {
        public let authorAvatarURL: String?
        public let authorID: String?
        public let authorName: String?
        public let createdAt: String
        public let excerpt: String?
        public let id: String

        public enum CodingKeys: String, CodingKey {
            case authorAvatarURL = "author_avatar_url"
            case authorID = "author_id"
            case authorName = "author_name"
            case createdAt = "created_at"
            case excerpt, id
        }

        public init(authorAvatarURL: String?, authorID: String?, authorName: String?, createdAt: String, excerpt: String?, id: String) {
            self.authorAvatarURL = authorAvatarURL
            self.authorID = authorID
            self.authorName = authorName
            self.createdAt = createdAt
            self.excerpt = excerpt
            self.id = id
        }
    }

    // MARK: - HomeRoom
    public struct HomeRoom: Codable, Sendable {
        public let id: String
        public let name: String?

        public init(id: String, name: String?) {
            self.id = id
            self.name = name
        }
    }

    // MARK: - HomeFace
    public struct HomeFace: Codable, Sendable {
        public let avatarURL: String?
        public let id: String
        public let name: String

        public enum CodingKeys: String, CodingKey {
            case avatarURL = "avatar_url"
            case id, name
        }

        public init(avatarURL: String?, id: String, name: String) {
            self.avatarURL = avatarURL
            self.id = id
            self.name = name
        }
    }

    // MARK: - HomeFile
    public struct HomeFile: Codable, Sendable {
        public let contentType: String?
        public let id: String
        public let kind: String
        public let markIcon: String?
        public let markTint: Int?
        public let name: String
        public let number: Int?
        public let thumbURL: String?
        public let updatedAt: String

        public enum CodingKeys: String, CodingKey {
            case contentType = "content_type"
            case id, kind
            case markIcon = "mark_icon"
            case markTint = "mark_tint"
            case name, number
            case thumbURL = "thumb_url"
            case updatedAt = "updated_at"
        }

        public init(contentType: String?, id: String, kind: String, markIcon: String?, markTint: Int?, name: String, number: Int?, thumbURL: String?, updatedAt: String) {
            self.contentType = contentType
            self.id = id
            self.kind = kind
            self.markIcon = markIcon
            self.markTint = markTint
            self.name = name
            self.number = number
            self.thumbURL = thumbURL
            self.updatedAt = updatedAt
        }
    }

    // MARK: - HomeList
    public struct HomeList: Codable, Sendable {
        public let color: String?
        public let finishes: Bool
        public let icon: String?
        public let id: String
        public let name: String
        public let tasks: Count

        public init(color: String?, finishes: Bool, icon: String?, id: String, name: String, tasks: Count) {
            self.color = color
            self.finishes = finishes
            self.icon = icon
            self.id = id
            self.name = name
            self.tasks = tasks
        }
    }

    // MARK: - HomePost
    public struct HomePost: Codable, Sendable {
        public let authorAvatarURL: String?
        public let authorID: String?
        public let authorName: String?
        public let createdAt: String
        public let excerpt: String?
        public let id: String
        public let number: Int?
        public let title: String

        public enum CodingKeys: String, CodingKey {
            case authorAvatarURL = "author_avatar_url"
            case authorID = "author_id"
            case authorName = "author_name"
            case createdAt = "created_at"
            case excerpt, id, number, title
        }

        public init(authorAvatarURL: String?, authorID: String?, authorName: String?, createdAt: String, excerpt: String?, id: String, number: Int?, title: String) {
            self.authorAvatarURL = authorAvatarURL
            self.authorID = authorID
            self.authorName = authorName
            self.createdAt = createdAt
            self.excerpt = excerpt
            self.id = id
            self.number = number
            self.title = title
        }
    }

    // MARK: - HomeTask
    public struct HomeTask: Codable, Sendable {
        public let assigneeIDS: [String]
        public let dueOn: String?
        public let id: String
        public let listID: String?
        public let number: Int?
        public let title: String

        public enum CodingKeys: String, CodingKey {
            case assigneeIDS = "assignee_ids"
            case dueOn = "due_on"
            case id
            case listID = "list_id"
            case number, title
        }

        public init(assigneeIDS: [String], dueOn: String?, id: String, listID: String?, number: Int?, title: String) {
            self.assigneeIDS = assigneeIDS
            self.dueOn = dueOn
            self.id = id
            self.listID = listID
            self.number = number
            self.title = title
        }
    }

    // MARK: - HomeTasks
    public struct HomeTasks: Codable, Sendable {
        public let lists: [HomeList]
        public let next: [HomeTask]

        public init(lists: [HomeList], next: [HomeTask]) {
            self.lists = lists
            self.next = next
        }
    }

    // MARK: - HookAnswer
    public struct HookAnswer: Codable, Sendable {
        public let at: String?
        public let byName: String?
        public let stop: Bool
        public let words: String?

        public enum CodingKeys: String, CodingKey {
            case at
            case byName = "by_name"
            case stop, words
        }

        public init(at: String?, byName: String?, stop: Bool, words: String?) {
            self.at = at
            self.byName = byName
            self.stop = stop
            self.words = words
        }
    }

    // MARK: - HoursByPerson
    public struct HoursByPerson: Codable, Sendable {
        public let actorID: String
        public let actorName: String?
        public let minutes: Int
        public let projectID: String
        public let projectName: String?

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case actorName = "actor_name"
            case minutes
            case projectID = "project_id"
            case projectName = "project_name"
        }

        public init(actorID: String, actorName: String?, minutes: Int, projectID: String, projectName: String?) {
            self.actorID = actorID
            self.actorName = actorName
            self.minutes = minutes
            self.projectID = projectID
            self.projectName = projectName
        }
    }

    // MARK: - HoursList
    public struct HoursList: Codable, Sendable {
        public let time: [HoursByPerson]

        public init(time: [HoursByPerson]) {
            self.time = time
        }
    }

    // MARK: - ImportProgress
    public struct ImportProgress: Codable, Sendable {
        public let done: Bool?
        public let issues: Int?
        public let projectID: String?
        public let reading: Int?

        public enum CodingKeys: String, CodingKey {
            case done, issues
            case projectID = "project_id"
            case reading
        }

        public init(done: Bool?, issues: Int?, projectID: String?, reading: Int?) {
            self.done = done
            self.issues = issues
            self.projectID = projectID
            self.reading = reading
        }
    }

    // MARK: - ImportRun
    public struct ImportRun: Codable, Sendable {
        public let createdAt: String
        public let error, finishedAt: String?
        public let id: String
        public let mine: Bool
        public let options: Options
        public let paused: Bool
        public let people: [String: String]
        public let progress: [String: ImportProgress]
        public let report: [String: Int]
        public let source: ImportSource
        public let state: WorkspaceImportState
        public let taken: [Int]
        public let teams: [ImportTeam]

        public enum CodingKeys: String, CodingKey {
            case createdAt = "created_at"
            case error
            case finishedAt = "finished_at"
            case id, mine, options, paused, people, progress, report, source, state, taken, teams
        }

        public init(createdAt: String, error: String?, finishedAt: String?, id: String, mine: Bool, options: Options, paused: Bool, people: [String: String], progress: [String: ImportProgress], report: [String: Int], source: ImportSource, state: WorkspaceImportState, taken: [Int], teams: [ImportTeam]) {
            self.createdAt = createdAt
            self.error = error
            self.finishedAt = finishedAt
            self.id = id
            self.mine = mine
            self.options = options
            self.paused = paused
            self.people = people
            self.progress = progress
            self.report = report
            self.source = source
            self.state = state
            self.taken = taken
            self.teams = teams
        }
    }

    // MARK: - Options
    public struct Options: Codable, Sendable {
        public let archived, attachments: Bool?

        public init(archived: Bool?, attachments: Bool?) {
            self.archived = archived
            self.attachments = attachments
        }
    }

    public enum ImportSource: String, Codable, Sendable {
        case asana = "asana"
        case clickup = "clickup"
        case confluence = "confluence"
        case jira = "jira"
        case linear = "linear"
        case notion = "notion"
        case plane = "plane"
        case trello = "trello"
    }

    public enum WorkspaceImportState: String, Codable, Sendable {
        case done = "done"
        case failed = "failed"
        case running = "running"
    }

    // MARK: - ImportTeam
    public struct ImportTeam: Codable, Sendable {
        public let id: String
        public let issues: Int
        public let key, name: String

        public init(id: String, issues: Int, key: String, name: String) {
            self.id = id
            self.issues = issues
            self.key = key
            self.name = name
        }
    }

    // MARK: - ImportRuns
    public struct ImportRuns: Codable, Sendable {
        public let imports: [ImportRun]

        public init(imports: [ImportRun]) {
            self.imports = imports
        }
    }

    // MARK: - ImportTeams
    public struct ImportTeams: Codable, Sendable {
        public let teams: [ImportTeam]

        public init(teams: [ImportTeam]) {
            self.teams = teams
        }
    }

    // MARK: - ImportWaiting
    public struct ImportWaiting: Codable, Sendable {
        public let id: String

        public init(id: String) {
            self.id = id
        }
    }

    // MARK: - Inbox
    public struct Inbox: Codable, Sendable {
        public let nextCursor: String?
        public let notifications: [NotificationInInbox]
        public let questions: [QuestionInInbox]?
        public let unread: [String: Count]?

        public enum CodingKeys: String, CodingKey {
            case nextCursor = "next_cursor"
            case notifications, questions, unread
        }

        public init(nextCursor: String?, notifications: [NotificationInInbox], questions: [QuestionInInbox]?, unread: [String: Count]?) {
            self.nextCursor = nextCursor
            self.notifications = notifications
            self.questions = questions
            self.unread = unread
        }
    }

    // MARK: - NotificationInInbox
    public struct NotificationInInbox: Codable, Sendable {
        public let byAvatarURL: String?
        public let byID: String?
        public let byName: String?
        public let conversationID: String?
        public let createdAt: String
        public let excerpt: String?
        public let id: String
        public let keptUnread: Bool?
        public let kind: String?
        public let mayRead: Bool?
        public let objectID: String
        public let objectType: String
        public let projectID: String?
        public let projectKey, projectName, projectSlug: String?
        public let readAt: String?
        public let reason: String
        public let roomChannel: Bool?
        public let roomName, roomOthers, said, saidBy: String?
        public let saidFiles: [String]?
        public let saidID, saidThread: String?
        public let taskNumber: Int?
        public let title, what: String?

        public enum CodingKeys: String, CodingKey {
            case byAvatarURL = "by_avatar_url"
            case byID = "by_id"
            case byName = "by_name"
            case conversationID = "conversation_id"
            case createdAt = "created_at"
            case excerpt, id
            case keptUnread = "kept_unread"
            case kind
            case mayRead = "may_read"
            case objectID = "object_id"
            case objectType = "object_type"
            case projectID = "project_id"
            case projectKey = "project_key"
            case projectName = "project_name"
            case projectSlug = "project_slug"
            case readAt = "read_at"
            case reason
            case roomChannel = "room_channel"
            case roomName = "room_name"
            case roomOthers = "room_others"
            case said
            case saidBy = "said_by"
            case saidFiles = "said_files"
            case saidID = "said_id"
            case saidThread = "said_thread"
            case taskNumber = "task_number"
            case title, what
        }

        public init(byAvatarURL: String?, byID: String?, byName: String?, conversationID: String?, createdAt: String, excerpt: String?, id: String, keptUnread: Bool?, kind: String?, mayRead: Bool?, objectID: String, objectType: String, projectID: String?, projectKey: String?, projectName: String?, projectSlug: String?, readAt: String?, reason: String, roomChannel: Bool?, roomName: String?, roomOthers: String?, said: String?, saidBy: String?, saidFiles: [String]?, saidID: String?, saidThread: String?, taskNumber: Int?, title: String?, what: String?) {
            self.byAvatarURL = byAvatarURL
            self.byID = byID
            self.byName = byName
            self.conversationID = conversationID
            self.createdAt = createdAt
            self.excerpt = excerpt
            self.id = id
            self.keptUnread = keptUnread
            self.kind = kind
            self.mayRead = mayRead
            self.objectID = objectID
            self.objectType = objectType
            self.projectID = projectID
            self.projectKey = projectKey
            self.projectName = projectName
            self.projectSlug = projectSlug
            self.readAt = readAt
            self.reason = reason
            self.roomChannel = roomChannel
            self.roomName = roomName
            self.roomOthers = roomOthers
            self.said = said
            self.saidBy = saidBy
            self.saidFiles = saidFiles
            self.saidID = saidID
            self.saidThread = saidThread
            self.taskNumber = taskNumber
            self.title = title
            self.what = what
        }
    }

    // MARK: - QuestionInInbox
    public struct QuestionInInbox: Codable, Sendable {
        public let approval: QuestionApproval?
        public let body: [String: JSONAny]
        public let byAvatarURL: String?
        public let byID: String
        public let byName: String
        public let canAnswerText: Bool?
        public let choices: [QuestionChoice]
        public let createdAt: String
        public let excerpt: String?
        public let id, projectID: String
        public let projectKey: String?
        public let projectName, projectSlug: String
        public let taskID: String
        public let taskNumber: Int
        public let title: String

        public enum CodingKeys: String, CodingKey {
            case approval, body
            case byAvatarURL = "by_avatar_url"
            case byID = "by_id"
            case byName = "by_name"
            case canAnswerText = "can_answer_text"
            case choices
            case createdAt = "created_at"
            case excerpt, id
            case projectID = "project_id"
            case projectKey = "project_key"
            case projectName = "project_name"
            case projectSlug = "project_slug"
            case taskID = "task_id"
            case taskNumber = "task_number"
            case title
        }

        public init(approval: QuestionApproval?, body: [String: JSONAny], byAvatarURL: String?, byID: String, byName: String, canAnswerText: Bool?, choices: [QuestionChoice], createdAt: String, excerpt: String?, id: String, projectID: String, projectKey: String?, projectName: String, projectSlug: String, taskID: String, taskNumber: Int, title: String) {
            self.approval = approval
            self.body = body
            self.byAvatarURL = byAvatarURL
            self.byID = byID
            self.byName = byName
            self.canAnswerText = canAnswerText
            self.choices = choices
            self.createdAt = createdAt
            self.excerpt = excerpt
            self.id = id
            self.projectID = projectID
            self.projectKey = projectKey
            self.projectName = projectName
            self.projectSlug = projectSlug
            self.taskID = taskID
            self.taskNumber = taskNumber
            self.title = title
        }
    }

    // MARK: - InboxCodeSent
    public struct InboxCodeSent: Codable, Sendable {
        public let sentTo: String

        public enum CodingKeys: String, CodingKey {
            case sentTo = "sent_to"
        }

        public init(sentTo: String) {
            self.sentTo = sentTo
        }
    }

    // MARK: - InboxSettings
    public struct InboxSettings: Codable, Sendable {
        public let emailDigest, notifyChat: Bool
        public let quietFrom, quietTo, timezone: String?

        public enum CodingKeys: String, CodingKey {
            case emailDigest = "email_digest"
            case notifyChat = "notify_chat"
            case quietFrom = "quiet_from"
            case quietTo = "quiet_to"
            case timezone
        }

        public init(emailDigest: Bool, notifyChat: Bool, quietFrom: String?, quietTo: String?, timezone: String?) {
            self.emailDigest = emailDigest
            self.notifyChat = notifyChat
            self.quietFrom = quietFrom
            self.quietTo = quietTo
            self.timezone = timezone
        }
    }

    // MARK: - Instance
    public struct Instance: Codable, Sendable {
        public let mail: Bool
        public let mailSetup: MailSetup
        public let owners: [InstanceOwner]
        public let signUpOpen: Bool
        public let version: ServerVersion

        public enum CodingKeys: String, CodingKey {
            case mail
            case mailSetup = "mail_setup"
            case owners
            case signUpOpen = "sign_up_open"
            case version
        }

        public init(mail: Bool, mailSetup: MailSetup, owners: [InstanceOwner], signUpOpen: Bool, version: ServerVersion) {
            self.mail = mail
            self.mailSetup = mailSetup
            self.owners = owners
            self.signUpOpen = signUpOpen
            self.version = version
        }
    }

    // MARK: - MailSetup
    public struct MailSetup: Codable, Sendable {
        public let host: String?
        public let port: Int?
        public let secretSet: Bool
        public let security: Security?
        public let sender: String?
        public let source: MailSetupSource?
        public let user: String?
        public let via: Via?

        public enum CodingKeys: String, CodingKey {
            case host, port
            case secretSet = "secret_set"
            case security, sender, source, user, via
        }

        public init(host: String?, port: Int?, secretSet: Bool, security: Security?, sender: String?, source: MailSetupSource?, user: String?, via: Via?) {
            self.host = host
            self.port = port
            self.secretSet = secretSet
            self.security = security
            self.sender = sender
            self.source = source
            self.user = user
            self.via = via
        }
    }

    public enum Security: String, Codable, Sendable {
        case none = "none"
        case starttls = "starttls"
        case tls = "tls"
    }

    public enum MailSetupSource: String, Codable, Sendable {
        case env = "env"
        case saved = "saved"
    }

    public enum Via: String, Codable, Sendable {
        case resend = "resend"
        case smtp = "smtp"
    }

    // MARK: - InstanceOwner
    public struct InstanceOwner: Codable, Sendable {
        public let actorID: String
        public let addedAt: String
        public let email: String?
        public let name: String

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case addedAt = "added_at"
            case email, name
        }

        public init(actorID: String, addedAt: String, email: String?, name: String) {
            self.actorID = actorID
            self.addedAt = addedAt
            self.email = email
            self.name = name
        }
    }

    // MARK: - ServerVersion
    public struct ServerVersion: Codable, Sendable {
        public let check: Bool
        public let commit, current: String
        public let latest: ServerRelease?
        public let updated: ServerUpdate?

        public init(check: Bool, commit: String, current: String, latest: ServerRelease?, updated: ServerUpdate?) {
            self.check = check
            self.commit = commit
            self.current = current
            self.latest = latest
            self.updated = updated
        }
    }

    // MARK: - ServerRelease
    public struct ServerRelease: Codable, Sendable {
        public let publishedAt: String?
        public let security: Bool
        public let url, version: String

        public enum CodingKeys: String, CodingKey {
            case publishedAt = "published_at"
            case security, url, version
        }

        public init(publishedAt: String?, security: Bool, url: String, version: String) {
            self.publishedAt = publishedAt
            self.security = security
            self.url = url
            self.version = version
        }
    }

    // MARK: - ServerUpdate
    public struct ServerUpdate: Codable, Sendable {
        public let at: String
        public let backup, from: String?
        public let migrations: Int
        public let noBackup: NoBackup?
        public let notes: String?
        public let to: String

        public enum CodingKeys: String, CodingKey {
            case at, backup, from, migrations
            case noBackup = "no_backup"
            case notes, to
        }

        public init(at: String, backup: String?, from: String?, migrations: Int, noBackup: NoBackup?, notes: String?, to: String) {
            self.at = at
            self.backup = backup
            self.from = from
            self.migrations = migrations
            self.noBackup = noBackup
            self.notes = notes
            self.to = to
        }
    }

    public enum NoBackup: String, Codable, Sendable {
        case noFolder = "no_folder"
        case notAVolume = "not_a_volume"
        case postgresNewer = "postgres_newer"
        case skipped = "skipped"
    }

    // MARK: - InstanceHealth
    public struct InstanceHealth: Codable, Sendable {
        public let appURL: AppURL
        public let database: Database
        public let storage: Storage
        public let worker: Worker

        public enum CodingKeys: String, CodingKey {
            case appURL = "app_url"
            case database, storage, worker
        }

        public init(appURL: AppURL, database: Database, storage: Storage, worker: Worker) {
            self.appURL = appURL
            self.database = database
            self.storage = storage
            self.worker = worker
        }
    }

    public enum AppURL: String, Codable, Sendable {
        case other = "other"
        case same = "same"
        case unset = "unset"
    }

    // MARK: - Database
    public struct Database: Codable, Sendable {
        public let current: Bool

        public init(current: Bool) {
            self.current = current
        }
    }

    // MARK: - Storage
    public struct Storage: Codable, Sendable {
        public let failed: Failed?
        public let kind: StorageKind

        public init(failed: Failed?, kind: StorageKind) {
            self.failed = failed
            self.kind = kind
        }
    }

    public enum Failed: String, Codable, Sendable {
        case read = "read"
        case remove = "remove"
        case write = "write"
    }

    public enum StorageKind: String, Codable, Sendable {
        case bucket = "bucket"
        case disk = "disk"
    }

    // MARK: - Worker
    public struct Worker: Codable, Sendable {
        public let alive: Bool
        public let clearedAt: String?
        public let clearing: Bool
        public let seenAt: String?

        public enum CodingKeys: String, CodingKey {
            case alive
            case clearedAt = "cleared_at"
            case clearing
            case seenAt = "seen_at"
        }

        public init(alive: Bool, clearedAt: String?, clearing: Bool, seenAt: String?) {
            self.alive = alive
            self.clearedAt = clearedAt
            self.clearing = clearing
            self.seenAt = seenAt
        }
    }

    // MARK: - InstanceLetter
    public struct InstanceLetter: Codable, Sendable {
        public let mail, sent: Bool

        public init(mail: Bool, sent: Bool) {
            self.mail = mail
            self.sent = sent
        }
    }

    // MARK: - Invite
    public struct Invite: Codable, Sendable {
        public let createdAt: String
        public let createdBy: String
        public let deletedAt: String?
        public let email: String?
        public let expiresAt: String
        public let id: String
        public let projectIDS: [String]
        public let role: Role
        public let updatedAt: String
        public let usedAt: String?
        public let usedBy: String?
        public let workspaceID: String

        public enum CodingKeys: String, CodingKey {
            case createdAt = "created_at"
            case createdBy = "created_by"
            case deletedAt = "deleted_at"
            case email
            case expiresAt = "expires_at"
            case id
            case projectIDS = "project_ids"
            case role
            case updatedAt = "updated_at"
            case usedAt = "used_at"
            case usedBy = "used_by"
            case workspaceID = "workspace_id"
        }

        public init(createdAt: String, createdBy: String, deletedAt: String?, email: String?, expiresAt: String, id: String, projectIDS: [String], role: Role, updatedAt: String, usedAt: String?, usedBy: String?, workspaceID: String) {
            self.createdAt = createdAt
            self.createdBy = createdBy
            self.deletedAt = deletedAt
            self.email = email
            self.expiresAt = expiresAt
            self.id = id
            self.projectIDS = projectIDS
            self.role = role
            self.updatedAt = updatedAt
            self.usedAt = usedAt
            self.usedBy = usedBy
            self.workspaceID = workspaceID
        }
    }

    public enum Role: String, Codable, Sendable {
        case member = "member"
        case owner = "owner"
    }

    // MARK: - InviteForMe
    public struct InviteForMe: Codable, Sendable {
        public let brand: Brand?
        public let email: String?
        public let host: String?
        public let member: Bool?
        public let role: String?
        public let state: String
        public let workspaceID: String?
        public let workspaceName: String?
        public let you: You?

        public enum CodingKeys: String, CodingKey {
            case brand, email, host, member, role, state
            case workspaceID = "workspace_id"
            case workspaceName = "workspace_name"
            case you
        }

        public init(brand: Brand?, email: String?, host: String?, member: Bool?, role: String?, state: String, workspaceID: String?, workspaceName: String?, you: You?) {
            self.brand = brand
            self.email = email
            self.host = host
            self.member = member
            self.role = role
            self.state = state
            self.workspaceID = workspaceID
            self.workspaceName = workspaceName
            self.you = you
        }
    }

    // MARK: - You
    public struct You: Codable, Sendable {
        public let email: String?
        public let name: String

        public init(email: String?, name: String) {
            self.email = email
            self.name = name
        }
    }

    // MARK: - InviteList
    public struct InviteList: Codable, Sendable {
        public let invites: [InviteRow]

        public init(invites: [InviteRow]) {
            self.invites = invites
        }
    }

    // MARK: - InviteRow
    public struct InviteRow: Codable, Sendable {
        public let client: Bool?
        public let createdAt: String
        public let deletedAt, email: String?
        public let expiresAt: String
        public let id: String
        public let mayConnectAgents, mayCreateChannels, mayCreateProjects, mayInvitePeople: Bool?
        public let maySeeMembers, maySeeReports: Bool?
        public let projectIDS: [String]
        public let rights: [String]
        public let role: String
        public let sendAgain: Bool?
        public let usedAt: String?
        public let usedBy: String?

        public enum CodingKeys: String, CodingKey {
            case client
            case createdAt = "created_at"
            case deletedAt = "deleted_at"
            case email
            case expiresAt = "expires_at"
            case id
            case mayConnectAgents = "may_connect_agents"
            case mayCreateChannels = "may_create_channels"
            case mayCreateProjects = "may_create_projects"
            case mayInvitePeople = "may_invite_people"
            case maySeeMembers = "may_see_members"
            case maySeeReports = "may_see_reports"
            case projectIDS = "project_ids"
            case rights, role
            case sendAgain = "send_again"
            case usedAt = "used_at"
            case usedBy = "used_by"
        }

        public init(client: Bool?, createdAt: String, deletedAt: String?, email: String?, expiresAt: String, id: String, mayConnectAgents: Bool?, mayCreateChannels: Bool?, mayCreateProjects: Bool?, mayInvitePeople: Bool?, maySeeMembers: Bool?, maySeeReports: Bool?, projectIDS: [String], rights: [String], role: String, sendAgain: Bool?, usedAt: String?, usedBy: String?) {
            self.client = client
            self.createdAt = createdAt
            self.deletedAt = deletedAt
            self.email = email
            self.expiresAt = expiresAt
            self.id = id
            self.mayConnectAgents = mayConnectAgents
            self.mayCreateChannels = mayCreateChannels
            self.mayCreateProjects = mayCreateProjects
            self.mayInvitePeople = mayInvitePeople
            self.maySeeMembers = maySeeMembers
            self.maySeeReports = maySeeReports
            self.projectIDS = projectIDS
            self.rights = rights
            self.role = role
            self.sendAgain = sendAgain
            self.usedAt = usedAt
            self.usedBy = usedBy
        }
    }

    // MARK: - InviteMade
    public struct InviteMade: Codable, Sendable {
        public let id: String
        public let mailed: Bool
        public let token: String

        public init(id: String, mailed: Bool, token: String) {
            self.id = id
            self.mailed = mailed
            self.token = token
        }
    }

    // MARK: - InvitePreview
    public struct InvitePreview: Codable, Sendable {
        public let brand: Brand?
        public let email: String?
        public let host: String?
        public let role: String?
        public let state: String
        public let workspaceName: String?

        public enum CodingKeys: String, CodingKey {
            case brand, email, host, role, state
            case workspaceName = "workspace_name"
        }

        public init(brand: Brand?, email: String?, host: String?, role: String?, state: String, workspaceName: String?) {
            self.brand = brand
            self.email = email
            self.host = host
            self.role = role
            self.state = state
            self.workspaceName = workspaceName
        }
    }

    // MARK: - LabelInProject
    public struct LabelInProject: Codable, Sendable {
        public let color: String?
        public let id: String
        public let name: String
        public let projectID: String
        public let used: Count?

        public enum CodingKeys: String, CodingKey {
            case color, id, name
            case projectID = "project_id"
            case used
        }

        public init(color: String?, id: String, name: String, projectID: String, used: Count?) {
            self.color = color
            self.id = id
            self.name = name
            self.projectID = projectID
            self.used = used
        }
    }

    // MARK: - LabelOnTask
    public struct LabelOnTask: Codable, Sendable {
        public let color: String?
        public let id: String
        public let name: String

        public init(color: String?, id: String, name: String) {
            self.color = color
            self.id = id
            self.name = name
        }
    }

    // MARK: - LabelsInProject
    public struct LabelsInProject: Codable, Sendable {
        public let labels: [LabelInProject]

        public init(labels: [LabelInProject]) {
            self.labels = labels
        }
    }

    // MARK: - LeftWorkspace
    public struct LeftWorkspace: Codable, Sendable {
        public let ok: Bool
        public let session: Session
        public let workspace: Workspace?

        public init(ok: Bool, session: Session, workspace: Workspace?) {
            self.ok = ok
            self.session = session
            self.workspace = workspace
        }
    }

    // MARK: - Session
    public struct Session: Codable, Sendable {
        public let accessToken: String
        public let actorID: String
        public let expiresIn: Int
        public let refreshToken: String
        public let workspaceID: String?
        public let nowhere: Bool?

        public enum CodingKeys: String, CodingKey {
            case accessToken = "access_token"
            case actorID = "actor_id"
            case expiresIn = "expires_in"
            case refreshToken = "refresh_token"
            case workspaceID = "workspace_id"
            case nowhere
        }

        public init(accessToken: String, actorID: String, expiresIn: Int, refreshToken: String, workspaceID: String?, nowhere: Bool?) {
            self.accessToken = accessToken
            self.actorID = actorID
            self.expiresIn = expiresIn
            self.refreshToken = refreshToken
            self.workspaceID = workspaceID
            self.nowhere = nowhere
        }
    }

    // MARK: - Workspace
    public struct Workspace: Codable, Sendable {
        public let id: String
        public let name, slug: String

        public init(id: String, name: String, slug: String) {
            self.id = id
            self.name = name
            self.slug = slug
        }
    }

    // MARK: - LinkBack
    public struct LinkBack: Codable, Sendable {
        public let id: String
        public let projectID: String?
        public let title, type: String

        public enum CodingKeys: String, CodingKey {
            case id
            case projectID = "project_id"
            case title, type
        }

        public init(id: String, projectID: String?, title: String, type: String) {
            self.id = id
            self.projectID = projectID
            self.title = title
            self.type = type
        }
    }

    // MARK: - LinkPreview
    public struct LinkPreview: Codable, Sendable {
        public let description, image, site: String?
        public let title, url: String

        public init(description: String?, image: String?, site: String?, title: String, url: String) {
            self.description = description
            self.image = image
            self.site = site
            self.title = title
            self.url = url
        }
    }

    // MARK: - LinksBack
    public struct LinksBack: Codable, Sendable {
        public let links: [LinkBack]

        public init(links: [LinkBack]) {
            self.links = links
        }
    }

    // MARK: - ListInProject
    public struct ListInProject: Codable, Sendable {
        public let agentGone: Bool?
        public let agentID: String?
        public let agentReadOnly, agentRefuses: Bool?
        public let color: String?
        public let finishes: Bool?
        public let icon: String?
        public let id: String
        public let intake: Bool?
        public let name: String
        public let narrow: Bool?
        public let sortKey: String?
        public let tasks: Count?

        public enum CodingKeys: String, CodingKey {
            case agentGone = "agent_gone"
            case agentID = "agent_id"
            case agentReadOnly = "agent_read_only"
            case agentRefuses = "agent_refuses"
            case color, finishes, icon, id, intake, name, narrow
            case sortKey = "sort_key"
            case tasks
        }

        public init(agentGone: Bool?, agentID: String?, agentReadOnly: Bool?, agentRefuses: Bool?, color: String?, finishes: Bool?, icon: String?, id: String, intake: Bool?, name: String, narrow: Bool?, sortKey: String?, tasks: Count?) {
            self.agentGone = agentGone
            self.agentID = agentID
            self.agentReadOnly = agentReadOnly
            self.agentRefuses = agentRefuses
            self.color = color
            self.finishes = finishes
            self.icon = icon
            self.id = id
            self.intake = intake
            self.name = name
            self.narrow = narrow
            self.sortKey = sortKey
            self.tasks = tasks
        }
    }

    // MARK: - ListPage
    public struct ListPage: Codable, Sendable {
        public let id: String
        public let nextCursor: String?
        public let total: Int

        public enum CodingKeys: String, CodingKey {
            case id
            case nextCursor = "next_cursor"
            case total
        }

        public init(id: String, nextCursor: String?, total: Int) {
            self.id = id
            self.nextCursor = nextCursor
            self.total = total
        }
    }

    // MARK: - ListsInProject
    public struct ListsInProject: Codable, Sendable {
        public let lists: [ListInProject]

        public init(lists: [ListInProject]) {
            self.lists = lists
        }
    }

    // MARK: - Me
    public struct Me: Codable, Sendable {
        public let actor: MeActor
        public let agent: MeAgent?
        public let can: [String]
        public let canOffHost: [String]?
        public let host: String?
        public let plan: String?
        public let role: String
        public let server: ServerVersion?
        public let settings: Settings?
        public let viaMCP: Bool?
        public let worksFor: WorksFor?
        public let workspace: MeWorkspace

        public enum CodingKeys: String, CodingKey {
            case actor, agent, can
            case canOffHost = "can_off_host"
            case host, plan, role, server, settings
            case viaMCP = "via_mcp"
            case worksFor = "works_for"
            case workspace
        }

        public init(actor: MeActor, agent: MeAgent?, can: [String], canOffHost: [String]?, host: String?, plan: String?, role: String, server: ServerVersion?, settings: Settings?, viaMCP: Bool?, worksFor: WorksFor?, workspace: MeWorkspace) {
            self.actor = actor
            self.agent = agent
            self.can = can
            self.canOffHost = canOffHost
            self.host = host
            self.plan = plan
            self.role = role
            self.server = server
            self.settings = settings
            self.viaMCP = viaMCP
            self.worksFor = worksFor
            self.workspace = workspace
        }
    }

    // MARK: - MeActor
    public struct MeActor: Codable, Sendable {
        public let avatarURL, chosen: String?
        public let id: String
        public let language: String?
        public let name: String
        public let presence, timezone, title: String?

        public enum CodingKeys: String, CodingKey {
            case avatarURL = "avatar_url"
            case chosen, id, language, name, presence, timezone, title
        }

        public init(avatarURL: String?, chosen: String?, id: String, language: String?, name: String, presence: String?, timezone: String?, title: String?) {
            self.avatarURL = avatarURL
            self.chosen = chosen
            self.id = id
            self.language = language
            self.name = name
            self.presence = presence
            self.timezone = timezone
            self.title = title
        }
    }

    // MARK: - MeAgent
    public struct MeAgent: Codable, Sendable {
        public let instructions: String?
        public let memory: [PurpleMemory]?

        public init(instructions: String?, memory: [PurpleMemory]?) {
            self.instructions = instructions
            self.memory = memory
        }
    }

    // MARK: - PurpleMemory
    public struct PurpleMemory: Codable, Sendable {
        public let id: String
        public let name: String
        public let number: Int
        public let projectID: String

        public enum CodingKeys: String, CodingKey {
            case id, name, number
            case projectID = "project_id"
        }

        public init(id: String, name: String, number: Int, projectID: String) {
            self.id = id
            self.name = name
            self.number = number
            self.projectID = projectID
        }
    }

    // MARK: - Settings
    public struct Settings: Codable, Sendable {
        public let editOthersContent: EditOthersContent?
        public let whoCreatesProjects, whoInvitesPeople, whoSeesMembers: Who?

        public enum CodingKeys: String, CodingKey {
            case editOthersContent = "edit_others_content"
            case whoCreatesProjects = "who_creates_projects"
            case whoInvitesPeople = "who_invites_people"
            case whoSeesMembers = "who_sees_members"
        }

        public init(editOthersContent: EditOthersContent?, whoCreatesProjects: Who?, whoInvitesPeople: Who?, whoSeesMembers: Who?) {
            self.editOthersContent = editOthersContent
            self.whoCreatesProjects = whoCreatesProjects
            self.whoInvitesPeople = whoInvitesPeople
            self.whoSeesMembers = whoSeesMembers
        }
    }

    public enum EditOthersContent: String, Codable, Sendable {
        case documentsToo = "documents_too"
        case ownOnly = "own_only"
    }

    public enum Who: String, Codable, Sendable {
        case members = "members"
        case owner = "owner"
    }

    // MARK: - WorksFor
    public struct WorksFor: Codable, Sendable {
        public let people: Int
        public let takesFrom: TakesFrom

        public enum CodingKeys: String, CodingKey {
            case people
            case takesFrom = "takes_from"
        }

        public init(people: Int, takesFrom: TakesFrom) {
            self.people = people
            self.takesFrom = takesFrom
        }
    }

    public enum TakesFrom: String, Codable, Sendable {
        case connector = "connector"
        case people = "people"
        case project = "project"
    }

    // MARK: - MeWorkspace
    public struct MeWorkspace: Codable, Sendable {
        public let brand: Brand?
        public let domainStopped: Bool?
        public let iconURL: String?
        public let id: String
        public let markIcon: String?
        public let markTint: Int?
        public let name: String
        public let origin: String?
        public let slug: String

        public enum CodingKeys: String, CodingKey {
            case brand
            case domainStopped = "domain_stopped"
            case iconURL = "icon_url"
            case id
            case markIcon = "mark_icon"
            case markTint = "mark_tint"
            case name, origin, slug
        }

        public init(brand: Brand?, domainStopped: Bool?, iconURL: String?, id: String, markIcon: String?, markTint: Int?, name: String, origin: String?, slug: String) {
            self.brand = brand
            self.domainStopped = domainStopped
            self.iconURL = iconURL
            self.id = id
            self.markIcon = markIcon
            self.markTint = markTint
            self.name = name
            self.origin = origin
            self.slug = slug
        }
    }

    // MARK: - MeEmail
    public struct MeEmail: Codable, Sendable {
        public let asks: AsksClass
        public let email: String
        public let pending: Pending?

        public init(asks: AsksClass, email: String, pending: Pending?) {
            self.asks = asks
            self.email = email
            self.pending = pending
        }
    }

    // MARK: - AsksClass
    public struct AsksClass: Codable, Sendable {
        public let code: Bool
        public let inbox: Bool?
        public let password: Bool

        public init(code: Bool, inbox: Bool?, password: Bool) {
            self.code = code
            self.inbox = inbox
            self.password = password
        }
    }

    // MARK: - Pending
    public struct Pending: Codable, Sendable {
        public let approve: Bool
        public let email: String

        public init(approve: Bool, email: String) {
            self.approve = approve
            self.email = email
        }
    }

    // MARK: - Membership
    public struct Membership: Codable, Sendable {
        public let actorID: String
        public let createdAt: String
        public let deletedAt: String?
        public let id: String
        public let invitedBy: String?
        public let joinedAt: String?
        public let role: Role
        public let updatedAt: String
        public let workspaceID: String

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case createdAt = "created_at"
            case deletedAt = "deleted_at"
            case id
            case invitedBy = "invited_by"
            case joinedAt = "joined_at"
            case role
            case updatedAt = "updated_at"
            case workspaceID = "workspace_id"
        }

        public init(actorID: String, createdAt: String, deletedAt: String?, id: String, invitedBy: String?, joinedAt: String?, role: Role, updatedAt: String, workspaceID: String) {
            self.actorID = actorID
            self.createdAt = createdAt
            self.deletedAt = deletedAt
            self.id = id
            self.invitedBy = invitedBy
            self.joinedAt = joinedAt
            self.role = role
            self.updatedAt = updatedAt
            self.workspaceID = workspaceID
        }
    }

    // MARK: - Message
    public struct Message: Codable, Sendable {
        public let authorID: String
        public let body: [String: JSONAny]
        public let conversationID: String
        public let createdAt: String
        public let deletedAt, editedAt: String?
        public let id: String
        public let origin: Origin
        public let parentID: String?
        public let updatedAt: String
        public let workspaceID: String

        public enum CodingKeys: String, CodingKey {
            case authorID = "author_id"
            case body
            case conversationID = "conversation_id"
            case createdAt = "created_at"
            case deletedAt = "deleted_at"
            case editedAt = "edited_at"
            case id, origin
            case parentID = "parent_id"
            case updatedAt = "updated_at"
            case workspaceID = "workspace_id"
        }

        public init(authorID: String, body: [String: JSONAny], conversationID: String, createdAt: String, deletedAt: String?, editedAt: String?, id: String, origin: Origin, parentID: String?, updatedAt: String, workspaceID: String) {
            self.authorID = authorID
            self.body = body
            self.conversationID = conversationID
            self.createdAt = createdAt
            self.deletedAt = deletedAt
            self.editedAt = editedAt
            self.id = id
            self.origin = origin
            self.parentID = parentID
            self.updatedAt = updatedAt
            self.workspaceID = workspaceID
        }
    }

    // MARK: - MessageInRoom
    public struct MessageInRoom: Codable, Sendable {
        public let alsoInRoom: Bool?
        public let authorAvatarURL: String?
        public let authorID: String?
        public let authorName: String
        public let body: [String: JSONAny]?
        public let conversationID: String?
        public let createdAt: String
        public let deleted: Bool?
        public let deletedAt: String?
        public let editedAt, hookID: String?
        public let id: String
        public let lastReplyAt: String?
        public let origin: Origin
        public let parentID: String?
        public let promotedTaskID: String?
        public let reactions: [MessageInRoomReaction]?
        public let reminderAt: String?
        public let repliers: [Replier]?
        public let replies: Count?
        public let saidAs, threadSaid: String?
        public let updatedAt: String?
        public let workspaceID: String?

        public enum CodingKeys: String, CodingKey {
            case alsoInRoom = "also_in_room"
            case authorAvatarURL = "author_avatar_url"
            case authorID = "author_id"
            case authorName = "author_name"
            case body
            case conversationID = "conversation_id"
            case createdAt = "created_at"
            case deleted
            case deletedAt = "deleted_at"
            case editedAt = "edited_at"
            case hookID = "hook_id"
            case id
            case lastReplyAt = "last_reply_at"
            case origin
            case parentID = "parent_id"
            case promotedTaskID = "promoted_task_id"
            case reactions
            case reminderAt = "reminder_at"
            case repliers, replies
            case saidAs = "said_as"
            case threadSaid = "thread_said"
            case updatedAt = "updated_at"
            case workspaceID = "workspace_id"
        }

        public init(alsoInRoom: Bool?, authorAvatarURL: String?, authorID: String?, authorName: String, body: [String: JSONAny]?, conversationID: String?, createdAt: String, deleted: Bool?, deletedAt: String?, editedAt: String?, hookID: String?, id: String, lastReplyAt: String?, origin: Origin, parentID: String?, promotedTaskID: String?, reactions: [MessageInRoomReaction]?, reminderAt: String?, repliers: [Replier]?, replies: Count?, saidAs: String?, threadSaid: String?, updatedAt: String?, workspaceID: String?) {
            self.alsoInRoom = alsoInRoom
            self.authorAvatarURL = authorAvatarURL
            self.authorID = authorID
            self.authorName = authorName
            self.body = body
            self.conversationID = conversationID
            self.createdAt = createdAt
            self.deleted = deleted
            self.deletedAt = deletedAt
            self.editedAt = editedAt
            self.hookID = hookID
            self.id = id
            self.lastReplyAt = lastReplyAt
            self.origin = origin
            self.parentID = parentID
            self.promotedTaskID = promotedTaskID
            self.reactions = reactions
            self.reminderAt = reminderAt
            self.repliers = repliers
            self.replies = replies
            self.saidAs = saidAs
            self.threadSaid = threadSaid
            self.updatedAt = updatedAt
            self.workspaceID = workspaceID
        }
    }

    // MARK: - MessageInRoomReaction
    public struct MessageInRoomReaction: Codable, Sendable {
        public let actors: [String]
        public let emoji: String

        public init(actors: [String], emoji: String) {
            self.actors = actors
            self.emoji = emoji
        }
    }

    // MARK: - Replier
    public struct Replier: Codable, Sendable {
        public let avatarURL: String?
        public let id, name: String

        public enum CodingKeys: String, CodingKey {
            case avatarURL = "avatar_url"
            case id, name
        }

        public init(avatarURL: String?, id: String, name: String) {
            self.avatarURL = avatarURL
            self.id = id
            self.name = name
        }
    }

    // MARK: - MessagePage
    public struct MessagePage: Codable, Sendable {
        public let at: String?
        public let messages: [MessageInRoom]
        public let newerCursor, nextCursor: String?

        public enum CodingKeys: String, CodingKey {
            case at, messages
            case newerCursor = "newer_cursor"
            case nextCursor = "next_cursor"
        }

        public init(at: String?, messages: [MessageInRoom], newerCursor: String?, nextCursor: String?) {
            self.at = at
            self.messages = messages
            self.newerCursor = newerCursor
            self.nextCursor = nextCursor
        }
    }

    // MARK: - MessageRead
    public struct MessageRead: Codable, Sendable {
        public let message: MessageReadMessage

        public init(message: MessageReadMessage) {
            self.message = message
        }
    }

    // MARK: - MessageReadMessage
    public struct MessageReadMessage: Codable, Sendable {
        public let authorID: String?
        public let body: [String: JSONAny]
        public let conversationID: String
        public let createdAt: String
        public let editedAt: String?
        public let id: String
        public let parentID: String?

        public enum CodingKeys: String, CodingKey {
            case authorID = "author_id"
            case body
            case conversationID = "conversation_id"
            case createdAt = "created_at"
            case editedAt = "edited_at"
            case id
            case parentID = "parent_id"
        }

        public init(authorID: String?, body: [String: JSONAny], conversationID: String, createdAt: String, editedAt: String?, id: String, parentID: String?) {
            self.authorID = authorID
            self.body = body
            self.conversationID = conversationID
            self.createdAt = createdAt
            self.editedAt = editedAt
            self.id = id
            self.parentID = parentID
        }
    }

    // MARK: - MessageReader
    public struct MessageReader: Codable, Sendable {
        public let actorID: String
        public let agent: Bool
        public let avatarURL: String?
        public let name: String

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case agent
            case avatarURL = "avatar_url"
            case name
        }

        public init(actorID: String, agent: Bool, avatarURL: String?, name: String) {
            self.actorID = actorID
            self.agent = agent
            self.avatarURL = avatarURL
            self.name = name
        }
    }

    // MARK: - MessageSeen
    public struct MessageSeen: Codable, Sendable {
        public let notYet: [MessageReader]
        public let notYetCount: Int
        public let seen: [MessageReader]
        public let seenCount: Int

        public enum CodingKeys: String, CodingKey {
            case notYet = "not_yet"
            case notYetCount = "not_yet_count"
            case seen
            case seenCount = "seen_count"
        }

        public init(notYet: [MessageReader], notYetCount: Int, seen: [MessageReader], seenCount: Int) {
            self.notYet = notYet
            self.notYetCount = notYetCount
            self.seen = seen
            self.seenCount = seenCount
        }
    }

    // MARK: - MessageUnread
    public struct MessageUnread: Codable, Sendable {
        public let conversationID: String?
        public let ok: Bool

        public enum CodingKeys: String, CodingKey {
            case conversationID = "conversation_id"
            case ok
        }

        public init(conversationID: String?, ok: Bool) {
            self.conversationID = conversationID
            self.ok = ok
        }
    }

    // MARK: - MessagesImported
    public struct MessagesImported: Codable, Sendable {
        public let ids: [String: String]

        public init(ids: [String: String]) {
            self.ids = ids
        }
    }

    // MARK: - MoveStarted
    public struct MoveStarted: Codable, Sendable {
        public let id: String

        public init(id: String) {
            self.id = id
        }
    }

    // MARK: - MyTask
    public struct MyTask: Codable, Sendable {
        public let blocked: Bool?
        public let color, completedAt, dueOn, icon: String?
        public let id: String
        public let listName: String?
        public let number: Int
        public let projectID: String
        public let projectKey, projectName: String
        public let projectSlug: String?
        public let reminderAt: String?
        public let myTaskRepeat: Repeat?
        public let startsOn: String?
        public let stopped: StoppedHere?
        public let title: String
        public let workZone: String?

        public enum CodingKeys: String, CodingKey {
            case blocked, color
            case completedAt = "completed_at"
            case dueOn = "due_on"
            case icon, id
            case listName = "list_name"
            case number
            case projectID = "project_id"
            case projectKey = "project_key"
            case projectName = "project_name"
            case projectSlug = "project_slug"
            case reminderAt = "reminder_at"
            case myTaskRepeat = "repeat"
            case startsOn = "starts_on"
            case stopped, title
            case workZone = "work_zone"
        }

        public init(blocked: Bool?, color: String?, completedAt: String?, dueOn: String?, icon: String?, id: String, listName: String?, number: Int, projectID: String, projectKey: String, projectName: String, projectSlug: String?, reminderAt: String?, myTaskRepeat: Repeat?, startsOn: String?, stopped: StoppedHere?, title: String, workZone: String?) {
            self.blocked = blocked
            self.color = color
            self.completedAt = completedAt
            self.dueOn = dueOn
            self.icon = icon
            self.id = id
            self.listName = listName
            self.number = number
            self.projectID = projectID
            self.projectKey = projectKey
            self.projectName = projectName
            self.projectSlug = projectSlug
            self.reminderAt = reminderAt
            self.myTaskRepeat = myTaskRepeat
            self.startsOn = startsOn
            self.stopped = stopped
            self.title = title
            self.workZone = workZone
        }
    }

    // MARK: - MyTaskList
    public struct MyTaskList: Codable, Sendable {
        public let nextCursor: String?
        public let tasks: [MyTask]

        public enum CodingKeys: String, CodingKey {
            case nextCursor = "next_cursor"
            case tasks
        }

        public init(nextCursor: String?, tasks: [MyTask]) {
            self.nextCursor = nextCursor
            self.tasks = tasks
        }
    }

    // MARK: - Nameable
    public struct Nameable: Codable, Sendable {
        public let completedAt: String?
        public let id: String
        public let kind: String?
        public let number: Int?
        public let projectID: String
        public let projectKey: String?
        public let title: String

        public enum CodingKeys: String, CodingKey {
            case completedAt = "completed_at"
            case id, kind, number
            case projectID = "project_id"
            case projectKey = "project_key"
            case title
        }

        public init(completedAt: String?, id: String, kind: String?, number: Int?, projectID: String, projectKey: String?, title: String) {
            self.completedAt = completedAt
            self.id = id
            self.kind = kind
            self.number = number
            self.projectID = projectID
            self.projectKey = projectKey
            self.title = title
        }
    }

    // MARK: - Nameables
    public struct Nameables: Codable, Sendable {
        public let tasks: [Nameable]

        public init(tasks: [Nameable]) {
            self.tasks = tasks
        }
    }

    // MARK: - Notification
    public struct Notification: Codable, Sendable {
        public let actorID: String
        public let createdAt: String
        public let deletedAt: String?
        public let id, objectID: String
        public let objectType: String
        public let readAt: String?
        public let reason: NotificationReason
        public let updatedAt: String
        public let workspaceID: String

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case createdAt = "created_at"
            case deletedAt = "deleted_at"
            case id
            case objectID = "object_id"
            case objectType = "object_type"
            case readAt = "read_at"
            case reason
            case updatedAt = "updated_at"
            case workspaceID = "workspace_id"
        }

        public init(actorID: String, createdAt: String, deletedAt: String?, id: String, objectID: String, objectType: String, readAt: String?, reason: NotificationReason, updatedAt: String, workspaceID: String) {
            self.actorID = actorID
            self.createdAt = createdAt
            self.deletedAt = deletedAt
            self.id = id
            self.objectID = objectID
            self.objectType = objectType
            self.readAt = readAt
            self.reason = reason
            self.updatedAt = updatedAt
            self.workspaceID = workspaceID
        }
    }

    public enum NotificationReason: String, Codable, Sendable {
        case assigned = "assigned"
        case joined = "joined"
        case mentioned = "mentioned"
        case messaged = "messaged"
        case subscribed = "subscribed"
    }

    // MARK: - NowhereMe
    public struct NowhereMe: Codable, Sendable {
        public let actor: ActorClass
        public let can: [String]
        public let email: String
        public let nowhere: Bool
        public let role, workspace: JSONNull?

        public init(actor: ActorClass, can: [String], email: String, nowhere: Bool, role: JSONNull?, workspace: JSONNull?) {
            self.actor = actor
            self.can = can
            self.email = email
            self.nowhere = nowhere
            self.role = role
            self.workspace = workspace
        }
    }

    // MARK: - ActorClass
    public struct ActorClass: Codable, Sendable {
        public let avatarURL: String?
        public let id: String
        public let name: String

        public enum CodingKeys: String, CodingKey {
            case avatarURL = "avatar_url"
            case id, name
        }

        public init(avatarURL: String?, id: String, name: String) {
            self.avatarURL = avatarURL
            self.id = id
            self.name = name
        }
    }

    // MARK: - NowhereSession
    public struct NowhereSession: Codable, Sendable {
        public let accessToken: String
        public let actorID: String
        public let expiresIn: Int
        public let nowhere: Bool
        public let refreshToken: String
        public let workspaceID: JSONNull?

        public enum CodingKeys: String, CodingKey {
            case accessToken = "access_token"
            case actorID = "actor_id"
            case expiresIn = "expires_in"
            case nowhere
            case refreshToken = "refresh_token"
            case workspaceID = "workspace_id"
        }

        public init(accessToken: String, actorID: String, expiresIn: Int, nowhere: Bool, refreshToken: String, workspaceID: JSONNull?) {
            self.accessToken = accessToken
            self.actorID = actorID
            self.expiresIn = expiresIn
            self.nowhere = nowhere
            self.refreshToken = refreshToken
            self.workspaceID = workspaceID
        }
    }

    // MARK: - ObjectLink
    public struct ObjectLink: Codable, Sendable {
        public let createdAt: String
        public let createdBy: String
        public let deletedAt: String?
        public let fromID: String
        public let fromType: ObjectTypeEnum
        public let id, toID: String
        public let toType: ObjectTypeEnum
        public let updatedAt: String
        public let workspaceID: String

        public enum CodingKeys: String, CodingKey {
            case createdAt = "created_at"
            case createdBy = "created_by"
            case deletedAt = "deleted_at"
            case fromID = "from_id"
            case fromType = "from_type"
            case id
            case toID = "to_id"
            case toType = "to_type"
            case updatedAt = "updated_at"
            case workspaceID = "workspace_id"
        }

        public init(createdAt: String, createdBy: String, deletedAt: String?, fromID: String, fromType: ObjectTypeEnum, id: String, toID: String, toType: ObjectTypeEnum, updatedAt: String, workspaceID: String) {
            self.createdAt = createdAt
            self.createdBy = createdBy
            self.deletedAt = deletedAt
            self.fromID = fromID
            self.fromType = fromType
            self.id = id
            self.toID = toID
            self.toType = toType
            self.updatedAt = updatedAt
            self.workspaceID = workspaceID
        }
    }

    // MARK: - OpenOnPerson
    public struct OpenOnPerson: Codable, Sendable {
        public let color, dueOn, icon: String?
        public let id: String
        public let number: Int?
        public let overdue: Bool?
        public let projectID: String
        public let projectKey, projectName, projectSlug: String?
        public let title: String

        public enum CodingKeys: String, CodingKey {
            case color
            case dueOn = "due_on"
            case icon, id, number, overdue
            case projectID = "project_id"
            case projectKey = "project_key"
            case projectName = "project_name"
            case projectSlug = "project_slug"
            case title
        }

        public init(color: String?, dueOn: String?, icon: String?, id: String, number: Int?, overdue: Bool?, projectID: String, projectKey: String?, projectName: String?, projectSlug: String?, title: String) {
            self.color = color
            self.dueOn = dueOn
            self.icon = icon
            self.id = id
            self.number = number
            self.overdue = overdue
            self.projectID = projectID
            self.projectKey = projectKey
            self.projectName = projectName
            self.projectSlug = projectSlug
            self.title = title
        }
    }

    // MARK: - OpenRun
    public struct OpenRun: Codable, Sendable {
        public let agentID: String
        public let agentName, queuedAt: String
        public let runID: String
        public let startedAt: String?
        public let state: OpenRunState
        public let stepTitle: String?
        public let taskID: String

        public enum CodingKeys: String, CodingKey {
            case agentID = "agent_id"
            case agentName = "agent_name"
            case queuedAt = "queued_at"
            case runID = "run_id"
            case startedAt = "started_at"
            case state
            case stepTitle = "step_title"
            case taskID = "task_id"
        }

        public init(agentID: String, agentName: String, queuedAt: String, runID: String, startedAt: String?, state: OpenRunState, stepTitle: String?, taskID: String) {
            self.agentID = agentID
            self.agentName = agentName
            self.queuedAt = queuedAt
            self.runID = runID
            self.startedAt = startedAt
            self.state = state
            self.stepTitle = stepTitle
            self.taskID = taskID
        }
    }

    public enum OpenRunState: String, Codable, Sendable {
        case queued = "queued"
        case running = "running"
    }

    // MARK: - OpenRunList
    public struct OpenRunList: Codable, Sendable {
        public let nextCursor: String?
        public let paused: [PausedRun]?
        public let runs: [OpenRun]

        public enum CodingKeys: String, CodingKey {
            case nextCursor = "next_cursor"
            case paused, runs
        }

        public init(nextCursor: String?, paused: [PausedRun]?, runs: [OpenRun]) {
            self.nextCursor = nextCursor
            self.paused = paused
            self.runs = runs
        }
    }

    // MARK: - PausedRun
    public struct PausedRun: Codable, Sendable {
        public let agentID: String
        public let agentName, at: String
        public let runID, taskID: String

        public enum CodingKeys: String, CodingKey {
            case agentID = "agent_id"
            case agentName = "agent_name"
            case at
            case runID = "run_id"
            case taskID = "task_id"
        }

        public init(agentID: String, agentName: String, at: String, runID: String, taskID: String) {
            self.agentID = agentID
            self.agentName = agentName
            self.at = at
            self.runID = runID
            self.taskID = taskID
        }
    }

    // MARK: - PasswordChanged
    public struct PasswordChanged: Codable, Sendable {
        public let ok: Bool
        public let signedOut: Int?

        public enum CodingKeys: String, CodingKey {
            case ok
            case signedOut = "signed_out"
        }

        public init(ok: Bool, signedOut: Int?) {
            self.ok = ok
            self.signedOut = signedOut
        }
    }

    // MARK: - PasswordSet
    public struct PasswordSet: Codable, Sendable {
        public let accessToken: String?
        public let actorID: String?
        public let expiresIn: Int?
        public let ok: Bool
        public let refreshToken: String?
        public let signedOut: Int?
        public let workspaceID: String?

        public enum CodingKeys: String, CodingKey {
            case accessToken = "access_token"
            case actorID = "actor_id"
            case expiresIn = "expires_in"
            case ok
            case refreshToken = "refresh_token"
            case signedOut = "signed_out"
            case workspaceID = "workspace_id"
        }

        public init(accessToken: String?, actorID: String?, expiresIn: Int?, ok: Bool, refreshToken: String?, signedOut: Int?, workspaceID: String?) {
            self.accessToken = accessToken
            self.actorID = actorID
            self.expiresIn = expiresIn
            self.ok = ok
            self.refreshToken = refreshToken
            self.signedOut = signedOut
            self.workspaceID = workspaceID
        }
    }

    // MARK: - PendingClass
    public struct PendingClass: Codable, Sendable {
        public let approve: Bool?
        public let email: String?
        public let pending: Bool

        public init(approve: Bool?, email: String?, pending: Bool) {
            self.approve = approve
            self.email = email
            self.pending = pending
        }
    }

    // MARK: - PeopleList
    public struct PeopleList: Codable, Sendable {
        public let people: [PersonInWorkspace]

        public init(people: [PersonInWorkspace]) {
            self.people = people
        }
    }

    // MARK: - PersonInWorkspace
    public struct PersonInWorkspace: Codable, Sendable {
        public let activeAt: String?
        public let actorID: String
        public let agent: Bool?
        public let avatarURL: String?
        public let canTry: Bool?
        public let chosenOthers: Int?
        public let client: Bool?
        public let connectedByName: String?
        public let connectsAgents, createsProjects: Bool?
        public let description: String?
        public let invitesPeople: Bool?
        public let joinedAt: String?
        public let mayConnectAgents, mayCreateChannels: Bool?
        public let mayCreateProjects: Bool?
        public let mayGiveWork: Bool?
        public let mayInvitePeople, maySeeMembers, maySeeReports: Bool?
        public let name: String
        public let presence: Presence?
        public let role: String?
        public let seesMembers, seesReports: Bool?
        public let status: AgentStatus?
        public let takesWorkFrom: TakesWorkFrom?
        public let title: String?
        public let wakeable: Bool?

        public enum CodingKeys: String, CodingKey {
            case activeAt = "active_at"
            case actorID = "actor_id"
            case agent
            case avatarURL = "avatar_url"
            case canTry = "can_try"
            case chosenOthers = "chosen_others"
            case client
            case connectedByName = "connected_by_name"
            case connectsAgents = "connects_agents"
            case createsProjects = "creates_projects"
            case description
            case invitesPeople = "invites_people"
            case joinedAt = "joined_at"
            case mayConnectAgents = "may_connect_agents"
            case mayCreateChannels = "may_create_channels"
            case mayCreateProjects = "may_create_projects"
            case mayGiveWork = "may_give_work"
            case mayInvitePeople = "may_invite_people"
            case maySeeMembers = "may_see_members"
            case maySeeReports = "may_see_reports"
            case name, presence, role
            case seesMembers = "sees_members"
            case seesReports = "sees_reports"
            case status
            case takesWorkFrom = "takes_work_from"
            case title, wakeable
        }

        public init(activeAt: String?, actorID: String, agent: Bool?, avatarURL: String?, canTry: Bool?, chosenOthers: Int?, client: Bool?, connectedByName: String?, connectsAgents: Bool?, createsProjects: Bool?, description: String?, invitesPeople: Bool?, joinedAt: String?, mayConnectAgents: Bool?, mayCreateChannels: Bool?, mayCreateProjects: Bool?, mayGiveWork: Bool?, mayInvitePeople: Bool?, maySeeMembers: Bool?, maySeeReports: Bool?, name: String, presence: Presence?, role: String?, seesMembers: Bool?, seesReports: Bool?, status: AgentStatus?, takesWorkFrom: TakesWorkFrom?, title: String?, wakeable: Bool?) {
            self.activeAt = activeAt
            self.actorID = actorID
            self.agent = agent
            self.avatarURL = avatarURL
            self.canTry = canTry
            self.chosenOthers = chosenOthers
            self.client = client
            self.connectedByName = connectedByName
            self.connectsAgents = connectsAgents
            self.createsProjects = createsProjects
            self.description = description
            self.invitesPeople = invitesPeople
            self.joinedAt = joinedAt
            self.mayConnectAgents = mayConnectAgents
            self.mayCreateChannels = mayCreateChannels
            self.mayCreateProjects = mayCreateProjects
            self.mayGiveWork = mayGiveWork
            self.mayInvitePeople = mayInvitePeople
            self.maySeeMembers = maySeeMembers
            self.maySeeReports = maySeeReports
            self.name = name
            self.presence = presence
            self.role = role
            self.seesMembers = seesMembers
            self.seesReports = seesReports
            self.status = status
            self.takesWorkFrom = takesWorkFrom
            self.title = title
            self.wakeable = wakeable
        }
    }

    public enum Presence: String, Codable, Sendable {
        case away = "away"
        case busy = "busy"
        case here = "here"
    }

    // MARK: - PersonDay
    public struct PersonDay: Codable, Sendable {
        public let day: String
        public let n: Count

        public init(day: String, n: Count) {
            self.day = day
            self.n = n
        }
    }

    // MARK: - PersonHours
    public struct PersonHours: Codable, Sendable {
        public let minutes: Int
        public let number: Int?
        public let projectID: String
        public let projectName: String?
        public let taskID: String?
        public let title: String?

        public enum CodingKeys: String, CodingKey {
            case minutes, number
            case projectID = "project_id"
            case projectName = "project_name"
            case taskID = "task_id"
            case title
        }

        public init(minutes: Int, number: Int?, projectID: String, projectName: String?, taskID: String?, title: String?) {
            self.minutes = minutes
            self.number = number
            self.projectID = projectID
            self.projectName = projectName
            self.taskID = taskID
            self.title = title
        }
    }

    // MARK: - PersonInProject
    public struct PersonInProject: Codable, Sendable {
        public let activeAt: String?
        public let actorID: String
        public let agent: Bool?
        public let avatarURL: String?
        public let canTry: Bool?
        public let chosenOthers: Int?
        public let client: Bool?
        public let connectedByName: String?
        public let connectsAgents, createsProjects: Bool?
        public let description: String?
        public let invitesPeople, joined: Bool?
        public let joinedAt: String?
        public let mayConnectAgents, mayCreateChannels: Bool?
        public let mayCreateProjects: Bool?
        public let mayGiveWork: Bool?
        public let mayInvitePeople, maySeeMembers, maySeeReports: Bool?
        public let name: String
        public let presence: Presence?
        public let rights: [String]
        public let role: String?
        public let seesMembers, seesReports: Bool?
        public let status: AgentStatus?
        public let takesWorkFrom: TakesWorkFrom?
        public let title: String?
        public let wakeable: Bool?

        public enum CodingKeys: String, CodingKey {
            case activeAt = "active_at"
            case actorID = "actor_id"
            case agent
            case avatarURL = "avatar_url"
            case canTry = "can_try"
            case chosenOthers = "chosen_others"
            case client
            case connectedByName = "connected_by_name"
            case connectsAgents = "connects_agents"
            case createsProjects = "creates_projects"
            case description
            case invitesPeople = "invites_people"
            case joined
            case joinedAt = "joined_at"
            case mayConnectAgents = "may_connect_agents"
            case mayCreateChannels = "may_create_channels"
            case mayCreateProjects = "may_create_projects"
            case mayGiveWork = "may_give_work"
            case mayInvitePeople = "may_invite_people"
            case maySeeMembers = "may_see_members"
            case maySeeReports = "may_see_reports"
            case name, presence, rights, role
            case seesMembers = "sees_members"
            case seesReports = "sees_reports"
            case status
            case takesWorkFrom = "takes_work_from"
            case title, wakeable
        }

        public init(activeAt: String?, actorID: String, agent: Bool?, avatarURL: String?, canTry: Bool?, chosenOthers: Int?, client: Bool?, connectedByName: String?, connectsAgents: Bool?, createsProjects: Bool?, description: String?, invitesPeople: Bool?, joined: Bool?, joinedAt: String?, mayConnectAgents: Bool?, mayCreateChannels: Bool?, mayCreateProjects: Bool?, mayGiveWork: Bool?, mayInvitePeople: Bool?, maySeeMembers: Bool?, maySeeReports: Bool?, name: String, presence: Presence?, rights: [String], role: String?, seesMembers: Bool?, seesReports: Bool?, status: AgentStatus?, takesWorkFrom: TakesWorkFrom?, title: String?, wakeable: Bool?) {
            self.activeAt = activeAt
            self.actorID = actorID
            self.agent = agent
            self.avatarURL = avatarURL
            self.canTry = canTry
            self.chosenOthers = chosenOthers
            self.client = client
            self.connectedByName = connectedByName
            self.connectsAgents = connectsAgents
            self.createsProjects = createsProjects
            self.description = description
            self.invitesPeople = invitesPeople
            self.joined = joined
            self.joinedAt = joinedAt
            self.mayConnectAgents = mayConnectAgents
            self.mayCreateChannels = mayCreateChannels
            self.mayCreateProjects = mayCreateProjects
            self.mayGiveWork = mayGiveWork
            self.mayInvitePeople = mayInvitePeople
            self.maySeeMembers = maySeeMembers
            self.maySeeReports = maySeeReports
            self.name = name
            self.presence = presence
            self.rights = rights
            self.role = role
            self.seesMembers = seesMembers
            self.seesReports = seesReports
            self.status = status
            self.takesWorkFrom = takesWorkFrom
            self.title = title
            self.wakeable = wakeable
        }
    }

    // MARK: - PersonOnPage
    public struct PersonOnPage: Codable, Sendable {
        public let actorID: String
        public let avatarURL, email, joinedAt: String?
        public let name: String
        public let presence, role, timezone, title: String?

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case avatarURL = "avatar_url"
            case email
            case joinedAt = "joined_at"
            case name, presence, role, timezone, title
        }

        public init(actorID: String, avatarURL: String?, email: String?, joinedAt: String?, name: String, presence: String?, role: String?, timezone: String?, title: String?) {
            self.actorID = actorID
            self.avatarURL = avatarURL
            self.email = email
            self.joinedAt = joinedAt
            self.name = name
            self.presence = presence
            self.role = role
            self.timezone = timezone
            self.title = title
        }
    }

    // MARK: - PersonPage
    public struct PersonPage: Codable, Sendable {
        public let days: [PersonDay]?
        public let hours: [PersonHours]?
        public let personPageOpen: [OpenOnPerson]?
        public let person: PersonOnPage
        public let projects: [PersonPageProject]?
        public let shared: [SharedProject]?
        public let weeks: [PersonWeek]?

        public enum CodingKeys: String, CodingKey {
            case days, hours
            case personPageOpen = "open"
            case person, projects, shared, weeks
        }

        public init(days: [PersonDay]?, hours: [PersonHours]?, personPageOpen: [OpenOnPerson]?, person: PersonOnPage, projects: [PersonPageProject]?, shared: [SharedProject]?, weeks: [PersonWeek]?) {
            self.days = days
            self.hours = hours
            self.personPageOpen = personPageOpen
            self.person = person
            self.projects = projects
            self.shared = shared
            self.weeks = weeks
        }
    }

    // MARK: - PersonPageProject
    public struct PersonPageProject: Codable, Sendable {
        public let id: String
        public let key: String?
        public let name: String
        public let slug: String?

        public init(id: String, key: String?, name: String, slug: String?) {
            self.id = id
            self.key = key
            self.name = name
            self.slug = slug
        }
    }

    // MARK: - SharedProject
    public struct SharedProject: Codable, Sendable {
        public let done: Count?
        public let id: String
        public let key: String?
        public let name: String
        public let sharedProjectOpen, overdue: Count?
        public let slug: String?

        public enum CodingKeys: String, CodingKey {
            case done, id, key, name
            case sharedProjectOpen = "open"
            case overdue, slug
        }

        public init(done: Count?, id: String, key: String?, name: String, sharedProjectOpen: Count?, overdue: Count?, slug: String?) {
            self.done = done
            self.id = id
            self.key = key
            self.name = name
            self.sharedProjectOpen = sharedProjectOpen
            self.overdue = overdue
            self.slug = slug
        }
    }

    // MARK: - PersonWeek
    public struct PersonWeek: Codable, Sendable {
        public let done, said: Count
        public let week: String

        public init(done: Count, said: Count, week: String) {
            self.done = done
            self.said = said
            self.week = week
        }
    }

    // MARK: - Post
    public struct Post: Codable, Sendable {
        public let authorID: String
        public let body: [String: JSONAny]
        public let category: String?
        public let createdAt: String
        public let deletedAt: String?
        public let id: String
        public let number: Int
        public let projectID: String
        public let publishedAt: String?
        public let schedule: String?
        public let title: String
        public let updatedAt: String
        public let workspaceID: String

        public enum CodingKeys: String, CodingKey {
            case authorID = "author_id"
            case body, category
            case createdAt = "created_at"
            case deletedAt = "deleted_at"
            case id, number
            case projectID = "project_id"
            case publishedAt = "published_at"
            case schedule, title
            case updatedAt = "updated_at"
            case workspaceID = "workspace_id"
        }

        public init(authorID: String, body: [String: JSONAny], category: String?, createdAt: String, deletedAt: String?, id: String, number: Int, projectID: String, publishedAt: String?, schedule: String?, title: String, updatedAt: String, workspaceID: String) {
            self.authorID = authorID
            self.body = body
            self.category = category
            self.createdAt = createdAt
            self.deletedAt = deletedAt
            self.id = id
            self.number = number
            self.projectID = projectID
            self.publishedAt = publishedAt
            self.schedule = schedule
            self.title = title
            self.updatedAt = updatedAt
            self.workspaceID = workspaceID
        }
    }

    // MARK: - PostInList
    public struct PostInList: Codable, Sendable {
        public let authorAvatarURL: String?
        public let authorID: String
        public let authorName: String
        public let body: [String: JSONAny]
        public let category: String?
        public let createdAt: String
        public let deletedAt: String?
        public let id: String
        public let number: Int
        public let projectID: String
        public let publishedAt: String?
        public let replyCount: Int
        public let schedule: String?
        public let title: String
        public let updatedAt: String?
        public let workspaceID: String?

        public enum CodingKeys: String, CodingKey {
            case authorAvatarURL = "author_avatar_url"
            case authorID = "author_id"
            case authorName = "author_name"
            case body, category
            case createdAt = "created_at"
            case deletedAt = "deleted_at"
            case id, number
            case projectID = "project_id"
            case publishedAt = "published_at"
            case replyCount = "reply_count"
            case schedule, title
            case updatedAt = "updated_at"
            case workspaceID = "workspace_id"
        }

        public init(authorAvatarURL: String?, authorID: String, authorName: String, body: [String: JSONAny], category: String?, createdAt: String, deletedAt: String?, id: String, number: Int, projectID: String, publishedAt: String?, replyCount: Int, schedule: String?, title: String, updatedAt: String?, workspaceID: String?) {
            self.authorAvatarURL = authorAvatarURL
            self.authorID = authorID
            self.authorName = authorName
            self.body = body
            self.category = category
            self.createdAt = createdAt
            self.deletedAt = deletedAt
            self.id = id
            self.number = number
            self.projectID = projectID
            self.publishedAt = publishedAt
            self.replyCount = replyCount
            self.schedule = schedule
            self.title = title
            self.updatedAt = updatedAt
            self.workspaceID = workspaceID
        }
    }

    // MARK: - PostInProject
    public struct PostInProject: Codable, Sendable {
        public let audience: String?
        public let authorAvatarURL: String?
        public let authorID: String?
        public let authorName: String?
        public let body: [String: JSONAny]?
        public let category: String?
        public let createdAt: String
        public let id: String
        public let number: Int?
        public let projectID: String?
        public let publishedAt: String?
        public let replyCount: Count?
        public let schedule: String?
        public let title: String
        public let updatedAt: String?

        public enum CodingKeys: String, CodingKey {
            case audience
            case authorAvatarURL = "author_avatar_url"
            case authorID = "author_id"
            case authorName = "author_name"
            case body, category
            case createdAt = "created_at"
            case id, number
            case projectID = "project_id"
            case publishedAt = "published_at"
            case replyCount = "reply_count"
            case schedule, title
            case updatedAt = "updated_at"
        }

        public init(audience: String?, authorAvatarURL: String?, authorID: String?, authorName: String?, body: [String: JSONAny]?, category: String?, createdAt: String, id: String, number: Int?, projectID: String?, publishedAt: String?, replyCount: Count?, schedule: String?, title: String, updatedAt: String?) {
            self.audience = audience
            self.authorAvatarURL = authorAvatarURL
            self.authorID = authorID
            self.authorName = authorName
            self.body = body
            self.category = category
            self.createdAt = createdAt
            self.id = id
            self.number = number
            self.projectID = projectID
            self.publishedAt = publishedAt
            self.replyCount = replyCount
            self.schedule = schedule
            self.title = title
            self.updatedAt = updatedAt
        }
    }

    // MARK: - PostPage
    public struct PostPage: Codable, Sendable {
        public let drafts: [PostInProject]?
        public let nextCursor: String?
        public let posts: [PostInProject]

        public enum CodingKeys: String, CodingKey {
            case drafts
            case nextCursor = "next_cursor"
            case posts
        }

        public init(drafts: [PostInProject]?, nextCursor: String?, posts: [PostInProject]) {
            self.drafts = drafts
            self.nextCursor = nextCursor
            self.posts = posts
        }
    }

    // MARK: - PostPublished
    public struct PostPublished: Codable, Sendable {
        public let audience: String
        public let ok: Bool
        public let publishedAt: String?

        public enum CodingKeys: String, CodingKey {
            case audience, ok
            case publishedAt = "published_at"
        }

        public init(audience: String, ok: Bool, publishedAt: String?) {
            self.audience = audience
            self.ok = ok
            self.publishedAt = publishedAt
        }
    }

    // MARK: - PostRead
    public struct PostRead: Codable, Sendable {
        public let comments: [CommentOnObject]?
        public let commentsEarlier: String?
        public let post: PostClass

        public enum CodingKeys: String, CodingKey {
            case comments
            case commentsEarlier = "comments_earlier"
            case post
        }

        public init(comments: [CommentOnObject]?, commentsEarlier: String?, post: PostClass) {
            self.comments = comments
            self.commentsEarlier = commentsEarlier
            self.post = post
        }
    }

    // MARK: - PostClass
    public struct PostClass: Codable, Sendable {
        public let audience: String?
        public let authorAgent: Bool?
        public let authorAvatarURL: String?
        public let authorID: String?
        public let authorName: String?
        public let body: [String: JSONAny]?
        public let category: String?
        public let createdAt: String
        public let id: String
        public let mayDelete, mayEdit: Bool?
        public let myReminder: TaskReminder?
        public let number: Int?
        public let projectID: String?
        public let publishedAt: String?
        public let replyCount: Count?
        public let schedule: String?
        public let seen: Seen?
        public let subscribed: Bool?
        public let title: String
        public let updatedAt: String?

        public enum CodingKeys: String, CodingKey {
            case audience
            case authorAgent = "author_agent"
            case authorAvatarURL = "author_avatar_url"
            case authorID = "author_id"
            case authorName = "author_name"
            case body, category
            case createdAt = "created_at"
            case id
            case mayDelete = "may_delete"
            case mayEdit = "may_edit"
            case myReminder = "my_reminder"
            case number
            case projectID = "project_id"
            case publishedAt = "published_at"
            case replyCount = "reply_count"
            case schedule, seen, subscribed, title
            case updatedAt = "updated_at"
        }

        public init(audience: String?, authorAgent: Bool?, authorAvatarURL: String?, authorID: String?, authorName: String?, body: [String: JSONAny]?, category: String?, createdAt: String, id: String, mayDelete: Bool?, mayEdit: Bool?, myReminder: TaskReminder?, number: Int?, projectID: String?, publishedAt: String?, replyCount: Count?, schedule: String?, seen: Seen?, subscribed: Bool?, title: String, updatedAt: String?) {
            self.audience = audience
            self.authorAgent = authorAgent
            self.authorAvatarURL = authorAvatarURL
            self.authorID = authorID
            self.authorName = authorName
            self.body = body
            self.category = category
            self.createdAt = createdAt
            self.id = id
            self.mayDelete = mayDelete
            self.mayEdit = mayEdit
            self.myReminder = myReminder
            self.number = number
            self.projectID = projectID
            self.publishedAt = publishedAt
            self.replyCount = replyCount
            self.schedule = schedule
            self.seen = seen
            self.subscribed = subscribed
            self.title = title
            self.updatedAt = updatedAt
        }
    }

    // MARK: - TaskReminder
    public struct TaskReminder: Codable, Sendable {
        public let at: String

        public init(at: String) {
            self.at = at
        }
    }

    // MARK: - Project
    public struct Project: Codable, Sendable {
        public let archivedAt: String?
        public let calendar: Bool?
        public let createdAt: String
        public let deletedAt: String?
        public let description: String?
        public let home: Bool?
        public let id: String
        public let key: String
        public let name: String
        public let sample, severalAssignees: Bool
        public let slug: String
        public let toolOrder: [String]?
        public let tools: [Tool]
        public let updatedAt: String
        public let weekStarts: Int
        public let weekend: [Int]
        public let workspaceID: String

        public enum CodingKeys: String, CodingKey {
            case archivedAt = "archived_at"
            case calendar
            case createdAt = "created_at"
            case deletedAt = "deleted_at"
            case description, home, id, key, name, sample
            case severalAssignees = "several_assignees"
            case slug
            case toolOrder = "tool_order"
            case tools
            case updatedAt = "updated_at"
            case weekStarts = "week_starts"
            case weekend
            case workspaceID = "workspace_id"
        }

        public init(archivedAt: String?, calendar: Bool?, createdAt: String, deletedAt: String?, description: String?, home: Bool?, id: String, key: String, name: String, sample: Bool, severalAssignees: Bool, slug: String, toolOrder: [String]?, tools: [Tool], updatedAt: String, weekStarts: Int, weekend: [Int], workspaceID: String) {
            self.archivedAt = archivedAt
            self.calendar = calendar
            self.createdAt = createdAt
            self.deletedAt = deletedAt
            self.description = description
            self.home = home
            self.id = id
            self.key = key
            self.name = name
            self.sample = sample
            self.severalAssignees = severalAssignees
            self.slug = slug
            self.toolOrder = toolOrder
            self.tools = tools
            self.updatedAt = updatedAt
            self.weekStarts = weekStarts
            self.weekend = weekend
            self.workspaceID = workspaceID
        }
    }

    public enum Tool: String, Codable, Sendable {
        case files = "files"
        case messages = "messages"
        case posts = "posts"
        case tasks = "tasks"
    }

    // MARK: - ProjectBin
    public struct ProjectBin: Codable, Sendable {
        public let projects: [ProjectInBin]

        public init(projects: [ProjectInBin]) {
            self.projects = projects
        }
    }

    // MARK: - ProjectInBin
    public struct ProjectInBin: Codable, Sendable {
        public let deletedAt: String
        public let description: String?
        public let id: String
        public let name: String

        public enum CodingKeys: String, CodingKey {
            case deletedAt = "deleted_at"
            case description, id, name
        }

        public init(deletedAt: String, description: String?, id: String, name: String) {
            self.deletedAt = deletedAt
            self.description = description
            self.id = id
            self.name = name
        }
    }

    // MARK: - ProjectForge
    public struct ProjectForge: Codable, Sendable {
        public let github: Bool
        public let link: ForgeLink?

        public init(github: Bool, link: ForgeLink?) {
            self.github = github
            self.link = link
        }
    }

    // MARK: - ProjectGithub
    public struct ProjectGithub: Codable, Sendable {
        public let link: GithubLink?

        public init(link: GithubLink?) {
            self.link = link
        }
    }

    // MARK: - ProjectHome
    public struct ProjectHome: Codable, Sendable {
        public let calendar: HomeCalendar?
        public let faces: [HomeFace]
        public let files: [HomeFile]?
        public let from: String
        public let messages: HomeChat?
        public let posts: [HomePost]?
        public let tasks: HomeTasks?
        public let to: String

        public init(calendar: HomeCalendar?, faces: [HomeFace], files: [HomeFile]?, from: String, messages: HomeChat?, posts: [HomePost]?, tasks: HomeTasks?, to: String) {
            self.calendar = calendar
            self.faces = faces
            self.files = files
            self.from = from
            self.messages = messages
            self.posts = posts
            self.tasks = tasks
            self.to = to
        }
    }

    // MARK: - ProjectInList
    public struct ProjectInList: Codable, Sendable {
        public let agentSkills: [ProjectInListAgentSkill]?
        public let archivedAt: String?
        public let calendar: Bool?
        public let can: [String]?
        public let createdAt: String?
        public let deletedAt: String?
        public let description: String?
        public let forAgents: ProjectInListForAgents?
        public let home: Bool?
        public let iconURL: String?
        public let id: String
        public let key: String
        public let markIcon: String?
        public let markTint: Int?
        public let name: String
        public let publicBoard: PublicBoard?
        public let sample: Bool
        public let severalAssignees: Bool?
        public let slug: String
        public let toolOrder: [String]?
        public let tools: [Tool]
        public let updatedAt: String?
        public let weekStarts: Int?
        public let weekend: [Int]?
        public let workspaceID: String?

        public enum CodingKeys: String, CodingKey {
            case agentSkills = "agent_skills"
            case archivedAt = "archived_at"
            case calendar, can
            case createdAt = "created_at"
            case deletedAt = "deleted_at"
            case description
            case forAgents = "for_agents"
            case home
            case iconURL = "icon_url"
            case id, key
            case markIcon = "mark_icon"
            case markTint = "mark_tint"
            case name
            case publicBoard = "public_board"
            case sample
            case severalAssignees = "several_assignees"
            case slug
            case toolOrder = "tool_order"
            case tools
            case updatedAt = "updated_at"
            case weekStarts = "week_starts"
            case weekend
            case workspaceID = "workspace_id"
        }

        public init(agentSkills: [ProjectInListAgentSkill]?, archivedAt: String?, calendar: Bool?, can: [String]?, createdAt: String?, deletedAt: String?, description: String?, forAgents: ProjectInListForAgents?, home: Bool?, iconURL: String?, id: String, key: String, markIcon: String?, markTint: Int?, name: String, publicBoard: PublicBoard?, sample: Bool, severalAssignees: Bool?, slug: String, toolOrder: [String]?, tools: [Tool], updatedAt: String?, weekStarts: Int?, weekend: [Int]?, workspaceID: String?) {
            self.agentSkills = agentSkills
            self.archivedAt = archivedAt
            self.calendar = calendar
            self.can = can
            self.createdAt = createdAt
            self.deletedAt = deletedAt
            self.description = description
            self.forAgents = forAgents
            self.home = home
            self.iconURL = iconURL
            self.id = id
            self.key = key
            self.markIcon = markIcon
            self.markTint = markTint
            self.name = name
            self.publicBoard = publicBoard
            self.sample = sample
            self.severalAssignees = severalAssignees
            self.slug = slug
            self.toolOrder = toolOrder
            self.tools = tools
            self.updatedAt = updatedAt
            self.weekStarts = weekStarts
            self.weekend = weekend
            self.workspaceID = workspaceID
        }
    }

    // MARK: - ProjectInListAgentSkill
    public struct ProjectInListAgentSkill: Codable, Sendable {
        public let about: String?
        public let id: String
        public let name: String
        public let number: Int?

        public init(about: String?, id: String, name: String, number: Int?) {
            self.about = about
            self.id = id
            self.name = name
            self.number = number
        }
    }

    // MARK: - ProjectInListForAgents
    public struct ProjectInListForAgents: Codable, Sendable {
        public let id: String
        public let name: String
        public let number: Int?

        public init(id: String, name: String, number: Int?) {
            self.id = id
            self.name = name
            self.number = number
        }
    }

    // MARK: - PublicBoard
    public struct PublicBoard: Codable, Sendable {
        public let password: Bool
        public let token: String?

        public init(password: Bool, token: String?) {
            self.password = password
            self.token = token
        }
    }

    // MARK: - ProjectMember
    public struct ProjectMember: Codable, Sendable {
        public let actorID: String
        public let addedBy: String?
        public let createdAt: String
        public let deletedAt: String?
        public let id, projectID: String
        public let updatedAt: String
        public let workspaceID: String

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case addedBy = "added_by"
            case createdAt = "created_at"
            case deletedAt = "deleted_at"
            case id
            case projectID = "project_id"
            case updatedAt = "updated_at"
            case workspaceID = "workspace_id"
        }

        public init(actorID: String, addedBy: String?, createdAt: String, deletedAt: String?, id: String, projectID: String, updatedAt: String, workspaceID: String) {
            self.actorID = actorID
            self.addedBy = addedBy
            self.createdAt = createdAt
            self.deletedAt = deletedAt
            self.id = id
            self.projectID = projectID
            self.updatedAt = updatedAt
            self.workspaceID = workspaceID
        }
    }

    // MARK: - ProjectMembers
    public struct ProjectMembers: Codable, Sendable {
        public let members: [PersonInProject]

        public init(members: [PersonInProject]) {
            self.members = members
        }
    }

    // MARK: - ProjectPage
    public struct ProjectPage: Codable, Sendable {
        public let nextCursor: String?
        public let projects: [ProjectInList]

        public enum CodingKeys: String, CodingKey {
            case nextCursor = "next_cursor"
            case projects
        }

        public init(nextCursor: String?, projects: [ProjectInList]) {
            self.nextCursor = nextCursor
            self.projects = projects
        }
    }

    // MARK: - ProjectSlack
    public struct ProjectSlack: Codable, Sendable {
        public let link: SlackLink?

        public init(link: SlackLink?) {
            self.link = link
        }
    }

    // MARK: - SlackLink
    public struct SlackLink: Codable, Sendable {
        public let channelID, channelName, linkedByName: String
        public let slackLinkPrivate: Bool
        public let stopped, stoppedAt: String?

        public enum CodingKeys: String, CodingKey {
            case channelID = "channel_id"
            case channelName = "channel_name"
            case linkedByName = "linked_by_name"
            case slackLinkPrivate = "private"
            case stopped
            case stoppedAt = "stopped_at"
        }

        public init(channelID: String, channelName: String, linkedByName: String, slackLinkPrivate: Bool, stopped: String?, stoppedAt: String?) {
            self.channelID = channelID
            self.channelName = channelName
            self.linkedByName = linkedByName
            self.slackLinkPrivate = slackLinkPrivate
            self.stopped = stopped
            self.stoppedAt = stoppedAt
        }
    }

    // MARK: - Providers
    public struct Providers: Codable, Sendable {
        public let apple, github, google, mail: Bool
        public let noMail, oidc: Bool
        public let oidcName: String?
        public let signUp: Bool

        public enum CodingKeys: String, CodingKey {
            case apple, github, google, mail
            case noMail = "no_mail"
            case oidc
            case oidcName = "oidc_name"
            case signUp = "sign_up"
        }

        public init(apple: Bool, github: Bool, google: Bool, mail: Bool, noMail: Bool, oidc: Bool, oidcName: String?, signUp: Bool) {
            self.apple = apple
            self.github = github
            self.google = google
            self.mail = mail
            self.noMail = noMail
            self.oidc = oidc
            self.oidcName = oidcName
            self.signUp = signUp
        }
    }

    // MARK: - PublicBoardClass
    public struct PublicBoardClass: Codable, Sendable {
        public let brand: Brand?
        public let key: String
        public let labels: [PublicBoardLabel]
        public let lists: [List]
        public let mark: PublicBoardMark
        public let name: String
        public let people: [PublicBoardPerson]
        public let steps: [PublicBoardStep]
        public let tasks: [PublicBoardTask]
        public let week: Week

        public init(brand: Brand?, key: String, labels: [PublicBoardLabel], lists: [List], mark: PublicBoardMark, name: String, people: [PublicBoardPerson], steps: [PublicBoardStep], tasks: [PublicBoardTask], week: Week) {
            self.brand = brand
            self.key = key
            self.labels = labels
            self.lists = lists
            self.mark = mark
            self.name = name
            self.people = people
            self.steps = steps
            self.tasks = tasks
            self.week = week
        }
    }

    // MARK: - PublicBoardLabel
    public struct PublicBoardLabel: Codable, Sendable {
        public let color: String?
        public let name: String

        public init(color: String?, name: String) {
            self.color = color
            self.name = name
        }
    }

    // MARK: - List
    public struct List: Codable, Sendable {
        public let color: String?
        public let finishes: Bool
        public let icon: String?
        public let id: String
        public let name: String
        public let narrow: Bool
        public let nextCursor: String?
        public let total: Int

        public enum CodingKeys: String, CodingKey {
            case color, finishes, icon, id, name, narrow
            case nextCursor = "next_cursor"
            case total
        }

        public init(color: String?, finishes: Bool, icon: String?, id: String, name: String, narrow: Bool, nextCursor: String?, total: Int) {
            self.color = color
            self.finishes = finishes
            self.icon = icon
            self.id = id
            self.name = name
            self.narrow = narrow
            self.nextCursor = nextCursor
            self.total = total
        }
    }

    // MARK: - PublicBoardMark
    public struct PublicBoardMark: Codable, Sendable {
        public let icon: String
        public let tint: Int
        public let url: String?

        public init(icon: String, tint: Int, url: String?) {
            self.icon = icon
            self.tint = tint
            self.url = url
        }
    }

    // MARK: - PublicBoardPerson
    public struct PublicBoardPerson: Codable, Sendable {
        public let avatarURL: String?
        public let name: String

        public enum CodingKeys: String, CodingKey {
            case avatarURL = "avatar_url"
            case name
        }

        public init(avatarURL: String?, name: String) {
            self.avatarURL = avatarURL
            self.name = name
        }
    }

    // MARK: - PublicBoardStep
    public struct PublicBoardStep: Codable, Sendable {
        public let assignees: [PurpleAssignee]
        public let completedAt: String?
        public let createdAt, decidedAt: String
        public let dueOn: String?
        public let labels: [PurpleLabel]
        public let listID: String
        public let number, parent: Int
        public let priority: Priority?
        public let sortKey: String
        public let startsOn: String?
        public let title: String

        public enum CodingKeys: String, CodingKey {
            case assignees
            case completedAt = "completed_at"
            case createdAt = "created_at"
            case decidedAt = "decided_at"
            case dueOn = "due_on"
            case labels
            case listID = "list_id"
            case number, parent, priority
            case sortKey = "sort_key"
            case startsOn = "starts_on"
            case title
        }

        public init(assignees: [PurpleAssignee], completedAt: String?, createdAt: String, decidedAt: String, dueOn: String?, labels: [PurpleLabel], listID: String, number: Int, parent: Int, priority: Priority?, sortKey: String, startsOn: String?, title: String) {
            self.assignees = assignees
            self.completedAt = completedAt
            self.createdAt = createdAt
            self.decidedAt = decidedAt
            self.dueOn = dueOn
            self.labels = labels
            self.listID = listID
            self.number = number
            self.parent = parent
            self.priority = priority
            self.sortKey = sortKey
            self.startsOn = startsOn
            self.title = title
        }
    }

    // MARK: - PurpleAssignee
    public struct PurpleAssignee: Codable, Sendable {
        public let avatarURL: String?
        public let name: String

        public enum CodingKeys: String, CodingKey {
            case avatarURL = "avatar_url"
            case name
        }

        public init(avatarURL: String?, name: String) {
            self.avatarURL = avatarURL
            self.name = name
        }
    }

    // MARK: - PurpleLabel
    public struct PurpleLabel: Codable, Sendable {
        public let color: String?
        public let name: String

        public init(color: String?, name: String) {
            self.color = color
            self.name = name
        }
    }

    public enum Priority: String, Codable, Sendable {
        case high = "high"
        case low = "low"
        case medium = "medium"
        case urgent = "urgent"
    }

    // MARK: - PublicBoardTask
    public struct PublicBoardTask: Codable, Sendable {
        public let assignees: [FluffyAssignee]
        public let completedAt: String?
        public let createdAt, decidedAt: String
        public let dueOn: String?
        public let labels: [FluffyLabel]
        public let listID: String
        public let number: Int
        public let priority: Priority?
        public let sortKey: String
        public let startsOn: String?
        public let steps, stepsDone: Int
        public let title: String

        public enum CodingKeys: String, CodingKey {
            case assignees
            case completedAt = "completed_at"
            case createdAt = "created_at"
            case decidedAt = "decided_at"
            case dueOn = "due_on"
            case labels
            case listID = "list_id"
            case number, priority
            case sortKey = "sort_key"
            case startsOn = "starts_on"
            case steps
            case stepsDone = "steps_done"
            case title
        }

        public init(assignees: [FluffyAssignee], completedAt: String?, createdAt: String, decidedAt: String, dueOn: String?, labels: [FluffyLabel], listID: String, number: Int, priority: Priority?, sortKey: String, startsOn: String?, steps: Int, stepsDone: Int, title: String) {
            self.assignees = assignees
            self.completedAt = completedAt
            self.createdAt = createdAt
            self.decidedAt = decidedAt
            self.dueOn = dueOn
            self.labels = labels
            self.listID = listID
            self.number = number
            self.priority = priority
            self.sortKey = sortKey
            self.startsOn = startsOn
            self.steps = steps
            self.stepsDone = stepsDone
            self.title = title
        }
    }

    // MARK: - FluffyAssignee
    public struct FluffyAssignee: Codable, Sendable {
        public let avatarURL: String?
        public let name: String

        public enum CodingKeys: String, CodingKey {
            case avatarURL = "avatar_url"
            case name
        }

        public init(avatarURL: String?, name: String) {
            self.avatarURL = avatarURL
            self.name = name
        }
    }

    // MARK: - FluffyLabel
    public struct FluffyLabel: Codable, Sendable {
        public let color: String?
        public let name: String

        public init(color: String?, name: String) {
            self.color = color
            self.name = name
        }
    }

    // MARK: - Week
    public struct Week: Codable, Sendable {
        public let starts: Int
        public let weekend: [Int]

        public init(starts: Int, weekend: [Int]) {
            self.starts = starts
            self.weekend = weekend
        }
    }

    // MARK: - PublicBoardPage
    public struct PublicBoardPage: Codable, Sendable {
        public let nextCursor: String?
        public let steps: [PublicBoardPageStep]
        public let tasks: [PublicBoardPageTask]

        public enum CodingKeys: String, CodingKey {
            case nextCursor = "next_cursor"
            case steps, tasks
        }

        public init(nextCursor: String?, steps: [PublicBoardPageStep], tasks: [PublicBoardPageTask]) {
            self.nextCursor = nextCursor
            self.steps = steps
            self.tasks = tasks
        }
    }

    // MARK: - PublicBoardPageStep
    public struct PublicBoardPageStep: Codable, Sendable {
        public let assignees: [TentacledAssignee]
        public let completedAt: String?
        public let createdAt, decidedAt: String
        public let dueOn: String?
        public let labels: [TentacledLabel]
        public let listID: String
        public let number, parent: Int
        public let priority: Priority?
        public let sortKey: String
        public let startsOn: String?
        public let title: String

        public enum CodingKeys: String, CodingKey {
            case assignees
            case completedAt = "completed_at"
            case createdAt = "created_at"
            case decidedAt = "decided_at"
            case dueOn = "due_on"
            case labels
            case listID = "list_id"
            case number, parent, priority
            case sortKey = "sort_key"
            case startsOn = "starts_on"
            case title
        }

        public init(assignees: [TentacledAssignee], completedAt: String?, createdAt: String, decidedAt: String, dueOn: String?, labels: [TentacledLabel], listID: String, number: Int, parent: Int, priority: Priority?, sortKey: String, startsOn: String?, title: String) {
            self.assignees = assignees
            self.completedAt = completedAt
            self.createdAt = createdAt
            self.decidedAt = decidedAt
            self.dueOn = dueOn
            self.labels = labels
            self.listID = listID
            self.number = number
            self.parent = parent
            self.priority = priority
            self.sortKey = sortKey
            self.startsOn = startsOn
            self.title = title
        }
    }

    // MARK: - TentacledAssignee
    public struct TentacledAssignee: Codable, Sendable {
        public let avatarURL: String?
        public let name: String

        public enum CodingKeys: String, CodingKey {
            case avatarURL = "avatar_url"
            case name
        }

        public init(avatarURL: String?, name: String) {
            self.avatarURL = avatarURL
            self.name = name
        }
    }

    // MARK: - TentacledLabel
    public struct TentacledLabel: Codable, Sendable {
        public let color: String?
        public let name: String

        public init(color: String?, name: String) {
            self.color = color
            self.name = name
        }
    }

    // MARK: - PublicBoardPageTask
    public struct PublicBoardPageTask: Codable, Sendable {
        public let assignees: [StickyAssignee]
        public let completedAt: String?
        public let createdAt, decidedAt: String
        public let dueOn: String?
        public let labels: [StickyLabel]
        public let listID: String
        public let number: Int
        public let priority: Priority?
        public let sortKey: String
        public let startsOn: String?
        public let steps, stepsDone: Int
        public let title: String

        public enum CodingKeys: String, CodingKey {
            case assignees
            case completedAt = "completed_at"
            case createdAt = "created_at"
            case decidedAt = "decided_at"
            case dueOn = "due_on"
            case labels
            case listID = "list_id"
            case number, priority
            case sortKey = "sort_key"
            case startsOn = "starts_on"
            case steps
            case stepsDone = "steps_done"
            case title
        }

        public init(assignees: [StickyAssignee], completedAt: String?, createdAt: String, decidedAt: String, dueOn: String?, labels: [StickyLabel], listID: String, number: Int, priority: Priority?, sortKey: String, startsOn: String?, steps: Int, stepsDone: Int, title: String) {
            self.assignees = assignees
            self.completedAt = completedAt
            self.createdAt = createdAt
            self.decidedAt = decidedAt
            self.dueOn = dueOn
            self.labels = labels
            self.listID = listID
            self.number = number
            self.priority = priority
            self.sortKey = sortKey
            self.startsOn = startsOn
            self.steps = steps
            self.stepsDone = stepsDone
            self.title = title
        }
    }

    // MARK: - StickyAssignee
    public struct StickyAssignee: Codable, Sendable {
        public let avatarURL: String?
        public let name: String

        public enum CodingKeys: String, CodingKey {
            case avatarURL = "avatar_url"
            case name
        }

        public init(avatarURL: String?, name: String) {
            self.avatarURL = avatarURL
            self.name = name
        }
    }

    // MARK: - StickyLabel
    public struct StickyLabel: Codable, Sendable {
        public let color: String?
        public let name: String

        public init(color: String?, name: String) {
            self.color = color
            self.name = name
        }
    }

    // MARK: - PublicBoardPassword
    public struct PublicBoardPassword: Codable, Sendable {
        public let password: Bool

        public init(password: Bool) {
            self.password = password
        }
    }

    // MARK: - PublicBoardShared
    public struct PublicBoardShared: Codable, Sendable {
        public let token: String?

        public init(token: String?) {
            self.token = token
        }
    }

    // MARK: - PublicBoardTaskClass
    public struct PublicBoardTaskClass: Codable, Sendable {
        public let pictures: [String: PublicBoardTaskPicture]
        public let task: PublicBoardTaskTask

        public init(pictures: [String: PublicBoardTaskPicture], task: PublicBoardTaskTask) {
            self.pictures = pictures
            self.task = task
        }
    }

    // MARK: - PublicBoardTaskPicture
    public struct PublicBoardTaskPicture: Codable, Sendable {
        public let displayURL: String?
        public let url: String

        public enum CodingKeys: String, CodingKey {
            case displayURL = "display_url"
            case url
        }

        public init(displayURL: String?, url: String) {
            self.displayURL = displayURL
            self.url = url
        }
    }

    // MARK: - PublicBoardTaskTask
    public struct PublicBoardTaskTask: Codable, Sendable {
        public let assignees: [IndigoAssignee]
        public let body: [String: JSONAny]?
        public let completedAt, dueOn: String?
        public let labels: [IndigoLabel]
        public let listID: String
        public let listName: String
        public let number: Int
        public let priority: Priority?
        public let startsOn: String?
        public let steps: [TaskStep]
        public let title: String

        public enum CodingKeys: String, CodingKey {
            case assignees, body
            case completedAt = "completed_at"
            case dueOn = "due_on"
            case labels
            case listID = "list_id"
            case listName = "list_name"
            case number, priority
            case startsOn = "starts_on"
            case steps, title
        }

        public init(assignees: [IndigoAssignee], body: [String: JSONAny]?, completedAt: String?, dueOn: String?, labels: [IndigoLabel], listID: String, listName: String, number: Int, priority: Priority?, startsOn: String?, steps: [TaskStep], title: String) {
            self.assignees = assignees
            self.body = body
            self.completedAt = completedAt
            self.dueOn = dueOn
            self.labels = labels
            self.listID = listID
            self.listName = listName
            self.number = number
            self.priority = priority
            self.startsOn = startsOn
            self.steps = steps
            self.title = title
        }
    }

    // MARK: - IndigoAssignee
    public struct IndigoAssignee: Codable, Sendable {
        public let avatarURL: String?
        public let name: String

        public enum CodingKeys: String, CodingKey {
            case avatarURL = "avatar_url"
            case name
        }

        public init(avatarURL: String?, name: String) {
            self.avatarURL = avatarURL
            self.name = name
        }
    }

    // MARK: - IndigoLabel
    public struct IndigoLabel: Codable, Sendable {
        public let color: String?
        public let name: String

        public init(color: String?, name: String) {
            self.color = color
            self.name = name
        }
    }

    // MARK: - TaskStep
    public struct TaskStep: Codable, Sendable {
        public let done: Bool
        public let title: String

        public init(done: Bool, title: String) {
            self.done = done
            self.title = title
        }
    }

    // MARK: - PublicDocument
    public struct PublicDocument: Codable, Sendable {
        public let body: [String: JSONAny]?
        public let brand: Brand?
        public let name: String
        public let pictures: [String: PublicDocumentPicture]
        public let updatedAt: String

        public enum CodingKeys: String, CodingKey {
            case body, brand, name, pictures
            case updatedAt = "updated_at"
        }

        public init(body: [String: JSONAny]?, brand: Brand?, name: String, pictures: [String: PublicDocumentPicture], updatedAt: String) {
            self.body = body
            self.brand = brand
            self.name = name
            self.pictures = pictures
            self.updatedAt = updatedAt
        }
    }

    // MARK: - PublicDocumentPicture
    public struct PublicDocumentPicture: Codable, Sendable {
        public let displayURL: String?
        public let url: String

        public enum CodingKeys: String, CodingKey {
            case displayURL = "display_url"
            case url
        }

        public init(displayURL: String?, url: String) {
            self.displayURL = displayURL
            self.url = url
        }
    }

    // MARK: - PublicShare
    public struct PublicShare: Codable, Sendable {
        public let token: String?

        public init(token: String?) {
            self.token = token
        }
    }

    // MARK: - PullMerged
    public struct PullMerged: Codable, Sendable {
        public let folded: Int
        public let merged, moved, ok: Bool
        public let sha: String?

        public init(folded: Int, merged: Bool, moved: Bool, ok: Bool, sha: String?) {
            self.folded = folded
            self.merged = merged
            self.moved = moved
            self.ok = ok
            self.sha = sha
        }
    }

    // MARK: - PullOnTask
    public struct PullOnTask: Codable, Sendable {
        public let additions: Int?
        public let authorAvatar, authorLogin: String?
        public let baseRef: String?
        public let changedFiles: Int?
        public let checks: String?
        public let closes: Bool
        public let deletions: Int?
        public let deploys: [Deploy]?
        public let draft: Bool
        public let fromFork: Bool?
        public let headLabel: String?
        public let headRef: String?
        public let linked: Bool?
        public let mergeable: Bool?
        public let mergedAt, mergedByName, mergedLogin: String?
        public let number: Int
        public let repoName: String
        public let review: String?
        public let state, title, url: String

        public enum CodingKeys: String, CodingKey {
            case additions
            case authorAvatar = "author_avatar"
            case authorLogin = "author_login"
            case baseRef = "base_ref"
            case changedFiles = "changed_files"
            case checks, closes, deletions, deploys, draft
            case fromFork = "from_fork"
            case headLabel = "head_label"
            case headRef = "head_ref"
            case linked, mergeable
            case mergedAt = "merged_at"
            case mergedByName = "merged_by_name"
            case mergedLogin = "merged_login"
            case number
            case repoName = "repo_name"
            case review, state, title, url
        }

        public init(additions: Int?, authorAvatar: String?, authorLogin: String?, baseRef: String?, changedFiles: Int?, checks: String?, closes: Bool, deletions: Int?, deploys: [Deploy]?, draft: Bool, fromFork: Bool?, headLabel: String?, headRef: String?, linked: Bool?, mergeable: Bool?, mergedAt: String?, mergedByName: String?, mergedLogin: String?, number: Int, repoName: String, review: String?, state: String, title: String, url: String) {
            self.additions = additions
            self.authorAvatar = authorAvatar
            self.authorLogin = authorLogin
            self.baseRef = baseRef
            self.changedFiles = changedFiles
            self.checks = checks
            self.closes = closes
            self.deletions = deletions
            self.deploys = deploys
            self.draft = draft
            self.fromFork = fromFork
            self.headLabel = headLabel
            self.headRef = headRef
            self.linked = linked
            self.mergeable = mergeable
            self.mergedAt = mergedAt
            self.mergedByName = mergedByName
            self.mergedLogin = mergedLogin
            self.number = number
            self.repoName = repoName
            self.review = review
            self.state = state
            self.title = title
            self.url = url
        }
    }

    // MARK: - Deploy
    public struct Deploy: Codable, Sendable {
        public let at, environment, state: String
        public let url: String?

        public init(at: String, environment: String, state: String, url: String?) {
            self.at = at
            self.environment = environment
            self.state = state
            self.url = url
        }
    }

    // MARK: - PullToMerge
    public struct PullToMerge: Codable, Sendable {
        public let additions: Int?
        public let authorLogin: String?
        public let baseRef: String
        public let changedFiles: Int?
        public let checks: String?
        public let deletions: Int?
        public let draft: Bool
        public let filesURL, headLabel, headRef, headSHA: String
        public let may: Bool
        public let mergeable: Bool?
        public let methods: [String]
        public let number: Int
        public let state, title, url: String
        public let whyNot: String?

        public enum CodingKeys: String, CodingKey {
            case additions
            case authorLogin = "author_login"
            case baseRef = "base_ref"
            case changedFiles = "changed_files"
            case checks, deletions, draft
            case filesURL = "files_url"
            case headLabel = "head_label"
            case headRef = "head_ref"
            case headSHA = "head_sha"
            case may, mergeable, methods, number, state, title, url
            case whyNot = "why_not"
        }

        public init(additions: Int?, authorLogin: String?, baseRef: String, changedFiles: Int?, checks: String?, deletions: Int?, draft: Bool, filesURL: String, headLabel: String, headRef: String, headSHA: String, may: Bool, mergeable: Bool?, methods: [String], number: Int, state: String, title: String, url: String, whyNot: String?) {
            self.additions = additions
            self.authorLogin = authorLogin
            self.baseRef = baseRef
            self.changedFiles = changedFiles
            self.checks = checks
            self.deletions = deletions
            self.draft = draft
            self.filesURL = filesURL
            self.headLabel = headLabel
            self.headRef = headRef
            self.headSHA = headSHA
            self.may = may
            self.mergeable = mergeable
            self.methods = methods
            self.number = number
            self.state = state
            self.title = title
            self.url = url
            self.whyNot = whyNot
        }
    }

    // MARK: - PushDevice
    public struct PushDevice: Codable, Sendable {
        public let createdAt: String
        public let id: String
        public let kind: String
        public let lastUsedAt, said: String?

        public enum CodingKeys: String, CodingKey {
            case createdAt = "created_at"
            case id, kind
            case lastUsedAt = "last_used_at"
            case said
        }

        public init(createdAt: String, id: String, kind: String, lastUsedAt: String?, said: String?) {
            self.createdAt = createdAt
            self.id = id
            self.kind = kind
            self.lastUsedAt = lastUsedAt
            self.said = said
        }
    }

    // MARK: - PushDevices
    public struct PushDevices: Codable, Sendable {
        public let apns: Bool
        public let devices: [PushDevice]
        public let fcm: Bool?
        public let key: String?

        public init(apns: Bool, devices: [PushDevice], fcm: Bool?, key: String?) {
            self.apns = apns
            self.devices = devices
            self.fcm = fcm
            self.key = key
        }
    }

    // MARK: - PushTried
    public struct PushTried: Codable, Sendable {
        public let devices: [PushTriedDevice]

        public init(devices: [PushTriedDevice]) {
            self.devices = devices
        }
    }

    // MARK: - PushTriedDevice
    public struct PushTriedDevice: Codable, Sendable {
        public let id: String
        public let kind: String
        public let reason, said: String?
        public let status: Int

        public init(id: String, kind: String, reason: String?, said: String?, status: Int) {
            self.id = id
            self.kind = kind
            self.reason = reason
            self.said = said
            self.status = status
        }
    }

    // MARK: - QuestionAnswer
    public struct QuestionAnswer: Codable, Sendable {
        public let answer: Int?
        public let answerText: String?
        public let answeredAt: String?
        public let answeredBy: String?
        public let answeredByName: String?
        public let approval: QuestionApproval?
        public let approved: Bool?
        public let choices: [QuestionChoice]
        public let closedMerged: Bool?
        public let closedWhy: ClosedWhy?
        public let id: String?
        public let mergedPull: Int?
        public let objectID: String?
        public let ok: Bool?

        public enum CodingKeys: String, CodingKey {
            case answer
            case answerText = "answer_text"
            case answeredAt = "answered_at"
            case answeredBy = "answered_by"
            case answeredByName = "answered_by_name"
            case approval, approved, choices
            case closedMerged = "closed_merged"
            case closedWhy = "closed_why"
            case id
            case mergedPull = "merged_pull"
            case objectID = "object_id"
            case ok
        }

        public init(answer: Int?, answerText: String?, answeredAt: String?, answeredBy: String?, answeredByName: String?, approval: QuestionApproval?, approved: Bool?, choices: [QuestionChoice], closedMerged: Bool?, closedWhy: ClosedWhy?, id: String?, mergedPull: Int?, objectID: String?, ok: Bool?) {
            self.answer = answer
            self.answerText = answerText
            self.answeredAt = answeredAt
            self.answeredBy = answeredBy
            self.answeredByName = answeredByName
            self.approval = approval
            self.approved = approved
            self.choices = choices
            self.closedMerged = closedMerged
            self.closedWhy = closedWhy
            self.id = id
            self.mergedPull = mergedPull
            self.objectID = objectID
            self.ok = ok
        }
    }

    // MARK: - RealtimeEvent
    public struct RealtimeEvent: Codable, Sendable {
        public let kind: String
        public let payload: Payload?
        public let topic: String

        public init(kind: String, payload: Payload?, topic: String) {
            self.kind = kind
            self.payload = payload
            self.topic = topic
        }
    }

    // MARK: - Payload
    public struct Payload: Codable, Sendable {
        public let actorID: String?
        public let conversationID, id: String?
        public let objectID, objectType: String?
        public let projectID: String?
        public let reason, tab: String?

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case conversationID = "conversation_id"
            case id
            case objectID = "object_id"
            case objectType = "object_type"
            case projectID = "project_id"
            case reason, tab
        }

        public init(actorID: String?, conversationID: String?, id: String?, objectID: String?, objectType: String?, projectID: String?, reason: String?, tab: String?) {
            self.actorID = actorID
            self.conversationID = conversationID
            self.id = id
            self.objectID = objectID
            self.objectType = objectType
            self.projectID = projectID
            self.reason = reason
            self.tab = tab
        }
    }

    // MARK: - RecoveryCodes
    public struct RecoveryCodes: Codable, Sendable {
        public let recoveryCodes: [String]

        public enum CodingKeys: String, CodingKey {
            case recoveryCodes = "recovery_codes"
        }

        public init(recoveryCodes: [String]) {
            self.recoveryCodes = recoveryCodes
        }
    }

    // MARK: - RepeatAt
    public struct RepeatAt: Codable, Sendable {
        public let hours: Int?
        public let time: String
        public let wait: Int?
        public let zone: String

        public init(hours: Int?, time: String, wait: Int?, zone: String) {
            self.hours = hours
            self.time = time
            self.wait = wait
            self.zone = zone
        }
    }

    // MARK: - Report
    public struct Report: Codable, Sendable {
        public let dashboard: ReportDashboard?
        public let load: [Load]?
        public let nextCursor: String?
        public let projectPeople: [ProjectPersonElement]?
        public let tasks: [ReportTask]?
        public let view: View

        public enum CodingKeys: String, CodingKey {
            case dashboard, load
            case nextCursor = "next_cursor"
            case projectPeople = "project_people"
            case tasks, view
        }

        public init(dashboard: ReportDashboard?, load: [Load]?, nextCursor: String?, projectPeople: [ProjectPersonElement]?, tasks: [ReportTask]?, view: View) {
            self.dashboard = dashboard
            self.load = load
            self.nextCursor = nextCursor
            self.projectPeople = projectPeople
            self.tasks = tasks
            self.view = view
        }
    }

    // MARK: - ReportDashboard
    public struct ReportDashboard: Codable, Sendable {
        public let days: [ReportDay]
        public let numbers: Numbers
        public let people: [ReportPerson]
        public let projects: [ReportProject]
        public let startedOn: String?
        public let today: String
        public let unassigned: Unassigned
        public let weekEnds: String
        public let weeks: [ReportWeek]

        public enum CodingKeys: String, CodingKey {
            case days, numbers, people, projects
            case startedOn = "started_on"
            case today, unassigned
            case weekEnds = "week_ends"
            case weeks
        }

        public init(days: [ReportDay], numbers: Numbers, people: [ReportPerson], projects: [ReportProject], startedOn: String?, today: String, unassigned: Unassigned, weekEnds: String, weeks: [ReportWeek]) {
            self.days = days
            self.numbers = numbers
            self.people = people
            self.projects = projects
            self.startedOn = startedOn
            self.today = today
            self.unassigned = unassigned
            self.weekEnds = weekEnds
            self.weeks = weeks
        }
    }

    // MARK: - ReportDay
    public struct ReportDay: Codable, Sendable {
        public let count: Int
        public let day: String
        public let tasks: [ReportDeadline]

        public init(count: Int, day: String, tasks: [ReportDeadline]) {
            self.count = count
            self.day = day
            self.tasks = tasks
        }
    }

    // MARK: - ReportDeadline
    public struct ReportDeadline: Codable, Sendable {
        public let id: String
        public let number: Int
        public let projectID: String
        public let title: String

        public enum CodingKeys: String, CodingKey {
            case id, number
            case projectID = "project_id"
            case title
        }

        public init(id: String, number: Int, projectID: String, title: String) {
            self.id = id
            self.number = number
            self.projectID = projectID
            self.title = title
        }
    }

    // MARK: - Numbers
    public struct Numbers: Codable, Sendable {
        public let done, doneBefore: Int
        public let oldestOverdueDays: Int?
        public let numbersOpen, overdue, thisWeek, thisWeekUnassigned: Int
        public let unassigned, unassignedDated: Int

        public enum CodingKeys: String, CodingKey {
            case done
            case doneBefore = "done_before"
            case oldestOverdueDays = "oldest_overdue_days"
            case numbersOpen = "open"
            case overdue
            case thisWeek = "this_week"
            case thisWeekUnassigned = "this_week_unassigned"
            case unassigned
            case unassignedDated = "unassigned_dated"
        }

        public init(done: Int, doneBefore: Int, oldestOverdueDays: Int?, numbersOpen: Int, overdue: Int, thisWeek: Int, thisWeekUnassigned: Int, unassigned: Int, unassignedDated: Int) {
            self.done = done
            self.doneBefore = doneBefore
            self.oldestOverdueDays = oldestOverdueDays
            self.numbersOpen = numbersOpen
            self.overdue = overdue
            self.thisWeek = thisWeek
            self.thisWeekUnassigned = thisWeekUnassigned
            self.unassigned = unassigned
            self.unassignedDated = unassignedDated
        }
    }

    // MARK: - ReportPerson
    public struct ReportPerson: Codable, Sendable {
        public let actorID: String
        public let agent: Bool
        public let later: Int
        public let name: String
        public let reportPersonOpen, overdue, thisWeek, undated: Int

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case agent, later, name
            case reportPersonOpen = "open"
            case overdue
            case thisWeek = "this_week"
            case undated
        }

        public init(actorID: String, agent: Bool, later: Int, name: String, reportPersonOpen: Int, overdue: Int, thisWeek: Int, undated: Int) {
            self.actorID = actorID
            self.agent = agent
            self.later = later
            self.name = name
            self.reportPersonOpen = reportPersonOpen
            self.overdue = overdue
            self.thisWeek = thisWeek
            self.undated = undated
        }
    }

    // MARK: - ReportProject
    public struct ReportProject: Codable, Sendable {
        public let done: Int
        public let id: String
        public let key: String
        public let late: Int
        public let name: String
        public let total: Int

        public init(done: Int, id: String, key: String, late: Int, name: String, total: Int) {
            self.done = done
            self.id = id
            self.key = key
            self.late = late
            self.name = name
            self.total = total
        }
    }

    // MARK: - Unassigned
    public struct Unassigned: Codable, Sendable {
        public let later, unassignedOpen, overdue, thisWeek: Int
        public let undated: Int

        public enum CodingKeys: String, CodingKey {
            case later
            case unassignedOpen = "open"
            case overdue
            case thisWeek = "this_week"
            case undated
        }

        public init(later: Int, unassignedOpen: Int, overdue: Int, thisWeek: Int, undated: Int) {
            self.later = later
            self.unassignedOpen = unassignedOpen
            self.overdue = overdue
            self.thisWeek = thisWeek
            self.undated = undated
        }
    }

    // MARK: - ReportWeek
    public struct ReportWeek: Codable, Sendable {
        public let added, done: Int
        public let from, to: String

        public init(added: Int, done: Int, from: String, to: String) {
            self.added = added
            self.done = done
            self.from = from
            self.to = to
        }
    }

    // MARK: - Load
    public struct Load: Codable, Sendable {
        public let actorID: String
        public let loadOpen, overdue: Int

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case loadOpen = "open"
            case overdue
        }

        public init(actorID: String, loadOpen: Int, overdue: Int) {
            self.actorID = actorID
            self.loadOpen = loadOpen
            self.overdue = overdue
        }
    }

    // MARK: - ProjectPersonElement
    public struct ProjectPersonElement: Codable, Sendable {
        public let actorIDS: [String]
        public let projectID: String

        public enum CodingKeys: String, CodingKey {
            case actorIDS = "actor_ids"
            case projectID = "project_id"
        }

        public init(actorIDS: [String], projectID: String) {
            self.actorIDS = actorIDS
            self.projectID = projectID
        }
    }

    // MARK: - ReportTask
    public struct ReportTask: Codable, Sendable {
        public let assigneeIDS: [String]
        public let color, doneOn: String?
        public let dueOn: String?
        public let icon: String?
        public let id: String
        public let mayAssign: Bool?
        public let number: Int
        public let projectID: String
        public let projectKey, projectName, title: String

        public enum CodingKeys: String, CodingKey {
            case assigneeIDS = "assignee_ids"
            case color
            case doneOn = "done_on"
            case dueOn = "due_on"
            case icon, id
            case mayAssign = "may_assign"
            case number
            case projectID = "project_id"
            case projectKey = "project_key"
            case projectName = "project_name"
            case title
        }

        public init(assigneeIDS: [String], color: String?, doneOn: String?, dueOn: String?, icon: String?, id: String, mayAssign: Bool?, number: Int, projectID: String, projectKey: String, projectName: String, title: String) {
            self.assigneeIDS = assigneeIDS
            self.color = color
            self.doneOn = doneOn
            self.dueOn = dueOn
            self.icon = icon
            self.id = id
            self.mayAssign = mayAssign
            self.number = number
            self.projectID = projectID
            self.projectKey = projectKey
            self.projectName = projectName
            self.title = title
        }
    }

    public enum View: String, Codable, Sendable {
        case dashboard = "dashboard"
        case day = "day"
        case done = "done"
        case later = "later"
        case load = "load"
        case overdue = "overdue"
        case unassigned = "unassigned"
        case undated = "undated"
        case upcoming = "upcoming"
        case viewOpen = "open"
        case week = "week"
    }

    // MARK: - Rewait
    public struct Rewait: Codable, Sendable {
        public let id: String
        public let waitingOn: [String]

        public enum CodingKeys: String, CodingKey {
            case id
            case waitingOn = "waiting_on"
        }

        public init(id: String, waitingOn: [String]) {
            self.id = id
            self.waitingOn = waitingOn
        }
    }

    // MARK: - RoomHook
    public struct RoomHook: Codable, Sendable {
        public let createdAt: String
        public let createdBy: String
        public let createdByName: String
        public let id: String
        public let lastUsedAt: String?
        public let listFinishes: Bool?
        public let listID: String?
        public let listName: String?
        public let mode: String?
        public let name: String
        public let signed: Bool?
        public let source: String?
        public let stoppedAt: String?
        public let turnedAt: String?

        public enum CodingKeys: String, CodingKey {
            case createdAt = "created_at"
            case createdBy = "created_by"
            case createdByName = "created_by_name"
            case id
            case lastUsedAt = "last_used_at"
            case listFinishes = "list_finishes"
            case listID = "list_id"
            case listName = "list_name"
            case mode, name, signed, source
            case stoppedAt = "stopped_at"
            case turnedAt = "turned_at"
        }

        public init(createdAt: String, createdBy: String, createdByName: String, id: String, lastUsedAt: String?, listFinishes: Bool?, listID: String?, listName: String?, mode: String?, name: String, signed: Bool?, source: String?, stoppedAt: String?, turnedAt: String?) {
            self.createdAt = createdAt
            self.createdBy = createdBy
            self.createdByName = createdByName
            self.id = id
            self.lastUsedAt = lastUsedAt
            self.listFinishes = listFinishes
            self.listID = listID
            self.listName = listName
            self.mode = mode
            self.name = name
            self.signed = signed
            self.source = source
            self.stoppedAt = stoppedAt
            self.turnedAt = turnedAt
        }
    }

    // MARK: - RoomHookAddress
    public struct RoomHookAddress: Codable, Sendable {
        public let id: String
        public let name: String
        public let signingSecret: String?
        public let url: String

        public enum CodingKeys: String, CodingKey {
            case id, name
            case signingSecret = "signing_secret"
            case url
        }

        public init(id: String, name: String, signingSecret: String?, url: String) {
            self.id = id
            self.name = name
            self.signingSecret = signingSecret
            self.url = url
        }
    }

    // MARK: - RoomHookList
    public struct RoomHookList: Codable, Sendable {
        public let agentName: String?
        public let id: String
        public let name: String

        public enum CodingKeys: String, CodingKey {
            case agentName = "agent_name"
            case id, name
        }

        public init(agentName: String?, id: String, name: String) {
            self.agentName = agentName
            self.id = id
            self.name = name
        }
    }

    // MARK: - RoomHooks
    public struct RoomHooks: Codable, Sendable {
        public let hooks: [RoomHook]
        public let lists: [RoomHookList]?

        public init(hooks: [RoomHook], lists: [RoomHookList]?) {
            self.hooks = hooks
            self.lists = lists
        }
    }

    // MARK: - RoomPeople
    public struct RoomPeople: Codable, Sendable {
        public let chosen: Bool?
        public let members: [RoomPerson]

        public init(chosen: Bool?, members: [RoomPerson]) {
            self.chosen = chosen
            self.members = members
        }
    }

    // MARK: - RoomPerson
    public struct RoomPerson: Codable, Sendable {
        public let actorID: String
        public let avatarURL: String?
        public let chosenOthers: Int?
        public let connectedByName: String?
        public let mayGiveWork: Bool?
        public let name: String
        public let presence, role: String?
        public let takesWorkFrom: TakesWorkFrom?
        public let title: String?

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case avatarURL = "avatar_url"
            case chosenOthers = "chosen_others"
            case connectedByName = "connected_by_name"
            case mayGiveWork = "may_give_work"
            case name, presence, role
            case takesWorkFrom = "takes_work_from"
            case title
        }

        public init(actorID: String, avatarURL: String?, chosenOthers: Int?, connectedByName: String?, mayGiveWork: Bool?, name: String, presence: String?, role: String?, takesWorkFrom: TakesWorkFrom?, title: String?) {
            self.actorID = actorID
            self.avatarURL = avatarURL
            self.chosenOthers = chosenOthers
            self.connectedByName = connectedByName
            self.mayGiveWork = mayGiveWork
            self.name = name
            self.presence = presence
            self.role = role
            self.takesWorkFrom = takesWorkFrom
            self.title = title
        }
    }

    // MARK: - RunDetail
    public struct RunDetail: Codable, Sendable {
        public let run: RunRow
        public let steps: [RunStep]

        public init(run: RunRow, steps: [RunStep]) {
            self.run = run
            self.steps = steps
        }
    }

    // MARK: - RunRow
    public struct RunRow: Codable, Sendable {
        public let agentAvatarURL: String?
        public let agentID: String
        public let agentName: String
        public let answer, byName: String?
        public let canStop: Bool?
        public let cli, cliVersion: String?
        public let costUsd: Double?
        public let errorCode, finishedAt: String?
        public let handed: Handed?
        public let handle, held: String?
        public let id: String
        public let listening: Bool?
        public let machine: String?
        public let messageID: String?
        public let model: String?
        public let objectID: String
        public let objectType: ObjectType
        public let paused: Paused?
        public let place: Int?
        public let projectID: String?
        public let queuedAt: String
        public let reason: RunRowReason
        public let runNow: Bool?
        public let scheduledFor, sessionID, startedAt: String?
        public let state: RunRowState
        public let step: RunStep?
        public let stepsCount: Count?
        public let stopAsked: Bool?
        public let stoppedByName: String?
        public let threadID: String?
        public let title: String?
        public let tokens: Tokens?
        public let trial: Bool?
        public let via: String?
        public let why: String?

        public enum CodingKeys: String, CodingKey {
            case agentAvatarURL = "agent_avatar_url"
            case agentID = "agent_id"
            case agentName = "agent_name"
            case answer
            case byName = "by_name"
            case canStop = "can_stop"
            case cli
            case cliVersion = "cli_version"
            case costUsd = "cost_usd"
            case errorCode = "error_code"
            case finishedAt = "finished_at"
            case handed, handle, held, id, listening, machine
            case messageID = "message_id"
            case model
            case objectID = "object_id"
            case objectType = "object_type"
            case paused, place
            case projectID = "project_id"
            case queuedAt = "queued_at"
            case reason
            case runNow = "run_now"
            case scheduledFor = "scheduled_for"
            case sessionID = "session_id"
            case startedAt = "started_at"
            case state, step
            case stepsCount = "steps_count"
            case stopAsked = "stop_asked"
            case stoppedByName = "stopped_by_name"
            case threadID = "thread_id"
            case title, tokens, trial, via, why
        }

        public init(agentAvatarURL: String?, agentID: String, agentName: String, answer: String?, byName: String?, canStop: Bool?, cli: String?, cliVersion: String?, costUsd: Double?, errorCode: String?, finishedAt: String?, handed: Handed?, handle: String?, held: String?, id: String, listening: Bool?, machine: String?, messageID: String?, model: String?, objectID: String, objectType: ObjectType, paused: Paused?, place: Int?, projectID: String?, queuedAt: String, reason: RunRowReason, runNow: Bool?, scheduledFor: String?, sessionID: String?, startedAt: String?, state: RunRowState, step: RunStep?, stepsCount: Count?, stopAsked: Bool?, stoppedByName: String?, threadID: String?, title: String?, tokens: Tokens?, trial: Bool?, via: String?, why: String?) {
            self.agentAvatarURL = agentAvatarURL
            self.agentID = agentID
            self.agentName = agentName
            self.answer = answer
            self.byName = byName
            self.canStop = canStop
            self.cli = cli
            self.cliVersion = cliVersion
            self.costUsd = costUsd
            self.errorCode = errorCode
            self.finishedAt = finishedAt
            self.handed = handed
            self.handle = handle
            self.held = held
            self.id = id
            self.listening = listening
            self.machine = machine
            self.messageID = messageID
            self.model = model
            self.objectID = objectID
            self.objectType = objectType
            self.paused = paused
            self.place = place
            self.projectID = projectID
            self.queuedAt = queuedAt
            self.reason = reason
            self.runNow = runNow
            self.scheduledFor = scheduledFor
            self.sessionID = sessionID
            self.startedAt = startedAt
            self.state = state
            self.step = step
            self.stepsCount = stepsCount
            self.stopAsked = stopAsked
            self.stoppedByName = stoppedByName
            self.threadID = threadID
            self.title = title
            self.tokens = tokens
            self.trial = trial
            self.via = via
            self.why = why
        }
    }

    // MARK: - Handed
    public struct Handed: Codable, Sendable {
        public let messageID: String
        public let taken: Bool
        public let threadID: String?

        public enum CodingKeys: String, CodingKey {
            case messageID = "message_id"
            case taken
            case threadID = "thread_id"
        }

        public init(messageID: String, taken: Bool, threadID: String?) {
            self.messageID = messageID
            self.taken = taken
            self.threadID = threadID
        }
    }

    public enum ObjectType: String, Codable, Sendable {
        case conversation = "conversation"
        case file = "file"
        case post = "post"
        case task = "task"
    }

    // MARK: - Paused
    public struct Paused: Codable, Sendable {
        public let at: String
        public let byName: String?

        public enum CodingKeys: String, CodingKey {
            case at
            case byName = "by_name"
        }

        public init(at: String, byName: String?) {
            self.at = at
            self.byName = byName
        }
    }

    public enum RunRowReason: String, Codable, Sendable {
        case answered = "answered"
        case assigned = "assigned"
        case mentioned = "mentioned"
    }

    public enum RunRowState: String, Codable, Sendable {
        case done = "done"
        case failed = "failed"
        case queued = "queued"
        case running = "running"
        case stopped = "stopped"
    }

    // MARK: - RunStep
    public struct RunStep: Codable, Sendable {
        public let act: String?
        public let at: String
        public let detail: String?
        public let kind: RunStepKind
        public let path: String?
        public let seq: Int
        public let title: String
        public let tool: String?

        public init(act: String?, at: String, detail: String?, kind: RunStepKind, path: String?, seq: Int, title: String, tool: String?) {
            self.act = act
            self.at = at
            self.detail = detail
            self.kind = kind
            self.path = path
            self.seq = seq
            self.title = title
            self.tool = tool
        }
    }

    public enum RunStepKind: String, Codable, Sendable {
        case error = "error"
        case text = "text"
        case thought = "thought"
        case tool = "tool"
    }

    // MARK: - Tokens
    public struct Tokens: Codable, Sendable {
        public let cacheRead, cacheWrite: Double?
        public let input, output: Double

        public enum CodingKeys: String, CodingKey {
            case cacheRead = "cache_read"
            case cacheWrite = "cache_write"
            case input, output
        }

        public init(cacheRead: Double?, cacheWrite: Double?, input: Double, output: Double) {
            self.cacheRead = cacheRead
            self.cacheWrite = cacheWrite
            self.input = input
            self.output = output
        }
    }

    // MARK: - RunHeld
    public struct RunHeld: Codable, Sendable {
        public let ok: Bool
        public let pauses: [AgentPauseOnTask]
        public let runs: [RunRow]

        public init(ok: Bool, pauses: [AgentPauseOnTask], runs: [RunRow]) {
            self.ok = ok
            self.pauses = pauses
            self.runs = runs
        }
    }

    // MARK: - RunList
    public struct RunList: Codable, Sendable {
        public let nextCursor: String?
        public let runs: [RunRow]

        public enum CodingKeys: String, CodingKey {
            case nextCursor = "next_cursor"
            case runs
        }

        public init(nextCursor: String?, runs: [RunRow]) {
            self.nextCursor = nextCursor
            self.runs = runs
        }
    }

    // MARK: - RunStopped
    public struct RunStopped: Codable, Sendable {
        public let ok: Bool
        public let state: RunRowState

        public init(ok: Bool, state: RunRowState) {
            self.ok = ok
            self.state = state
        }
    }

    // MARK: - RunnerClaimed
    public struct RunnerClaimed: Codable, Sendable {
        public let run: RunnerRun

        public init(run: RunnerRun) {
            self.run = run
        }
    }

    // MARK: - RunnerRun
    public struct RunnerRun: Codable, Sendable {
        public let agent: RunnerRunAgent
        public let agentSkills: [RunnerRunAgentSkill]?
        public let allowed: [String]?
        public let byName: String
        public let forAgents: RunnerRunForAgents?
        public let fromHook: TaskFromHook?
        public let gitWithoutAsking: Bool?
        public let handle: String?
        public let id: String
        public let instructions: String?
        public let link: String
        public let mayRemember: Bool?
        public let memory: RunnerRunMemory?
        public let messages: [RunnerWaitingMessage]?
        public let objectID: String
        public let objectType: ObjectType
        public let path: String
        public let reason: RunnerRunReason
        public let scheduledFor: String?
        public let sessionID: String?
        public let title: String
        public let trial: Bool?
        public let trialToken: String?
        public let zone: String?

        public enum CodingKeys: String, CodingKey {
            case agent
            case agentSkills = "agent_skills"
            case allowed
            case byName = "by_name"
            case forAgents = "for_agents"
            case fromHook = "from_hook"
            case gitWithoutAsking = "git_without_asking"
            case handle, id, instructions, link
            case mayRemember = "may_remember"
            case memory, messages
            case objectID = "object_id"
            case objectType = "object_type"
            case path, reason
            case scheduledFor = "scheduled_for"
            case sessionID = "session_id"
            case title, trial
            case trialToken = "trial_token"
            case zone
        }

        public init(agent: RunnerRunAgent, agentSkills: [RunnerRunAgentSkill]?, allowed: [String]?, byName: String, forAgents: RunnerRunForAgents?, fromHook: TaskFromHook?, gitWithoutAsking: Bool?, handle: String?, id: String, instructions: String?, link: String, mayRemember: Bool?, memory: RunnerRunMemory?, messages: [RunnerWaitingMessage]?, objectID: String, objectType: ObjectType, path: String, reason: RunnerRunReason, scheduledFor: String?, sessionID: String?, title: String, trial: Bool?, trialToken: String?, zone: String?) {
            self.agent = agent
            self.agentSkills = agentSkills
            self.allowed = allowed
            self.byName = byName
            self.forAgents = forAgents
            self.fromHook = fromHook
            self.gitWithoutAsking = gitWithoutAsking
            self.handle = handle
            self.id = id
            self.instructions = instructions
            self.link = link
            self.mayRemember = mayRemember
            self.memory = memory
            self.messages = messages
            self.objectID = objectID
            self.objectType = objectType
            self.path = path
            self.reason = reason
            self.scheduledFor = scheduledFor
            self.sessionID = sessionID
            self.title = title
            self.trial = trial
            self.trialToken = trialToken
            self.zone = zone
        }
    }

    // MARK: - RunnerRunAgent
    public struct RunnerRunAgent: Codable, Sendable {
        public let cli: String
        public let model, thinking: String?

        public init(cli: String, model: String?, thinking: String?) {
            self.cli = cli
            self.model = model
            self.thinking = thinking
        }
    }

    // MARK: - RunnerRunAgentSkill
    public struct RunnerRunAgentSkill: Codable, Sendable {
        public let about: String?
        public let id: String
        public let link, name: String

        public init(about: String?, id: String, link: String, name: String) {
            self.about = about
            self.id = id
            self.link = link
            self.name = name
        }
    }

    // MARK: - RunnerRunForAgents
    public struct RunnerRunForAgents: Codable, Sendable {
        public let id: String
        public let link, name: String

        public init(id: String, link: String, name: String) {
            self.id = id
            self.link = link
            self.name = name
        }
    }

    // MARK: - TaskFromHook
    public struct TaskFromHook: Codable, Sendable {
        public let forName: String?
        public let name, source: String

        public enum CodingKeys: String, CodingKey {
            case forName = "for_name"
            case name, source
        }

        public init(forName: String?, name: String, source: String) {
            self.forName = forName
            self.name = name
            self.source = source
        }
    }

    // MARK: - RunnerRunMemory
    public struct RunnerRunMemory: Codable, Sendable {
        public let id: String
        public let link, name: String

        public init(id: String, link: String, name: String) {
            self.id = id
            self.link = link
            self.name = name
        }
    }

    // MARK: - RunnerWaitingMessage
    public struct RunnerWaitingMessage: Codable, Sendable {
        public let byName: String
        public let id: String
        public let link: String?
        public let restart: Bool
        public let text: String

        public enum CodingKeys: String, CodingKey {
            case byName = "by_name"
            case id, link, restart, text
        }

        public init(byName: String, id: String, link: String?, restart: Bool, text: String) {
            self.byName = byName
            self.id = id
            self.link = link
            self.restart = restart
            self.text = text
        }
    }

    public enum RunnerRunReason: String, Codable, Sendable {
        case answered = "answered"
        case assigned = "assigned"
        case mentioned = "mentioned"
        case reasonContinue = "continue"
    }

    // MARK: - RunnerHelloAnswer
    public struct RunnerHelloAnswer: Codable, Sendable {
        public let gitWithoutAsking: Bool?
        public let messages: [MessageElement]?
        public let stop: [String]

        public enum CodingKeys: String, CodingKey {
            case gitWithoutAsking = "git_without_asking"
            case messages, stop
        }

        public init(gitWithoutAsking: Bool?, messages: [MessageElement]?, stop: [String]) {
            self.gitWithoutAsking = gitWithoutAsking
            self.messages = messages
            self.stop = stop
        }
    }

    // MARK: - MessageElement
    public struct MessageElement: Codable, Sendable {
        public let byName: String
        public let id: String
        public let link: String?
        public let runID: String
        public let text: String

        public enum CodingKeys: String, CodingKey {
            case byName = "by_name"
            case id, link
            case runID = "run_id"
            case text
        }

        public init(byName: String, id: String, link: String?, runID: String, text: String) {
            self.byName = byName
            self.id = id
            self.link = link
            self.runID = runID
            self.text = text
        }
    }

    // MARK: - RunnerStepsAnswer
    public struct RunnerStepsAnswer: Codable, Sendable {
        public let ok, stop: Bool

        public init(ok: Bool, stop: Bool) {
            self.ok = ok
            self.stop = stop
        }
    }

    // MARK: - SavedTemplate
    public struct SavedTemplate: Codable, Sendable {
        public let id: String
        public let name: String
        public let projectID: String
        public let projectName, templateAt: String

        public enum CodingKeys: String, CodingKey {
            case id, name
            case projectID = "project_id"
            case projectName = "project_name"
            case templateAt = "template_at"
        }

        public init(id: String, name: String, projectID: String, projectName: String, templateAt: String) {
            self.id = id
            self.name = name
            self.projectID = projectID
            self.projectName = projectName
            self.templateAt = templateAt
        }
    }

    // MARK: - SavedTemplates
    public struct SavedTemplates: Codable, Sendable {
        public let templates: [SavedTemplate]

        public init(templates: [SavedTemplate]) {
            self.templates = templates
        }
    }

    // MARK: - ScheduledMessage
    public struct ScheduledMessage: Codable, Sendable {
        public let alsoInRoom: Bool
        public let body: [String: JSONAny]
        public let conversationID: String
        public let createdAt: String
        public let id: String
        public let parentID: String?
        public let sendAt: String
        public let unsent: Unsent?
        public let updatedAt: String

        public enum CodingKeys: String, CodingKey {
            case alsoInRoom = "also_in_room"
            case body
            case conversationID = "conversation_id"
            case createdAt = "created_at"
            case id
            case parentID = "parent_id"
            case sendAt = "send_at"
            case unsent
            case updatedAt = "updated_at"
        }

        public init(alsoInRoom: Bool, body: [String: JSONAny], conversationID: String, createdAt: String, id: String, parentID: String?, sendAt: String, unsent: Unsent?, updatedAt: String) {
            self.alsoInRoom = alsoInRoom
            self.body = body
            self.conversationID = conversationID
            self.createdAt = createdAt
            self.id = id
            self.parentID = parentID
            self.sendAt = sendAt
            self.unsent = unsent
            self.updatedAt = updatedAt
        }
    }

    public enum Unsent: String, Codable, Sendable {
        case error = "error"
        case room = "room"
        case thread = "thread"
    }

    // MARK: - ScheduledMessagePage
    public struct ScheduledMessagePage: Codable, Sendable {
        public let nextCursor: String?
        public let scheduledMessages: [ScheduledMessage]

        public enum CodingKeys: String, CodingKey {
            case nextCursor = "next_cursor"
            case scheduledMessages = "scheduled_messages"
        }

        public init(nextCursor: String?, scheduledMessages: [ScheduledMessage]) {
            self.nextCursor = nextCursor
            self.scheduledMessages = scheduledMessages
        }
    }

    // MARK: - ScheduledMessageSaved
    public struct ScheduledMessageSaved: Codable, Sendable {
        public let scheduledMessage: ScheduledMessage

        public enum CodingKeys: String, CodingKey {
            case scheduledMessage = "scheduled_message"
        }

        public init(scheduledMessage: ScheduledMessage) {
            self.scheduledMessage = scheduledMessage
        }
    }

    // MARK: - ScheduledMessageSent
    public struct ScheduledMessageSent: Codable, Sendable {
        public let id: String

        public init(id: String) {
            self.id = id
        }
    }

    // MARK: - SearchResult
    public struct SearchResult: Codable, Sendable {
        public let authorName: String?
        public let conversationID: String?
        public let createdAt: String?
        public let id: String
        public let isFolder: Bool?
        public let markIcon: String?
        public let markTint, number: Int?
        public let parentID, projectID: String?
        public let snippet, title: String?
        public let type: String

        public enum CodingKeys: String, CodingKey {
            case authorName = "author_name"
            case conversationID = "conversation_id"
            case createdAt = "created_at"
            case id
            case isFolder = "is_folder"
            case markIcon = "mark_icon"
            case markTint = "mark_tint"
            case number
            case parentID = "parent_id"
            case projectID = "project_id"
            case snippet, title, type
        }

        public init(authorName: String?, conversationID: String?, createdAt: String?, id: String, isFolder: Bool?, markIcon: String?, markTint: Int?, number: Int?, parentID: String?, projectID: String?, snippet: String?, title: String?, type: String) {
            self.authorName = authorName
            self.conversationID = conversationID
            self.createdAt = createdAt
            self.id = id
            self.isFolder = isFolder
            self.markIcon = markIcon
            self.markTint = markTint
            self.number = number
            self.parentID = parentID
            self.projectID = projectID
            self.snippet = snippet
            self.title = title
            self.type = type
        }
    }

    // MARK: - SearchResults
    public struct SearchResults: Codable, Sendable {
        public let results: [SearchResult]

        public init(results: [SearchResult]) {
            self.results = results
        }
    }

    // MARK: - SeenMarked
    public struct SeenMarked: Codable, Sendable {
        public let ok: Bool
        public let seen: Seen?

        public init(ok: Bool, seen: Seen?) {
            self.ok = ok
            self.seen = seen
        }
    }

    // MARK: - SeenRead
    public struct SeenRead: Codable, Sendable {
        public let seen: Seen?

        public init(seen: Seen?) {
            self.seen = seen
        }
    }

    // MARK: - SessionClass
    public struct SessionClass: Codable, Sendable {
        public let accessToken: String
        public let actorID: String
        public let expiresIn: Int
        public let refreshToken: String
        public let workspaceID: String

        public enum CodingKeys: String, CodingKey {
            case accessToken = "access_token"
            case actorID = "actor_id"
            case expiresIn = "expires_in"
            case refreshToken = "refresh_token"
            case workspaceID = "workspace_id"
        }

        public init(accessToken: String, actorID: String, expiresIn: Int, refreshToken: String, workspaceID: String) {
            self.accessToken = accessToken
            self.actorID = actorID
            self.expiresIn = expiresIn
            self.refreshToken = refreshToken
            self.workspaceID = workspaceID
        }
    }

    // MARK: - SessionRow
    public struct SessionRow: Codable, Sendable {
        public let createdAt: String
        public let current: Bool?
        public let expiresAt, host: String?
        public let id: String
        public let ip, lastUsedAt: String?
        public let newSignIn: Bool?
        public let sessions: Count?
        public let userAgent: String?

        public enum CodingKeys: String, CodingKey {
            case createdAt = "created_at"
            case current
            case expiresAt = "expires_at"
            case host, id, ip
            case lastUsedAt = "last_used_at"
            case newSignIn = "new_sign_in"
            case sessions
            case userAgent = "user_agent"
        }

        public init(createdAt: String, current: Bool?, expiresAt: String?, host: String?, id: String, ip: String?, lastUsedAt: String?, newSignIn: Bool?, sessions: Count?, userAgent: String?) {
            self.createdAt = createdAt
            self.current = current
            self.expiresAt = expiresAt
            self.host = host
            self.id = id
            self.ip = ip
            self.lastUsedAt = lastUsedAt
            self.newSignIn = newSignIn
            self.sessions = sessions
            self.userAgent = userAgent
        }
    }

    // MARK: - Sessions
    public struct Sessions: Codable, Sendable {
        public let calendarLinks: Int?
        public let sessions: [SessionRow]

        public enum CodingKeys: String, CodingKey {
            case calendarLinks = "calendar_links"
            case sessions
        }

        public init(calendarLinks: Int?, sessions: [SessionRow]) {
            self.calendarLinks = calendarLinks
            self.sessions = sessions
        }
    }

    // MARK: - SetupMail
    public struct SetupMail: Codable, Sendable {
        public let mailSetup: MailSetup

        public enum CodingKeys: String, CodingKey {
            case mailSetup = "mail_setup"
        }

        public init(mailSetup: MailSetup) {
            self.mailSetup = mailSetup
        }
    }

    // MARK: - SetupState
    public struct SetupState: Codable, Sendable {
        public let mailSetup: MailSetup
        public let ownerEmail: String?

        public enum CodingKeys: String, CodingKey {
            case mailSetup = "mail_setup"
            case ownerEmail = "owner_email"
        }

        public init(mailSetup: MailSetup, ownerEmail: String?) {
            self.mailSetup = mailSetup
            self.ownerEmail = ownerEmail
        }
    }

    // MARK: - SharedInRoom
    public struct SharedInRoom: Codable, Sendable {
        public let authorAvatarURL: String?
        public let authorID: String?
        public let authorName, createdAt: String
        public let file: FileClass?
        public let id: String
        public let link: Link?
        public let messageID: String
        public let parentID: String?

        public enum CodingKeys: String, CodingKey {
            case authorAvatarURL = "author_avatar_url"
            case authorID = "author_id"
            case authorName = "author_name"
            case createdAt = "created_at"
            case file, id, link
            case messageID = "message_id"
            case parentID = "parent_id"
        }

        public init(authorAvatarURL: String?, authorID: String?, authorName: String, createdAt: String, file: FileClass?, id: String, link: Link?, messageID: String, parentID: String?) {
            self.authorAvatarURL = authorAvatarURL
            self.authorID = authorID
            self.authorName = authorName
            self.createdAt = createdAt
            self.file = file
            self.id = id
            self.link = link
            self.messageID = messageID
            self.parentID = parentID
        }
    }

    // MARK: - FileClass
    public struct FileClass: Codable, Sendable {
        public let contentType: String?
        public let id: String
        public let name: String
        public let pixelHeight, pixelWidth, sizeBytes: Double?
        public let thumbURL: String?

        public enum CodingKeys: String, CodingKey {
            case contentType = "content_type"
            case id, name
            case pixelHeight = "pixel_height"
            case pixelWidth = "pixel_width"
            case sizeBytes = "size_bytes"
            case thumbURL = "thumb_url"
        }

        public init(contentType: String?, id: String, name: String, pixelHeight: Double?, pixelWidth: Double?, sizeBytes: Double?, thumbURL: String?) {
            self.contentType = contentType
            self.id = id
            self.name = name
            self.pixelHeight = pixelHeight
            self.pixelWidth = pixelWidth
            self.sizeBytes = sizeBytes
            self.thumbURL = thumbURL
        }
    }

    // MARK: - Link
    public struct Link: Codable, Sendable {
        public let title: String?
        public let url: String

        public init(title: String?, url: String) {
            self.title = title
            self.url = url
        }
    }

    // MARK: - SharedInRoomPage
    public struct SharedInRoomPage: Codable, Sendable {
        public let items: [SharedInRoom]
        public let nextCursor: String?

        public enum CodingKeys: String, CodingKey {
            case items
            case nextCursor = "next_cursor"
        }

        public init(items: [SharedInRoom], nextCursor: String?) {
            self.items = items
            self.nextCursor = nextCursor
        }
    }

    // MARK: - SignInCodeAsked
    public struct SignInCodeAsked: Codable, Sendable {
        public let sent: Bool

        public init(sent: Bool) {
            self.sent = sent
        }
    }

    // MARK: - SlackChannel
    public struct SlackChannel: Codable, Sendable {
        public let id, name: String
        public let slackChannelPrivate: Bool

        public enum CodingKeys: String, CodingKey {
            case id, name
            case slackChannelPrivate = "private"
        }

        public init(id: String, name: String, slackChannelPrivate: Bool) {
            self.id = id
            self.name = name
            self.slackChannelPrivate = slackChannelPrivate
        }
    }

    // MARK: - SlackChannels
    public struct SlackChannels: Codable, Sendable {
        public let channels: [SlackChannel]

        public init(channels: [SlackChannel]) {
            self.channels = channels
        }
    }

    // MARK: - SlackHello
    public struct SlackHello: Codable, Sendable {
        public let canConnect, configured: Bool
        public let connection: SlackHelloConnection?

        public enum CodingKeys: String, CodingKey {
            case canConnect = "can_connect"
            case configured, connection
        }

        public init(canConnect: Bool, configured: Bool, connection: SlackHelloConnection?) {
            self.canConnect = canConnect
            self.configured = configured
            self.connection = connection
        }
    }

    // MARK: - SlackHelloConnection
    public struct SlackHelloConnection: Codable, Sendable {
        public let broken, previews: Bool
        public let teamName: String

        public enum CodingKeys: String, CodingKey {
            case broken, previews
            case teamName = "team_name"
        }

        public init(broken: Bool, previews: Bool, teamName: String) {
            self.broken = broken
            self.previews = previews
            self.teamName = teamName
        }
    }

    // MARK: - SpendList
    public struct SpendList: Codable, Sendable {
        public let spend: [Spend]

        public init(spend: [Spend]) {
            self.spend = spend
        }
    }

    // MARK: - Spend
    public struct Spend: Codable, Sendable {
        public let actorID: String
        public let actorName: String?
        public let client: String
        public let costUsd: Double?
        public let projectID: String
        public let projectName: String?
        public let tokens: Double

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case actorName = "actor_name"
            case client
            case costUsd = "cost_usd"
            case projectID = "project_id"
            case projectName = "project_name"
            case tokens
        }

        public init(actorID: String, actorName: String?, client: String, costUsd: Double?, projectID: String, projectName: String?, tokens: Double) {
            self.actorID = actorID
            self.actorName = actorName
            self.client = client
            self.costUsd = costUsd
            self.projectID = projectID
            self.projectName = projectName
            self.tokens = tokens
        }
    }

    // MARK: - SpendOnTask
    public struct SpendOnTask: Codable, Sendable {
        public let actorID: String
        public let actorName: String?
        public let client: String
        public let costUsd: Double?
        public let createdAt: String?
        public let id: String
        public let model: String?
        public let tokens: Double
        public let updatedAt: String?

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case actorName = "actor_name"
            case client
            case costUsd = "cost_usd"
            case createdAt = "created_at"
            case id, model, tokens
            case updatedAt = "updated_at"
        }

        public init(actorID: String, actorName: String?, client: String, costUsd: Double?, createdAt: String?, id: String, model: String?, tokens: Double, updatedAt: String?) {
            self.actorID = actorID
            self.actorName = actorName
            self.client = client
            self.costUsd = costUsd
            self.createdAt = createdAt
            self.id = id
            self.model = model
            self.tokens = tokens
            self.updatedAt = updatedAt
        }
    }

    // MARK: - Step
    public struct Step: Codable, Sendable {
        public let assigneeID: String?
        public let assigneeIDS: [String]?
        public let color, doneAt, dueOn, icon: String?
        public let id: String
        public let sortKey: String?
        public let title: String

        public enum CodingKeys: String, CodingKey {
            case assigneeID = "assignee_id"
            case assigneeIDS = "assignee_ids"
            case color
            case doneAt = "done_at"
            case dueOn = "due_on"
            case icon, id
            case sortKey = "sort_key"
            case title
        }

        public init(assigneeID: String?, assigneeIDS: [String]?, color: String?, doneAt: String?, dueOn: String?, icon: String?, id: String, sortKey: String?, title: String) {
            self.assigneeID = assigneeID
            self.assigneeIDS = assigneeIDS
            self.color = color
            self.doneAt = doneAt
            self.dueOn = dueOn
            self.icon = icon
            self.id = id
            self.sortKey = sortKey
            self.title = title
        }
    }

    // MARK: - StepChanged
    public struct StepChanged: Codable, Sendable {
        public let ok: Bool
        public let rewaits: [Rewait]?
        public let task: TaskInProject?

        public init(ok: Bool, rewaits: [Rewait]?, task: TaskInProject?) {
            self.ok = ok
            self.rewaits = rewaits
            self.task = task
        }
    }

    // MARK: - TaskInProject
    public struct TaskInProject: Codable, Sendable {
        public let assigneeID: String?
        public let assigneeIDS: [String]?
        public let authorID: String?
        public let completedAt: String?
        public let createdAt: String?
        public let cycleID: String?
        public let decidedAt, dueOn, endsAt, excerpt: String?
        public let id: String
        public let labels: [LabelOnTask]?
        public let listID: String?
        public let number: Int
        public let parentID: String?
        public let picture: TaskPicture?
        public let priority: String?
        public let taskInProjectRepeat: Repeat?
        public let repeatAt: RepeatAt?
        public let repeatBy: String?
        public let repeatOnDate: Bool?
        public let repeatOpensOn, repeatRunAt, sortKey, startsAt: String?
        public let startsOn: String?
        public let title: String
        public let updatedAt: String?
        public let voterIDS: [String]?
        public let voterNames: [String]?
        public let votes: Int?
        public let waitingOn: [String]?

        public enum CodingKeys: String, CodingKey {
            case assigneeID = "assignee_id"
            case assigneeIDS = "assignee_ids"
            case authorID = "author_id"
            case completedAt = "completed_at"
            case createdAt = "created_at"
            case cycleID = "cycle_id"
            case decidedAt = "decided_at"
            case dueOn = "due_on"
            case endsAt = "ends_at"
            case excerpt, id, labels
            case listID = "list_id"
            case number
            case parentID = "parent_id"
            case picture, priority
            case taskInProjectRepeat = "repeat"
            case repeatAt = "repeat_at"
            case repeatBy = "repeat_by"
            case repeatOnDate = "repeat_on_date"
            case repeatOpensOn = "repeat_opens_on"
            case repeatRunAt = "repeat_run_at"
            case sortKey = "sort_key"
            case startsAt = "starts_at"
            case startsOn = "starts_on"
            case title
            case updatedAt = "updated_at"
            case voterIDS = "voter_ids"
            case voterNames = "voter_names"
            case votes
            case waitingOn = "waiting_on"
        }

        public init(assigneeID: String?, assigneeIDS: [String]?, authorID: String?, completedAt: String?, createdAt: String?, cycleID: String?, decidedAt: String?, dueOn: String?, endsAt: String?, excerpt: String?, id: String, labels: [LabelOnTask]?, listID: String?, number: Int, parentID: String?, picture: TaskPicture?, priority: String?, taskInProjectRepeat: Repeat?, repeatAt: RepeatAt?, repeatBy: String?, repeatOnDate: Bool?, repeatOpensOn: String?, repeatRunAt: String?, sortKey: String?, startsAt: String?, startsOn: String?, title: String, updatedAt: String?, voterIDS: [String]?, voterNames: [String]?, votes: Int?, waitingOn: [String]?) {
            self.assigneeID = assigneeID
            self.assigneeIDS = assigneeIDS
            self.authorID = authorID
            self.completedAt = completedAt
            self.createdAt = createdAt
            self.cycleID = cycleID
            self.decidedAt = decidedAt
            self.dueOn = dueOn
            self.endsAt = endsAt
            self.excerpt = excerpt
            self.id = id
            self.labels = labels
            self.listID = listID
            self.number = number
            self.parentID = parentID
            self.picture = picture
            self.priority = priority
            self.taskInProjectRepeat = taskInProjectRepeat
            self.repeatAt = repeatAt
            self.repeatBy = repeatBy
            self.repeatOnDate = repeatOnDate
            self.repeatOpensOn = repeatOpensOn
            self.repeatRunAt = repeatRunAt
            self.sortKey = sortKey
            self.startsAt = startsAt
            self.startsOn = startsOn
            self.title = title
            self.updatedAt = updatedAt
            self.voterIDS = voterIDS
            self.voterNames = voterNames
            self.votes = votes
            self.waitingOn = waitingOn
        }
    }

    // MARK: - TaskPicture
    public struct TaskPicture: Codable, Sendable {
        public let fileID: String
        public let height: Int?
        public let thumbURL: String
        public let width: Int?

        public enum CodingKeys: String, CodingKey {
            case fileID = "file_id"
            case height
            case thumbURL = "thumb_url"
            case width
        }

        public init(fileID: String, height: Int?, thumbURL: String, width: Int?) {
            self.fileID = fileID
            self.height = height
            self.thumbURL = thumbURL
            self.width = width
        }
    }

    // MARK: - StepMade
    public struct StepMade: Codable, Sendable {
        public let id: String
        public let task: TaskInProject?

        public init(id: String, task: TaskInProject?) {
            self.id = id
            self.task = task
        }
    }

    // MARK: - Subscription
    public struct Subscription: Codable, Sendable {
        public let actorID: String
        public let createdAt: String
        public let deletedAt: String?
        public let id, objectID: String
        public let objectType: ObjectType
        public let updatedAt: String
        public let workspaceID: String

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case createdAt = "created_at"
            case deletedAt = "deleted_at"
            case id
            case objectID = "object_id"
            case objectType = "object_type"
            case updatedAt = "updated_at"
            case workspaceID = "workspace_id"
        }

        public init(actorID: String, createdAt: String, deletedAt: String?, id: String, objectID: String, objectType: ObjectType, updatedAt: String, workspaceID: String) {
            self.actorID = actorID
            self.createdAt = createdAt
            self.deletedAt = deletedAt
            self.id = id
            self.objectID = objectID
            self.objectType = objectType
            self.updatedAt = updatedAt
            self.workspaceID = workspaceID
        }
    }

    // MARK: - Task
    public struct Task: Codable, Sendable {
        public let assigneeID: String?
        public let assigneeIDS: [String]
        public let authorID: String
        public let body: [String: JSONAny]?
        public let completedAt: String?
        public let createdAt, decidedAt: String
        public let deletedAt: String?
        public let dueOn: String?
        public let endsAt: String?
        public let id: String
        public let listID: String?
        public let number: Int
        public let parentID: String?
        public let priority: Priority?
        public let projectID: String
        public let taskRepeat: Repeat?
        public let repeatAt: RepeatAt?
        public let repeatBy, repeatNextID: String?
        public let repeatOnDate: Bool?
        public let repeatOpensBy: String?
        public let repeatOpensOn: String?
        public let repeatRunAt: String?
        public let sortKey: String
        public let startsAt: String?
        public let startsOn: String?
        public let title: String
        public let updatedAt: String
        public let workspaceID: String

        public enum CodingKeys: String, CodingKey {
            case assigneeID = "assignee_id"
            case assigneeIDS = "assignee_ids"
            case authorID = "author_id"
            case body
            case completedAt = "completed_at"
            case createdAt = "created_at"
            case decidedAt = "decided_at"
            case deletedAt = "deleted_at"
            case dueOn = "due_on"
            case endsAt = "ends_at"
            case id
            case listID = "list_id"
            case number
            case parentID = "parent_id"
            case priority
            case projectID = "project_id"
            case taskRepeat = "repeat"
            case repeatAt = "repeat_at"
            case repeatBy = "repeat_by"
            case repeatNextID = "repeat_next_id"
            case repeatOnDate = "repeat_on_date"
            case repeatOpensBy = "repeat_opens_by"
            case repeatOpensOn = "repeat_opens_on"
            case repeatRunAt = "repeat_run_at"
            case sortKey = "sort_key"
            case startsAt = "starts_at"
            case startsOn = "starts_on"
            case title
            case updatedAt = "updated_at"
            case workspaceID = "workspace_id"
        }

        public init(assigneeID: String?, assigneeIDS: [String], authorID: String, body: [String: JSONAny]?, completedAt: String?, createdAt: String, decidedAt: String, deletedAt: String?, dueOn: String?, endsAt: String?, id: String, listID: String?, number: Int, parentID: String?, priority: Priority?, projectID: String, taskRepeat: Repeat?, repeatAt: RepeatAt?, repeatBy: String?, repeatNextID: String?, repeatOnDate: Bool?, repeatOpensBy: String?, repeatOpensOn: String?, repeatRunAt: String?, sortKey: String, startsAt: String?, startsOn: String?, title: String, updatedAt: String, workspaceID: String) {
            self.assigneeID = assigneeID
            self.assigneeIDS = assigneeIDS
            self.authorID = authorID
            self.body = body
            self.completedAt = completedAt
            self.createdAt = createdAt
            self.decidedAt = decidedAt
            self.deletedAt = deletedAt
            self.dueOn = dueOn
            self.endsAt = endsAt
            self.id = id
            self.listID = listID
            self.number = number
            self.parentID = parentID
            self.priority = priority
            self.projectID = projectID
            self.taskRepeat = taskRepeat
            self.repeatAt = repeatAt
            self.repeatBy = repeatBy
            self.repeatNextID = repeatNextID
            self.repeatOnDate = repeatOnDate
            self.repeatOpensBy = repeatOpensBy
            self.repeatOpensOn = repeatOpensOn
            self.repeatRunAt = repeatRunAt
            self.sortKey = sortKey
            self.startsAt = startsAt
            self.startsOn = startsOn
            self.title = title
            self.updatedAt = updatedAt
            self.workspaceID = workspaceID
        }
    }

    // MARK: - TaskCard
    public struct TaskCard: Codable, Sendable {
        public let card: TaskCardFace

        public init(card: TaskCardFace) {
            self.card = card
        }
    }

    // MARK: - TaskCardFace
    public struct TaskCardFace: Codable, Sendable {
        public let assigneeAvatarURL: String?
        public let assigneeID: String?
        public let assigneeName: String?
        public let assignees: [TaskCardFaceAssignee]
        public let completedAt: String?
        public let createdAt: String
        public let cycleName, decidedAt, dueOn: String?
        public let id: String
        public let labels: [TaskCardFaceLabel]
        public let listColor, listIcon, listName: String?
        public let number: Double
        public let priority: String?
        public let projectID: String
        public let projectKey, projectName, projectSlug: String?
        public let taskCardFaceRepeat: Repeat?
        public let title: String

        public enum CodingKeys: String, CodingKey {
            case assigneeAvatarURL = "assignee_avatar_url"
            case assigneeID = "assignee_id"
            case assigneeName = "assignee_name"
            case assignees
            case completedAt = "completed_at"
            case createdAt = "created_at"
            case cycleName = "cycle_name"
            case decidedAt = "decided_at"
            case dueOn = "due_on"
            case id, labels
            case listColor = "list_color"
            case listIcon = "list_icon"
            case listName = "list_name"
            case number, priority
            case projectID = "project_id"
            case projectKey = "project_key"
            case projectName = "project_name"
            case projectSlug = "project_slug"
            case taskCardFaceRepeat = "repeat"
            case title
        }

        public init(assigneeAvatarURL: String?, assigneeID: String?, assigneeName: String?, assignees: [TaskCardFaceAssignee], completedAt: String?, createdAt: String, cycleName: String?, decidedAt: String?, dueOn: String?, id: String, labels: [TaskCardFaceLabel], listColor: String?, listIcon: String?, listName: String?, number: Double, priority: String?, projectID: String, projectKey: String?, projectName: String?, projectSlug: String?, taskCardFaceRepeat: Repeat?, title: String) {
            self.assigneeAvatarURL = assigneeAvatarURL
            self.assigneeID = assigneeID
            self.assigneeName = assigneeName
            self.assignees = assignees
            self.completedAt = completedAt
            self.createdAt = createdAt
            self.cycleName = cycleName
            self.decidedAt = decidedAt
            self.dueOn = dueOn
            self.id = id
            self.labels = labels
            self.listColor = listColor
            self.listIcon = listIcon
            self.listName = listName
            self.number = number
            self.priority = priority
            self.projectID = projectID
            self.projectKey = projectKey
            self.projectName = projectName
            self.projectSlug = projectSlug
            self.taskCardFaceRepeat = taskCardFaceRepeat
            self.title = title
        }
    }

    // MARK: - TaskCardFaceAssignee
    public struct TaskCardFaceAssignee: Codable, Sendable {
        public let avatarURL: String?
        public let id: String
        public let name: String

        public enum CodingKeys: String, CodingKey {
            case avatarURL = "avatar_url"
            case id, name
        }

        public init(avatarURL: String?, id: String, name: String) {
            self.avatarURL = avatarURL
            self.id = id
            self.name = name
        }
    }

    // MARK: - TaskCardFaceLabel
    public struct TaskCardFaceLabel: Codable, Sendable {
        public let color: String?
        public let id: String
        public let name: String

        public init(color: String?, id: String, name: String) {
            self.color = color
            self.id = id
            self.name = name
        }
    }

    // MARK: - TaskChanged
    public struct TaskChanged: Codable, Sendable {
        public let next: TaskInProject?
        public let nextParts: [TaskInProject]?
        public let ok: Bool
        public let parts: [TaskInProject]?
        public let taskChangedRepeat: Repeat?
        public let rewaits: [Rewait]?
        public let sortKey: String?
        public let task: TaskInProject?
        public let waking: [TaskChangedWaking]?
        public let withdrawn: String?

        public enum CodingKeys: String, CodingKey {
            case next
            case nextParts = "next_parts"
            case ok, parts
            case taskChangedRepeat = "repeat"
            case rewaits
            case sortKey = "sort_key"
            case task, waking, withdrawn
        }

        public init(next: TaskInProject?, nextParts: [TaskInProject]?, ok: Bool, parts: [TaskInProject]?, taskChangedRepeat: Repeat?, rewaits: [Rewait]?, sortKey: String?, task: TaskInProject?, waking: [TaskChangedWaking]?, withdrawn: String?) {
            self.next = next
            self.nextParts = nextParts
            self.ok = ok
            self.parts = parts
            self.taskChangedRepeat = taskChangedRepeat
            self.rewaits = rewaits
            self.sortKey = sortKey
            self.task = task
            self.waking = waking
            self.withdrawn = withdrawn
        }
    }

    // MARK: - TaskChangedWaking
    public struct TaskChangedWaking: Codable, Sendable {
        public let agentID: String
        public let at: String

        public enum CodingKeys: String, CodingKey {
            case agentID = "agent_id"
            case at
        }

        public init(agentID: String, at: String) {
            self.agentID = agentID
            self.at = at
        }
    }

    // MARK: - TaskCopied
    public struct TaskCopied: Codable, Sendable {
        public let assigneesDropped: [AssigneesDropped]
        public let commentFiles, comments, commentsCopied, commentsEdited: Int?
        public let cycle: String?
        public let files: Int
        public let fromProjectID: String
        public let githubTo: Bool
        public let id: String?
        public let labelsDropped, labelsKept: [String]
        public let listID: String?
        public let listName: String?
        public let number: Int?
        public let projectID: String
        public let taskCopiedRepeat: Repeat?
        public let repeatDropped, repeatTimeLeft: Bool?
        public let subtasks: Int
        public let tasks: [TaskInProject]?

        public enum CodingKeys: String, CodingKey {
            case assigneesDropped = "assignees_dropped"
            case commentFiles = "comment_files"
            case comments
            case commentsCopied = "comments_copied"
            case commentsEdited = "comments_edited"
            case cycle, files
            case fromProjectID = "from_project_id"
            case githubTo = "github_to"
            case id
            case labelsDropped = "labels_dropped"
            case labelsKept = "labels_kept"
            case listID = "list_id"
            case listName = "list_name"
            case number
            case projectID = "project_id"
            case taskCopiedRepeat = "repeat"
            case repeatDropped = "repeat_dropped"
            case repeatTimeLeft = "repeat_time_left"
            case subtasks, tasks
        }

        public init(assigneesDropped: [AssigneesDropped], commentFiles: Int?, comments: Int?, commentsCopied: Int?, commentsEdited: Int?, cycle: String?, files: Int, fromProjectID: String, githubTo: Bool, id: String?, labelsDropped: [String], labelsKept: [String], listID: String?, listName: String?, number: Int?, projectID: String, taskCopiedRepeat: Repeat?, repeatDropped: Bool?, repeatTimeLeft: Bool?, subtasks: Int, tasks: [TaskInProject]?) {
            self.assigneesDropped = assigneesDropped
            self.commentFiles = commentFiles
            self.comments = comments
            self.commentsCopied = commentsCopied
            self.commentsEdited = commentsEdited
            self.cycle = cycle
            self.files = files
            self.fromProjectID = fromProjectID
            self.githubTo = githubTo
            self.id = id
            self.labelsDropped = labelsDropped
            self.labelsKept = labelsKept
            self.listID = listID
            self.listName = listName
            self.number = number
            self.projectID = projectID
            self.taskCopiedRepeat = taskCopiedRepeat
            self.repeatDropped = repeatDropped
            self.repeatTimeLeft = repeatTimeLeft
            self.subtasks = subtasks
            self.tasks = tasks
        }
    }

    // MARK: - AssigneesDropped
    public struct AssigneesDropped: Codable, Sendable {
        public let actorID: String
        public let name: String

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case name
        }

        public init(actorID: String, name: String) {
            self.actorID = actorID
            self.name = name
        }
    }

    // MARK: - TaskDeleted
    public struct TaskDeleted: Codable, Sendable {
        public let next: TaskInProject?
        public let nextParts: [TaskInProject]?
        public let ok: Bool

        public enum CodingKeys: String, CodingKey {
            case next
            case nextParts = "next_parts"
            case ok
        }

        public init(next: TaskInProject?, nextParts: [TaskInProject]?, ok: Bool) {
            self.next = next
            self.nextParts = nextParts
            self.ok = ok
        }
    }

    // MARK: - TaskDuplicated
    public struct TaskDuplicated: Codable, Sendable {
        public let id: String
        public let tasks: [TaskInProject]?

        public init(id: String, tasks: [TaskInProject]?) {
            self.id = id
            self.tasks = tasks
        }
    }

    // MARK: - TaskInDetail
    public struct TaskInDetail: Codable, Sendable {
        public let ancestors: [Ancestor]?
        public let assigneeID: String?
        public let assigneeIDS: [String]
        public let authorID: String
        public let authorName: String?
        public let blocked: Bool?
        public let blockedBy, blocks: [TaskRelated]?
        public let body: [String: JSONAny]?
        public let completedAt: String?
        public let createdAt: String?
        public let cycleID: String?
        public let decidedAt: String?
        public let deletedAt: String?
        public let dueOn: String?
        public let endsAt: String?
        public let id: String
        public let labels: [LabelOnTask]?
        public let listID: String?
        public let myReminder: TaskReminder?
        public let number: Int
        public let parentID: String?
        public let priority: String?
        public let projectID: String
        public let reactions: [TaskInDetailReaction]?
        public let taskInDetailRepeat: Repeat?
        public let repeatAt: RepeatAt?
        public let repeatBy, repeatNextID: String?
        public let repeatOnDate: Bool?
        public let repeatOpensBy: String?
        public let repeatOpensOn: String?
        public let repeatRunAt: String?
        public let sortKey: String
        public let startsAt: String?
        public let startsOn: String?
        public let subscribed: Bool?
        public let title: String
        public let updatedAt: String?
        public let voterIDS: [String]?
        public let voterNames: [String]?
        public let votes: Int?
        public let workspaceID: String?

        public enum CodingKeys: String, CodingKey {
            case ancestors
            case assigneeID = "assignee_id"
            case assigneeIDS = "assignee_ids"
            case authorID = "author_id"
            case authorName = "author_name"
            case blocked
            case blockedBy = "blocked_by"
            case blocks, body
            case completedAt = "completed_at"
            case createdAt = "created_at"
            case cycleID = "cycle_id"
            case decidedAt = "decided_at"
            case deletedAt = "deleted_at"
            case dueOn = "due_on"
            case endsAt = "ends_at"
            case id, labels
            case listID = "list_id"
            case myReminder = "my_reminder"
            case number
            case parentID = "parent_id"
            case priority
            case projectID = "project_id"
            case reactions
            case taskInDetailRepeat = "repeat"
            case repeatAt = "repeat_at"
            case repeatBy = "repeat_by"
            case repeatNextID = "repeat_next_id"
            case repeatOnDate = "repeat_on_date"
            case repeatOpensBy = "repeat_opens_by"
            case repeatOpensOn = "repeat_opens_on"
            case repeatRunAt = "repeat_run_at"
            case sortKey = "sort_key"
            case startsAt = "starts_at"
            case startsOn = "starts_on"
            case subscribed, title
            case updatedAt = "updated_at"
            case voterIDS = "voter_ids"
            case voterNames = "voter_names"
            case votes
            case workspaceID = "workspace_id"
        }

        public init(ancestors: [Ancestor]?, assigneeID: String?, assigneeIDS: [String], authorID: String, authorName: String?, blocked: Bool?, blockedBy: [TaskRelated]?, blocks: [TaskRelated]?, body: [String: JSONAny]?, completedAt: String?, createdAt: String?, cycleID: String?, decidedAt: String?, deletedAt: String?, dueOn: String?, endsAt: String?, id: String, labels: [LabelOnTask]?, listID: String?, myReminder: TaskReminder?, number: Int, parentID: String?, priority: String?, projectID: String, reactions: [TaskInDetailReaction]?, taskInDetailRepeat: Repeat?, repeatAt: RepeatAt?, repeatBy: String?, repeatNextID: String?, repeatOnDate: Bool?, repeatOpensBy: String?, repeatOpensOn: String?, repeatRunAt: String?, sortKey: String, startsAt: String?, startsOn: String?, subscribed: Bool?, title: String, updatedAt: String?, voterIDS: [String]?, voterNames: [String]?, votes: Int?, workspaceID: String?) {
            self.ancestors = ancestors
            self.assigneeID = assigneeID
            self.assigneeIDS = assigneeIDS
            self.authorID = authorID
            self.authorName = authorName
            self.blocked = blocked
            self.blockedBy = blockedBy
            self.blocks = blocks
            self.body = body
            self.completedAt = completedAt
            self.createdAt = createdAt
            self.cycleID = cycleID
            self.decidedAt = decidedAt
            self.deletedAt = deletedAt
            self.dueOn = dueOn
            self.endsAt = endsAt
            self.id = id
            self.labels = labels
            self.listID = listID
            self.myReminder = myReminder
            self.number = number
            self.parentID = parentID
            self.priority = priority
            self.projectID = projectID
            self.reactions = reactions
            self.taskInDetailRepeat = taskInDetailRepeat
            self.repeatAt = repeatAt
            self.repeatBy = repeatBy
            self.repeatNextID = repeatNextID
            self.repeatOnDate = repeatOnDate
            self.repeatOpensBy = repeatOpensBy
            self.repeatOpensOn = repeatOpensOn
            self.repeatRunAt = repeatRunAt
            self.sortKey = sortKey
            self.startsAt = startsAt
            self.startsOn = startsOn
            self.subscribed = subscribed
            self.title = title
            self.updatedAt = updatedAt
            self.voterIDS = voterIDS
            self.voterNames = voterNames
            self.votes = votes
            self.workspaceID = workspaceID
        }
    }

    // MARK: - Ancestor
    public struct Ancestor: Codable, Sendable {
        public let id: String
        public let number: Int?
        public let title: String

        public init(id: String, number: Int?, title: String) {
            self.id = id
            self.number = number
            self.title = title
        }
    }

    // MARK: - TaskInDetailReaction
    public struct TaskInDetailReaction: Codable, Sendable {
        public let actors: [String]
        public let emoji: String
        public let names: [String]?

        public init(actors: [String], emoji: String, names: [String]?) {
            self.actors = actors
            self.emoji = emoji
            self.names = names
        }
    }

    // MARK: - TaskInList
    public struct TaskInList: Codable, Sendable {
        public let assigneeID: String?
        public let assigneeIDS: [String]
        public let authorAvatarURL: String?
        public let authorID: String
        public let authorName: String?
        public let body: [String: JSONAny]?
        public let completedAt: String?
        public let createdAt: String?
        public let decidedAt: String
        public let deletedAt: String?
        public let dueOn: String?
        public let endsAt: String?
        public let id: String
        public let listID: String?
        public let number: Int
        public let parentID: String?
        public let priority: Priority?
        public let projectID: String
        public let taskInListRepeat: Repeat?
        public let repeatAt: RepeatAt?
        public let repeatBy, repeatNextID: String?
        public let repeatOnDate: Bool?
        public let repeatOpensBy: String?
        public let repeatOpensOn: String?
        public let repeatRunAt: String?
        public let sortKey: String
        public let startsAt: String?
        public let startsOn: String?
        public let title: String
        public let updatedAt: String?
        public let voterIDS: [String]?
        public let voterNames: [String]?
        public let votes: Int?
        public let workspaceID: String?

        public enum CodingKeys: String, CodingKey {
            case assigneeID = "assignee_id"
            case assigneeIDS = "assignee_ids"
            case authorAvatarURL = "author_avatar_url"
            case authorID = "author_id"
            case authorName = "author_name"
            case body
            case completedAt = "completed_at"
            case createdAt = "created_at"
            case decidedAt = "decided_at"
            case deletedAt = "deleted_at"
            case dueOn = "due_on"
            case endsAt = "ends_at"
            case id
            case listID = "list_id"
            case number
            case parentID = "parent_id"
            case priority
            case projectID = "project_id"
            case taskInListRepeat = "repeat"
            case repeatAt = "repeat_at"
            case repeatBy = "repeat_by"
            case repeatNextID = "repeat_next_id"
            case repeatOnDate = "repeat_on_date"
            case repeatOpensBy = "repeat_opens_by"
            case repeatOpensOn = "repeat_opens_on"
            case repeatRunAt = "repeat_run_at"
            case sortKey = "sort_key"
            case startsAt = "starts_at"
            case startsOn = "starts_on"
            case title
            case updatedAt = "updated_at"
            case voterIDS = "voter_ids"
            case voterNames = "voter_names"
            case votes
            case workspaceID = "workspace_id"
        }

        public init(assigneeID: String?, assigneeIDS: [String], authorAvatarURL: String?, authorID: String, authorName: String?, body: [String: JSONAny]?, completedAt: String?, createdAt: String?, decidedAt: String, deletedAt: String?, dueOn: String?, endsAt: String?, id: String, listID: String?, number: Int, parentID: String?, priority: Priority?, projectID: String, taskInListRepeat: Repeat?, repeatAt: RepeatAt?, repeatBy: String?, repeatNextID: String?, repeatOnDate: Bool?, repeatOpensBy: String?, repeatOpensOn: String?, repeatRunAt: String?, sortKey: String, startsAt: String?, startsOn: String?, title: String, updatedAt: String?, voterIDS: [String]?, voterNames: [String]?, votes: Int?, workspaceID: String?) {
            self.assigneeID = assigneeID
            self.assigneeIDS = assigneeIDS
            self.authorAvatarURL = authorAvatarURL
            self.authorID = authorID
            self.authorName = authorName
            self.body = body
            self.completedAt = completedAt
            self.createdAt = createdAt
            self.decidedAt = decidedAt
            self.deletedAt = deletedAt
            self.dueOn = dueOn
            self.endsAt = endsAt
            self.id = id
            self.listID = listID
            self.number = number
            self.parentID = parentID
            self.priority = priority
            self.projectID = projectID
            self.taskInListRepeat = taskInListRepeat
            self.repeatAt = repeatAt
            self.repeatBy = repeatBy
            self.repeatNextID = repeatNextID
            self.repeatOnDate = repeatOnDate
            self.repeatOpensBy = repeatOpensBy
            self.repeatOpensOn = repeatOpensOn
            self.repeatRunAt = repeatRunAt
            self.sortKey = sortKey
            self.startsAt = startsAt
            self.startsOn = startsOn
            self.title = title
            self.updatedAt = updatedAt
            self.voterIDS = voterIDS
            self.voterNames = voterNames
            self.votes = votes
            self.workspaceID = workspaceID
        }
    }

    // MARK: - TaskList
    public struct TaskList: Codable, Sendable {
        public let agentID: String?
        public let authorID: String
        public let color: Color?
        public let createdAt: String
        public let deletedAt: String?
        public let finishes: Bool
        public let icon: Icon
        public let id: String
        public let intake: Bool?
        public let name: String
        public let narrow: Bool
        public let progress: Double?
        public let projectID: String
        public let sortKey: String
        public let updatedAt: String
        public let workspaceID: String

        public enum CodingKeys: String, CodingKey {
            case agentID = "agent_id"
            case authorID = "author_id"
            case color
            case createdAt = "created_at"
            case deletedAt = "deleted_at"
            case finishes, icon, id, intake, name, narrow, progress
            case projectID = "project_id"
            case sortKey = "sort_key"
            case updatedAt = "updated_at"
            case workspaceID = "workspace_id"
        }

        public init(agentID: String?, authorID: String, color: Color?, createdAt: String, deletedAt: String?, finishes: Bool, icon: Icon, id: String, intake: Bool?, name: String, narrow: Bool, progress: Double?, projectID: String, sortKey: String, updatedAt: String, workspaceID: String) {
            self.agentID = agentID
            self.authorID = authorID
            self.color = color
            self.createdAt = createdAt
            self.deletedAt = deletedAt
            self.finishes = finishes
            self.icon = icon
            self.id = id
            self.intake = intake
            self.name = name
            self.narrow = narrow
            self.progress = progress
            self.projectID = projectID
            self.sortKey = sortKey
            self.updatedAt = updatedAt
            self.workspaceID = workspaceID
        }
    }

    public enum Color: String, Codable, Sendable {
        case blue = "blue"
        case green = "green"
        case grey = "grey"
        case indigo = "indigo"
        case orange = "orange"
        case pink = "pink"
        case purple = "purple"
        case red = "red"
        case teal = "teal"
        case yellow = "yellow"
    }

    public enum Icon: String, Codable, Sendable {
        case backlog = "backlog"
        case doing = "doing"
        case done = "done"
        case iconOpen = "open"
        case review = "review"
        case started = "started"
        case stopped = "stopped"
    }

    // MARK: - TaskPage
    public struct TaskPage: Codable, Sendable {
        public let lists: [ListPage]?
        public let nextCursor: String?
        public let tasks: [TaskInProject]
        public let total, undated: Int?

        public enum CodingKeys: String, CodingKey {
            case lists
            case nextCursor = "next_cursor"
            case tasks, total, undated
        }

        public init(lists: [ListPage]?, nextCursor: String?, tasks: [TaskInProject], total: Int?, undated: Int?) {
            self.lists = lists
            self.nextCursor = nextCursor
            self.tasks = tasks
            self.total = total
            self.undated = undated
        }
    }

    // MARK: - TaskPrompt
    public struct TaskPrompt: Codable, Sendable {
        public let text: String

        public init(text: String) {
            self.text = text
        }
    }

    // MARK: - TaskRead
    public struct TaskRead: Codable, Sendable {
        public let comments: [CommentOnObject]?
        public let commentsEarlier: String?
        public let displays: [String: String]?
        public let feedback: Feedback?
        public let files: [String: String]?
        public let forge: Forge?
        public let fromHook: TaskFromHook?
        public let github: Github?
        public let pauses: [AgentPauseOnTask]?
        public let runs: [RunRow]?
        public let sizes: [String: Double]?
        public let spend: [SpendOnTask]?
        public let steps: [Step]?
        public let stopped: StoppedHere?
        public let stops: [AgentStopOnTask]?
        public let task: TaskInDetail
        public let time: [TimeOnObject]?
        public let waking: [TaskReadWaking]?
        public let workZone: String?
        public let working: [AgentStatus]?

        public enum CodingKeys: String, CodingKey {
            case comments
            case commentsEarlier = "comments_earlier"
            case displays, feedback, files, forge
            case fromHook = "from_hook"
            case github, pauses, runs, sizes, spend, steps, stopped, stops, task, time, waking
            case workZone = "work_zone"
            case working
        }

        public init(comments: [CommentOnObject]?, commentsEarlier: String?, displays: [String: String]?, feedback: Feedback?, files: [String: String]?, forge: Forge?, fromHook: TaskFromHook?, github: Github?, pauses: [AgentPauseOnTask]?, runs: [RunRow]?, sizes: [String: Double]?, spend: [SpendOnTask]?, steps: [Step]?, stopped: StoppedHere?, stops: [AgentStopOnTask]?, task: TaskInDetail, time: [TimeOnObject]?, waking: [TaskReadWaking]?, workZone: String?, working: [AgentStatus]?) {
            self.comments = comments
            self.commentsEarlier = commentsEarlier
            self.displays = displays
            self.feedback = feedback
            self.files = files
            self.forge = forge
            self.fromHook = fromHook
            self.github = github
            self.pauses = pauses
            self.runs = runs
            self.sizes = sizes
            self.spend = spend
            self.steps = steps
            self.stopped = stopped
            self.stops = stops
            self.task = task
            self.time = time
            self.waking = waking
            self.workZone = workZone
            self.working = working
        }
    }

    // MARK: - Feedback
    public struct Feedback: Codable, Sendable {
        public let email: String?

        public init(email: String?) {
            self.email = email
        }
    }

    // MARK: - Forge
    public struct Forge: Codable, Sendable {
        public let changes: [ChangeOnTask]

        public init(changes: [ChangeOnTask]) {
            self.changes = changes
        }
    }

    // MARK: - Github
    public struct Github: Codable, Sendable {
        public let issue: Issue?
        public let pulls: [PullOnTask]

        public init(issue: Issue?, pulls: [PullOnTask]) {
            self.issue = issue
            self.pulls = pulls
        }
    }

    // MARK: - Issue
    public struct Issue: Codable, Sendable {
        public let number: Int
        public let repoName, url: String

        public enum CodingKeys: String, CodingKey {
            case number
            case repoName = "repo_name"
            case url
        }

        public init(number: Int, repoName: String, url: String) {
            self.number = number
            self.repoName = repoName
            self.url = url
        }
    }

    // MARK: - TimeOnObject
    public struct TimeOnObject: Codable, Sendable {
        public let actorID: String
        public let actorName: String?
        public let id: String
        public let minutes: Int
        public let note: String?
        public let spentOn: String

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case actorName = "actor_name"
            case id, minutes, note
            case spentOn = "spent_on"
        }

        public init(actorID: String, actorName: String?, id: String, minutes: Int, note: String?, spentOn: String) {
            self.actorID = actorID
            self.actorName = actorName
            self.id = id
            self.minutes = minutes
            self.note = note
            self.spentOn = spentOn
        }
    }

    // MARK: - TaskReadWaking
    public struct TaskReadWaking: Codable, Sendable {
        public let agentID: String
        public let at: String

        public enum CodingKeys: String, CodingKey {
            case agentID = "agent_id"
            case at
        }

        public init(agentID: String, at: String) {
            self.agentID = agentID
            self.at = at
        }
    }

    // MARK: - TaskReminderSet
    public struct TaskReminderSet: Codable, Sendable {
        public let reminder: TaskReminder

        public init(reminder: TaskReminder) {
            self.reminder = reminder
        }
    }

    // MARK: - TaskRunNow
    public struct TaskRunNow: Codable, Sendable {
        public let nextRunAt: String?
        public let ok: Bool

        public enum CodingKeys: String, CodingKey {
            case nextRunAt = "next_run_at"
            case ok
        }

        public init(nextRunAt: String?, ok: Bool) {
            self.nextRunAt = nextRunAt
            self.ok = ok
        }
    }

    // MARK: - TaskTemplate
    public struct TaskTemplate: Codable, Sendable {
        public let authorID: String
        public let body: [String: JSONAny]?
        public let can: [String]
        public let id: String
        public let labels: [LabelOnTask]
        public let listID: String?
        public let number: Int
        public let priority: Priority?
        public let projectID: String
        public let subtasks: [TaskTemplatePart]
        public let templateAt, title: String

        public enum CodingKeys: String, CodingKey {
            case authorID = "author_id"
            case body, can, id, labels
            case listID = "list_id"
            case number, priority
            case projectID = "project_id"
            case subtasks
            case templateAt = "template_at"
            case title
        }

        public init(authorID: String, body: [String: JSONAny]?, can: [String], id: String, labels: [LabelOnTask], listID: String?, number: Int, priority: Priority?, projectID: String, subtasks: [TaskTemplatePart], templateAt: String, title: String) {
            self.authorID = authorID
            self.body = body
            self.can = can
            self.id = id
            self.labels = labels
            self.listID = listID
            self.number = number
            self.priority = priority
            self.projectID = projectID
            self.subtasks = subtasks
            self.templateAt = templateAt
            self.title = title
        }
    }

    // MARK: - TaskTemplatePart
    public struct TaskTemplatePart: Codable, Sendable {
        public let title: String

        public init(title: String) {
            self.title = title
        }
    }

    // MARK: - TaskTemplates
    public struct TaskTemplates: Codable, Sendable {
        public let templates: [TaskTemplate]

        public init(templates: [TaskTemplate]) {
            self.templates = templates
        }
    }

    // MARK: - TaskTryRun
    public struct TaskTryRun: Codable, Sendable {
        public let ok: Bool

        public init(ok: Bool) {
            self.ok = ok
        }
    }

    // MARK: - TaskVoted
    public struct TaskVoted: Codable, Sendable {
        public let task: TaskInProject?
        public let voterIDS: [String]
        public let voterNames: [String]
        public let votes: Int

        public enum CodingKeys: String, CodingKey {
            case task
            case voterIDS = "voter_ids"
            case voterNames = "voter_names"
            case votes
        }

        public init(task: TaskInProject?, voterIDS: [String], voterNames: [String], votes: Int) {
            self.task = task
            self.voterIDS = voterIDS
            self.voterNames = voterNames
            self.votes = votes
        }
    }

    // MARK: - TasksImported
    public struct TasksImported: Codable, Sendable {
        public let written: Int

        public init(written: Int) {
            self.written = written
        }
    }

    // MARK: - TemplateChanged
    public struct TemplateChanged: Codable, Sendable {
        public let ok: Bool
        public let templateAt: String?

        public enum CodingKeys: String, CodingKey {
            case ok
            case templateAt = "template_at"
        }

        public init(ok: Bool, templateAt: String?) {
            self.ok = ok
            self.templateAt = templateAt
        }
    }

    // MARK: - TimeLogEntry
    public struct TimeLogEntry: Codable, Sendable {
        public let actorID: String
        public let actorName: String?
        public let id: String
        public let minutes: Int
        public let note: String?
        public let spentOn: String
        public let taskID: String?
        public let taskNumber: Int?
        public let taskTitle: String?

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case actorName = "actor_name"
            case id, minutes, note
            case spentOn = "spent_on"
            case taskID = "task_id"
            case taskNumber = "task_number"
            case taskTitle = "task_title"
        }

        public init(actorID: String, actorName: String?, id: String, minutes: Int, note: String?, spentOn: String, taskID: String?, taskNumber: Int?, taskTitle: String?) {
            self.actorID = actorID
            self.actorName = actorName
            self.id = id
            self.minutes = minutes
            self.note = note
            self.spentOn = spentOn
            self.taskID = taskID
            self.taskNumber = taskNumber
            self.taskTitle = taskTitle
        }
    }

    // MARK: - TimeLogPage
    public struct TimeLogPage: Codable, Sendable {
        public let entries: [TimeLogEntry]
        public let minutes: Int?
        public let nextCursor: String?
        public let people: [TimeLogPerson]?

        public enum CodingKeys: String, CodingKey {
            case entries, minutes
            case nextCursor = "next_cursor"
            case people
        }

        public init(entries: [TimeLogEntry], minutes: Int?, nextCursor: String?, people: [TimeLogPerson]?) {
            self.entries = entries
            self.minutes = minutes
            self.nextCursor = nextCursor
            self.people = people
        }
    }

    // MARK: - TimeLogPerson
    public struct TimeLogPerson: Codable, Sendable {
        public let actorID: String
        public let actorName: String?
        public let minutes: Int

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case actorName = "actor_name"
            case minutes
        }

        public init(actorID: String, actorName: String?, minutes: Int) {
            self.actorID = actorID
            self.actorName = actorName
            self.minutes = minutes
        }
    }

    // MARK: - TokenMade
    public struct TokenMade: Codable, Sendable {
        public let token: String

        public init(token: String) {
            self.token = token
        }
    }

    // MARK: - TokenRow
    public struct TokenRow: Codable, Sendable {
        public let createdAt: String
        public let expiresAt: String?
        public let id: String
        public let lastUsedAt: String?
        public let name: String
        public let projectIDS: [String]?
        public let readOnly: Bool?
        public let revokedAt: String?

        public enum CodingKeys: String, CodingKey {
            case createdAt = "created_at"
            case expiresAt = "expires_at"
            case id
            case lastUsedAt = "last_used_at"
            case name
            case projectIDS = "project_ids"
            case readOnly = "read_only"
            case revokedAt = "revoked_at"
        }

        public init(createdAt: String, expiresAt: String?, id: String, lastUsedAt: String?, name: String, projectIDS: [String]?, readOnly: Bool?, revokedAt: String?) {
            self.createdAt = createdAt
            self.expiresAt = expiresAt
            self.id = id
            self.lastUsedAt = lastUsedAt
            self.name = name
            self.projectIDS = projectIDS
            self.readOnly = readOnly
            self.revokedAt = revokedAt
        }
    }

    // MARK: - TokensClass
    public struct TokensClass: Codable, Sendable {
        public let tokens: [TokenRow]

        public init(tokens: [TokenRow]) {
            self.tokens = tokens
        }
    }

    // MARK: - TuffImport
    public struct TuffImport: Codable, Sendable {
        public let createdAt: String
        public let done: Int
        public let error, finishedAt: String?
        public let id: String
        public let invited, of: Int
        public let preview: TuffPreview?
        public let report: [String: Int]
        public let state: TuffImportState

        public enum CodingKeys: String, CodingKey {
            case createdAt = "created_at"
            case done, error
            case finishedAt = "finished_at"
            case id, invited, of, preview, report, state
        }

        public init(createdAt: String, done: Int, error: String?, finishedAt: String?, id: String, invited: Int, of: Int, preview: TuffPreview?, report: [String: Int], state: TuffImportState) {
            self.createdAt = createdAt
            self.done = done
            self.error = error
            self.finishedAt = finishedAt
            self.id = id
            self.invited = invited
            self.of = of
            self.preview = preview
            self.report = report
            self.state = state
        }
    }

    // MARK: - TuffPreview
    public struct TuffPreview: Codable, Sendable {
        public let absent: [Absent]
        public let channels: Int
        public let exportedAt, from, fromSlug: String
        public let leftBehind: [String: Int]
        public let matched: Int
        public let partial: Bool
        public let projects: [TuffPreviewProject]
        public let unmatched: Int

        public enum CodingKeys: String, CodingKey {
            case absent, channels
            case exportedAt = "exported_at"
            case from
            case fromSlug = "from_slug"
            case leftBehind = "left_behind"
            case matched, partial, projects, unmatched
        }

        public init(absent: [Absent], channels: Int, exportedAt: String, from: String, fromSlug: String, leftBehind: [String: Int], matched: Int, partial: Bool, projects: [TuffPreviewProject], unmatched: Int) {
            self.absent = absent
            self.channels = channels
            self.exportedAt = exportedAt
            self.from = from
            self.fromSlug = fromSlug
            self.leftBehind = leftBehind
            self.matched = matched
            self.partial = partial
            self.projects = projects
            self.unmatched = unmatched
        }
    }

    // MARK: - Absent
    public struct Absent: Codable, Sendable {
        public let email, name: String
        public let projects: [String]

        public init(email: String, name: String, projects: [String]) {
            self.email = email
            self.name = name
            self.projects = projects
        }
    }

    // MARK: - TuffPreviewProject
    public struct TuffPreviewProject: Codable, Sendable {
        public let docs, events: Int
        public let exists: Bool
        public let messages: Int
        public let name: String
        public let people: [ProjectPerson]
        public let posts: Int
        public let ref, slug: String
        public let tasks: Int

        public init(docs: Int, events: Int, exists: Bool, messages: Int, name: String, people: [ProjectPerson], posts: Int, ref: String, slug: String, tasks: Int) {
            self.docs = docs
            self.events = events
            self.exists = exists
            self.messages = messages
            self.name = name
            self.people = people
            self.posts = posts
            self.ref = ref
            self.slug = slug
            self.tasks = tasks
        }
    }

    // MARK: - ProjectPerson
    public struct ProjectPerson: Codable, Sendable {
        public let email, name: String
        public let rights: [String]

        public init(email: String, name: String, rights: [String]) {
            self.email = email
            self.name = name
            self.rights = rights
        }
    }

    public enum TuffImportState: String, Codable, Sendable {
        case done = "done"
        case failed = "failed"
        case running = "running"
        case waiting = "waiting"
    }

    // MARK: - TuffImports
    public struct TuffImports: Codable, Sendable {
        public let imports: [TuffImport]

        public init(imports: [TuffImport]) {
            self.imports = imports
        }
    }

    // MARK: - TuffInvited
    public struct TuffInvited: Codable, Sendable {
        public let invited, notSent, skipped: Int

        public enum CodingKeys: String, CodingKey {
            case invited
            case notSent = "not_sent"
            case skipped
        }

        public init(invited: Int, notSent: Int, skipped: Int) {
            self.invited = invited
            self.notSent = notSent
            self.skipped = skipped
        }
    }

    // MARK: - TwoFactor
    public struct TwoFactor: Codable, Sendable {
        public let enabled: Bool
        public let proof: Proof?
        public let recoveryLeft: Int?

        public enum CodingKeys: String, CodingKey {
            case enabled, proof
            case recoveryLeft = "recovery_left"
        }

        public init(enabled: Bool, proof: Proof?, recoveryLeft: Int?) {
            self.enabled = enabled
            self.proof = proof
            self.recoveryLeft = recoveryLeft
        }
    }

    public enum Proof: String, Codable, Sendable {
        case email = "email"
        case password = "password"
    }

    // MARK: - TwoFactorBegun
    public struct TwoFactorBegun: Codable, Sendable {
        public let secret, url: String

        public init(secret: String, url: String) {
            self.secret = secret
            self.url = url
        }
    }

    // MARK: - UnconfirmedAnswered
    public struct UnconfirmedAnswered: Codable, Sendable {
        public let accessToken: String?
        public let actorID: String?
        public let answer: Answer
        public let expiresIn: Int?
        public let ok: Bool
        public let refreshToken: String?
        public let workspaceID: String?

        public enum CodingKeys: String, CodingKey {
            case accessToken = "access_token"
            case actorID = "actor_id"
            case answer
            case expiresIn = "expires_in"
            case ok
            case refreshToken = "refresh_token"
            case workspaceID = "workspace_id"
        }

        public init(accessToken: String?, actorID: String?, answer: Answer, expiresIn: Int?, ok: Bool, refreshToken: String?, workspaceID: String?) {
            self.accessToken = accessToken
            self.actorID = actorID
            self.answer = answer
            self.expiresIn = expiresIn
            self.ok = ok
            self.refreshToken = refreshToken
            self.workspaceID = workspaceID
        }
    }

    public enum Answer: String, Codable, Sendable {
        case answerLeft = "left"
        case joined = "joined"
    }

    // MARK: - UnconfirmedWorkspaces
    public struct UnconfirmedWorkspaces: Codable, Sendable {
        public let waiting: [Waiting]

        public init(waiting: [Waiting]) {
            self.waiting = waiting
        }
    }

    // MARK: - Waiting
    public struct Waiting: Codable, Sendable {
        public let id: String
        public let name: String
        public let role: Role

        public init(id: String, name: String, role: Role) {
            self.id = id
            self.name = name
            self.role = role
        }
    }

    // MARK: - User
    public struct User: Codable, Sendable {
        public let actorID: String
        public let createdAt: String
        public let email: String
        public let emailVerifiedAt: String?
        public let totpEnabled: Bool
        public let updatedAt: String

        public enum CodingKeys: String, CodingKey {
            case actorID = "actor_id"
            case createdAt = "created_at"
            case email
            case emailVerifiedAt = "email_verified_at"
            case totpEnabled = "totp_enabled"
            case updatedAt = "updated_at"
        }

        public init(actorID: String, createdAt: String, email: String, emailVerifiedAt: String?, totpEnabled: Bool, updatedAt: String) {
            self.actorID = actorID
            self.createdAt = createdAt
            self.email = email
            self.emailVerifiedAt = emailVerifiedAt
            self.totpEnabled = totpEnabled
            self.updatedAt = updatedAt
        }
    }

    // MARK: - Verified
    public struct Verified: Codable, Sendable {
        public let accessToken: String?
        public let actorID: String?
        public let approved, changed: Bool?
        public let choosePassword: String?
        public let confirmed: Bool?
        public let email: String?
        public let expiresIn: Int?
        public let refreshToken: String?
        public let workspaceID: String?

        public enum CodingKeys: String, CodingKey {
            case accessToken = "access_token"
            case actorID = "actor_id"
            case approved, changed
            case choosePassword = "choose_password"
            case confirmed, email
            case expiresIn = "expires_in"
            case refreshToken = "refresh_token"
            case workspaceID = "workspace_id"
        }

        public init(accessToken: String?, actorID: String?, approved: Bool?, changed: Bool?, choosePassword: String?, confirmed: Bool?, email: String?, expiresIn: Int?, refreshToken: String?, workspaceID: String?) {
            self.accessToken = accessToken
            self.actorID = actorID
            self.approved = approved
            self.changed = changed
            self.choosePassword = choosePassword
            self.confirmed = confirmed
            self.email = email
            self.expiresIn = expiresIn
            self.refreshToken = refreshToken
            self.workspaceID = workspaceID
        }
    }

    // MARK: - WaitingInvitations
    public struct WaitingInvitations: Codable, Sendable {
        public let invitations: [Invitation]

        public init(invitations: [Invitation]) {
            self.invitations = invitations
        }
    }

    // MARK: - Invitation
    public struct Invitation: Codable, Sendable {
        public let host: String?
        public let id: String
        public let workspaceName: String

        public enum CodingKeys: String, CodingKey {
            case host, id
            case workspaceName = "workspace_name"
        }

        public init(host: String?, id: String, workspaceName: String) {
            self.host = host
            self.id = id
            self.workspaceName = workspaceName
        }
    }

    // MARK: - WayIn
    public struct WayIn: Codable, Sendable {
        public let createdAt: String
        public let email: String?
        public let id: String
        public let provider: Provider

        public enum CodingKeys: String, CodingKey {
            case createdAt = "created_at"
            case email, id, provider
        }

        public init(createdAt: String, email: String?, id: String, provider: Provider) {
            self.createdAt = createdAt
            self.email = email
            self.id = id
            self.provider = provider
        }
    }

    public enum Provider: String, Codable, Sendable {
        case apple = "apple"
        case github = "github"
        case google = "google"
        case oidc = "oidc"
    }

    // MARK: - WayInAdded
    public struct WayInAdded: Codable, Sendable {
        public let email: String?
        public let provider: Provider

        public init(email: String?, provider: Provider) {
            self.email = email
            self.provider = provider
        }
    }

    // MARK: - WayInStart
    public struct WayInStart: Codable, Sendable {
        public let url: String

        public init(url: String) {
            self.url = url
        }
    }

    // MARK: - WaysIn
    public struct WaysIn: Codable, Sendable {
        public let asks: WaysInAsks
        public let offered: [Provider]
        public let oidcName: String?
        public let password: Bool
        public let ways: [WayIn]

        public enum CodingKeys: String, CodingKey {
            case asks, offered
            case oidcName = "oidc_name"
            case password, ways
        }

        public init(asks: WaysInAsks, offered: [Provider], oidcName: String?, password: Bool, ways: [WayIn]) {
            self.asks = asks
            self.offered = offered
            self.oidcName = oidcName
            self.password = password
            self.ways = ways
        }
    }

    public enum WaysInAsks: String, Codable, Sendable {
        case email = "email"
        case password = "password"
        case passwordAndCode = "password_and_code"
    }

    // MARK: - WebhookChanged
    public struct WebhookChanged: Codable, Sendable {
        public let ok: Bool
        public let secret: String?

        public init(ok: Bool, secret: String?) {
            self.ok = ok
            self.secret = secret
        }
    }

    // MARK: - WebhookMade
    public struct WebhookMade: Codable, Sendable {
        public let id: String
        public let secret: String

        public init(id: String, secret: String) {
            self.id = id
            self.secret = secret
        }
    }

    // MARK: - WebhookRow
    public struct WebhookRow: Codable, Sendable {
        public let authorizationSet: Bool?
        public let createdAt: String
        public let enabled: Bool
        public let events: [String]
        public let id: String
        public let lastAt: String?
        public let lastStatus: Int?
        public let stoppedAt: String?
        public let url: String

        public enum CodingKeys: String, CodingKey {
            case authorizationSet = "authorization_set"
            case createdAt = "created_at"
            case enabled, events, id
            case lastAt = "last_at"
            case lastStatus = "last_status"
            case stoppedAt = "stopped_at"
            case url
        }

        public init(authorizationSet: Bool?, createdAt: String, enabled: Bool, events: [String], id: String, lastAt: String?, lastStatus: Int?, stoppedAt: String?, url: String) {
            self.authorizationSet = authorizationSet
            self.createdAt = createdAt
            self.enabled = enabled
            self.events = events
            self.id = id
            self.lastAt = lastAt
            self.lastStatus = lastStatus
            self.stoppedAt = stoppedAt
            self.url = url
        }
    }

    // MARK: - Webhooks
    public struct Webhooks: Codable, Sendable {
        public let webhooks: [WebhookRow]

        public init(webhooks: [WebhookRow]) {
            self.webhooks = webhooks
        }
    }

    // MARK: - WorkspaceClass
    public struct WorkspaceClass: Codable, Sendable {
        public let createdAt: String
        public let deletedAt: String?
        public let id: String
        public let limits: [String: JSONAny]
        public let name: String
        public let plan: String
        public let settings: WorkspaceSettings
        public let slug: String
        public let updatedAt: String
        public let workspaceID: String

        public enum CodingKeys: String, CodingKey {
            case createdAt = "created_at"
            case deletedAt = "deleted_at"
            case id, limits, name, plan, settings, slug
            case updatedAt = "updated_at"
            case workspaceID = "workspace_id"
        }

        public init(createdAt: String, deletedAt: String?, id: String, limits: [String: JSONAny], name: String, plan: String, settings: WorkspaceSettings, slug: String, updatedAt: String, workspaceID: String) {
            self.createdAt = createdAt
            self.deletedAt = deletedAt
            self.id = id
            self.limits = limits
            self.name = name
            self.plan = plan
            self.settings = settings
            self.slug = slug
            self.updatedAt = updatedAt
            self.workspaceID = workspaceID
        }
    }

    // MARK: - WorkspaceSettings
    public struct WorkspaceSettings: Codable, Sendable {
        public let editOthersContent: EditOthersContent?
        public let whoCreatesProjects, whoInvitesPeople, whoSeesMembers: Who?

        public enum CodingKeys: String, CodingKey {
            case editOthersContent = "edit_others_content"
            case whoCreatesProjects = "who_creates_projects"
            case whoInvitesPeople = "who_invites_people"
            case whoSeesMembers = "who_sees_members"
        }

        public init(editOthersContent: EditOthersContent?, whoCreatesProjects: Who?, whoInvitesPeople: Who?, whoSeesMembers: Who?) {
            self.editOthersContent = editOthersContent
            self.whoCreatesProjects = whoCreatesProjects
            self.whoInvitesPeople = whoInvitesPeople
            self.whoSeesMembers = whoSeesMembers
        }
    }

    // MARK: - WorkspaceAddress
    public struct WorkspaceAddress: Codable, Sendable {
        public let free: Bool
        public let slug: String
        public let suggestion: String?

        public init(free: Bool, slug: String, suggestion: String?) {
            self.free = free
            self.slug = slug
            self.suggestion = suggestion
        }
    }

    // MARK: - WorkspaceErasing
    public struct WorkspaceErasing: Codable, Sendable {
        public let agents: Int
        public let asks, name: String
        public let paid: Bool
        public let people, projects: Int

        public init(agents: Int, asks: String, name: String, paid: Bool, people: Int, projects: Int) {
            self.agents = agents
            self.asks = asks
            self.name = name
            self.paid = paid
            self.people = people
            self.projects = projects
        }
    }

    // MARK: - WorkspaceExport
    public struct WorkspaceExport: Codable, Sendable {
        public let counts: [String: Double]
        public let createdAt: String
        public let error, expiresAt, finishedAt: String?
        public let id: String
        public let leftOut: [ExportLeftOut]
        public let size: Double?
        public let state: WorkspaceExportState

        public enum CodingKeys: String, CodingKey {
            case counts
            case createdAt = "created_at"
            case error
            case expiresAt = "expires_at"
            case finishedAt = "finished_at"
            case id
            case leftOut = "left_out"
            case size, state
        }

        public init(counts: [String: Double], createdAt: String, error: String?, expiresAt: String?, finishedAt: String?, id: String, leftOut: [ExportLeftOut], size: Double?, state: WorkspaceExportState) {
            self.counts = counts
            self.createdAt = createdAt
            self.error = error
            self.expiresAt = expiresAt
            self.finishedAt = finishedAt
            self.id = id
            self.leftOut = leftOut
            self.size = size
            self.state = state
        }
    }

    public enum WorkspaceExportState: String, Codable, Sendable {
        case expired = "expired"
        case failed = "failed"
        case ready = "ready"
        case running = "running"
    }

    // MARK: - WorkspaceExportFacts
    public struct WorkspaceExportFacts: Codable, Sendable {
        public let asks: WorkspaceExportFactsAsks
        public let people, projects: Int

        public init(asks: WorkspaceExportFactsAsks, people: Int, projects: Int) {
            self.asks = asks
            self.people = people
            self.projects = projects
        }
    }

    public enum WorkspaceExportFactsAsks: String, Codable, Sendable {
        case code = "code"
        case email = "email"
        case password = "password"
        case passwordAndCode = "password_and_code"
    }

    // MARK: - WorkspaceExportLink
    public struct WorkspaceExportLink: Codable, Sendable {
        public let expiresIn: Int
        public let url: String

        public enum CodingKeys: String, CodingKey {
            case expiresIn = "expires_in"
            case url
        }

        public init(expiresIn: Int, url: String) {
            self.expiresIn = expiresIn
            self.url = url
        }
    }

    // MARK: - WorkspaceExports
    public struct WorkspaceExports: Codable, Sendable {
        public let exports: [WorkspaceExport]

        public init(exports: [WorkspaceExport]) {
            self.exports = exports
        }
    }

    // MARK: - WorkspaceImport
    public struct WorkspaceImport: Codable, Sendable {
        public let createdAt: String
        public let error, finishedAt: String?
        public let id: String
        public let progress: [String: ImportProgress]
        public let source: WorkspaceImportSource
        public let state: WorkspaceImportState
        public let teams: [ImportTeam]

        public enum CodingKeys: String, CodingKey {
            case createdAt = "created_at"
            case error
            case finishedAt = "finished_at"
            case id, progress, source, state, teams
        }

        public init(createdAt: String, error: String?, finishedAt: String?, id: String, progress: [String: ImportProgress], source: WorkspaceImportSource, state: WorkspaceImportState, teams: [ImportTeam]) {
            self.createdAt = createdAt
            self.error = error
            self.finishedAt = finishedAt
            self.id = id
            self.progress = progress
            self.source = source
            self.state = state
            self.teams = teams
        }
    }

    public enum WorkspaceImportSource: String, Codable, Sendable {
        case asana = "asana"
        case jira = "jira"
        case linear = "linear"
    }

    // MARK: - WorkspaceImports
    public struct WorkspaceImports: Codable, Sendable {
        public let imports: [WorkspaceImport]

        public init(imports: [WorkspaceImport]) {
            self.imports = imports
        }
    }

    // MARK: - WorkspaceInList
    public struct WorkspaceInList: Codable, Sendable {
        public let iconURL: String?
        public let id: String
        public let markIcon: String?
        public let markTint: Int?
        public let name: String
        public let plan: String?
        public let role, slug: String
        public let unread: Bool?

        public enum CodingKeys: String, CodingKey {
            case iconURL = "icon_url"
            case id
            case markIcon = "mark_icon"
            case markTint = "mark_tint"
            case name, plan, role, slug, unread
        }

        public init(iconURL: String?, id: String, markIcon: String?, markTint: Int?, name: String, plan: String?, role: String, slug: String, unread: Bool?) {
            self.iconURL = iconURL
            self.id = id
            self.markIcon = markIcon
            self.markTint = markTint
            self.name = name
            self.plan = plan
            self.role = role
            self.slug = slug
            self.unread = unread
        }
    }

    // MARK: - WorkspaceList
    public struct WorkspaceList: Codable, Sendable {
        public let current: String?
        public let workspaces: [WorkspaceInList]

        public init(current: String?, workspaces: [WorkspaceInList]) {
            self.current = current
            self.workspaces = workspaces
        }
    }

    // MARK: - WorkspaceMade
    public struct WorkspaceMade: Codable, Sendable {
        public let accessToken: String
        public let actorID: String
        public let expiresIn: Int
        public let refreshToken, slug: String
        public let workspaceID: String

        public enum CodingKeys: String, CodingKey {
            case accessToken = "access_token"
            case actorID = "actor_id"
            case expiresIn = "expires_in"
            case refreshToken = "refresh_token"
            case slug
            case workspaceID = "workspace_id"
        }

        public init(accessToken: String, actorID: String, expiresIn: Int, refreshToken: String, slug: String, workspaceID: String) {
            self.accessToken = accessToken
            self.actorID = actorID
            self.expiresIn = expiresIn
            self.refreshToken = refreshToken
            self.slug = slug
            self.workspaceID = workspaceID
        }
    }

    // MARK: - Encode/decode helpers

    public final class JSONNull: Codable, Hashable, Sendable {

        public static func == (lhs: JSONNull, rhs: JSONNull) -> Bool {
            return true
        }

        public var hashValue: Int {
            return 0
        }

        public func hash(into hasher: inout Hasher) {
            // No-op
        }

        public init() {}

        public required init(from decoder: Decoder) throws {
            let container = try decoder.singleValueContainer()
            if !container.decodeNil() {
                throw DecodingError.typeMismatch(JSONNull.self, DecodingError.Context(codingPath: decoder.codingPath, debugDescription: "Wrong type for JSONNull"))
            }
        }

        public func encode(to encoder: Encoder) throws {
            var container = encoder.singleValueContainer()
            try container.encodeNil()
        }
    }

    final class JSONCodingKey: CodingKey, Sendable {
        let key: String

        required init?(intValue: Int) {
            return nil
        }

        required init?(stringValue: String) {
            key = stringValue
        }

        var intValue: Int? {
            return nil
        }

        var stringValue: String {
            return key
        }
    }

    public final class JSONAny: Codable, @unchecked Sendable {

        public let value: Any

        static func decodingError(forCodingPath codingPath: [CodingKey]) -> DecodingError {
            let context = DecodingError.Context(codingPath: codingPath, debugDescription: "Cannot decode JSONAny")
            return DecodingError.typeMismatch(JSONAny.self, context)
        }

        static func encodingError(forValue value: Any, codingPath: [CodingKey]) -> EncodingError {
            let context = EncodingError.Context(codingPath: codingPath, debugDescription: "Cannot encode JSONAny")
            return EncodingError.invalidValue(value, context)
        }

        static func decode(from container: SingleValueDecodingContainer) throws -> Any {
            if let value = try? container.decode(Bool.self) {
                return value
            }
            if let value = try? container.decode(Int64.self) {
                return value
            }
            if let value = try? container.decode(Double.self) {
                return value
            }
            if let value = try? container.decode(String.self) {
                return value
            }
            if container.decodeNil() {
                return JSONNull()
            }
            throw decodingError(forCodingPath: container.codingPath)
        }

        static func decode(from container: inout UnkeyedDecodingContainer) throws -> Any {
            if let value = try? container.decode(Bool.self) {
                return value
            }
            if let value = try? container.decode(Int64.self) {
                return value
            }
            if let value = try? container.decode(Double.self) {
                return value
            }
            if let value = try? container.decode(String.self) {
                return value
            }
            if let value = try? container.decodeNil() {
                if value {
                    return JSONNull()
                }
            }
            if var container = try? container.nestedUnkeyedContainer() {
                return try decodeArray(from: &container)
            }
            if var container = try? container.nestedContainer(keyedBy: JSONCodingKey.self) {
                return try decodeDictionary(from: &container)
            }
            throw decodingError(forCodingPath: container.codingPath)
        }

        static func decode(from container: inout KeyedDecodingContainer<JSONCodingKey>, forKey key: JSONCodingKey) throws -> Any {
            if let value = try? container.decode(Bool.self, forKey: key) {
                return value
            }
            if let value = try? container.decode(Int64.self, forKey: key) {
                return value
            }
            if let value = try? container.decode(Double.self, forKey: key) {
                return value
            }
            if let value = try? container.decode(String.self, forKey: key) {
                return value
            }
            if let value = try? container.decodeNil(forKey: key) {
                if value {
                    return JSONNull()
                }
            }
            if var container = try? container.nestedUnkeyedContainer(forKey: key) {
                return try decodeArray(from: &container)
            }
            if var container = try? container.nestedContainer(keyedBy: JSONCodingKey.self, forKey: key) {
                return try decodeDictionary(from: &container)
            }
            throw decodingError(forCodingPath: container.codingPath)
        }

        static func decodeArray(from container: inout UnkeyedDecodingContainer) throws -> [Any] {
            var arr: [Any] = []
            while !container.isAtEnd {
                let value = try decode(from: &container)
                arr.append(value)
            }
            return arr
        }

        static func decodeDictionary(from container: inout KeyedDecodingContainer<JSONCodingKey>) throws -> [String: Any] {
            var dict = [String: Any]()
            for key in container.allKeys {
                let value = try decode(from: &container, forKey: key)
                dict[key.stringValue] = value
            }
            return dict
        }

        static func encode(to container: inout UnkeyedEncodingContainer, array: [Any]) throws {
            for value in array {
                if let value = value as? Bool {
                    try container.encode(value)
                } else if let value = value as? Int64 {
                    try container.encode(value)
                } else if let value = value as? Double {
                    try container.encode(value)
                } else if let value = value as? String {
                    try container.encode(value)
                } else if value is JSONNull {
                    try container.encodeNil()
                } else if let value = value as? [Any] {
                    var container = container.nestedUnkeyedContainer()
                    try encode(to: &container, array: value)
                } else if let value = value as? [String: Any] {
                    var container = container.nestedContainer(keyedBy: JSONCodingKey.self)
                    try encode(to: &container, dictionary: value)
                } else {
                    throw encodingError(forValue: value, codingPath: container.codingPath)
                }
            }
        }

        static func encode(to container: inout KeyedEncodingContainer<JSONCodingKey>, dictionary: [String: Any]) throws {
            for (key, value) in dictionary {
                let key = JSONCodingKey(stringValue: key)!
                if let value = value as? Bool {
                    try container.encode(value, forKey: key)
                } else if let value = value as? Int64 {
                    try container.encode(value, forKey: key)
                } else if let value = value as? Double {
                    try container.encode(value, forKey: key)
                } else if let value = value as? String {
                    try container.encode(value, forKey: key)
                } else if value is JSONNull {
                    try container.encodeNil(forKey: key)
                } else if let value = value as? [Any] {
                    var container = container.nestedUnkeyedContainer(forKey: key)
                    try encode(to: &container, array: value)
                } else if let value = value as? [String: Any] {
                    var container = container.nestedContainer(keyedBy: JSONCodingKey.self, forKey: key)
                    try encode(to: &container, dictionary: value)
                } else {
                    throw encodingError(forValue: value, codingPath: container.codingPath)
                }
            }
        }

        static func encode(to container: inout SingleValueEncodingContainer, value: Any) throws {
            if let value = value as? Bool {
                try container.encode(value)
            } else if let value = value as? Int64 {
                try container.encode(value)
            } else if let value = value as? Double {
                try container.encode(value)
            } else if let value = value as? String {
                try container.encode(value)
            } else if value is JSONNull {
                try container.encodeNil()
            } else {
                throw encodingError(forValue: value, codingPath: container.codingPath)
            }
        }

        public required init(from decoder: Decoder) throws {
            if var arrayContainer = try? decoder.unkeyedContainer() {
                self.value = try JSONAny.decodeArray(from: &arrayContainer)
            } else if var container = try? decoder.container(keyedBy: JSONCodingKey.self) {
                self.value = try JSONAny.decodeDictionary(from: &container)
            } else {
                let container = try decoder.singleValueContainer()
                self.value = try JSONAny.decode(from: container)
            }
        }

        public func encode(to encoder: Encoder) throws {
            if let arr = self.value as? [Any] {
                var container = encoder.unkeyedContainer()
                try JSONAny.encode(to: &container, array: arr)
            } else if let dict = self.value as? [String: Any] {
                var container = encoder.container(keyedBy: JSONCodingKey.self)
                try JSONAny.encode(to: &container, dictionary: dict)
            } else {
                var container = encoder.singleValueContainer()
                try JSONAny.encode(to: &container, value: self.value)
            }
        }
    }
}

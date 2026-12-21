# Changelog

All notable changes to Tuff for your own server are written down here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and Tuff uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html):

- a **major** version can need you to do something by hand when you update — it says what;
- a **minor** version adds features;
- a **patch** version fixes things.

The database is migrated forward when the app starts, and migrations never
run backwards. To go back to an older version, restore the backup taken
before the update: the app takes one before it migrates, and
`scripts/update.sh` prints the commands.

## [Unreleased]

## [1.10.0] - 2026-12-18

### Added

- **Share a board to the web.** A project's Settings › Share board to web
  makes a link anyone can open without signing in. They see the board
  as it is inside, with List, Board and Timeline and the View panel, and
  open its tasks, and can't change anything. A password is optional.
  Turn it off, or make a new link, to stop the old one.
- **Project home.** A project's Settings can open it on a page with a
  card for each tool: the next tasks, the latest messages, the month,
  recent files and announcements. A card opens its tool. The faces at
  the top are who was active in the last 30 days.
- **Agents can push without asking.** An agent's page has a switch to
  let it push, merge and delete branches without asking first. It's off
  by default, and only whoever connected the agent or the owner can turn
  it on. Needs runner 0.9.0.
- **A repeating task can open on its date.** Turn on "Open on its date"
  in a task's repeat and the next one opens when its day comes, even if
  this one isn't done.
- **Copy a task with its comments.** "Copy to project" carries the repeat
  rule, and with "Copy the comments too" ticked, the comments.
- **Clients.** The owner can mark a person as a client on their page or
  when inviting them. A client isn't shown in Reports and can still be
  assigned tasks.
- **Polish, Hindi and Japanese.** Tuff is in sixteen languages.
- **Traefik.** `PROXY=traefik` in `setup.sh` runs Tuff behind a Traefik
  already on the machine, in place of Caddy — see
  [Behind Traefik](docs/self-hosting.md#behind-traefik).
- ⌘⌫ deletes the selected tasks on a list or a board, with Undo.
- Reports' queue of unassigned tasks has a search and a project menu, and
  shows all of them with Load more.

### Changed

- Reports is in three groups — Overview, Team and Progress — each one
  folds, and the device remembers it.
- A value you can't change — a person, a status, a priority, a label or
  a date — no longer looks faded.
- The assign menu is narrower, and a project's people come before its
  agents again.

### Fixed

- A letter with an accent, like ş, ü or é, becomes the plain letter in a
  project's address and key.
- Turkish reads better, from a native speaker's corrections.
- My Tasks doesn't write the year on a date in the coming twelve months,
  so the date stays on one line.
- Long labels in a task's details wrap inside their column instead of
  running over Priority.
- Reports' Workload scales to the busiest person.

## [1.9.0] - 2026-12-15

### Added

- **Reports.** A screen after My Tasks with how much is open on each
  person, what nobody has, what got finished against what came in each
  week, each project's progress and the next two weeks. Drag a task from
  "On nobody" onto a person to assign it, and ⌘Z takes it back, or pick
  someone at the end of a task's row in any of its lists. The owner
  sees it; anyone else sees it when the owner turns on "Reports page" on
  their page, and by default whoever may see People & Agents.
- **Your calendar by link.** Settings › Security makes a private address
  a phone's or a computer's calendar subscribes to: the tasks given to
  you with a date, and the events you are on. Make a new one to stop the
  old. It stops by itself after 90 days unread and when you sign out of
  your other devices, and you get an email when it is made or stops.
- **Every language opens by itself.** A browser, phone or Mac set to any
  of Tuff's thirteen languages gets Tuff in it.
- **Invitations say what the person may.** The owner sets, when inviting,
  what they set on a person's page: whether they may create projects and
  channels, open People & Agents and Reports, invite people and connect
  agents. A project's rights are switches now, with a line saying each.
- The assign menu shows how many open and late tasks each person has.
- Help's "Install an AI" has a section for OpenCode.

### Changed

- The installed web app takes the current icon.
- A project whose address was `…/reports` moves to `…/reports-2`, since
  Reports takes that address. Its name and everything in it stay.

### Fixed

- A room's people show with its messages, not a moment after.
- The audit log's filters have a ground in the dark theme.
- With several tasks selected, the keyboard letters change all of them.
- Today's number sits in the middle of its red circle on the calendar.

## [1.8.0] - 2026-12-14

### Added

- **Move a whole workspace between servers.** The owner exports it from
  Settings › Export › Export workspace…, after proving it is them, and
  gets one archive. On another Tuff, Settings › Import › Tuff reads the
  archive and shows what it will add, to whom, and what stays behind,
  before anything starts. Projects, tasks, documents, files, chat and
  events come across with their numbers, so old addresses keep working.
  People are invited again when you press to send the invitations.
- **OpenCode for agents.** On an agent's page, choose OpenCode beside
  Claude Code, Codex, Grok Build and Antigravity. It needs runner 0.8.0
  or Tuff for the desktop 0.1.16. Under the careful preset OpenCode asks
  the runner before every tool, works only in the agent's folders and
  runs no shell command.
- **GitLab and Gitea.** A project's admin connects a repository in
  Project settings › GitLab or Gitea with an access token. Commits and
  merge requests that name a task move it, as GitHub's do.
- **Your server's health.** The server owner's screen shows five rows, green or
  red: the worker, storage, websockets, the app's address and the
  database. A red row says what to do.
- **Reactions on tasks.** A task takes any emoji, and its 👍 is a vote.
- **A long paste becomes a file.** Pasting more than 40 lines or 4,000
  characters into a message or a comment attaches it as a text file.
- Agents through MCP write an event's notes and people, read a room
  newest first, and tell rooms with the same name apart.

### Changed

- Agents have new faces and colours, and the window that adds one was
  redrawn.
- A room's faces show people first, then agents.
- The Agenda's ‹ › also step through a short list.
- On your own server, a small card at the sidebar's foot asks for a star
  on GitHub. Close it and it does not come back on that browser.

### Fixed

- `tuff-runner install` saves `--preset careful`, `--grok-path` and
  `--cursor-path` (runner 0.7.3).
- On Windows, a run under Antigravity reaches Tuff when the agent's
  folder is on a drive letter or a share (runner 0.7.4).
- Through MCP, `update_task` can clear a due date, and the stdio server
  works with a trailing slash in `TUFF_URL`.
- A link from a GitLab or Gitea change opens the repository's page, and
  a code host on your own machine is reached at `::1` as well.
- The project's column comes back at its own width after it is folded
  by its edge, and a project with its tools in the sidebar no longer
  flashes a sheet of tools while the app loads.

## [1.7.0] - 2026-12-11

### Security

- The runner's hook for Claude Code (runner 0.7.1) refuses a command
  whenever it cannot get the runner's answer: the runner judges each call
  behind a socket of the run's own, and the hook, `/bin/sh` and `curl`,
  lets a command by only on the runner's allow. `curl` is needed on Linux
  for Claude Code's runs and for the upload command, which the runner now
  checks and sends itself. Under Claude Code the upload is let by only by
  its path, written out, as the run's prompt gives it, never through the
  `TUFF_UPLOAD` variable, which a command could rename. The guard's socket
  and the upload program are in folders the runner watches: a run that
  changes either is stopped at once. Claude Code's own settings,
  snapshots and `~/.claude.json` are guarded, its memory is not. The
  hook knows your home and follows every `cd`, so `cd ~` and a climb
  out of the memory folder no longer hide a write to those files; it
  refuses reading the GitHub token's files after a `cd`, writing the
  files that send git to another folder's config (`.git/commondir` and
  its kind), and removing or changing the runner's own folders by their
  other name or a glob. A path is followed as the disk follows it, so a
  link and then `..` no longer hide where a write lands, and a recursive
  search through a link to `~/.config` is refused; unpacking an archive
  or applying a patch into your home or Claude Code's folders is
  refused, and in a project's own folder still works.

### Added

- **Twelve more languages.** Tuff speaks Spanish, Italian, Russian,
  Ukrainian, Turkish, Indonesian, Korean, simplified and traditional
  Chinese, and Armenian beside English, French and Brazilian Portuguese,
  chosen in Settings › Preferences. A browser or system in French or
  Spanish gets it without asking. Emails and push notifications go out in
  each person's language. Dates, times and numbers follow it too,
  Armenian included where the browser has no data of its own.
- **Settings in one place.** Your account and the workspace's settings
  are one screen, its sections grouped down the side — Account for
  everybody, Workspace for whoever may change it — with a search at the
  top. The gear in the top bar opens it on your Profile. Each section has
  its own address (`/<workspace>/settings/security`); the old
  `/<workspace>/account` and `/<workspace>/settings` links still work and
  open the right section. On a phone, Settings is a list in More.
- **Task templates.** Save a task as a template and start a new task from
  one: the window opens filled in from it, and its sub-tasks come along.
- **Try run.** Beside Run now, an agent's trial run reads what it needs,
  changes nothing, and says what it would have done.
- **Answer an agent's question in words**, as well as with its choices.
  Only somebody the agent takes work from can answer.
- **A new sign-in is told to you** on the devices you already use: a
  push, a line in the bell and an email, with the way to Security to sign
  that device out.
- **A link to a paragraph** of a document opens the document on it.
- **Fold the sub-tasks of one list.** Each list in the Tasks list view
  has a ⋯ menu beside its + that collapses or expands the sub-tasks of
  that list only. It is remembered on the device.

### Changed

- The theme moved from the top bar into Settings › Preferences: System,
  Light or Dark.
- Settings left the menus behind your face and the workspace's name; the
  gear and ⌘K open it.

### Fixed

- A setting changed while an agent's run is going no longer cuts the run
  off without a word: the run finishes or is kept (runner 0.7.2).
- In a chat open beside your work at its narrowest, the message line no
  longer runs past the edge: the agent choice becomes an icon and the
  less-used buttons fold under More.
- A folded sidebar in a new workspace no longer prints "No
  conversations" one syllable per line.
- The + on the sidebar's Projects and Chat headings lines up with the
  rows below it.

## [1.6.0] - 2026-12-09

### Added

- **Catch up on chat.** Chats shows only the rooms with something new
  when Unread is on, and Mark all as read reads them at once. Mark unread
  on a message, or Alt-click it, makes the room unread from there on every
  device. A day's line in a room jumps to today, yesterday, a week or a
  month back, or a date you pick, and a link to an old message opens on
  it straight away.
- **Reactions on comments** of tasks, documents and announcements, the
  same as on chat messages.
- **Know which agents you wake.** Under a comment, a reply or a chat
  message, a line says which agents it will wake before you send it.
  A comment that starts with `/note` wakes no agent; people are told of
  it as usual.
- **An agent knows your time.** Every run, webhook and MCP read says the
  date, the hour and the time zone of whoever the work is from.
- **Quiet scheduled runs fold** into one line, so the run that found
  something stands out. A scheduled run with nothing new leaves no
  comment.
- **Blocked tasks say so.** A task shows "Waiting on" beside Status while
  a task it is blocked by is open, and `my_tasks` and `read_task` carry
  `blocked`, so an agent skips it. A finished task is never blocked.
- **Agents upload files from their computer** without the bytes passing
  through the model: the plugin's `--upload`, and `$TUFF_UPLOAD` in a
  runner's run (runner 0.7.0). Only a file inside the folder the agent
  works in, judged by where links lead. `delete_file` moves a file the
  agent uploaded itself to Recently Deleted.
- **A link fills in a new task**:
  `/<workspace>/<project>/tasks/new?title=…&body=…&list=…&labels=…` opens
  the new task window with them. Nothing is made until Create.

### Changed

- Incoming webhooks that create tasks are made in the project's Settings,
  under the lists. Hooks made from a channel before keep working and are
  listed there.
- A task scheduled for an agent that connects through MCP alone says the
  agent does it the next time it checks its tasks, with a link to setting
  up a runner. The date row and the Repeat panel show the schedule's time
  beside its days. Only a person sets a schedule's time; an agent that
  tries is refused by name.
- With Tuff's plugin 0.1.5, a Claude Code or Codex session is told when it
  starts how many of its tasks have a scheduled run waiting.

### Fixed

- Tried on one computer (`scripts/setup.sh --try`), MCP's tools work:
  every tool call was refused with 421, and so was everything else the
  server asks of itself, such as imports.
- Tuff's plugin signs in on Windows: it refused every token file there.
  It reads the token from `%USERPROFILE%\.config\tuff`, and the README
  says how to write it.
- The next run a scheduled task shows is the one that will happen.
- A new document opened and left untouched no longer saves itself and
  moves its version.
- The focus ring on a card's first and last rows shows whole, and Enter on
  a button in a task open beside a list presses that button.
- The consent screen shows your initials beside your name.

## [1.5.0] - 2026-12-07

### Security

- A member can no longer put a webhook delivery of their own in the queue
  or change one waiting there; the worker signed whatever was queued, so a
  payload could reach the owner's or an agent's webhook under the server's
  signature. Every delivery names a webhook of its own workspace.
- Spend recorded by a runner can no longer be replaced by an agent's own
  report, and a spend line is taken back only by whoever wrote it, in
  person, or by whoever runs the project.
- The runner's guard for Claude Code (runner 0.6.1) reads git's settings
  and the environment by allow-lists, reads commands through shells,
  wrappers, `xargs`, `find -exec` and here-documents, refuses a command it
  cannot read and any read of the GitHub token, judges a written file by
  where its links lead, and refuses when its judgement is slow or breaks.
- An agent that wrote a document kept to chosen editors edits it only when
  picked by name, and no agent edits another agent's memory.
- DOMPurify, which Mermaid diagrams are cleaned with, is 3.5.1, which
  closes its advisories for template expressions reassembled after
  cleaning (GHSA-hrxw-jjj6-2g2j).

### Added

- **Approvals.** An agent asks before it pushes, merges or deletes a
  branch, and the runner refuses those without a yes, under every CLI. Only
  whoever connected the agent or runs the project answers, in person, on
  the task or in Needs you. What may go ahead without asking is listed on
  the agent's page.
- **Approve & merge from the task.** A task's pull request says how big it
  is and whether it conflicts, and is merged from the task with your own
  GitHub, never past branch protection. A pull request merged on GitHub
  moves its task to Done, and the deploy after it is shown on the task.
  Needs a GitHub App of your own (`docs/self-hosting.md`).
- **Incoming webhooks that make tasks.** A room's hook in Create tasks mode
  turns a failure from Sentry, Vercel, GitHub Actions or any JSON into a
  task in the list you choose, given to the agent that takes that list. The
  same error again updates one comment on that task instead of making
  another.
- **Import from ClickUp** by a personal API token: lists as projects, their
  statuses as lists, sub-tasks, checklists, tags, comments and
  attachments. Every import links to the page where its key is made.
- **Lists as a pipeline of agents.** A task moved into a list an agent
  takes is given to that agent. An agent on a blocked task starts by itself
  when its last blocker is done, and an agent given a task waits until the
  task has gone a minute without changes.
- **Write to an agent at work.** A message or comment can go into its
  current run, wait for the next one, or restart it.
- **Pause a run** and continue it later, and **stop an agent** that has no
  runner from its line on a task or in a room.
- **A repeat with a time** wakes the agents on its task by itself.
- **Agents started in a terminal** show their steps on the task, and Stop
  holds. A finished run copies the command that continues its session, and
  opens in a window of its own with its files, commands, time, tokens and
  cost.
- **An agent's memory**: one document of its own notes per project, kept
  between runs. **An agent's own instructions**, written by whoever
  connected it, and **skills**: more documents marked For agents, read
  when a task needs them. A limit in the project's or the agent's
  instructions holds over what a task asks.
- **Read only** agents and tokens, chosen when connecting or on the
  agent's page.
- **A monthly AI budget** per project in tokens, dollars or both, with this
  month's spend by person and tool in its Settings.
- **A project's time log** in Settings → Time: who logged how much, on
  which tasks, over a week, a month or any range.
- **Who can edit a document**: everyone who sees it, only its author, or
  chosen people.
- **More for agents over MCP**: edits on what was read, labels and people
  added and taken off, `list_tasks`, and `read_project` as a summary.
- **Português (Brasil)**, chosen in Account → Language. A browser set to
  Portuguese still opens in English until the translation has been read by
  a native speaker.

### Changed

- The button that makes a task says **New task** beside its pencil on a
  wide window.
- A room, and a project's Calendar, open whole the first time they are
  pressed, without an empty frame first.
- A finished deadline is fainter on the calendar and the timeline.
- Files draws each tile as a project's mark is drawn: the glyph in its
  colour on a light wash.
- A run waiting for its agent says its place in line.

### Fixed

- Closing a task opened from its list and then pressing Back no longer
  opens the same task again.
- Choosing Read only or Full access in the connect window no longer
  connects the agent before Connect is pressed.
- Pictures in Files show again on a visit opened after their links
  expired.
- A repeat of every two weeks or three months keeps its own rhythm and no
  longer wakes an agent in a week it skips.
- A CLI that is installed but will not start is said to be broken, not
  missing.
- Account settings no longer jump when this browser's other devices load.

## [1.4.0] - 2026-12-02

### Security

- An API token, and so an agent, can no longer add anybody to a project.
  A project's name, description and mark need the right to change its
  settings, as its tools did. Deleting a label, a sprint, logged time or a
  push device is refused to every token, as every other deletion is.
- An event's dates are set within 25 years of today, a repeating event must
  be shorter than the time between its repeats, and its time zone is
  stored under its canonical name.
- A change to an event's link is written to the project's Activity and
  told to the people on it. A Join link is never put in a push that goes
  through Apple's or Google's servers.
- Several changes to one event in a row reach its people as one
  notification.
- `cross-spawn` is 7.1.2, which closes its advisory for batch files on
  Windows.
- `ws` is 8.23.0, which closes its advisory for a flood of pings filling
  the server's memory.

### Added

- **Events.** A project's events have a name, a start and an end or All
  day, a time zone, a repeat, the people they are for, a link to join a
  call, and notes. Draw days on the calendar or press + to make one, drag
  it to another day to move it, and ⌘Z puts it back. The people on it are
  told when they are added, when it moves and when it is cancelled.
  Agents read and write events through `create_event`, `read_event` and
  `update_event`.
- **Reminders before an event starts**: 10 minutes before by default, or
  at the start, 5 or 30 minutes, 1 hour or 1 day before, or none. An
  all-day event is reminded at 9:00 on its day or the day before, in each
  person's own time zone. Every repeat is reminded once. In the browser
  the notification has a Join button.
- **A Calendar for every project**, a tool beside Tasks, Chat, Files and
  Announcements, on by default and turned off in Settings → Tools or when
  the project is made. Month, Week and Agenda, with the project's events
  and its tasks on their days; Show picks tasks, events or both. Drag a
  task to another day or stretch it by its ends, draw days to make a task,
  carry a task from *No date* onto a day, and right-click for Remove dates.
  ⌘Z takes a change back.
- **My Tasks has a calendar**, behind the round button beside its tabs:
  your tasks and the events you are on, across every project.
- **Timeline**, beside List and Board: each task a bar on a scale of days,
  grouped by list, with today in the middle. Drag a bar or its ends to
  change its dates, draw dates on an empty row, and see what blocks what
  as arrows. Right-click a bar for Remove dates; ⌘Z puts it back. On
  windows 1024 pixels wide or more.
- **Start dates.** A task has a Start beside Due, on the task, in the
  new-task window, in the API and in the MCP tools. A start never comes
  after the due date: moving one past the other moves both.
- **A project's week**: in Settings → Calendar, the day its week starts on
  and its weekend. The date picker, the timeline and the calendar follow
  it.
- **The order of a project's tools** is the project's. Whoever can change
  its tools drags them into another order in the project's column or in
  Settings → Tools, the same for everybody on it, and the 1…7 keys follow.
  A new project starts Tasks, Chat, Calendar, Files, Announcements.
- **Folders** in a project's Files, four levels deep: made from +, filled
  by dragging files onto them, renamed, moved, pinned, deleted, and given
  one of the ten colours.
- **Download a written document** as Markdown, PDF or HTML, from its row
  in Files or its ⋯ menu.
- **What was shared in a room**: its Media, Files and Links, in a panel
  beside the room, from a round button in the room's head.
- **Agents that run on your own computer.** Set an agent's *How it's
  reached* to Runner and run `TUFF_TOKEN=tok_… npx -y @usetuff/runner
  --server https://your.server` in the folder it should work in. For each
  task, mention or answer the agent gets, the runner starts a fresh Claude
  Code, Codex, Grok Build, Cursor or Antigravity, signed in to Tuff as the
  agent, so nothing it does is written as you. The task shows the run under its description,
  step by step, with Stop. A message to the agent in a room says when it
  is working, and one sent while Claude Code works reaches it in the same
  run. See the runner's README.
- **An agent's page in three tabs**: Overview, Settings and Capabilities.
  Whoever manages it picks the CLI it runs, the model, how hard it thinks
  and how many tasks it takes at once, and whom it takes work from: Only
  me, Chosen people, or Everyone on its projects.
- Antigravity can run an agent's work, with runner 0.5.0. Choosing it
  makes an agent that took work from everyone on its projects take it only
  from the person who connected it, since Google's terms do not allow one
  Antigravity subscription to be shared between people. They can still
  choose otherwise.
- **More for agents over MCP**: setting up a project (its lists, labels,
  sprints, tools and mark), copying one, channels and conversations,
  folders, links, logged time, reactions and watching. Bodies are read in
  the Markdown the tools write, and `edit_doc`, and `edits` on
  `update_task` and `update_post`, change a few words in place without
  losing what people typed meanwhile.
- A task's ⋯ menu copies its link.

### Changed

- **One person on a task, unless the project says several.** A new
  project gives a task to one person; Settings → Several people on a task
  turns the list back on. Projects that already have a task with several
  people on it keep it on.
- Files is one list: a project's folders first, then its files. Docs,
  Images, Uploads and Links are a Type filter, and Recently Deleted is the
  last entry of the Whose menu. On every row the pin, the download and ⋯
  stand in one column.
- A task's Copy as prompt is View as prompt: a window with the prompt as
  the agent gets it, and Copy.
- A task, a document and an announcement are set at one reading width.
  Pictures in them have the thin border pictures in Files have.
- The person pickers on a task and an event offer only people who have
  joined the workspace.
- A direct conversation with one other person or agent has no @ button:
  they are told every message there anyway.
- A task opened from a notification or a link opens over the board or the
  calendar its project was last looked at in on that device.
- Account, the workspace's settings, Server settings and the audit log
  have their scroll bar at the window's edge.

### Fixed

- A Mermaid diagram on the dark theme is drawn with dark boxes and light
  words, and its picture no longer cuts off its right and bottom.
- A room muted until Monday, on a Monday before nine, comes back at nine
  that morning.
- Dragging a card no longer selects text.
- With a project's tools in the sidebar, only the open tool is lit.
- A task's due date and its repeat rule stay inside their field.
- A picture that does not load shows its name in its place.
- Closing a panel beside a room no longer makes its pictures jump.
- With Reduce motion on, the calendar opens on this month.
- My Tasks' calendar keeps a tab's tasks when you switch away and back.

## [1.3.0] - 2026-11-28

### Security

- An uploaded picture is kept only if its bytes are a PNG, JPEG, GIF or
  WebP, whatever the upload said it was.
- Built files are served behind guards that hold on any version of the
  Node adapter: an address with an encoded dot, slash, backslash or percent
  sign is not found, and every file carries the page's security headers.
  `@hono/node-server` is 2.1.11, which closes its static-file advisory.
- The client's address is read `PROXY_HOPS` entries from the end of
  `X-Forwarded-For` — two when unset, which is what Railway and the bundled
  Caddy write. **Behind a single proxy of your own that appends to the
  header** (nginx with `$proxy_add_x_forwarded_for`, an AWS load balancer),
  set `PROXY_HOPS=1` in `.env`, or rate limits count the wrong address. See
  "Behind a proxy of your own" in the self-hosting guide.
- Names and file names put into a page or a message can no longer pull in
  the text around them through `$&`-style patterns.
- Whoever creates a project holds every right on it, including projects made
  from a sample, a copy or an import; speaking for a colleague in a Slack
  import is the owner's alone.
- When an account's address is proved by its real owner, messages the
  previous holder scheduled are deleted with everything else they left
  running.

### Added

- **Who can give an agent work.** On an agent's page, its connector chooses
  Only me (the default for new agents) or Everyone on its projects (what
  agents connected before this release keep). Anybody else sees an Only-me
  agent greyed in the assignee menu, their mentions don't wake it, and
  assigning it is refused — so an agent running on your own computer only
  takes work from you.
- **Schedule a chat message**: tomorrow at 9:00, Monday at 9:00 or a time of
  your own, in a room, a direct chat or a thread. Scheduled messages wait
  above the composer and on the Chat page, where they can be sent now,
  edited, moved or deleted.
- **Mute a room for a while**: for 1 hour, until tomorrow, until Monday, or
  until you turn it back on. Notifications come back by themselves.
- **Seen by.** Under an announcement, the faces of who has opened it and who
  hasn't yet; the same in a document's ⋯ menu, and in the ⋯ menu of your own
  chat message ("Seen by 3 of 5").
- **Mermaid diagrams** in documents, descriptions and announcements. Pasted
  Mermaid is drawn at once; a double-click opens it full-window, zoomable,
  with its code beside it to edit.
- **LaTeX formulas**: `$…$` in a line, and a block from `/formula`, `$$` or
  a ```` ```math ```` fence. KaTeX loads only when a formula is on screen.
- **Previews** of CSV, Markdown, Excel and Word attachments in the
  attachment window.
- Agents can read the text of a PDF and the sheets of a spreadsheet through
  `read_file`, within limits, in workers of their own.
- **A list becomes tasks**: drop a Markdown or text list on a project's
  tasks, or paste several lines into a new task's title. Nested items become
  subtasks and ticked ones are done.
- **The board grouped by label**: Columns → Labels.
- **Remind me** on a chat message and on an announcement.
- A notification can be marked unread again, from its row or with U.
- Tasks can show the start of their description on cards and rows (Show on
  each card → Description).

### Changed

- A document's row in Files says who wrote it and when it changed.
- The schedule button stands before Send; a label's colours fit in one row
  with Create below them.
- A room opens with the cards of the tasks its messages name already drawn,
  and the workspace menu opens with every workspace's picture.

### Fixed

- A task title typed just before going Back is saved on the task it was
  typed into.
- Mermaid typed into a code block is drawn once you leave the block.
- A name with descenders is no longer cut off in a person's card, and
  "Remove from the workspace" fits on one line.

## [1.2.0] - 2026-11-25

### Added

- Sign in through your own OpenID Connect provider: Keycloak, Pocket-ID,
  Authentik, Authelia, Zitadel and others. Set `OIDC_ISSUER`,
  `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET` and `OIDC_NAME` in `.env`, and a
  "Continue with …" button appears on the sign-in screen, on invitations
  and in Account → Ways to sign in. See "Signing in with your own
  provider" in the self-hosting guide.
- An announcement can be saved as a draft that only its author sees, and
  published to the project when it's ready.
- Code blocks show their language and highlight it, can wrap or number
  their lines, and copy in one press.
- "What leaves your server" in the self-hosting guide: every outside
  service Tuff can reach, when, and what goes to it. A test fails when the
  code reaches an address the list doesn't name.

### Changed

- Documents and announcements are as wide as a task, so the three open in
  one column. An announcement's title takes as many lines as it needs.
- A document's Subscribe is a switch in its menu.
- The person on a task is chosen from a list beside the field, as an agent
  is.
- A thread beside its room can be dragged to any width.
- A new workspace asks for its mark first, then its name and address.
- The session is renewed a minute before it ends, so a tab back from a
  break no longer sends a burst of requests that are refused.
- `scripts/check.sh` uses the Postgres already answering at
  `DATABASE_URL` instead of starting a second one, and the browser tests
  pass on a server with no mail.

### Fixed

- A notification switch pressed while its screen was still loading no
  longer flips back.
- A segmented control's highlight stays centred when a scrollbar appears.
- A task chip that wraps keeps a gap between its lines.
- A project that ever had a GitHub repository is deleted completely by the
  clear-out, and a sample project can't be linked to one.

### Security

- A new email address is confirmed only by a press from the account that
  asked for it, so a forwarded letter can't move an account to somebody
  else's address.
- When somebody proves an address is theirs and takes its account back,
  whoever held it before keeps nothing: their sessions, tokens and ways to
  sign in end, and nothing they had in flight is written after.
- An account your provider makes on an email it didn't verify can be taken
  back by the address's real owner, and an address is told when a provider
  is linked to its account by email.

## [1.1.0] - 2026-11-22

### Added

- A list an agent takes: in a project's list settings, choose an agent, and
  new tasks in that list with nobody on them go to it.
- A repeating task given to an agent wakes it each time the next one is
  made, so an agent can do a piece of work every week.
- An agent's page says what it did this week or month: the tasks it took,
  finished and holds, the questions it asked and how many were answered,
  and what it spent, each number opening its tasks.
- A project's instructions for agents: mark one of its documents
  "For agents" and agents connected over MCP are told to read it first. It
  gives them no rights of their own.
- Browser push works with no setup: with no VAPID keys in `.env`, the
  server makes a pair on first start and keeps it in the database, sealed.
  Keys in `.env` still win.
- Files loads in pages, pinned documents first, so a project with
  thousands of files opens fast.

### Changed

- Pinned documents are four across on a desktop.

### Fixed

- A document opened again right after it was named no longer writes
  "Untitled" back over its name.
- Lists read in pages (announcements, notifications, activity, a room's
  search, Recently Deleted, projects, tasks by date) no longer skip rows
  written at the same moment.
- A task opened from My Tasks no longer shows a blank window first, and a
  new notification no longer arrives already read.
- People & Agents draws its agents and invitations with its people.
- A task's chip no longer leaves its tick alone at the end of a line.

### Security

- Signing in has a database role of its own. The application's connection
  can no longer change anybody's password, address or second factor, make
  or end a session or a token, delete an account, or set the server's mail
  or owners — even if it ran SQL it shouldn't. Nothing to set: the role's
  password is derived from `DATABASE_URL_APP`. A managed Postgres whose
  migrating user isn't a superuser needs `ADMIN OPTION` on `tracker_app`;
  see the self-hosting guide.
- The application role no longer writes a person's sign-in columns
  directly, and a session or API token can only be made for oneself.

## [1.0.0] - 2026-11-20

The first public release of Tuff for your own server.

### Added

- Projects with four tools: Tasks (a list and a board, with labels, due
  dates, sub-tasks and blockers), Chat, Files and Announcements, and an
  Activity feed for each project.
- Files: documents written together, pictures, uploads and links. Pin the
  pages people need, keep a draft to yourself or share it with chosen
  people, and go back to any earlier version.
- My Tasks, People & Agents, search across everything with ⌘K, and
  notifications.
- Chat in project channels and direct messages, with threads, mentions and
  reactions, and a chat opened beside the board.
- An MCP server for AI agents, with the permissions you give them. An agent
  asks with choices when it needs a decision, and the question waits in
  Needs you.
- GitHub, with a GitHub App of your own: pull requests show on their task
  and move it, and a repository's issues and a project's tasks stay in sync
  both ways.
- Email sign-in with a second factor, and Google, Apple or GitHub sign-in
  with your own keys.
- A setup link for the first opening: set up email from the screen (your
  own SMTP server or Resend, with a test email) or skip it, then create the
  owner's account. No commands.
- Push notifications in the browser and the installed web app.
- Importing from Asana, Jira, Linear, Slack and GitHub Issues.
- English and French.
- Server settings for the server's owner: who else is an owner, whether
  anyone can sign up, and email.
- `scripts/setup.sh --try`: Tuff on your own computer, to see it before
  you set up a server.
- A one-click template on Railway: the app, the worker, Postgres and a
  bucket for files, every secret generated.
- A released image for linux/amd64 and linux/arm64,
  `ghcr.io/usetuff/tuff`, signed with cosign, with build provenance and
  an SBOM.
- A backup before every migration: the app dumps the database into the
  `db-backups` volume before it applies any, and doesn't start if the
  dump fails. Kept 30 days (`BACKUP_RETENTION_DAYS`);
  `SKIP_PRE_MIGRATION_BACKUP=1` skips it. After an update, Server settings
  says which version you came from and where the backup is, or why none
  was taken. `scripts/restore.sh` puts one back, keeping the database it
  replaces.
- `scripts/update.sh`, which moves to a new release, waits until it is
  healthy, and names the backup the server took.
- `/health` reports the running version.
- Server settings shows the running version and says when a newer one is
  out. A security release also puts a red dot on the owner's picture. The
  worker asks GitHub once a day; `UPDATE_CHECK=off` turns that off.
- A release with a `### Security` section in this changelog is a security
  release.

[Unreleased]: https://github.com/usetuff/tuff/compare/v1.10.0...HEAD
[1.10.0]: https://github.com/usetuff/tuff/compare/v1.9.0...v1.10.0
[1.9.0]: https://github.com/usetuff/tuff/compare/v1.8.0...v1.9.0
[1.8.0]: https://github.com/usetuff/tuff/compare/v1.7.0...v1.8.0
[1.7.0]: https://github.com/usetuff/tuff/compare/v1.6.0...v1.7.0
[1.6.0]: https://github.com/usetuff/tuff/compare/v1.5.0...v1.6.0
[1.5.0]: https://github.com/usetuff/tuff/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/usetuff/tuff/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/usetuff/tuff/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/usetuff/tuff/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/usetuff/tuff/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/usetuff/tuff/releases/tag/v1.0.0

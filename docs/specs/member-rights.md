# What one person may start

The owner asked for it plainly: clear settings, on the member, for who may
make projects and who may make channels.

## What was there

- **Projects** — a workspace switch, `who_creates_projects`: members, or the
  owner alone. It answers for everybody at once.
- **Channels** — `channel.create`, a right on each project, given to whoever
  joins and taken away one project at a time in that project's settings.

Neither could say "not her" or "only him", which is what an owner with one
new hire and one trusted lead is asking. To keep somebody from opening
channels meant finding every project they were on.

## What it is now

Two words on the membership, set on the person's page under **May start**:

- **Projects.** Null until the owner says something: then the switch
  decides, as before. On or off is the owner's word about this person and
  wins over the switch in both directions — a workspace where only the
  owner makes projects can still have the one lead who does.
- **Channels.** On by default. Off is a ceiling over every project the
  person is on: no project's rights reopen it. On leaves each project to
  decide, which is the finer control and stays where it was. Off also
  keeps them from opening channels outside projects.

And three more, under **People**, asked for the same way — "whether a member
sees the Members page and whether they may invite others", looked for on
the person and not in the workspace's settings:

- **Members page.** Whether they may open Members — the roster and each
  person's page with their weeks and hours. Null
  follows the workspace's switch, `who_sees_members`; on or off wins over it
  either way. Off is the screen only: they still pick anybody as an
  assignee or for a project.
- **Invite people.** Whether they may bring somebody in from outside. Null
  follows `who_invites_people`; on or off wins over it either way, so a
  workspace where only the owner invites can still have the one office
  manager who does.

- **Reports page.** Whether they may open Reports — everybody's open and
  late work across the projects they are on. Asked for by us on 14 December 2026, beside Members page, so the owner can
  give one without the other: a lead who should see what is late everywhere
  without every colleague's weeks and hours, or the other way round. Null
  follows who may see the Members screen until the owner says otherwise:
  the word about Members page when there is one, or else the switch,
  `who_sees_members` — what Reports followed before it had a word of its
  own, so nobody's answer changed the day it shipped. On or off wins over
  it either way. An agent is connected with it said no, as its other words
  are, and never opens Reports whatever its row says.

All three are shaped as Projects is, because each has one workspace-wide
default to override.

The two are not shaped the same because the things under them are not:
projects have one workspace-wide default to override, and channels have a
per-project answer to cap. "On" for channels does not grant anything a
project took away — a person page that could would be a second place to
decide one project's rights.

The toggles show the answer, not the stored value: Projects reads lit when
the switch lets them, before the owner has said anything. Pressing it
writes the word down.

## Who and where

- Only the owner, through `people.role`; never on yourself, never on an
  owner — an owner always may.
- Direct conversations are not channels and are not affected: talking to
  one person is not dividing a project's chat.
- Decided in `can()`, from flags `auth_context` returns with the role, so
  every path — web, MCP, `/api/me`'s `can` — answers the same.
- `PATCH /api/people/:id { may_create_projects?, may_create_channels?,
  may_see_members?, may_see_reports?, may_invite_people? }`, logged as
  `people.rights` with what was said; the roster answers each person's
  `sees_members`, `sees_reports` and `invites_people` as it answers
  `creates_projects`. The stored words themselves (`may_*`, true, false
  or null) go only to the owner, who says them: anybody else reads the
  answers, and not that somebody was singled out. An agent's answers are
  worked out as an agent's, so the roster never says an agent sees what
  its token is refused. `docs/api.md`.
- The id in the address is compared as an id, any case: the owner's own
  in capitals is still themselves, and refused, and the update says so
  again in its own `where`.
- Reports is `reports.read` in `can()`: the owner always, never an agent
  and never a token made for some projects, as `members.read`.

## Client

One more row under **People**, asked for by us on 17 December
2026: whether this person is a client the team works for.
It is not a right and has no workspace default — off until the owner says
otherwise — and nothing they may do changes with it: it leaves them out of
the people in Reports. Said by the owner as the rest are, `client` on
`PATCH /api/people/:id`, logged as `people.rights`; the roster says it to
everybody, and People & Agents marks them *Client*.

## Said on the invitation

Asked for by us on 15 December 2026: everything the person's page
lets the owner say about one person, said already in **Invite people**, so
somebody arrives as the owner meant and is not set right a minute after
they joined. It is the argument the project rights on an invitation were
made on: arriving able to do something and being cut down
later leaves a window exactly long enough to use.

- **What.** The same six words, on the invitation: `may_create_projects`,
  `may_create_channels`, `may_see_members`, `may_see_reports`,
  `may_invite_people`, `may_connect_agents` — columns on `invite`
  (migration 499) — and whether they are a client, `client`, true or
  nothing (migration 507). Null on every one means "the workspace's default",
  which is what the person would get with nothing said: null on the four
  that follow a switch, and the column's own default — channels on,
  agents off — on the two that do not.
- **Landing.** Every way an invitation becomes a membership goes through
  `accept_invite` — a new account, Join pressed while signed in, Join on
  No workspaces, a workspace's own domain — and it writes them onto the
  membership it makes. Somebody already in the workspace keeps what was
  said about them: the invitation makes no membership, so it changes none.
  Sending an invitation again copies them, as it copies the projects and
  their rights.
- **Who.** Whoever may say them on the person's page: `people.role` in
  `can()`, the owner's, so never an agent, a token or a tool. Anybody else
  naming one of them is **refused** (`403`), not quietly ignored — the
  person's page refuses a member's change outright, and an invitation that
  dropped part of what it was asked to carry would make somebody who is
  not what the inviter thinks, the fault `rights` without a project is
  refused for. Null is saying nothing and is taken from anybody. The
  database asks again: a row with any of them said is written only by the
  workspace's owner (`invite_words_are_the_owners`). Sending one again
  asks the same of whoever sends it.
- **Never an agent.** Invitations are for people: an agent is connected,
  not invited, and its words are all no from the moment it
  is.
- **The window.** The owner sees two more groups under the project's
  permissions, **Can create** and **People**, drawn as the person's page
  draws them — a row each, what it is, a line saying what it means, and
  the switch — with the same component. They start where the workspace's
  switches would put a new member, so leaving them alone stores null; only
  a switch that differs from that default is sent, so one pressed and
  pressed back still follows the workspace.
  Anybody else who invites sees the window as it was. The project rights
  move to the same rows, one group shown once a project is ticked.

**A link carries them too.** An invitation with no address is a link, and
whoever it is forwarded to joins with what it says — the Members screen,
Reports, inviting, connecting agents. That is the owner's choice, the same
as project rights carried on a link today, and was accepted as such at the
review.

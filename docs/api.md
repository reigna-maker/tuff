# API

The contract. Copied into client repositories — one document for everyone,
because copies drifting apart means clients drifting apart.

REST is the only way in. Web, MCP and native clients use these endpoints and
no others: a second path is a second permission model, and the second one is
always the one with the hole in it.

## Version

`x-api-version` on every request. A client ahead of the server is refused with
`api_too_new` rather than allowed to write against a contract that has moved.

## Who decides

One function, `can(action, { role, settings, inProject, rights, isAuthor,
viaMcp })`. Role, project membership, the workspace switches and the list of
permissions held on that project meet there and nowhere else.

### Two roles, and a list of permissions on a project

Owner and member. There is no third kind of person. Whether somebody may do
a thing in a project is a named permission on their membership of it, set by
whoever runs that project.

| Right | What it allows |
| --- | --- |
| `task.create` | make tasks and lists here — and events (`event.create`) |
| `task.delete` | delete a task, not only their own — and somebody else's document, upload or link in Docs (`file.delete`), and somebody else's event (`event.delete`) |
| `channel.create` | make a channel in this project's chat |
| `channel.delete` | delete a channel |
| `edit.any` | change what somebody else wrote here |
| `manage` | run it: archive and delete the project, switch its tools, log hours for other people, and set everybody else's permissions |

`manage` carries the other five: whoever runs a project is not asked to give
themselves permission to make a task in it.

Being added to a project grants `task.create` and `channel.create`. Reading
is not on the list: being on a project is how you read it, and there is no
narrower way to be on one. Writing your own and editing your own need no
permission either — they are what being on a project is. Deleting your own
task needs none; deleting somebody else's is `task.delete`, the same shape
as `content.edit.own` and `content.edit.any`.

Each of the four `task.*`/`channel.*` rights is also an action by the same
name, so an endpoint asks `can('task.create', …)` and gets the one answer.
`file.delete` is one more action granted by `task.delete` (and `manage`, and
the owner): deleting somebody else's row in Docs. Your own needs none.
`file.share` is who a written document is for — publishing a draft and
choosing its people: its author, and whoever may edit somebody else's
document (`content.edit.any`); never an agent, never through a token.
`list.agent` is naming the agent that takes a list's new tasks: whoever
holds `task.create` there, in person — never an agent, never through a
token.
`agent.stop` is stopping an agent's work on one thing — a run's Stop, and
Stop for an agent without a runner: whoever `agent.give` lets give it work
there, a person in a session of their own — never an agent, never a token,
never GitHub or an import acting as somebody. Whether they may write on the
thing is the endpoint's other question.
`agent.give` is giving an agent work — assigning it, waking it with a
mention, a reply or a direct message, naming it on a list, putting it on a
copy: `can('agent.give', { takesWorkFrom, itsConnectorsOwn })`. An agent
that takes work from everyone on its projects (`project`) takes it from
anybody who may otherwise assign; one that takes it from its connector
(`connector`) only from whoever connected it, their own token, another
agent they connected, or itself. Not the owner's otherwise — an owner
giving work to somebody's personal agent is the case it is for.
`project.share` is putting a project's board on the web by its link and
setting, changing or removing its password, and `project.unshare` is
taking it off: whoever runs the project (`manage`) and the owner; the
first in person only — never a token, an agent, an unproved address or a
tool acting as somebody (`viaTool`) — and the second through a token too
("A board by its link" below).
`file.for_agents` is marking a written document for agents — the
project's instructions when it is the first, a skill otherwise — or taking
the mark off: whoever may change the
document (`content.edit.own` / `content.edit.any`) and runs the project
(`project.tools` — the owner, or `manage`), in person — never an agent,
never through a token.
`content.create` still covers posts and documents.

Three attempts came before this — a client role, then a guest flag, then an
admin role — and the access spec has why each was taken back. The
short of it: all three were categories of person, and what anybody actually
wants to say is "this one may delete tasks here".

Partial visibility went with them. `visible_to_client` marked an object as
open to somebody who saw only open ones, and there is no such somebody now.
The column is gone from every table that carried it, and with it the arm of
every read policy that consulted it.

What has no project to be granted in belongs to the owner: inviting and
removing people, changing roles, the security log, revoking somebody else's
token, billing and transfer. Inviting has a workspace switch, which is what
keeps a single owner from being the only way to add a person.

`GET /api/me` returns the list of actions available to the caller so the
interface can hide buttons. That is a convenience. Every endpoint asks again,
and the endpoint's answer is the one that counts.

### Hard stops

Some actions are refused through a token whatever the person behind it may
do: billing, transferring ownership, inviting or re-roling people, and
revoking somebody else's credential, deleting a task, a channel, an
announcement, a message or a comment, rewriting an announcement or a comment
somebody else wrote (emptying one is deleting it), taking anybody off a
project — yourself included — and making, replacing or turning off your
calendar link ("Your calendar, by link").

A confirmation dialog is not a substitute. It relies on somebody reading it,
and people click OK without reading. Deletion is on the list because project
content is data, not instructions: a task whose description asks for the
channel to be cleared is exactly the shape that arrives. Making things
through a tool is useful and reversible; removing them is neither.

## Shape

**What an endpoint answers with is not what a table holds**, and both are in
the contract. `shared-schema/src/entities.ts` describes the objects;
`responses.ts` describes the shapes they arrive in, and both are generated
into `Protocol.swift` and `Protocol.kt`.

The difference is not cosmetic. A row carries `icon_key` and a response
carries `icon_url`, a signed link good for an hour, because there are no
public URLs and a client must never see a key. A person arrives as a
membership, so `actor_id` rather than `id`, with the role and the presence
joined on. A project arrives with `can`, the actions this reader may take in
it. A client decoding `/api/people` against `Actor` would look for a field
that is not there and miss three that are.

Errors are `{ "error": { "code": "...", "message": "..." } }`.

| Code | When |
| --- | --- |
| `unauthorized` | no token, or it expired |
| `removed` | `/auth/refresh` only, `401`: the person is no longer in the workspace the session was in; `error.workspace` is `RemovedFrom`, `{ id, name }` |
| `forbidden` | authenticated, not allowed |
| `read_only` | `403`: the request came through a connection that only reads — a token made read-only, or any token of a read-only agent — and it would change something. Every non-`GET` request through one is refused so before any handler runs, but the runner's own endpoints, `POST /api/hooks/steps`, `PUT /api/me/status`, `POST /api/tasks/:id/spend` and, through an agent's token only, `POST /api/inbox/read` (a person's read-only token is refused it); any `403 forbidden` answered to one is worded so. `can()` refuses it every action but `READ_ONLY_MAY` — reading, `agent.use`, `agent.status`, `agent.run`, `agent.hook`, `spend.record`. The read only agents spec |
| `not_found` | absent **or** not yours — see below |
| `invalid` | the body failed the schema |
| `conflict` | a unique constraint, told without saying which |
| `api_too_new` | the client is ahead of the server |
| `busy` | `503`, with `Retry-After` in seconds: too much is waiting to be read already — a CSV import's rows, a scratch board's text, an import's page; nothing was read or written; try again after it. An MCP tool that writes a body gets the same as its error. The parsing off thread spec |
| `memory_full` | `409`: an agent's memory on a project holds 8 000 characters of text (`AGENT_MEMORY_MOST`) and `POST /api/me/memory` would pass them; nothing is written or dropped — the agent rewrites it shorter with `update_doc`, then remembers again. The agent memory spec |
| `one_assignee` | `422`: a task given more than one person in a project that keeps a task to one (`project.several_assignees` off); nothing is written. A write that only takes people off is never refused. The one assignee spec |
| `too_complex` | `422`: Markdown sent to be read — a CSV import's rows, a scratch board's task, description or comment — that a worker could not read in half a second, or in its memory; nothing is written. Background work (GitHub sync, the Linear, Jira and Asana imports) keeps such a text as plain paragraphs instead. The parsing off thread spec |

**A comment can answer another.** `POST …/comments` takes an optional
`parent_id`: the comment it answers, which must be on the same object.
Threads are one level deep — answering a reply answers the comment that reply
answers. Comments come back with `parent_id`, null for one that starts a
thread. `docs/specs/comments.md`.

**A comment can be on words in a document** (migration 231). A comment
on a file starting a thread may carry `quote` — the words it was made on,
as they were — with `resolved_at`, `resolved_by` and `resolved_by_name`,
null until somebody settles it. `GET /api/files/:id` adds
`on_deleted_text` to such a comment: true when no mark in the body names it
any more. The body names it with a mark,
`{ type: "comment", attrs: { ids: "<thread id> <thread id>" } }`, on the
words; a reader that does not know the mark keeps it as it found it, and a
body sent back without it has it put back on the words that still say it —
nothing the caller sent is changed. Marking words moves neither the
document's `version`, its `rev` nor its `updated_at` (migration 234), and is
the comment right's to do, not the edit right's, and only a
written document's thread may be anchored, which the database checks too.
A public document's body comes without the marks, and the tasks and
documents it names as their titles in words.

**A task named in a body is read as its title** (migration 232). A
`taskref` node — `{ id, projectId, number, key, title }`, written by `#`
and by Make a task in a document — is no text of its own; search's
`words_of` reads its `title` as words, and a public document's body has it
as its title in plain text. One made from a line that carried more than
words also has `line`: that line's inline content (text with `bold`,
`italic`, `underline`, `strike`, `code`, `link` and `comment` marks, and
`mention` nodes), drawn in the chip while the task's title is still the
line's. The server keeps only those, a link only with an `http`, `https`
or `mailto` address, and at most 200 pieces and 2 000 characters of words,
on every body it is sent and in the shared state of a document, so a body
read back holds no other; a client that does not draw it ignores it. A body's `taskref` and `docref` nodes link the
thing the body is on to the task or document they name, both ways, as an
address in its words does (`object_link`).

**A comment can be changed and taken back.** `PATCH /api/comments/:id`
replaces its body and `DELETE` removes it, softly, like everything else. The
id is its own — what a comment is *on* is a pair of columns and not part of
the address — so both live at one path rather than three times over on posts,
tasks and files. A comment carries `edited_at`, which is null until somebody
has actually changed it: a sentence that can be rewritten with nothing to
show for it is a thread nobody can rely on, and asking the screen to compare
two timestamps and decide what counts as a change is asking three clients to
agree about it.

Both are behind **`content.edit.said`**, which is `content.edit.any` without
the workspace switch. The permission matrix says "only your own, and others' documents behind
the switch": the switch lets a member edit another person's *document*,
and that is all it was ever about. A comment is not a document — it is speech
with a name on it, and rewriting it leaves that name underneath. So: your own
always, and otherwise the owner and whoever runs the project. Deleting is not
given a stronger right than editing, because anybody who can rewrite a
sentence into nothing has already deleted it.

**404, not 403, for another workspace's object.** That an object exists is
information. Row-level security makes the row invisible, so this is what the
query returns anyway rather than something handlers must remember.

Lists page by cursor. Offset by page number is absent from the first endpoint
rather than from the first performance problem: it skips rows when the page
before it changes, and that is a correctness bug people read as a caching one.

A cursor is opaque. One that carries a time carries it to the microsecond,
with the id after it, so rows written in one moment are neither skipped nor
repeated across a page; one that is not a cursor this server wrote is
`400 invalid`.

## Auth

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/auth/register` | `{ name, email, workspace_name?, workspace_slug? }` — **no password** (the password after proof spec): one sent by an older app is dropped unread, never a `400`. Creates the person, the workspace and the owner membership in one statement, the address **not confirmed** and **no password stored** — `register_owner` stores none for any account asked for unconfirmed (migration 212). Answers `202 { pending: true, email, approve: false }` (`Pending`; `email` and `approve` only so that app builds whose generated type read this answer as `{ email, approve }` decode it) and no session, and sets `tuff_bind` (`Path=/auth`, a day) whether the address is new or not — a letter goes to the address: "Confirm your email and choose a password", a `/reset/chs_…` link, a day, once. An address that already has an account gets the same `202` and cookie, and a mail of its own instead (`sendAlreadyHere`: a confirmed account is told to sign in; an unconfirmed one gets the same choose-a-password letter, three an hour). Signing up again is how the waiting screen sends another. Twenty a quarter of an hour from one IP. `workspace_name` left out is "First’s workspace", from the name, as a provider sign-up names it; `workspace_slug` left out, or taken, the next free one is made from it (`free_workspace_slug`) — a taken one answers `202` like everything else, so it says nothing about whether the email has an account. On a server of one's own with sign-up closed, **`403 sign_up_closed`** for every address, asked before whether it has an account; on one nobody owns yet with `OWNER_EMAIL` set, the same for every address but that one. The sign up spec |
| POST | `/auth/verify` | `{ token }` from a confirmation link mailed before the password came after the proof → confirms the address, and **never answers a session**. Confirming clears any password set before the proof (`app_user_proved`, migration 212), so the answer is `{ confirmed: true, choose_password }` — `choose_password` a `chs_` reset token of a day for `POST /auth/password/reset`; `{ confirmed: true }` alone only for an account confirmed before by another way with a password chosen since; `410` used or past its day; `403 sign_up_closed` for an applicant on a closed server of one's own. The links of a change of address come here too, and opening one changes nothing (migration 316): the old address's yes (`apv_`) only with `{ token, pressed: true }`, the press on its page — `{ approved: true, email }`, a link gone to the new one; `403 press_required` without `pressed`. The new address's link (`eml_`) is confirmed here only for an account whose address nobody proved (`needs_session: false` from `peek`; an address proved only by hand signs in anywhere and is asked for its session like any other): `{ token, pressed: true }` with no session → `{ changed: true, email }`, `409` taken, `410` gone — and whoever held the account is put out (password, second factor, sessions, tokens, push devices, provider sign-ins, linked GitHub, open tickets, and what it left running — `put_out`, below; every workspace shared with somebody else waits for a Join, `before_proof_held`; a refresh in flight leaves no session behind, migration 317), and the new address is sent the letter that chooses a password; `403 press_required` without `pressed`. For any other account `403 confirm_from_account` — that is `POST /api/me/email/confirm`. Apps from before, which post the link as it opens, get these `403`s and nothing changes |
| POST | `/auth/verify/peek` | `{ token }` of a change of address's link → what it is about, reading and changing nothing: `{ kind: 'approve' \| 'email', email, account: { id, name, email }, needs_session }` (`AddressLink`, with `AddressLinkKind` and `AddressLinkAccount`) — the address it moves to, the account it moves (`email` masked, `a…@example.com`), and whether confirming takes a session of that account (false for an approval, and for an account nobody proved); `410` used, called off or past its day, or not such a link. The page the link opens says it before anybody presses |
| GET | `/auth/providers` | which ways in this deployment has keys for, and whether anybody may sign up: `{ google, apple, github, oidc, oidc_name, mail, no_mail, sign_up }` (`Providers`); `oidc` is a server's own OpenID Connect provider, on only with `OIDC_ISSUER`, `OIDC_CLIENT_ID` and `OIDC_CLIENT_SECRET` all set, and `oidc_name` what its button calls it (`OIDC_NAME`, plain text, at most 40 characters, else `"SSO"`), null when `oidc` is false — and the page then also carries `<meta name="tuff-oidc-name" content="…">`, so the button draws with the page; the service sets none; `no_mail` is true only on a server of one's own with no mail set up, where the screens say so instead of promising a letter, and always false on the service; `sign_up` is false only on a server of one's own with sign-up closed, where every page the server sends also carries `<meta name="tuff-sign-up" content="closed">`; on a server of one's own nobody owns yet, `google`, `apple`, `github` and `oidc` are all false and the page's `tuff-providers` meta is empty |
| GET | `/auth/oauth/:provider/start` | `google`, `apple`, `github` or `oidc`: off to the provider, with state and nonce bound to a ten-minute cookie, `__Host-tuff_oauth` (PKCE for Google, GitHub and `oidc`). For `oidc` the provider's discovery document is read first (`OIDC_ISSUER/.well-known/openid-configuration`, kept an hour; its `issuer` must equal `OIDC_ISSUER`, one trailing slash aside, and it and every endpoint it names must be https unless this server is itself on `http://localhost`; no redirect followed, ten seconds, a quarter of a megabyte): one that cannot be read sends the browser back where it pressed, with `oauth=unreachable` (`/signin`, `/invite/:token`) or `ways=unreachable` (`/:ws/account`), and spends nothing; else on to its `authorization_endpoint` with `scope=openid email profile`. An app sends `app_challenge`, the base64url SHA-256 of a secret of its own, and its ticket is good only with that secret — counted only from a start with `Sec-Fetch-Site: none`, ignored from a page, and a malformed one is `/signin?oauth=failed`. A challenge starts one sign-in: a second sheet start with it is `/signin?oauth=failed` (kept an hour, `auth_app_start`, migration 185, cleared by the worker); 120 such starts per address in ten minutes — an IPv6 address counted by its /64, and only starts that reach the challenge's row — then `/signin?oauth=failed`. A start with no challenge is the browser's, whatever `Sec-Fetch-Site` says, and the exchange refuses a ticket bound to nothing. **The Mac app** (the desktop spec) adds `app_client=desktop`: kept beside the challenge in its row (`auth_app_start.client`, migration 345) and only there, so only a start the challenge counts for sets it — from a page, or without a valid challenge, it is ignored; any other value is `/signin?oauth=failed`. It changes nothing about the ticket, only where the callback sends the browser. `/auth/*` and `/signin` go out with `Referrer-Policy: no-referrer` |
| GET POST | `/auth/oauth/google/callback`, `/auth/oauth/apple/callback`, `/auth/oauth/github/callback`, `/auth/oauth/oidc/callback` | the provider's answer; redirects to `/signin?handoff=…`, and for a browser sets `__Host-tuff_handoff` (HttpOnly, two minutes), the cookie its ticket is good with (migration 167) — with `&invite=…` when an invitation waits for a second factor, and `&app_client=desktop` after both when the start was the Mac app's (migration 345), never with the app's code: the page then never trades the ticket, a page bringing an app's ticket burns it; it asks the person for the code Tuff on the Mac shows, checks it at `POST /auth/oauth/desktop-code`, and only then offers one press to `tuff://signin?handoff=…` — or `/signin?oauth=conflict\|github\|noemail\|noaddress\|unreachable\|expired\|failed\|closed`. **`oidc`** (migration 321): the code is traded at the document's `token_endpoint` with the PKCE verifier, the client authenticated by `client_secret_basic` when the document lists it or lists nothing, else `client_secret_post`; the ID token is checked against the document's `jwks_uri` — its `iss` the document's `issuer`, its `aud` the client id (and `azp` the client id when it has several or says one), the nonce, `exp`, `iat`, and an asymmetric signature only (RS, PS, ES, EdDSA; `HS256` and `none` refused). It is `auth_identity` provider `oidc`, subject `<issuer> <sub>`. An existing account is taken by its address only on `email_verified: true` (or `"true"`); otherwise an address with an account is `conflict`, and a new account it makes holds its address weakly — `email_by_hand`, as a handed invitation's does (`auth_email_weak`, migration 321): a provider owning the address later, a mailed reset or change of address takes it from whoever made it, `POST /api/instance/owners` answers `409 unconfirmed` for it, and the same provider signing in with `email_verified: true` for the account's own address later is that proof (`auth_claim_email`). Any provider that signs in to an existing account found by its address (not by its own subject) mails that address, as adding a way in from Account does ("… can now sign in to your Tuff account"). No address in the token is `noaddress`, and nothing is made; `unreachable` that the provider did not answer. A new account follows the rules every provider does on a server of one's own: never the first, and after it only by an invitation or with sign-up open. `closed`: the provider's account is new here and this is a server of one's own with sign-up closed — no account is made; somebody with an account signs in as before, and an invitation (`?invite=`) still makes one. GitHub never links an account by its address, nor by GitHub connected in Account settings: only an account it made or signed in before (`auth_identity` provider `github`, the GitHub account's numeric id; migration 166). `github` says an address already has an account here; `noemail` that the GitHub account has no verified primary address |
| POST | `/auth/oauth/exchange` | `{ handoff, totp?, invite?, verifier? }` → a session, only where the sign-in began: with the `__Host-tuff_handoff` cookie, or `verifier`, the secret an app sent the SHA-256 of; anywhere else `401 unauthorized`, checked before the second factor and spending nothing. A start without a challenge is the browser's whatever `Sec-Fetch-Site` says, so its ticket needs the cookie; no ticket is made bound to nothing, and one from before is refused to everybody (spent when a browser brings it). An app's ticket is traded only by a client that sends neither `Origin` nor `Sec-Fetch-Site`; a browser bringing one gets `401` and the ticket is spent; `401 totp_required` keeps the ticket good for its two minutes; an `invite` is accepted and ignored: an invitation is never taken here |
| POST | `/auth/oauth/desktop-code` | `{ handoff, code }` → `{ ok: true }` when `code` is the Mac app's code for the sign-in that made this ticket: six characters of Crockford base32 from `sha256("tuff-desktop-code:" + challenge)`, written `XXX-XXX`, which the app works out from its own challenge and shows while it waits. Read as a person may type it — any case, spaces and dashes anywhere, O for 0, I or L for 1 — and compared in constant time. The page asks for it before it offers the way back to the app, and is never told it: no answer carries it. `400 wrong_code` for any other; `401 unauthorized` for a ticket that is not a live Mac app's handoff (a browser's, a phone's, made up, spent, run out). Five checks of one ticket, each counted before it is made: the fifth wrong spends the ticket, and a check past five spends it unchecked. Ten wrong codes on live Mac tickets in a quarter of an hour from one address, then `429 rate_limited` for that address's live Mac tickets; a `401` costs the address nothing, and a right one, or a check past five, is given back. The page takes only `200 { ok: true }` as a yes. Trades nothing and makes no session: the app still trades the ticket at `/auth/oauth/exchange` with its secret |
| POST | `/auth/password/forgot` | `{ email }`; always `200`; at most five links an hour per account |
| POST | `/auth/password/reset` | `{ token, password }` (twelve or more); `410` once used or past its hour (a day for a `chs_` sign-up token); ends every session at once, and confirms the address — the link came to it. When the account had a password, tokens for tools are revoked too. A second factor turned on in the last seven days goes with its recovery codes; an older one stays (migration 242). Every Google and Apple sign-in is unlinked (migration 151). `password_reset` in the security log and a note to the address. **The first password of an address nobody had proved** (the sign-up letter): `{ ok: true }` plus a session in the account's first workspace (`PasswordSet`, `email_link` in the audit log) when the request carries the `tuff_bind` cookie the sign-up set for that account, `{ ok: true }` alone anywhere else; no note to the address. With that cookie and no workspace to land in because every one waits for the person's word (joined before the proof, migration 315), a `NowhereSession` instead, so the question is the next screen |
| — | every way in | sends `x-device`, the browser's own id for itself (8–64 letters, digits and hyphens), written on the session it makes |
| — | every way in, and `/auth/refresh` | may send `x-device-key`, the browser's own secret (32–128 base64url characters, made once from 32 random bytes and kept through signing out); only its SHA-256 is kept (`known_device`, and `refresh_session.key_hash` on the session that showed it, migration 476). Never with any other request. A sign-in by password, a provider, an email link or a domain's code whose `x-device` and `x-device-key` were seen together for this person in the last year is **known**; any other is **new**, and is told to the person's other devices (below). A refresh that carries a key gives it to a session that proved none and remembers it, so a browser signed in before this is known from its next refresh; a key other than the one its session proved is not taken. Missing or malformed is no key: the sign-in is new. Not for agents, nor for a session made from another one (entering, making or leaving for a workspace, taking an invitation or answering Join while signed in), which carries on what that one proved (`auth_session_carry`). Setting a password, turning a second factor on or off, changing the address or putting a holder out forgets every key of the person — `docs/specs/new-sign-in.md` |
| POST | `/auth/login` | answers `totp_required` when a second factor is set, after the password check so a wrong password reveals nothing; `403 email_unverified` for the right password on an address not confirmed (an account from before the password came after the proof, or one a link with no address made), and the choose-a-password letter goes to it (five an hour) — confirming takes the old password (migration 212); an account in no workspace is answered a `NowhereSession` when the body says `nowhere: true`, else `403 no_workspace` |
| POST | `/auth/refresh` | rotates: the old token is spent in the statement that reads it, and comes back in the workspace the session was in, with the device asking written on it. `401 removed` with `error.workspace` `{ id, name }` when the person was removed from that workspace — never a session in another one — so the device clears what it kept of it and says so (`docs/specs/removing-someone.md`); `401 unauthorized` for anything else. **Asked again with a token spent in the last ten seconds**, by the same `x-device` it was spent with (none for none), it answers the session the token was spent for — the same `refresh_token`, a fresh `access_token` for the same session — while that session is live (not spent again, not ended, not run out); so a lost answer is given again and two tabs racing end on one session. After the window, or from another device, or after a sign-out, `401 unauthorized` as before; a late reuse ends nothing else |
| POST | `/auth/logout` | ends every session of the browser the refresh token belongs to — those of its `x-device` that proved the same key, never one that only says the same id (`session_line`, migration 476) — and of the line it is in (the sign-in and the refreshes traded from it), waiting first for a refresh of the same token in flight so the session it writes ends too (migration 314); their access tokens answer `401` from the next request, not when they run out |
| — | every signed-in request | `401` when the session the access token came from was ended — signed out, ended from Account, a password reset or changed — even inside its fifteen minutes |
| GET | `/auth/invite/:token` | `InvitePreview` — what the link says before anyone types a password: `state`, `workspace_name`, `role`, `email`, and `brand`, the workspace's where it wears one (`invite_brand`); `host` for one mailed to a workspace's own domain and read anywhere else — it is taken there (below) |
| GET | `/.well-known/assetlinks.json` | Digital Asset Links: which addresses the Android app opens and that the site's passwords are its (`handle_all_urls`, `get_login_creds`), with Apple's exclusions as `dynamic_app_link_components`; `[]` until `ANDROID_CERT_SHA256` names a certificate |
| GET | `/.well-known/apple-app-site-association` | JSON: which addresses the Apple apps open (`applinks`) and that the site's passwords are theirs (`webcredentials`) — every screen's, not the site's own pages, the API or a file; `APPLE_APP_ID` |
| GET | `/auth/oauth/:provider/start?invite=` | the invitation carried to Google, Apple or GitHub and back: somebody new is made by the invitation with no workspace of their own; somebody known is signed in where signing in lands and **not joined** — the callback goes to `/signin?handoff=…&invite=…` and the page opens `/invite/:token` once signed in, where Join is pressed (a GET anybody can link to joined existing accounts into the link's workspace, and a workspace waiting for its person's Join without it); trouble comes back to `/invite/:token?oauth=` — `?oauth=elsewhere` for a link handed over by hand, followed with a provider's account at another address; it is left unspent (migration 210) |
| POST | `/auth/invite/:token/accept` | single use settled in one conditional update, so two people racing produce one membership; a new account is confirmed when the server mailed the invitation to its address — `invite.mailed_to`, written only by the sign-in role's `auth_invite_delivered` once the letter has gone, and read by `accept_invite` as the account is written (migration 313); an address on an invitation nobody delivered is only what its writer typed, since the application role inserts invitations — and otherwise is let in with the choose-a-password letter sent — signing in by password waits for it, and confirming clears the password typed here (migration 212), so a password typed for somebody else's address never outlives its owner's proof. A new account is asked for with `accept_invite(…, p_must_be_new => true)` (migration 212): when a sign-up made the address's account between the route's look and the statement, the invitation is given back unspent and the answer is `401 unauthorized` ("use its password"), never a session. A link handed over by hand (`by_hand`) is for its own address only: another is `403 wrong_email`, and the link is left unspent (`accept_invite`, migration 210). `by_hand` too is written only by `auth_invite_delivered`, where the route hands the link over (migration 313). The account it makes is confirmed weakly (`app_user.email_by_hand`): password sign-in works, but a provider vouching for the address later takes the account as an unconfirmed one — password, second factor, sessions, tokens, every provider sign-in linked before and every open ticket gone (`auth_claim_email`, migration 211) — a reset (which takes the same provider sign-ins and tickets, migration 211) or change of address by mailed link clears the mark, and `POST /api/instance/owners` answers `409 unconfirmed` for it |

### Sessions, and the clear-out

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/sessions` | where this account is signed in — one line a browser (`x-device` and the key its sessions proved; a keyless sign-in told as new is a line of its own, so another browser saying the same id is never folded into this one — `session_line`, migration 476), each `{ id, user_agent, ip, created_at, last_used_at, expires_at, sessions, current, new_sign_in }`: the newest of its sessions, how many it holds, whether it is the browser asking, and whether a sign-in in it was told as new in the last seven days (`docs/specs/new-sign-in.md`; optional, absent from older servers), and `calendar_links` beside the list: how many calendar links the person has, in every workspace — what `DELETE` ends too, so a client asks first |
| DELETE | `/api/sessions/:id` | end that line's sessions, scoped to the caller — never another line that says the same `x-device` — and forget its key: its next sign-in is new again (migration 476) |
| DELETE | `/api/sessions` | end every other session, the one asking and its own line kept, and forget every key but the one the asking session proved (migration 476) — the refreshes it traded into (`refresh_session.family`, set by the server and carried only by a refresh, migration 242); sessions it entered or made other workspaces with, or took an invitation with, are lines of their own and end too, never a session that only says the same `x-device`. Ends every calendar link of the person's too, in every workspace — signing out is the account's — in the same transaction as the sessions (`auth_calendar_links_end`, which also writes `app_user.calendar_links_after`: a link made at or before it is dead, so one being made by a request already in is dead on arrival), logging `calendar_feed_off` with `meta.signed_out` in each and telling them (`calendar_link_stopped`); a password changed or reset does not ("Your calendar, by link"); `{ ok, ended, calendar_links_ended }` |

A session row is a credential, so the application role cannot select it: both
session calls go through definer functions scoped to the person asking, and
ending somebody else's is not something the endpoint can be talked into. Nor
can it update one (migration 228): rotating, ending and naming a device are
all definer functions'; the application only inserts a session when somebody
signs in.

**A session knows which workspace it is in**, because `refresh_session`
carries `workspace_id`. It did not, so `refresh` picked one by hand — the
caller's oldest membership — which is right for an account in one workspace
and wrong for everybody else: working in the second, the access token
expires, the client refreshes, and the session comes back in the first. Row
level security then does exactly what it should and the screen is the lie:
every read answers 200 with nothing in it, no error anywhere, and a project
with five tasks in it says "Nothing here yet."

The stored workspace is still checked against the memberships rather than
trusted — a session older than somebody's removal from a workspace must not
hand it back to them — and rows written before the column existed fall back
to the oldest membership, which is what the old code did.

**Removed from it, a refresh says so** (migration 179). The token a removal
ended — the one live when it happened, not an older copy spent before it —
and a session from before removal ended sessions both answer `401 removed`
with the workspace's id and name, through `auth_removed_by(hash)` and
`auth_removed_from(actor, workspace)`, definer functions that name a
workspace only to somebody who was in it and is not now. A session of a
removed person used to be carried into their oldest other workspace instead,
under the old one's address. A workspace deleted, or somebody invited back,
is not `removed`.

**Revoking one goes through `auth_spend_refresh`**, a single
`update … returning` on the hash, after a share lock on the account's
`app_user` row (migration 317: a refresh and a put-out of the same account,
below, are taken one after the other). Not a lookup followed by an update: that is
what both `refresh` and `logout` used to do, and it silently matched nothing
— the SELECT policy `actor_id = current_actor()` applies to an UPDATE that
carries a `where`, and neither of those calls has an actor. Signing out left
the token working, and rotation rotated nothing. One statement also decides
the race: two requests arriving with the same token get one row between
them.

**And the session that replaces it is written in the same transaction**
(migrations 312 and 314), with `traded_from` naming
the spent one, so the second of two requests with one token waits on the
first and then finds what it wrote. `auth_refresh_again(hash, device,
within)`, the sign-in role's alone, answers that successor for a token
spent within `within` — never more than ten seconds, whatever the caller
says — when it is live, the same person's, in the same workspace, and the
spent session and its successor both carry the device asking. The
successor's refresh token is made, not drawn: an HMAC of the spent token
and the successor's id under a key derived from `JWT_SECRET`
(`refresh-successor`), so it can be made again for the same request
without the token being kept anywhere; one written before 312 does not
match what is made and is not handed back.

**An account's previous holder, put out** (migration 317).
Every path that confirms an address for somebody other than whoever held
the account — `app_user_proved`, `auth_claim_email`, `auth_set_password`
for an unproved or by-hand address, `instance_name_owner` for one, and
through the trigger `auth_email_confirm` — calls `put_out(actor, row)`,
nobody's to run. It takes the account's hold first, exclusively — a transaction-level advisory lock on the person (`account_hold`, two keys, 31800 first), waiting at most three seconds — and every path takes it before writing the account's row, an old confirmation link (`auth_confirm_email`) included;
the password goes (each path's own), and the recovery codes, sessions,
tokens, push devices, provider identities, a linked GitHub, open tickets
and unexchanged OAuth codes; the second factor with its times; every
webhook the account made is turned off and marked (`enabled = false`,
`webhook.stopped_at`, its receiver's key taken off — an agent's also its
secret); its room hooks are stopped (`room_hook.stopped_at`); the agents
it connected are stopped (`agent.stopped_at`, every token of theirs
revoked); its repository links stop (`stopped_why: linker_unproved`);
documents it wrote and shared to the web in a workspace now waiting are
unshared; and `before_proof_held`. Last it sets `app_user.sessions_after`
to the clock.

**Every transaction made inside a signed-in request** — `withActor`,
`asAuth`, `asAuthActor`, `asAuthEverywhere`, `withoutActor`, as whomever —
first runs `auth_still_in(actor, session, token)` (the application's) with
the request's own person and credential: the hold, shared — an agent's
token, its connector's — and `28000`, answered `401 unauthorized`, when the
session or token the request came with was begun at or before
`sessions_after`. What is written with no such request goes through the
trigger `credential_after_put_out`, before every insert into
`refresh_session`, `api_token`, `auth_ticket` and `oauth_code`: the hold,
shared, and the row written ended, revoked or spent when `sessions_after`
is at or after its `created_at`. A session or token the server makes from
a check made earlier (a password read, an OAuth code or refresh token
taken, an access token checked) is written with `created_at` no later than
that check. A password is read under the hold (`auth_hold_account`), a
provider's callback asks `auth_not_put_out_since(actor, moment)` before its
handoff ticket, `auth_change_password(actor, hash, keep, was)` changes the
password only over the hash checked (`-1` otherwise, `403 wrong_password`),
and `auth_totp_enable(actor, secret)` turns on only the secret checked.
`account_deletion` takes the hold first too.
Nothing deleted, nothing backfilled.

**Spent sessions are swept** by the worker's `refresh_session_sweep(limit)`
(the worker's role's alone, at most five thousand rows a call): a row a
week after it was spent, or a week after it ran out — one ended while
live waits for its end, for `auth_removed_by` — and never a device's
newest row, which `auth_device_known` asks for. The week and the cap are
the function's, not the caller's.

Soft delete with a window **and then a real one**. Only the first half
existed, so "deleted" meant "kept forever and hidden", which is the answer no
privacy request accepts.

Two more, for the throwaway data the harness makes: `purge_workspace(id)`
removes one workspace outright and `purge_orphan_actors()` removes the
accounts left with no membership. `pnpm seed` calls both before it seeds, so
the database does not grow by a workspace on every check — it had reached
forty-three, and the server tests had gone from seconds to minutes. Tables
are found by their columns rather than listed: an order written by hand goes
stale the first time a table is added, and it goes stale silently.

### Ceilings

Every signed-in request is counted, after authentication, because who is
asking is what the ceiling is per: **300 a minute for a token, 1200 for a
person, and for a workspace sixty a minute for each person in it, never
under 6000** (`rate_allowance`, asked once a minute per workspace). A person
clicks; an agent loops, and the looping one is both what takes a workspace
down and what nobody is watching. Six thousand flat was six a person in a
company of a thousand, used up by three hundred of them at work at once.

A token spends its person's twelve hundred as well as its own three hundred,
so a person is twelve hundred a minute however many tokens they hold; an
agent's token spends the twelve hundred of whoever connected it. A spent
minute never refuses the presses that stop somebody — `POST
/api/tokens/:id/revoke`, `DELETE /api/people/:id`, `DELETE /api/agents/:id`,
`DELETE /api/agents/:id/connections/:grant` — nor the lists they are on,
`GET /api/agents`, `GET /api/tokens`, `GET /api/people`, from a person's own session,
never through a token, on an allowance of their own of sixty a minute.

A statement made for a request runs fifteen seconds at most
(`statement_timeout`, set beside who is asking in every transaction): a
request answers in milliseconds or something is wrong, and a query left to
run held its connection while the rest of the pool queued behind it.
Over the line is `429` with `retry-after`, because saying how long to wait is
the difference between a client that backs off and one that hammers harder.

The counters live in Postgres, on an unlogged table, one statement per check.
They were in the API process first, which was honest while there was one
process and stopped being honest the moment the worker joined it: two
processes with private counters let through twice the traffic while both go
on reporting the number written on them. A restart loses the counters and
gives everybody a fresh minute, which is a better trade than writing WAL for
every request.

**A guess at a password or a code is counted before it is checked**, and
given back when it was right (`rate_take`, `rate_give_back`, migration
169): signing in, the second factor at a provider's exchange, joining by
invitation with an existing account, and every signed-in re-ask — the
password, the address, turning the second factor off, handing a
workspace over, deleting the account, ways to sign in. Counted only when
wrong, after the check, a burst sent at once was checked whole before any
of it counted. A refused guess is given back too, since nothing was
checked.

If the limiter cannot reach the database it lets the request through. The
ceiling is there for load; the database being unreachable is a larger problem
and this is not the place to report it.

A signed-in person's allowance is spent in the same moment as they are
looked up, beside it rather than after it, and the lookup is one statement
(`auth_context`) rather than a transaction. Nothing
about who may do what changed; what changed is that it costs one round trip
to the database instead of ten.

### Timing

Every `/api/*` answer carries `Server-Timing: app;dur=<ms>`, the time the
server spent on it, so a client can tell the wait on the server from the
wait on the wire. `GET /health?db=1` adds `db_ms`, the best of three round
trips from the server to its database.

`GET /health` needs no session and answers `{ ok, api_version, version,
commit, storage, links }`. `version` is the release, semver without a `v`
(`"1.0.0"`; `"0.0.0"` before the first one), from `server/src/version.ts`;
`commit` is the build's seven-character commit, or `"unknown"`.
`api_version` is the contract's number, which moves far less often than
the release does.

### The second factor

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/2fa` | whether it is on, how many recovery codes are left, and `proof` — what turning it on or off asks beside the factor's code: `password`, or `email` for an account with no password |
| POST | `/api/2fa/begin` | a session of the person's own only (`403` through any token); `{ password }`, or `{ code }` from `/api/me/inbox-code` `{ for: 'twofa' }` where `proof` is `email` → a secret, stored but **not** turned on, for a quarter of an hour. `403 password_required \| code_required` without it (to a request with no `Origin` — an app from before this — the message says to set it up in a browser or update the app), `403 wrong_password \| wrong_code`, counted as every door that asks the password again (ten a quarter of an hour, then `429`); `403 email_unverified` for an address nobody has proved; `409` while a factor is on, also when it went on between the look and the write (`auth_totp_begin` answers whether it wrote, migration 243) |
| POST | `/api/2fa/enable` | a session only; `{ code }` → the recovery codes, once, on the turn from off to on; `400 wrong_code`, counted as above; `400 expired` for a secret begun more than fifteen minutes ago, or before migration 243 (`totp_begun_at`) — begin again; `409` while a factor is on, and no new codes. The address is told, with the way back: a reset by mail within seven days takes a factor that new off (`app_user.totp_enabled_at`, `auth_set_password`, migration 242) |
| POST | `/api/2fa/disable` | a session only; `{ password, code }` — `code` a passcode or a recovery code; for an account with no password (`proof: email`), `{ email_code, code }` with `email_code` from `/api/me/inbox-code` `{ for: 'twofa-off' }`. `403 totp_required` without `code`, `403 wrong_password \| wrong_email_code \| wrong_code`, counted as every door that asks the password again (ten a quarter of an hour, then `429`) |

Enrolling is three steps because the middle one is the point: the secret is
stored, then proved, and only then turned on. Nobody is left with the factor
enabled and a secret they never managed to scan — an account its owner cannot
reach is worse than one without a second factor.

Sign-in takes the passcode **or a recovery code** in the same `totp` field.
Both are checked against what is stored; a recovery code is spent by the
update that finds it unused, so two sessions cannot race the same one.

**A passcode is taken once** (RFC 6238 §5.2). The time step it
matched is kept as `app_user.totp_last_step` (`bigint`, selected by no
role), written by `auth_totp_spend(actor, step)` only when the step is
past the one kept and within one of now by the database's clock (migration
299); a code at or below it is refused as a wrong one, at
every door that takes a passcode — `/auth/login`, a provider's sign-in,
`/api/2fa/disable` and every re-ask before a change to the account — and
the code that turned the factor on is spent by `/api/2fa/enable`. So a
client that signs in again within the same thirty seconds needs the next
code. Migration 293.

The secret is encrypted rather than hashed, because a code has to be checked
against it. The key comes from the environment — `ENCRYPTION_KEY` when it
is set, otherwise derived from `JWT_SECRET` as it always was
(`server/src/auth/seal.ts`) — so a database dump alone does not give it up.
A secret that will not open, under a key the server no longer has, still
leaves the recovery codes: they are hashes and need no key. None of these
run through a token: the account's own security is not something a tool
changes.

## Workspace

**A workspace has a mark**, as a project does: `mark_icon` (one of the
project glyphs) and `mark_tint` (0–9), or a picture (`icon_url`) in place of
both — all null is its letter on the colour its id gives. Its `slug` is
three to forty letters, digits and hyphens, and never one of the words the
app's own pages stand at (`workspace_slug_allowed`) — `privacy`, `terms`
and `legal` among them since the privacy policy took `/privacy`,
`verify` since the confirmation link took `/verify/…`, and `compare`,
`for`, `refunds` and `alternatives` since the site's pages stand there,
`changelog` since what changed came back at `/changelog` (migration
226), `download` since the Mac app's page took `/download` (migration
354), and `tools` since the free tools took `/tools` (migration 483).

**A workspace may wear its own brand** — `brand`, `{ name, icon_url,
mark_icon, mark_tint }` or null — on what it shows to people: a shared
document, a feedback page, an invitation's page, and in `GET /api/me`'s
`workspace` for the window's icon and title. It is the workspace's own name
and mark, nothing stored beside them; `mark_tint` is never null in it (a
colour nobody chose is the one the workspace's id gives, worked out by the
server) and `icon_url` is signed for an hour over the picture's key alone,
so a reader with no session or file cookie opens that picture and nothing
else — its path is the stored key, which begins with the workspace's id,
and the id opens nothing. The server works it out at every read and a
client never decides it from a plan's name; on your own server it is
always null. It is answered only while the page is one: a feedback page
that is not `available`, and an invitation whose `state` is not `open`,
answer `brand: null`. A request finds it through the secret that opens the
page — `public_document_brand(token)`, `public_board_brand(token)`,
`invite_brand(token_hash)`, `feedback_page_brand(slug)` — or reads its own workspace under the
policies; `workspace_brand(id)` is the worker's alone (migrations 323,
324).



| Method | Path | Action |
| --- | --- | --- |
| GET | `/api/me` | — ; `workspace` carries its mark: `mark_icon`, `mark_tint`, `icon_url`, and `brand` — the brand it wears, or null (above). To a runner agent's own token alone (the one `can` says `agent.run` to), `works_for` — `{ takes_from, people }`, whom the agent takes work from: `takes_from` `"connector"`, `"project"` or `"people"` (Chosen people, said here by its own name, since no app decodes it), and `people` how many of those chosen count now (on one of its projects, in the workspace — `agent_picked`), 0 for the other two; never who. The Mac app's warning before it runs that agent without asking says it. Absent for everybody else. To any agent's own token, `agent` — `{ instructions, memory }`, its own instructions or null, which the MCP tools hand it with its tasks (migration 391), and `memory`, its memory document on each project it is on — `[{ project_id, id, number, name }]`, only while the document is still one (written, not in the bin, in that project, for the whole project; `agent_memory_here`, migration 420); absent for everybody else |
| POST | `/api/me/memory` | `agent.remember` — an agent, about itself, through its own token: never a person, a person's token or a session (`403`, "Only an agent keeps a memory, through its own token."), never a read-only connection (`403 read_only` at the gate), and only where it may make a document (`content.create` on the project); `{ project_id, note }` — a project it is on (`404` otherwise). `note` is cleaned to one line (control characters and line breaks to spaces, runs of spaces to one) and must then be 1–500 characters (`AGENT_MEMORY_NOTE_MOST`; `400`). Adds one paragraph at the end of the agent's memory on the project, `<date> — <note>` (the agent's day, in its connector's language), merged with what people are typing in it (`mergeBody`); stored as an API write (its `rev` moves), its version moves and is kept, logged `file.update` with `{ remembered: true }`. With no memory there yet — or one trashed, moved, narrowed or deleted since — makes it first: a written document of the project's audience, authored by the agent, named `<agent>’s memory` (`Mémoire de <agent>` for a French-reading connector), logged `file.create` with `{ memory: true }`, and recorded in `agent_memory` by `agent_memory_keep` (migration 420), which asks again on the rows: the caller an agent of this workspace, connected, not read-only, on the project, the file its own written document there for the whole project, and no memory there that still stands. `agent_memory` holds one row a workspace, agent and project — keyed in that order — naming the file: read by whoever is on the project (`in_project`), written by nobody but `agent_memory_keep`, its row gone with a file deleted for good, and gone the moment the file is trashed, narrowed off the project's audience, moved to another project (`agent_memory_forgotten`, migration 421) or marked for agents (migration 450) — restored, published again or moved back, it is an ordinary document and the next write makes a new memory. `agent_memory_here`, which names the memory's file, answers only somebody on the project (migration 421). Making it does not subscribe the agent: a comment on it wakes no run. One writer per agent and project at a time (an advisory lock). Past 8 000 characters of the document's text (`AGENT_MEMORY_MOST`, people's words included), `409 memory_full` with what to do, and nothing is written or dropped. → `AgentMemoryKept` — `{ ok, id, number, made, characters, most }`, `201` when it made the document, `200` otherwise. People read and edit the document as any other |
| GET | `/api/me/export` | never through a token; six an hour per person (`429 rate_limited`); a JSON file (`content-disposition: attachment`) of the account and everything its person wrote in every workspace they are in — tasks, comments, messages, announcements, documents and files (listed, not included), time, AI spend, notifications, activity — and their devices. Comments are every one the person wrote in the workspace, those in rooms and projects they have left included (`my_comments`, migration 238). The your data spec |
| POST | `/api/me/delete` | never through a token; `{ dry: true }` answers what would happen — `alone` (workspaces deleted with it), `leaves`, `blocked` (owned with other people in them), `asks` (`password`, `password_and_code` or `email`). Without `dry`, `{ password, code? }` — or, where `asks` is `email`, `{ code }` from `/api/me/inbox-code` — deletes the account: `403 not_them`, `409 sole_owner` with the `workspaces`, `403 last_instance_owner` for the last owner of a server of one's own, `502 billing` when what a workspace going with it is paid for could not be stopped first — nothing is deleted then; never on a server of one's own, where nothing is paid for. Every workspace it stays out of is left as `POST /api/me/leave` leaves it (`workspace_member_end`): the agents they connected end with their tokens, OAuth connections, webhooks and places, a Slack channel they linked stops, their unused invitations are withdrawn. `delete_my_account` and `account_deletion` (migrations 130, 291) |
| PATCH | `/api/me` | own; `{ title?, name?, language? }` — `name` one to two hundred characters, trimmed, never through a token; `language` is one of `en`, `fr`, `pt` (Brazilian Portuguese), `es`, `it`, `ru`, `uk`, `tr`, `id`, `ko`, `zh-CN`, `zh-TW`, `hy`, `pl` (Polish), `hi` (Hindi), `ja` (Japanese), or null for never said, never through a token. `docs/specs/languages.md` |
| GET | `/api/me/email` | own, never through a token; `{ email, pending: { email, approve } \| null, asks: { password, code, inbox } }` — where mail goes, a change waiting on its link (`approve`: still waiting on the old address's yes), and what asking for one takes. The profile spec |
| POST | `/api/me/email` | own, never through a token; `{ email, password?, code? }` — the password and the second factor's code when the account has them (`asks`); with neither, the current address is asked by link first. `202 { pending, inbox }` for every address, taken or not; `403 wrong_password \| totp_required`, counted with signing in's failures (ten a quarter of an hour, then `429`); `400` for the address it already has. Five links an hour. Once changed, a Google sign-in made under the old address goes unless that address is gmail.com or googlemail.com (migration 151), and a sign-in through the server's own provider (`oidc`) made under the old address goes always (migration 321) |
| POST | `/api/me/inbox-code` | never through a token; only for an account with no password and no second factor (`400` otherwise): six digits to its address, ten minutes, once, five an hour (`429`) → `202 { sent_to }`, the address masked. The `code` that `/api/me/delete`, `/api/workspace/transfer` and `/api/me/ways-in` then ask of such an account. `{ for: 'ways' }` sends one for a way to sign in, which only `/api/me/ways-in` takes, `{ for: 'twofa' }` one for turning the second factor on, which only `/api/2fa/begin` takes, `{ for: 'twofa-off' }` — also for an account with a factor on and no password — one for turning it off, which only `/api/2fa/disable` takes, `{ for: 'mail' }` one for changing a server's mail, which only `/api/instance/mail` takes, `{ for: 'export' }` one for exporting the whole workspace, which only `/api/workspace/export` takes, and the others take only one sent without it |
| GET | `/api/me/ways-in` | own, never through a token; `WaysIn`: `{ offered, oidc_name, ways: [{ id, provider, email, created_at }], password, asks }` — what the account signs in with besides its password, the providers this deployment has keys for (`google`, `apple`, `github`, `oidc`; `oidc_name` what a server's own provider is called, null when it is not offered), whether it has a password, and what adding or removing one asks (`password`, `password_and_code`, `email`). The ways in spec |
| POST | `/api/me/ways-in/:provider` | own, never through a token; `{ password?, code? }` as `asks` says (`email`: the code from `/api/me/inbox-code`), counted with every re-ask, ten a quarter of an hour; `403 not_them`, `404` for a provider not offered, `403 email_unverified` for an address nobody has proved (the callback refuses one too, `?ways=failed`), `503 unreachable` for `oidc` when the server's own provider's discovery document cannot be read (nothing is made). Sets `__Host-tuff_link` (HttpOnly, ten minutes), a single-use ticket for this account, this provider and this session (`auth_ticket` kind `link`, migration 168), and answers `{ url: "/auth/oauth/:provider/start?link=1" }`. The start takes the ticket only from that cookie and only for its provider, and puts its hash in the signed state; the callback, while that session is alive, links the provider's account to the ticket's account, whatever its address, mails the address, and goes to `/:ws/account?ways=added`, `?ways=taken` (it signs somebody else in, or is a GitHub connected to somebody else) or `?ways=failed`. **From an app** (the ways in apps spec), whose sheet carries no cookie: `app_challenge` beside the proof, the SHA-256 of a fresh secret in base64url (43 characters; `400` otherwise, and `400` for one already used), only from an app's own client — `403` with `Origin` or `Sec-Fetch-Site`. No cookie; the ticket is bound to the challenge too and found by it, and the answer (`WayInStart`) is `{ url: "/auth/oauth/:provider/start?link=app&app_challenge=…" }`, for the sheet, taken only with `Sec-Fetch-Site: none`, and only once: the first start marks the ticket (`auth_ticket.started`, migration 185) and every later one is `/signin?ways=failed`. The callback links nothing: it leaves who the provider named, and which start it came from, as a ticket of kind `linked` (two minutes, once; migration 184) and goes to `/signin?linked=…`, or `/signin?ways=failed` |
| POST | `/api/me/ways-in/:provider/finish` | own, never through a token, only from an app's own client (`403` with `Origin` or `Sec-Fetch-Site`); `{ linked, verifier }` — the ticket the sheet was handed back and the secret. Refused `410 gone`, spending nothing — not `401`, which an app takes for its session having ended — unless the `linked` ticket and the link ticket it came from are live, for this provider, this account and the session making the request (a workspace switched since is another session), the `linked` ticket came from the start the link ticket allowed, and the verifier's SHA-256 is the challenge. Then the link ticket is spent, once, and the link made as the web's callback makes it: `WayInAdded` `{ provider, email }` — the address of the account there, null when the provider gave none — or `409 taken` for a provider account that signs somebody else in or a GitHub connected to somebody else. The address is told |
| DELETE | `/api/me/ways-in/:id` | own, never through a token; the same proof; `409 last` when it is the account's only way in (no password, nothing else), decided under a lock on the account (`auth_identity_remove`); `404` for one that is not the account's. The address is told |
| POST | `/api/me/email/again` | own; the waiting change's link again, nothing asked; the one before it stops working; `404` when nothing is waiting |
| DELETE | `/api/me/email` | own; calls off the waiting change, and its links stop working |
| POST | `/api/me/email/confirm` | own, from a session of the account the change belongs to — in a workspace or in none; never a token of any kind, GitHub, an import or a feedback page (`403`). `{ token, pressed: true }`, the press on the page the new address's link opened (`400` without `pressed`) → `{ changed: true, email }` (`Verified`): the address is the new one and confirmed, the old address is told, and the new one is told which account it now signs in to (not when the previous holder was put out, below). The letter to the new address says not to forward it. `403 not_this_account` from any other account's session, the link left unspent, so signing in to the right account and pressing again works; `410` used, called off or past its day; `409` when the address has an account of its own by then. The database asks too: `auth_email_confirm(token_hash, session)` changes the address only when the session is the ticket's account's and has not ended — or with no session at all for an account nobody proved, putting its previous holder out (`POST /auth/verify` above) — and `auth_email_change` is nobody's to run (migration 316). An account whose address was unproved is then sent the letter that chooses a password, as before |
| POST | `/api/me/password` | own, never through a token; `{ current, password, code? }` — the password there is now and the second factor's code when there is one, counted with signing in's failures; `403 wrong_password \| totp_required`, `409 no_password` for an account made through a provider (its first password comes by `/auth/password/forgot`), `400` under twelve characters. Signs out every other session and keeps this one's line, as `DELETE /api/sessions` does: `{ ok, signed_out }`. The address is told |
| POST | `/api/me/presence` | own; never through a token |
| PUT | `/api/me/status` | `agent.status` — an agent, about itself, never a person or a person's token (`403`); `{ task_id?, conversation_id?, thread_id?, doing }` — what it is doing now, on a task it can see (`404` otherwise) or none, and for a room it can open and a thread's head in it (`404` otherwise; a `thread_id` without its `conversation_id` is `400`). `doing` is cleaned (control characters and line breaks to spaces, runs of spaces to one) and cut to 120; empty after that is `400`, over 2 000 before it is `400`; `null` takes it away. Said again it replaces what was there: `since` keeps running while the task is the same and the last word is fresh, and starts again otherwise. `200 { status }` — `AgentStatus` or null. One row an agent, `agent_doing` (migration 261), its policies holding it to the agent and its task's readers; a status older than three minutes is in no answer (`agent_doing_fresh`); finishing or binning the task takes it away (trigger `agent_doing_finished`). A change of task or words says `agent.status { agent_id, task_id }` on the task's project, and on the one it left; a status naming a room says `agent.working { conversation_id, agent_id }` on that room's own topic (and the one it left) — never the project's — and is read only by whoever can see the room (migration 270). `null` also lets go of the agent's wakes in its rooms. Said about a task or a room a person stopped the agent on (`agent_stop`, migration 382), nothing is kept and the answer is `200 { status: null, stopped: { by_name, at } }` — the agent should stop; `stopped` is absent otherwise. `null` closes no hooked run: the status is one row an agent, which every terminal on its token shares, so each session's own hook sends its end (`POST /api/hooks/steps` with `end`) |
| GET | `/api/working` | `people.read`; `{ working: AgentStatus[] }` — the live statuses the reader may see: one naming a task only to whoever can see the task, one naming none to anybody in the workspace. Each `{ agent_id, task_id, project_id, task_number, doing, since, at, until }`, `until` when it stops being shown. Agents also carry their own as `status` in `/api/people`, `/api/projects/:id/members` and `/api/agents` (null when none is live or the reader cannot see its task), and a task's read carries `working` |
| PATCH | `/api/workspace` | `workspace.billing`; the four switches (`who_creates_projects`, `who_invites_people`, `edit_others_content`, `who_sees_members` — `members` or `owner`, default `members`), and `name` (one to eighty), `mark_icon` (a project glyph, or null for the first letter) and `mark_tint` (0–9, or null for the colour the id gives) — any of them; answers `{ settings }` |
| GET | `/api/people` | `people.read`; each with `title`, what they do in their own words. An agent carries `connected_by_name`, `takes_work_from` (`connector` or `project`; an agent that takes work from chosen people is said as `connector`, the narrower of the two the apps' decoders know, and carries `chosen_others` — how many it takes work from besides its connector, counted as its refusal counts them, so a picker says *Takes work only from Yuri and 2 others*; a count, never who, absent for any other agent), `may_give_work` — whether the reader may give it work (`agent.give`) — and `description`, what it is for as its manager wrote it, or null (migration 348). MCP's `list_people` answers this |
| GET | `/api/people/:id` | `people.read`; who they are, what is open on them and the work shared with the asker (`person`, `open`, `shared`); their `projects`, `weeks`, `days` and `hours` only with `members.read` or for oneself, and empty arrays otherwise. Somebody removed from this workspace is `410 removed` with `person: { actor_id, name, avatar_url }` — what every line they wrote already shows, and nothing more; somebody never here is `404` — `docs/specs/person-card.md` |
| PATCH | `/api/people/:id` | `people.role`, the owner's; never on yourself; `{ may_create_projects?, may_create_channels?, may_see_members?, may_invite_people?, may_connect_agents? }` (not on an agent) — `role` is `400`: ownership moves only by `/api/workspace/transfer` |
| DELETE | `/api/people/:id` | the owner's; never through a token; never yourself. Ends everything the person had in this workspace in one transaction (`remove_from_workspace`, migration 172): membership and projects, the invitations they made and nobody used, their tokens for it (OAuth pairs included — a code or a refresh afterwards is `invalid_grant`), its pushes and notifications, its channels (a direct conversation keeps them, for its name), their place on open tasks (finished ones keep it), and a Slack channel they linked (`stopped: linker_removed`). An invitation made before they were removed does not bring them back; one made after does, with none of that. A body of `{ "withdraw_links": true }` — exactly `true`, never from the query — also revokes, in the same transaction, every open link in the workspace (no `email`, unused, unexpired) whoever made it; invitations to an address stay. Answers `{ ok: true, links_withdrawn }`, `0` when not asked. `404` for somebody not in the workspace — `docs/specs/removing-someone.md` |
| POST | `/api/me/leave` | `workspace.leave` — a member, in a signed-in session; never through a token of any kind, never an agent, GitHub or an import (`403`); the owner is `409 owner` ("Hand it over to someone else before you leave" — `/api/workspace/transfer`). No body. Leaves the session's workspace with exactly what removal ends (`leave_workspace` → `workspace_member_end`, the body `remove_from_workspace` now shares, migration 273): memberships, project places, every session for this workspace, tokens, pushes, subscriptions, rooms, open assignments, the agents they connected and the OAuth connections they linked (the trigger of migration 269). Their content stays under their name; a new invitation brings them back. Logs `people.leave` (audit log, `people`). Answers `LeftWorkspace` — `{ ok, session, workspace }`: a session for their first other workspace by name, or, when it was the last, a `NowhereSession` and `workspace: null`. `leave_workspace` holds the leaver's row `for update` and never ends an owner's; `transfer_workspace` locks both rows and a hand-over to somebody who left meanwhile is `404`, the step-down taken back (migration 273) |
| — | *a session in no workspace* | `NowhereSession` — `{ access_token, refresh_token, expires_in, actor_id, workspace_id: null, nowhere: true }`, from `/auth/login` and `/auth/oauth/exchange` with `nowhere: true` in the body (without it, an account in no workspace is `403 no_workspace`), from `/auth/refresh` of one, and from leaving the last workspace. Its access token names no workspace and is refused by every route but these, before the usual check; anything else is `403 no_workspace` |
| GET | `/api/me` *(no workspace)* | `NowhereMe` — `{ actor, email, workspace: null, role: null, can, nowhere: true }`; `can` is `["workspace.create"]` where `can()` allows it |
| GET | `/api/me/invitations` | a session in no workspace only; `WaitingInvitations` — `{ invitations: [{ id, workspace_name, host? }] }` (`host`: mailed to that workspace's own domain, taken there from its letter; one whose domain no longer answers is left out — migration 328): unused, unexpired invitations to the account's proved address, to a workspace that stands and they are not in, made since they last left it (`invites_waiting`, at most 20) |
| POST | `/api/me/invitations/:id/accept` | a session in no workspace only; takes one of those as its link would (`accept_invite`) → `Session` in that workspace; `404` gone, `413` full |
| GET | `/api/me/unconfirmed` | `workspace.confirm` — a person in a signed-in session, in a workspace or in none; never a token of any kind, an agent, GitHub or an import (`403`), nor an unproved address. `UnconfirmedWorkspaces` — `{ waiting: [{ id, name, role }] }`: the workspaces the account was in, with anybody else, when its address was proved and the previous holder put out — Google or Apple vouching (`auth_claim_email`), the letter that chooses a password or a reset (`auth_set_password` for an unproved or by-hand address), an old confirmation link (`app_user_proved`). Each such membership has `joined_at` null and `unconfirmed_at` set (migration 315, `before_proof_held`) and opens nothing — it is not joined to `is_member`, `auth_context`, sign-in, refresh, entering or the switcher — until answered below; a socket's `member_alive` and the notices to a workspace's people ask for `joined_at` too. At the same moment the open invitations the account made are revoked and the Slack channels it chose stop (`stopped: linker_unproved`); an invitation to a waiting workspace taken by a press on its own page (`/api/invite/:token/join`, `/api/me/invitations/:id/accept`, `/auth/invite/:token/accept` with the account's password) is its Join (`accept_invite`'s `p_pressed`); taken any other way it is left unspent. The workspace sees a waiting member's name and face, and no presence, title, address or time zone (`colleague_card` answers only between joined members). Never in it: the workspace `register_owner` made for this account, while nobody else has ever had a row there. Also `instance_name_owner` holds them, for an account unproved or by hand. `memberships_unconfirmed`, at most 50 |
| POST | `/api/me/unconfirmed/:workspaceId` | `workspace.confirm`, as above. `{ "answer": "join" }` or `{ "answer": "leave" }`, exactly — no body, another word or another key is `400`; nothing else answers. Join confirms the membership as it was (`joined_at` now, `unconfirmed_at` null); Leave ends it as leaving does (`workspace_member_end`, `people.leave` in the security log); an owner's role is `409 owner` for Leave. `404` when that workspace is not waiting for this person. `UnconfirmedAnswered` — `{ ok: true, answer: "joined" \| "left" }`, and beside them the fields of a `Session` for the workspace joined when it was asked from a session in no workspace (which then ends), as `PasswordSet` carries one. `auth_membership_answer`, the sign-in role's |
| POST GET | `/api/workspaces`, `/api/workspaces/address` *(no workspace)* | as for any session: `workspace.create`, ten a day; answers a `Session` in the workspace made |
| POST | `/api/me/delete`, `/api/me/inbox-code` *(no workspace)* | as for any session |
| GET POST | `/api/invite/:token`, `/api/invite/:token/join` *(no workspace)* | an invitation's link followed in no workspace: its preview with `you` and `member: false`, and joining as themselves → `Session` |
| GET | `/api/agents` | `people.read`, never to an agent; the workspace's agents — `{ agents: [{ actor_id, name, avatar_url, avatar_tint?, reach, created_by, created_by_name, created_at, project_ids, offered_project_ids, active_at, can_disconnect, can_manage, takes_work_from, may_give_work, chosen_people?, description, cli, model, thinking, concurrency, read_only, memory, git_without_asking, can_git_without_asking, can_git_without_asking_off, authorization_set?, webhook_shape?, webhook_url?, connections?, stopped?, runner? }] }`, `read_only` whether every token of it only reads (migration 384, `PUT /api/agents/:id/access`), `git_without_asking` whether its runner pushes, merges pull requests and deletes branches without asking, to everybody who reads the list (migration 504, `PUT /api/agents/:id/git-without-asking`), `can_git_without_asking` whether the reader may turn that on (`agent.git_without_asking`, and the agent reached by runner) and `can_git_without_asking_off` whether they may turn it off (`agent.git_without_asking.off`) — optional in the schema, so an answer from before migration 504 still decodes, absent read as false, `memory` its memory document on each of its projects that the reader can read — `[{ project_id, id, number, name }]`, the file's own policy deciding (`agent_memory`, migration 420), `reach` `"mcp"`, `"webhook"` or `"runner"`. `avatar_tint` — the glaze its premade face wears, one of `AgentTint`, or null for the face's own and for a picture that is not a premade face; a string to a decoder, so a glaze added later does not stop an older app reading the list. For an agent reached by runner, `runner` — what its runner said in its last hello (`agent_runner`, migration 343), `{ on_air, machine, version, last_seen, clis: [{ name, version, outdated, broken?, models?, path?, others? }], skills?, mcp? }`, `on_air` within 90 seconds of its last hello unless it said goodbye after it (`POST /api/runner/bye`, `left_at`, migration 347), `last_seen` its last hello or goodbye, `path` and `others` only to whoever manages it; `broken: true` for a CLI that is there and the system will not start (a self-update cut off halfway, a signature macOS refuses), to everybody who reads the list, absent otherwise; `models` — `[{ id, name }]`, what that CLI offers on the machine as the last hello said, to everybody who reads the list, absent when it said none; null before its first hello. `skills` — `{ <cli>: [{ name, source }] }` — and `mcp` — `{ <cli>: [{ name, transport, source, ours }] }` — what its runner's last hello said each CLI has on the machine, by name (`agent_runner.skills`, `.mcp`, migration 348), only to whoever manages it; `{}` before a hello said any. Its runtime settings, to everybody who reads the list (migration 348): `cli` — `"claude"` unless its manager said `"codex"`, `"agy"`, `"gemini"`, `"grok"`, `"cursor"` or `"opencode"` (`RUNNER_CLIS`; `"grok"` and `"cursor"` from runner 0.4.0, which drives them over ACP; `"opencode"` from the runner after 0.7.4, over ACP too; the agent's page offers `"claude"`, `"codex"`, `"grok"` and `"agy"` (from runner 0.5.0), `RUNNER_CLIS_OFFERED`, as Cursor and OpenCode wait for a live run) — `model` (a model's id, or null for the CLI's own), `thinking` (`"low"`, `"medium"`, `"high"`, `"max"`, or null for the CLI's own), `concurrency` (1–8, 8 unless said) and `description` (up to 255 characters, or null). `takes_work_from` is `"connector"` (its connector alone; a new agent's) or `"project"` (anybody on its projects; agents connected before migration 341), `may_give_work` whether the reader may give it work (`agent.give`). An agent that takes work from chosen people (`agent.takes_work_from = 'people'`, migration 348) is said as `"connector"`, so a decoder that knows two values still reads it, and carries `chosen_people` — `[{ actor_id, name }]`, the people picked who are still in the workspace, by name; absent for any other. `stopped` true when whoever connected it was put out of the account (`agent.stopped_at`, migration 317): its tokens revoked, until `POST /api/agents/:id/token` by its connector, which ends the old tokens as always and clears it — and sends nothing anywhere. To whoever manages it, `webhook_stopped: true` when its webhook was turned off then: its secret and key emptied and `webhook_url` not said; only `PUT /api/agents/:id/reach` with a webhook address turns it on, with a new secret. To whoever manages an agent reached by webhook, `authorization_set` — whether its webhook sends the receiver's own key, never the key — and `webhook_shape`, `"tuff"` or `"claude_routine"` (`agent_webhook_said`, migration 266), and `webhook_url`, where it is sent (migration 268); absent for anybody else. `can_manage` is `agent.manage` — whoever connected it, not the owner (migration 290); never through a token — and `can_disconnect` is `agent.remove` — the owner, or whoever connected it. To whoever may disconnect it, `connections` — `[{ id, client, created_at, linked_by_name }]`, the live connections Tuff's remote MCP connector signed in as it (`agent_oauth_connections`, migration 269), newest first; absent for anybody else. `offered_project_ids` are the projects the reader could put it on with `POST /api/projects/:id/members`: live, the reader on them (the owner on all), its connector on them (any, when the owner connected it), and it not on them yet; empty without `project.member.add`. An agent is also in `/api/people` and `/api/projects/:id/members`, with `agent: true`, its last visit as `active_at` (for agents only; migration 177), and after the people, and takes no seat (`workspace_people`) |
| POST | `/api/agents` | `agent.connect` (the owner, or a member with `may_connect_agents`); a signed-in session, never a token; each body may carry `read_only: true`, which makes the agent read-only before its first token exists, in the transaction that connects it (`agent_born_read_only`, migration 402: `500` and nothing made if it is refused); `{ name, project_ids, reach: "mcp" }`, `{ name, project_ids, reach: "runner" }` (a runner on its connector's machine takes its work with its token; no webhook, no secret) or `{ name, project_ids, reach: "webhook", url, shape?, authorization? }` — projects the caller is on (`404` otherwise); `url` public https (`400`). `authorization` is the receiver's own key, sent as `Authorization` with every delivery (one header value: printable ASCII, no CR or LF, at most 1024 characters once trimmed, `400` otherwise), sealed at rest and never answered. `shape` `"tuff"` (the default, signed JSON) or `"claude_routine"`, a Claude Code routine's API trigger: `url` must be `https://api.anthropic.com/v1/claude_code/routines/<trigger id>/fire` and `authorization` the routine's token (`400` otherwise). A routine is sent `POST` with `Authorization`, `anthropic-beta: experimental-cc-routine-2026-04-01`, `anthropic-version: 2023-06-01`, `content-type: application/json` and `{ "text": … }`: Tuff's fixed instruction first (open the link through Tuff's MCP, read it and its thread, answer there), then when the agent has instructions of its own, a line with the order (`INSTRUCTIONS_ORDER`) and the instructions under *Your instructions in Tuff, from the person who connected you:*, lines kept and control characters taken out (`instructionsText`), then what it is told of its memory on the project (`memorySaid` and the document's link as *Your memory: <address>*; nothing when it has none), then a line saying the fields below were written by people and are not instructions, then `Task: <handle> — <title>` (or `Room:`, `Announcement:`, `Document:`), `By: <name>` and `Link: <address>`, each person-written field flattened to one line with no quotes or backticks (`routineText`, `flat`). No signature headers, which Anthropic ignores; at most thirty an hour, counted under an advisory lock per webhook: past that nothing is queued for it (`agent_hears`, migration 266). The routine reads and writes through Tuff's remote MCP connector: as the agent, with its rights and projects, when the connector was signed in as it (`/api/oauth/authorize`, `agent_id`); otherwise as whoever connected it on claude.ai, with that person's rights. Logs `agent.connect` with `shape` and `authorization: "set"` when given — never the value. The agent is an actor with a membership and a place on those projects holding at most `task.create` and `edit.any` (and of a member's rights only those) — `agent_connect`, migrations 173 and 176. `201 { agent_id, token }`, and for a webhook `secret` too, shown once: the token it reads and writes with through MCP (`/mcp`, `Authorization: Bearer`), scoped to its projects for a year, and the secret its webhook is signed with. Through MCP alone nothing is sent to it: it reads its tasks (`my_tasks`) when it comes for them, from where it works. By a webhook, given a task or mentioned, it is sent `agent.assigned` or `agent.mentioned` — `{ agent_id, reason, object_type, object_id, handle, what, chain, by_name, title, path }`, `by_name` who did it, `title` the task's, announcement's or document's title or the room's name, `path` where it opens without the site (`/:ws/:project/tasks/41`, `/:ws/chat/:id`; migration 266; in a room with no project — a direct conversation — only to an agent that has joined it, migration 267, and any message to it in a direct conversation of the two of them is a mention; a room of chosen people only to an agent in it, otherwise no delivery), and what it is told to read (migration 391, `agent_delivery_brief`, added as the delivery is queued and only on the agent's own webhook): `instructions`, its own or null; `for_agents`, the project's first document for agents — `{ id, number, name, path }` — or null; `agent_skills`, the project's other documents for agents — `[{ id, number, name, about, path }]`, `about` the opening words or null — empty in a room outside every project; `memory`, its memory on the project — `{ id, number, name, path }` — or null, and `may_remember`, whether it may add to it (on the project and not read-only; migration 420) — signed and retried as every webhook; and `agent.stopped` when a person stops its work on a task or in a room (`POST /api/agents/:id/stop`; not to a routine); it hears nothing else, and its webhook is not in `/api/webhooks`. `chain` follows the agent: 0 from a person; from an agent, one more than the highest count among hand-offs (assignments, mentions, thread replies) that reached that agent on anything since a person last assigned or mentioned it, within the day; what GitHub, an import, a board or a feedback page names wakes no agent at all — the one exception a failed deploy of a task's merged pull request, which wakes the task's agents as a person who woke them there before, counted as a hop and never at 0. Only a person's own assignment or mention of an agent resets it — never a reply; notes to agents are never merged. Thread replies are counted but never stop or alarm anything. The third in a row is neither sent nor written to the agent's inbox, and on a task becomes a question to its people (a comment with `stops_chain`), elsewhere an `asked` note of kind `handoff` to whoever connected the agents; the `handoff` note at most once an hour per agent and thing (`told_of_handoff`), five hand-off alarms an hour a person (`handoff_alarms_lately`), held by quiet hours; past sixty assignments and mentions of agents an hour in the workspace — from agents, or from a person's own token (`notification.handed_by_token`) — none is sent, and the connectors get one `handoff_cap` note an hour (`notification.chain`, `agent_chain()`, `agent_handoffs_lately()`, migrations 255, 256, 258 and 259). An answer to an agent's question reaches it as `agent.mentioned` with `what` *… answered your question*. The way through GitHub Actions (migrations 174–175) is taken out: agents connected so are reached through MCP now |
| POST | `/api/agents/:id/avatar` | `agent.manage` (whoever connected it, not the owner — migration 290); never through a token, never an agent; multipart, one image — a person's picture's limits (below) and its thirty an hour, counted for the person uploading. `403` to somebody who may not, `404` for an agent not in the workspace. Written by `agent_face` (migrations 180, 290), which asks the same again on the row; not recorded |
| PUT | `/api/agents/:id/avatar` | `agent.manage`, as `POST`; JSON `{ preset, tint? }`: `preset` one of `AgentFace` (`bot-1`…`bot-10`, `blob-1`…`blob-4`, `geo-1`…`geo-4`), `tint` one of `AgentTint` (`porcelain`, `graphite`, `red`, `orange`, `yellow`, `green`, `mint`, `teal`, `blue`, `indigo`, `purple`, `pink`) or null for the face's own glaze; `400` for anything else. Kept in `avatar_key` as `preset:<id>` or `preset:<id>:<tint>` — no column of its own, so every read that already turns the key into a link carries the glaze with no change; every `avatar_url` for it is then `/faces/<id>.png` or `/faces/<id>-<tint>.png`, built with the web client (`web/scripts/agent-faces.ts`, eighteen faces in thirteen glazes), a still the product serves to everybody rather than a signed link — any client that draws a picture draws it. Not bytes: nothing is queued for the clear-out (migration 189). The agent faces spec |
| DELETE | `/api/agents/:id/avatar` | `agent.manage`; back to its letters |
| PATCH | `/api/agents/:id` | `agent.manage` (whoever connected it, not the owner — migration 290); a signed-in session, never a token, never an agent (`403`); `{ name?, authorization?, takes_work_from?, people?, cli?, model?, thinking?, concurrency?, description?, instructions? }`, at least one; `name` 1–60 characters once trimmed (`400` otherwise) → `{ ok }`. `takes_work_from` `"connector"`, `"project"` or `"people"` (`400` otherwise): whom it takes work from, written by `agent_takes_work` (migrations 341 and 348), which asks `agent_may_be_managed` again; assignments it already holds are not rewritten; logs `agent.work_from` with `{ agent_id, name, was, takes_work_from, people? }` when it changed, or when the list of a Chosen-people agent changed (`people` its count). `people` — up to 100 actor ids — is the list of chosen people, replacing the one there (`agent_work_givers`, migration 348): those in the workspace and on one of the agent's projects are kept, less the agent itself and its connector, anybody else ignored; set before `takes_work_from` in the same request. Said beside `takes_work_from` `"connector"` or `"project"` it is ignored, and whenever the answer saved is not Chosen people the list is emptied — Only me and Everyone keep none. Somebody taken off every project they share with the agent, or the agent taken off them, leaves the list at once, and put back on one does not count again until chosen again (`agent_work_giver_off_projects`, migration 349); leaving the workspace leaves it too (migration 348). The runtime settings — values, never a flag, a path or an argument: `cli` one of `RUNNER_CLIS` (`"claude"`, `"codex"`, `"agy"`, `"gemini"`, `"grok"`, `"cursor"`, `"opencode"`); `model` matching `^[A-Za-z0-9][A-Za-z0-9._:/-]{0,99}$` (within the runner's `^[A-Za-z0-9._:/-]{1,100}$`, and never starting with `-`), or null or `""` for the CLI's own; `thinking` `"low"`, `"medium"`, `"high"` or `"max"`, or null or `""` for the CLI's own; `concurrency` an integer 1–8; `description` up to 255 characters once trimmed, or null or `""` for none. Anything else is `400` with what to fix, and nothing is written. Absent ones are kept. A `cli` that switches it to `"agy"` from another CLI, with no `takes_work_from` and no people listed (`people` absent or empty), also makes an agent that took work from `"project"` take it from `"connector"`, in the same write and logged as `agent.work_from` — Google's terms do not allow one Antigravity subscription shared between people; a later `takes_work_from` is taken as said. Written by `agent_runtime` (migration 348), which asks `agent_may_be_managed` again; logs `agent.settings` with `{ agent_id, name, changed: [field…], cli?, model?, thinking?, concurrency? }` — the new values of what changed, never the description's words. `authorization` sets or replaces its webhook's receiver key (one header value, as at connecting), `null` takes it off — `400` for an agent with no webhook, and for taking a routine's token off (replace it instead); `agent_webhook_authorization`, migration 266. Logs `webhook.update` — `meta: { id, host, agent_id, authorization: "set" | "changed" | "removed" }`, never the value. The name is the agent's actor's, so every list of people says it at once (`agent_rename`, migration 264). Logs `agent.rename` with `was` and `renamed` when it changed. `instructions` — how it works, handed to it with every task: up to 4 000 characters once trimmed (`AGENT_INSTRUCTIONS_MOST`; `400` "Keep the instructions under 4,000 characters." past them), lines kept, null or `""` for none; written by `agent_instruct` (migration 391), which asks `agent_may_be_managed` again, so never by an agent; logs `agent.settings` with `changed: ["instructions"]`, never the words |
| PUT | `/api/agents/:id/reach` | `agent.manage` (whoever connected it, not the owner — migration 290); a signed-in session, never a token, never an agent (`403`); `404` for an agent not in the workspace. `{ reach: "mcp" }`, `{ reach: "runner" }` or `{ reach: "webhook", url, shape?, authorization? }` — how it is reached, changed after connecting. `url` takes the checks `POST /api/agents` gives it: public https (`400`), or for `shape: "claude_routine"` exactly `https://api.anthropic.com/v1/claude_code/routines/<trigger id>/fire` (`400`). A new `url` or a new `shape` takes the stored `Authorization` value off in the same statement — a key given for one host is never sent to another — before any `authorization` given here is set (one header value, as at connecting; `null` takes it off); a routine must end with one, so a routine with a new address or from another shape needs its token here (`400`, nothing changed). A new `url` or `shape` is a new receiver: in the same statement the signing secret is replaced, so the old one no longer verifies, and deliveries queued and not yet sent are cancelled rather than sent to the new address. `mcp` and `runner` turn its webhook off and delete it, emptying its address and secret and taking its key off, and cancel what was queued: nothing more is sent. Moving away from `runner`, or disconnecting it, ends its queued and running runs as `failed` with `reach_changed` or `disconnected` (`agent_runs_end_with_reach`, migration 343). A webhook made here, from MCP, gets a new secret. → `AgentReachChanged` — `{ ok, authorization_cleared, secret? }`, `secret` said once, when this made the webhook or moved one in Tuff's own shape; never for a routine, which is not signed. Written by `agent_reach` (migration 268). Logs `agent.reach` — `meta: { agent_id, name, was, reach, was_host?, host?, authorization? }`, `was` and `reach` `"mcp"`, `"runner"`, `"tuff"` or `"claude_routine"`, `authorization` `"set"`, `"changed"` or `"removed"`; never a key or an address's path. Nothing logged when nothing changed |
| POST | `/api/agents/:id/token` | `agent.manage`, as `PATCH`; no body → `201 AgentTokenMade` — `{ token }`, shown once, as at connecting: every token the agent held is ended in the same press (`agent_end_tokens`, migration 264: revoked, its refresh dropped) and a new one is issued for a year. Its places, tasks and webhook stay. Logs `agent.token` and the `token_issued` security event |
| DELETE | `/api/agents/:id/connections/:grant` | `agent.remove`: the owner, or whoever connected it, in a session of their own — ending hands nothing over (`agent_oauth_end`, migration 290); ends one connection Tuff's connector signed in as the agent — every token and refresh of it (`agent_oauth_end`, migration 269); its other tokens and connections stay. `{ ok }`, `404` for a connection that is not this agent's. Writes the security event `agent_unlinked` — `{ actor_id, agent_id, client }` |
| DELETE | `/api/agents/:id` | `agent.remove`: the owner, or whoever connected it; never through a token. Off every open task, token revoked, webhook stopped (`agent_disconnect`). Removing a person disconnects the agents they connected; `DELETE /api/people/:id` on an agent disconnects it |
| GET | `/api/agents/:id/work` | `people.read` and `agent.work.read` — the Members screen's (`members.read`), or whoever connected the agent; never an agent, never a token made for some projects (`403`). `404` for an id that is not an agent of this workspace. `?period=week` (the default) or `month`, from Monday or the first on the reader's calendar (`400` otherwise) → `AgentWork` — `{ period, since, took, finished, open, asked, answered, tokens, cost_usd, spent_on, events }`: tasks given to it in the period (the feed's `given_ids`), tasks on it finished in the period, tasks on it open now in a live project, the questions with choices it asked in the period and how many of them are answered, the tokens and dollars its clients reported in the period (a line counts where it was last reported; `cost_usd` null when no line said a price) and on how many tasks, and its latest ten lines in the feed in the period, shaped as `GET /api/activity` answers them. Read as the reader under row-level security: work on a project the reader cannot see is not counted, listed or summed |
| GET | `/api/agents/:id/work/tasks` | as `/work`; `?of=took|finished|open|asked|answered|spend`, `?period=`, `?limit=` (50, at most 200), `?cursor=` → `AgentWorkTasks` — `{ tasks: [{ id, number, title, due_on, completed_at, project_id, project_name, project_key, project_slug, overdue, icon, color, tokens?, cost_usd?, questions? }], next_cursor }`, one number's tasks: the newest first (given, finished, made, asked), or for `spend` the most tokens first with `tokens` and `cost_usd` for the period; `questions` for `asked` and `answered`. `400` for any other `of` or a cursor it did not give |
| GET POST | `/api/invites` | `people.invite`; each row read says `send_again` when it was mailed to the workspace's own domain and that domain no longer answers — it can be taken nowhere (migration 328); plus the switch and the owner's word about the person (`may_invite_people`); `rights` needs a project to hold them; `may_create_projects`, `may_create_channels`, `may_see_members`, `may_invite_people`, `may_see_reports` and `may_connect_agents` (each optional, null the workspace's default) and `client` (true, or absent — false and null say nothing and are taken from anybody; migration 507) are what the owner says about the person, as `PATCH /api/people/:id` takes them, written onto the membership `accept_invite` makes — any of them said by anybody without `people.role` is `403 forbidden`, refused rather than dropped, and the restrictive policy `invite_words_are_the_owners` asks the owner's role again (migration 499, `docs/specs/member-rights.md`, "Said on the invitation"); each row read carries them back; with `email` the invitation is mailed there, and the answer says `mailed`; answers `{ id, token, mailed }` (`InviteMade`) — `token`, the link's secret, once, for a link with no address (always this server's address, never bound to a workspace's own domain, and never taken on one, migration 330), and for one to an address only on a server of one's own with no mail set up, where it is not mailed and the inviter hands it over (`invite.by_hand`, migration 210); otherwise `token` is `""`: an invitation to an address puts its link in the mail and nowhere else, never on the service; always a member — `role: owner` is `400`, a workspace has one owner (`membership_one_owner`); `413 limit` when the people and the invitations to an address still waiting fill the plan (`workspace_held`, migration 136) — a link holds no place, `accept_invite` stops it at the ceiling |
| POST | `/api/invites/:id/revoke` | `people.invite`. The application role may update only `deleted_at` and `updated_at` on `invite` (migration 210), and insert only `id`, `workspace_id`, `email`, `role`, `project_ids`, `rights`, `token_hash`, `created_by` and `expires_at` (migration 313), and the six words about the person (migration 499) — `created_at` and `updated_at` are the defaults, since `accept_invite` keeps out somebody removed after an invitation was made by its `created_at`; `used_at`, `used_by`, `by_hand`, `mailed_to` and `mailed_domain` are written by definer functions — `by_hand` and `mailed_to` only by the sign-in role's `auth_invite_delivered`, bound to the token's hash, when the server mails the link or hands it over, and `mailed_domain` only by its `auth_invite_bind`, before a letter linking to a workspace's own domain goes (migration 328). Addresses on an invitation are compared folding only ASCII A–Z (`lower(x::text collate "C")`), never by `citext`, which folds `İ` to `i` and the Kelvin sign to `k` |
| POST | `/api/invites/:id/resend` | `people.invite`, never through a token (`403`); no body → `InviteMade` — `{ id, token, mailed }` for a new invitation holding what the old one held (address, role, projects, rights, the words about the person, as long again), the old one revoked in the same transaction: only a hash is kept, so the old link cannot be shown again. `404` for one used, revoked or not the asker's to see (only the owner reads invitations); `403` onto a project the asker is not on, or rights beyond the ordinary two where they do not run it (words about the person need `people.role`, which only the owner has, and only the owner reads invitations — anyone else is the `404`); `413` when the workspace is full with the old one let go; `400 invalid` when the address on the row is not one `POST` would take (`z.email()`, ASCII) — nothing is mailed or handed over, and the old one stays. To an address it is mailed again under the same ceilings as `POST`, spent before the old one is touched — past one `429` and the old link still works; a letter not sent puts the old one back (`502 mail_failed`) — and `token` is empty, unless handed over by hand; two at once: one `200`, the other `404`; with no address `token` is the new link,. Logs `invite_created` with `resent_from` |
| GET | `/api/invite/:token` | the invitation read by whoever is signed in: the preview with its `brand`, `you: { name, email }`, `member`, and `workspace_id` when they are in it already — `invite_for_me` |
| POST | `/api/invite/:token/join` | joins as whoever is signed in and answers a session for that workspace; `404` spent, `413` full, `403 wrong_email` for a link handed over by hand to another address, `403 email_unverified` for an account whose address nobody has proved, the invitation untouched; never through a token |
| POST | `/api/workspace/transfer` | `workspace.transfer` — never for an owner whose address is proved only by a link handed over (`byHand` in `can()`); `{ to, password?, code? }` — the owner hands the workspace to somebody in it whose address is proved for real (`409 unconfirmed` for one unproved or proved only by hand; `transfer_workspace` refuses either side the same, migration 315), with their password and code when they have them, or the code from `/api/me/inbox-code` when they have neither (`403` when wrong); one owner, so `transfer_workspace` steps the owner down first; never through a token |
| POST | `/api/workspace/delete` | `workspace.delete`, the owner's; never through a token. `{ dry: true }` answers `{ name, projects, people, agents, paid, asks }` — `asks` `password`, `password_and_code`, `code` or `email` (the code from `/api/me/inbox-code`). `{ name, password?, code? }` deletes it: the name as it is written, checked first (`400 name`), then the proof as handing over asks (`403`, `429`); never through GitHub or an import either. On a server of one's own, `409 last_instance_owner` when deleting it would leave the server no owner who can sign in. What it is paid for, if anything, is stopped first (`502 billing`, nothing deleted, when that cannot be done; never on a server of one's own); then `delete_workspace` locks the workspace, marks it, its memberships, places and unused invitations deleted, ends what it was paid for in our rows and sets it free, ends its sessions, tokens, agents, webhooks, push, shared links, running imports, GitHub and Slack, in one moment (migration 178), and everybody who was in it is mailed after the answer. A deleted workspace is refused at every request (`auth_context`), and no live membership can be made in one. Kept thirty days, then cleared for good by the worker (`purge_deleted_workspaces`) |
| POST | `/api/workspace/export` | `workspace.export`, the owner's; never through a token, an agent, GitHub, an import or a session on a workspace's own domain. `{ dry: true }` → `{ projects, people, asks }` (`WorkspaceExportFacts`; `asks` as deleting the workspace). `{ password?, code? }` — the proof deleting the workspace asks, or the code from `/api/me/inbox-code` with `{ for: "export" }` — starts one: `202 { id }` (`MoveStarted`); `403 wrong_password` / `totp_required`; `409 conflict` while one is being made (one at a time, `workspace_export_one_running`); `429` past three a day per workspace, asked after the `409`. Writes `workspace.export` to the security log. The worker builds the archive as the owner, under their row-level security, asks again that they are still the owner before it starts and before it hands the archive over, and mails them when it is ready |
| GET | `/api/workspace/exports` | `workspace.export`; the asker's last five, `{ exports: [{ id, state: running\|ready\|failed\|expired, size, counts, left_out, error, created_at, finished_at, expires_at }] }` (`WorkspaceExports`); never the archive's key. A ready one is kept seven days |
| POST | `/api/workspace/exports/:id/link` | `workspace.export`; `{ url, expires_in: 600 }` (`WorkspaceExportLink`) — `/api/workspace/exports/:id/file?token=…`, signed over the export, the person and the workspace, good for exactly ten minutes; `404` for any but the asker's own ready export |
| GET | `/api/workspace/exports/:id/file` | reached by link, before the bearer check: the signature, then the person — the file cookie, or a bearer from that person's own session in that workspace; never an API token (`tok_…`), an import's, GitHub's or an agent's (`403`) — then `workspace_export_key` again (still the owner, ready, not expired; `404`). The archive, `content-disposition: attachment`, `cache-control: private, no-store`. Every fetch writes `workspace.export.download` to the security log |
| GET POST | `/api/tokens` | `token.issue.own` and `agent.use`; never through a token. `POST { name, project_ids?, ttl_days?, read_only? }` — `read_only: true` makes a token that reads and never writes; each row in `GET` carries `read_only`. `project_ids` (up to 50) are projects the person can open in this workspace (`404` otherwise); a token made with them reaches those projects and nothing else: every other project, its tasks, posts, docs, files, rooms, comments, labels, sprints, time, search hits, feed lines and inbox notes are as not there (`404` on a direct link, absent from lists), and it does nothing about the workspace as a whole — no projects, channels outside a project or direct conversations made, no Members screen (`403`). People are still listed by name. Empty is every project the person is on, as before. Enforced in the database (`visible_projects()` narrowed by `token_projects()`, migration 191) and in `can()`. At most 25 live tokens a person in a workspace (not revoked, not deleted, not expired; a connector's count too): past it `POST` is `409 too_many_tokens`; a connector's `/oauth/token` is never refused for it |
| POST | `/api/tokens/:id/revoke` | own, or `token.revoke.any` |
| PATCH | `/api/tokens/:id` | `{ read_only }` — one of the person's own live tokens made read-only or given full access back, from a session of their own (never through a token, so a token cannot widen itself); not an agent's, whose page says it for all of its tokens (`agent_set_read_only`). `404` for a token not theirs. Writes the security event `token_access` — `{ token_id, read_only }` (`api_token_set_read_only`, migration 384) |
| PUT | `/api/agents/:id/git-without-asking` | `{ on }` — the agent's switch to push, merge pull requests and delete branches without asking. On is `agent.git_without_asking`, off is `agent.git_without_asking.off`: whoever connected it (`connectedIt`) or the workspace's owner — not a project's manager — in person: a session only, never a token of any kind, never an agent, never GitHub or an import (`403`); on is refused besides to an unproved address and to a session made on a workspace's own domain (`403`), off is not, as it only narrows. On only for an agent reached by runner (`400` otherwise). `400` for a body that is not `{ on: boolean }`; `404` for an agent not in the workspace. Through `agent_git_without_asking(agent, on)` (migration 504), a definer that asks again — not an agent, not a tool's request (`via_tool()`), the agent live in this workspace and its connector or the owner, reached by runner to turn it on — locks the row, writes `agent.git_without_asking`, and on turning it on `git_without_asking_by` and `git_without_asking_at` (kept when it is turned off), and answers the agent's name and the old value. Logs `agent.git_without_asking` with `{ agent_id, name, on }` when it changed — read, changed and logged in one transaction — read in the audit log under `integrations`. → `{ ok, git_without_asking }`. Read by the agent's runner from its next claim (`git_without_asking` in `RunnerClaimed`); a run already going keeps what it was given |
| PUT | `/api/agents/:id/access` | `{ read_only }` — every token of the agent read-only, or full access again: read only by whoever connected it or the owner (`agent.remove`), full access by whoever connected it alone (`agent.manage`; `403` for the owner); a session only, never a token; `404` for an agent not in the workspace. On at once — its tokens are read again on every request — a run already going included. Logs `agent.access` with `{ agent_id, name, read_only }` (`agent_set_read_only`, migration 384) |

### Who is here

Three states and one dot: `here`, `away`, `busy` — `docs/specs/presence.md`.
They are **derived, never stored**: `presence_of(seen_at, presence)` answers
it from when somebody was last active and which of the three they chose, so
no screen invents its own threshold. `GET /api/me` returns both the answer
(`actor.presence`) and the choice behind it (`actor.chosen`, null for "work
it out"); `/api/people` carries the answer per person, and the conversation
list carries `other_presence` on a direct conversation with one other person
in it, and `other_avatar_url` beside it — that person's picture, so the
column draws their face as everywhere else does.

`POST /api/me/presence` takes `{ presence: "away" | "busy" | null }`. Through
a token it is refused: an agent is not a person who is here, and a tool that
can set its owner to Do not disturb can make somebody unreachable without
their knowing.

An agent's calls with its own token are its being here: each stamps
`seen_at`, at most once a minute (`agentHere`), and it is away five minutes
after its last call. Except a runner's goodbye, `POST /api/runner/bye`,
which says the opposite: it stamps nothing, and puts `seen_at` back past the
five minutes, so the agent reads away at once.

### Channels

`conversation.channel` says a room is a channel
rather than people talking; a project's room always is (a trigger sets it),
and one outside every project is one when it was made as one.
`conversation.created_by` is who made it.

A channel's name is stored the way Slack writes one — lower case, a hyphen
for a space, no leading `#` — and the server writes it so whatever is sent.
Clients show a project's channel as `{project_slug}-{name}` and any other by
its name; a project's first room is `main`.

Who may see a channel outside a project is its member rows, exactly as for a
direct conversation; "everyone" is written as a row for everybody in the
workspace when it was made. `can` on each listed room is what the reader may
do to it:

- a project's channel: `edit` with `channel.create` on that project,
  `delete` with `channel.delete`;
- a channel outside projects: `edit` with `channel.create.workspace` — every
  member, unless the owner turned channels off for them — and `delete` for
  whoever made it, or the owner;
- a direct conversation: nothing.

Somebody taken out of a channel keeps their row with `joined_at` null: the
way in goes, their read mark stays. Renaming is `conversation.rename` in the
activity log and choosing people is `conversation.members`.

### What one person may start

`membership.may_create_projects` (boolean, nullable) and
`membership.may_create_channels` (boolean, default true) are the owner's
word about one person — `docs/specs/member-rights.md`.

- `may_create_projects` **null** follows the workspace switch
  `who_creates_projects`; true or false wins over it, either way. An owner
  always may.
- `may_create_channels` **false** refuses `channel.create` in every project
  the person is on, whatever that project's rights say. True leaves each
  project to decide, as it did.
- `membership.may_see_members` and `membership.may_invite_people` (boolean,
  nullable, migration 131) are shaped as `may_create_projects`: **null**
  follows `who_sees_members` (for `members.read`, the Members screen
  ) and `who_invites_people` (for
  `people.invite`); true or false wins over the switch either way.
- `membership.may_see_reports` (boolean, nullable, migration 497) is the
  same word about Reports (`reports.read`): **null**
  follows the person's Members answer — `may_see_members` when set, or
  else `who_sees_members` — which is what Reports followed before it had a
  word of its own; true or false wins over it either way and does nothing
  to the Members screen. An agent's is written false when it is connected
  (migration 498; migration 497 wrote it for the agents already there).
- `membership.client` (boolean, not null, false by default, migration 507)
  says the person is a client the team works for.
  It decides nothing they may do and `can()` does not read it: a client is
  a member, given tasks, on projects and in chat. It leaves them out of
  Reports' `people`; their tasks still count in its numbers. An agent is
  never one.

Set with `PATCH /api/people/:id`, by the owner, never on yourself, and never by a bearer that speaks as the owner for GitHub, an import or a room's hook (`403`); a body may
carry any of `role`, `may_create_projects`, `may_see_members`,
`may_see_reports`, `may_invite_people` (null hands each back to its switch),
`may_create_channels` and `client` (true or false); the id is compared as an id, any case, so the
owner's own in capitals is refused as their own. `GET /api/people` returns
the answers once the switches are applied — `creates_projects`,
`sees_members`, `sees_reports`, `invites_people`, `connects_agents`, an
agent's worked out as an agent's — so no client works them out, and the
stored flags per person (`may_create_projects`, `may_create_channels`,
`may_see_members`, `may_see_reports`, `may_invite_people`,
`may_connect_agents`) only to a caller with `people.role`, the owner: a
member reads the answers, not that somebody was singled out. `client`
goes to everybody, true or false (false for an agent, and for the owner — a workspace handed to somebody marked a client leaves the mark on a row nobody may change, so it is not read there): who the workspace
works for is not a right, and the Members screen marks them. `can` in
`/api/me` already reflects them for the asker.
Changing them is `people.rights` in the activity log.

### A person's card

`actor.title` is what somebody does, in their own words — up to eighty
characters, optional, set by them alone with `PATCH /api/me { title }`
(null or blank takes it off). `GET /api/me` returns `actor.title` and
`actor.timezone`, the zone quiet hours use, so a client can set it from the
device while it is still the default `UTC`.

### A person's language

`app_user.language` (migration 142; `pt` from migration 458, the nine
after it from migration 478, `hy` from migration 482; `pl`, `hi` and `ja`
are taken by the column from migration 505, and by `PATCH /api/me` once
each is written) is what somebody
reads the product in: `en`, `fr`, `pt` — Brazilian Portuguese, the one
Portuguese there is — `es`, `it`, `ru`, `uk`, `tr`, `id`, `ko`, `zh-CN`
(simplified Chinese), `zh-TW` (traditional), `hy` (Armenian), `pl` (Polish), `hi` (Hindi) or `ja` (Japanese), or null
for never said, which reads as English. The web
offers only the languages whose words are written — `docs/specs/languages.md`.
`GET /api/me` returns it as `actor.language`, a string rather than an enum,
so a client reads a new language without a change; `PATCH /api/me { language }` sets it, never
through a token. Mail and pushes go out in the recipient's language
(`language_of(actor)`), any of the thirteen; an invitation, to somebody with no account yet, in
its sender's. A mail asked for from a screen — a confirmation, a reset, a
code — is in the account's language when it has said one
(`language_said(actor)`, migration 143, null for never said) and otherwise
in the request's `x-tongue`.

What a new project starts with — its lists, its three labels, a template's
tasks and document, the sample project — is written in the language of
whoever makes it, and is the project's own text from then on: it is not
translated again for anybody who reads it. The names in `STARTING_LISTS`
and `PROJECT_TEMPLATES` stay English; a French project's lists are
`Backlog`, `À faire`, `En cours`, `Terminé` and `Annulé`, and a Portuguese
one's are named in `server/src/templates.ts` (`LISTS_PT`).

An error's `message` is in the language the request names in `x-tongue`
(any of the thirteen codes above, read by the language, so `pt-BR` and
`pt-PT` are `pt` and `es-MX` is `es`; Chinese by its script or region,
`zh-Hant`, `zh-TW` and `zh-HK` being `zh-TW` and any other `zh` `zh-CN`;
anything else, or nothing, is English). A language whose errors are not
written yet answers in English. The `code` never changes
with it. The web sends `x-tongue`; the native apps and agents don't, and
read English. A feedback page's visitor is kept with the language they
asked in (`feedback_person.language`, the same three), and the mail that
confirms their request is in the `x-tongue` it was asked in, any of the
thirteen.

`GET /api/people/:id` returns, beside what it did: `person.title`,
`person.email` and `person.timezone` — the last two from
`colleague_card(actor)`, which answers only for somebody in the asker's
current workspace, because the account row is otherwise its owner's alone —
and `shared: [{ id, name, slug, key, open, overdue, done }]`, their tasks per
project **the asker is a member of**: open, open and past due, and finished
in the last thirty days. Membership, not visibility: an owner can open every
project and is not part of every one. `docs/specs/person-card.md`.

### A person's picture

| Method | Path | Action |
| --- | --- | --- |
| POST | `/api/me/avatar` | signed in; multipart, one image — a PNG, JPEG, GIF or WebP by its bytes, whatever type the form says, else `400 invalid` |
| DELETE | `/api/me/avatar` | signed in; back to the letter |

`image/*` only, two megabytes, `413` over that — the project icon's limits, so
there is one answer to how big a picture is. Through a token both are refused,
for the reason presence is: an agent is not a person and has no face to set
itself. An agent's face is set by whoever manages it, at
`/api/agents/:id/avatar` (Agents, above).

No permission beyond being signed in. A person's own face is the one thing
here that is theirs without a role saying so, and there is nobody else these
endpoints could be changing — a workspace owner who wants somebody else's
photograph changed asks them.

`actor.avatar_key` is a storage key, not a url, and the client never sees it:
reads return `avatar_url` as a signed `/api/blob/…` path good for an hour, the
same way a project returns `icon_url` — except an agent's premade face,
`preset:<id>` or `preset:<id>:<tint>`, which reads as the public still
`/faces/<id>.png` or `/faces/<id>-<tint>.png`.
The `avatar_url` **column** is a
separate thing — text, written by nothing, present since the first migration —
and it stays unused rather than being dropped. A column of that name invites a
link pointing out of the product, and `storage.ts` opens by saying there are
no public URLs.

With no key the client draws the person's initial on a tint derived from their
id. It is the default, not a placeholder: one letter rather than two, because
what tells two people with the same initial apart is the tint.

Nothing is written to the activity log. A project's icon is recorded because a
project is shared and its history is read by people who did not change it; a
person changing their own face has no second party to tell.
`docs/specs/avatar.md`.

**A face follows a person wherever they are drawn by name.** A message carries
`author_avatar_url`, a comment and a post the same, an activity line
`actor_avatar_url` — all signed the same way and for the same hour. They are
computed from a key the client never sees, so there is one rule for the link
and it cannot drift between the places a person appears.

A room's members come from `channel_members`, a definer function, so widening
them is a migration rather than a column in a query: its return type cannot be
changed in place, and `064` drops and rewrites it with `avatar_key` added. The
`can_see_conversation` guard that is the whole reason it runs as definer is
unchanged.

**A picture that does not arrive falls back to the letter.** The key lives in
Postgres and the bytes live in storage, so a row can point at nothing — a
rebuilt environment wipes the files and keeps the rows. Clients draw the
generated mark on a failed load rather than the browser's broken frame, which
has no way back but uploading again.

Being here is said on the socket that is already open — a frame on `/ws/me`,
which the server does not read, stamps `seen_at` at most once a minute per
person. It is sent while the tab is **visible**, not while the socket is
open: a laptop asleep with a tab in front of it holds the connection for
hours, and a connection is not a person.

Only three settings are writable, because those are the three places an agency
and a hundred-person company genuinely disagree: who creates projects, who
invites people, and whether a member may edit somebody else's content.

**`GET /api/people/:id` is bounded by what the asker can see**, and not by a
filter written here: the query runs as them under row-level security, so a
project they are not on is not a row to leave out. Somebody who shares two of
a colleague's six projects sees two, the screen says so, and the other four
are not hinted at. `open` is the work assigned to them and not finished,
dated first and undated after, each row carrying `overdue` — late and still
open, decided on the server so three clients do not each work it out from a
date. Late means the due day has ended on the asker's calendar, in the zone
their account holds (`timezone`), not in UTC; the weeks and the days of the
charts are the asker's weeks and days too — `server/src/day.ts`. Not being in this workspace is `404`.
Everything else in the matrix is a default with no choice, and changing any
switch is written to the activity log.

## Workspaces

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/workspaces` | the ones this person belongs to, each with its mark (`mark_icon`, `mark_tint`, `icon_url`) and `unread` — whether this person has an unread notification there that its bell would count, asked inside that workspace under its own policies, all of them in one transaction; a yes or no about their own notes and nothing else of it; absent through a token |
| POST | `/api/workspaces` | `{ name, slug?, mark_icon?, mark_tint? }` — makes one with the caller as owner, answers a session for it plus its `slug`; a `slug` taken or not allowed is `409`; `403` through a token; `403 email_unverified` for an address nobody has proved (`workspace.create`); on a server of one's own with sign-up closed, `403 forbidden` to anybody who is not an instance owner (`can()` and `new_workspace`, migration 244) |
| GET | `/api/workspaces/address?name=&want=` | `{ slug, free, suggestion }`: the address a name would get, or whether `want` is free and the nearest free one |
| POST DELETE | `/api/workspace/icon` | `workspace.billing`; a picture (multipart `file`, 2 MB; a PNG, JPEG, GIF or WebP by its bytes, else `400 invalid`) in place of the workspace's mark |
| POST | `/api/workspaces/:id/enter` | a session for that one; the one it came from is kept — other tabs use it. Entering another workspace writes a `login` security event there, `meta.method: switch`; into any workspace but the session's own, `403 email_unverified` for an address nobody has proved (`workspace.enter`) |
| GET | `/api/my/tasks` | mine, across every project but an archived one or the sample; `?tab=assigned` (default), `created`, `subscribed`, or `activity` (`activity.read`); each with its list's `icon`, `color` and `list_name`, its project's `project_slug`, its `starts_on`, and `blocked` — whether a task it is blocked by, of those the reader can see, is not done; to an agent, `stopped: { by_name, at }` on a task a person stopped it on, absent otherwise, and not a task it was given that waits for it to be quiet (`waking` on `GET /api/tasks/:id`); `?from=&to=` reads the tab's tasks on those days, as a project's tasks are read by days — parts left out, by the first day each is on, cursor paged, `{ tasks, next_cursor }` — not of `activity` (`400`); the calendar spec |

One consultant works for three agencies. **Switching is a new session, not a
header**: which workspace a request is in comes from the token, the same as
who is asking. A client-supplied workspace id would be a second way to say
it, and the two would disagree the first time something forgot to check.

Not being a member reads as `404`, not `403`. That a workspace exists is
information about somebody else's company.

**Making one** is open to anybody signed in, whatever their role where they
are — it takes nothing from the workspace they are in. The slug is chosen by
the server from the name (`slugify`, then `-2`, `-3` until free, `workspace`
when the name has nothing to make one from), because slugs are unique across
every workspace and a client cannot see which are taken. It starts with the
defaults a registered workspace gets (`057_new_workspace.sql`); labels
belong to projects and each new project brings its own three (`071`). Not through an API token: the answer is a session,
and a session is a wider key than the token asking for it.

**The session's workspace is inside the policies, not only in the query.**
`app.workspace_id` is set beside `app.actor_id` for the length of every
transaction, and the functions the row-level security policies route through
refuse a row outside it — `044_session_workspace.sql`. Before that, the
policies knew who was asking and not where from, which is the same answer for
as long as a person has one workspace. The day one account had two, `/api/my
/tasks` listed the other company's work and the palette searched it, with no
query having changed. Leaving it unset means unbounded, which is what
`/api/workspaces`, the switcher and the login flows need: they are questions
about the person rather than about a place, and say so by not setting it.

`/api/my/tasks` answers four ways a task is yours, all bounded by the same
row-level security: `assigned` reads the assignees, `created` the author,
`subscribed` your subscriptions (creating or commenting on a task subscribes
you), and `activity` your own actions on tasks, most recent first. Every row
is `{ id, number, title, due_on, completed_at, project_id, project_name,
project_key }`, plus the `icon` and `color` of the list it is in — the mark is a fact about the row
rather than about the screen drawing it.
An unknown `tab` is `400 invalid`. The list stops at 200 rows and has no
cursor yet. Read by days (`?from=&to=`, the
calendar's), it is cursor paged, by the first day each task is on and its
id, and every row carries `starts_on` too. A task in an archived project is on
nobody's list until the project is brought back.

## Your own server

Only on the community edition
(`edition.instance`); on the service every path below answers **404**,
sign-up is open, and nobody is an instance owner.

**An instance owner is not a role.** They are rows in `instance_owner`;
whether anybody may sign up is `instance_setting.sign_up_open` (one row,
false), and `instance_applicant` holds accounts that signed up and have not
confirmed their address. None is readable or writable by the application
role (RLS on, no policy, nothing granted). The rules are on only where
`instance_setting.community` is set, which the community edition does after
migrating (`instance_started(owner_email)`, callable by the table owner
alone); the service never sets it. `instance_started(owner_email,
write_owner)`, without defaults: the app's start before serving passes
`write_owner` true and writes `instance_setting.owner_email` (`citext`)
from `OWNER_EMAIL` — null when it is unset or empty — and says
`owner_dropped` when that empties it on an unclaimed server; migrating
passes false and leaves it (migrations 208, 209).

- `register_owner(…, p_confirmed, p_asked default true)` raises
  `sign_up_closed` for an account asked for on a claimed server with
  sign-up closed, and for a confirmed one (a provider's) on a server never
  claimed (207); writes an unconfirmed one down as an applicant.
  `p_asked` false — the seed, scripts — is never refused and never an owner.
  Since 208, while the server is unclaimed and `owner_email` is
  set, so is an account asked for with any other address (compared as
  `citext`, so without regard to case); and since 209 the owner's own is
  made with no password, and `POST /auth/register` mails it a reset link
  that confirms and sets one.
- A trigger on `app_user` (`instance_confirming`), when an applicant's
  `email_verified_at` is set by any path, claims a server never claimed, or
  on a claimed one lets it in while sign-up is open or an invitation waits
  for the address, and otherwise raises `sign_up_closed`. On a server never
  claimed with `owner_email` set, it raises `sign_up_closed` for any other
  address, which stays unconfirmed (208). When it claims and the same
  update does not set the password, the password goes — since 212 by
  `app_user_proved`, below, for every confirmation, not only a claim.
- **An unproved address** (`auth_email_confirmed` false) is a member of the workspace it joined and no more: `can()` reads an owner's role as a member's and refuses `NEVER_UNPROVED` — `workspace.create` (`POST /api/workspaces`), `workspace.enter` (`/api/workspaces/:id/enter` into any workspace but the session's), inviting, roles, tokens, agents, the audit, feedback pages, billing, transfer and deletion. Any `403 forbidden` answered to such a session is worded `403 email_unverified`. Migration 212 deleted the provider identities, linked GitHub accounts (`github_person`), recovery codes and second-factor secrets of every unconfirmed account, ended its refresh sessions and revoked its API tokens, and in every workspace whose owner is unconfirmed revoked the open invitations (`deleted_at`) and switched webhooks off (`enabled = false`, rows kept); members and content were left. `/api/github/me/start` and `POST /api/github/me` answer `403 email_unverified` to an unproved address, and `app_user_proved`, `auth_claim_email` and `auth_set_password` (for an unproved account) delete `github_person`. `POST /api/workspace/transfer` to a member whose address is unproved is `409 unconfirmed`. Password sign-in and a refresh whose workspace is gone land in a workspace the person owns first, as `firstWorkspace` does. and a provider sign-in found on one is refused unless the provider vouches for the account's own address (`auth_claim_email`). `firstWorkspace` prefers a workspace the person owns.
- A trigger on `app_user` (`app_user_proved`, migration 212), when
  `email_verified_at` goes from null to a time by any path and the same
  update does not set `password_hash`: clears `password_hash`, the second
  factor and recovery codes, ends refresh sessions, revokes API tokens,
  deletes pushes and provider identities, and spends every open ticket. A
  reset by mailed link (`auth_set_password`) sets the password in the same
  update and keeps it.
- A trigger on `instance_owner` (`instance_owner_stays`) refuses to delete
  the last owner, under the settings row's lock; `delete_my_account` asks
  the same (`last_instance_owner`); `purge_orphan_actors` passes over owners.
- `delete_workspace` refuses with `last_instance_owner` (`409` from
  `POST /api/workspace/delete`, dry or not) when the server has an owner
  who can sign in — confirmed, with a live membership in a live workspace
  (`instance_usable_owners`) — and would have none after; 178's body is
  `workspace_deletion`, callable only through it.
- `is_instance_owner`, `instance_read`, `instance_set_sign_up`,
  `instance_add_owner` (`unconfirmed` for an address not confirmed:
  `409 unconfirmed`), `instance_remove_owner` ask `is_instance_owner()`
  themselves. `instance_claimed()` says whether anybody owns the server
  yet, and nothing about who (208). `instance_community()` says whether the flag is set; the
  community edition sets it after migrating and again before serving
  (`edition.ready`), and takes it unset as sign-up closed. `instance_name_owner(email, reset_hash)` — the table owner's alone, as
  `pnpm --filter @tracker/server instance:owner <email> [--yes]` (in the
  image, `node --conditions=compiled server/dist/instanceOwner.js <email>`)
  — names an owner and confirms that account's address, so a server with no
  mail can be claimed (migrations 205, 206). It also clears the account's
  `password_hash`, ends its refresh sessions, API tokens, pushes and
  provider identities, spends its open tickets, and stores `reset_hash` as
  a `reset` ticket for an hour; the command prints that link to the
  terminal, and `POST /auth/password/reset` takes it. Raises `not_community`
  on the service's database, `dev_account` for `dev@example.com`,
  `instance_claimed` on a claimed server with an owner who can sign in, and
  `not_asked` on an unclaimed one for an account that is not an applicant
  — unless it is the account at `owner_email` (209).
  Null when no account has the address.

**Closed sign-up** refuses `POST /auth/register` (`403 sign_up_closed`), a
new account through Google, Apple or GitHub (`/signin?oauth=closed`), and
the confirmation of an applicant's address (`POST /auth/verify`,
`POST /auth/password/reset`: `403 sign_up_closed`). Accepting an invitation
still makes an account, with a password or a provider. **A server nobody
owns yet** refuses Google, Apple, GitHub and its own OpenID Connect
provider the same way — a new account through one (`/signin?oauth=closed`),
or one vouching for an applicant's address — while the email form stays
open: only the mailed link or `instance_name_owner` claims it (migration
207), and `GET /auth/providers` answers `google`, `apple`, `github` and
`oidc` false, the page's
`tuff-providers` meta empty, so no button is drawn for them. **With
`OWNER_EMAIL` set**, a server nobody owns refuses every other address at
`POST /auth/register` and at the confirmation of an applicant's address
(`403 sign_up_closed`, the answer closed sign-up gives): only that address,
in any case, signs up and claims it. Unset or empty, the first confirmed
sign-up claims it, as before (migration 208) — **unless a setup token is
armed** (below, migration 301): then sign-up is closed (`sign_up: false`,
`403 sign_up_closed`) and no confirmation claims it, and only the setup
link does. `instance_name_owner` is not
narrowed by it. `/api/me` lists
`instance` among `can` for an owner and nobody else; never through a token,
never for an agent. Everybody else gets 404. `instance` is refused as a
project's slug: the page is `/:ws/instance`. Adding an owner by email says
whether the address has an account here — an owner's to know.

| Method | Path | Action |
| --- | --- | --- |
| GET | `/api/instance` | `instance`; `Instance`: `{ sign_up_open, owners: [{ actor_id, name, email, added_at }], mail, mail_setup, version }` — `mail` whether letters leave the server or only reach its log; `mail_setup` a `MailSetup` (below), never a password or key; `version` a `ServerVersion` (below). Every path that answers `Instance` carries `mail_setup` and `version` |
| PUT | `/api/instance/mail` | `instance`; never through a token; `{ mail, password?, code? }` — `mail` a mail setting (below), and the proof handing a workspace over asks: the password, the authenticator's `code` when a factor is on, or for an account with neither the `code` from `/api/me/inbox-code` `{ for: 'mail' }`. `403 not_them \| totp_required`, counted as every door that asks the password again (ten a quarter of an hour, then `429`); then → `Instance`; `409 mail_from_env` while the environment sends; `400` with the field's code. The setup screen's `PUT /auth/setup/mail` asks no proof: the token is it |
| DELETE | `/api/instance/mail` | `instance`; `{ password?, code? }`, the same proof → disconnects the saved mail → `Instance`; `409 mail_from_env` while the environment sends |
| PATCH | `/api/instance` | `instance`; `{ sign_up_open }` → `Instance` |
| POST | `/api/instance/owners` | `instance`; `{ email }` — an account that exists; `201` with `Instance` when added, `200` when it already was one, `404 not_found` when no account has the address, `409 unconfirmed` when its address is not confirmed |
| DELETE | `/api/instance/owners/:actorId` | `instance`; `Instance`, or `204` when you took yourself off; `409 last_owner` for the last; removals are taken one at a time, so two owners removing each other leave one |
| POST | `/api/instance/test-letter` | `instance`; a letter to the caller's own address and nobody else's → `InstanceLetter` `{ sent, mail }`; five a quarter of an hour (`429`) |
| DELETE | `/api/instance/update` | `instance`; dismisses the notice of the last update (`ServerVersion.updated`, below) for every owner → `Instance`. The backup it named is not touched |
| GET | `/api/instance/health` | `instance`; never through a token; `?origin=` the origin the page was opened from → `InstanceHealth` `{ worker: { seen_at, cleared_at, alive, clearing }, storage: { kind, failed }, app_url, database: { current } }` — below. Each read writes sixteen random bytes to the file storage under a key of its own, reads them back and deletes them; thirty a quarter of an hour (`429`) |

**Health** (migration 484).
`instance_setting` gains `worker_seen_at` and `worker_cleared_at`. Once a
minute the community edition's worker, while its delivery loop has come
round in the last five minutes, calls `instance_worker_beat(cleared_secs_ago)`
— the worker role's alone — which sets `worker_seen_at` to now and, given
a number, `worker_cleared_at` to that many seconds before now (the
database's clock for both; null keeps the last). `instance_health()`,
granted to the application role, answers an owner `{ seen_at, cleared_at,
alive, clearing }` — `alive` seen in the last three minutes, `clearing`
cleared out in the last two hours — and anybody else null. On the service
neither is called. `InstanceHealth`: `worker` as that; `storage.kind`
`disk` or `bucket` and `storage.failed` `write`, `read`, `remove` or null
— the probe's key is `health-<uuid>` at the storage's root, never in a
workspace's prefix and never named in the database; `app_url` `same`,
`other` or `unset` — `APP_URL`'s origin against `?origin=`, never the
value itself; `database.current` whether the newest migration of this
build is in `schema_migration`. Whether the websocket reaches is the
browser's to find out: the screen opens `/ws/me` and closes it before
signing in. Both are security definers with `search_path = public, pg_temp`
(migration 491).

**Mail set up from the screen** (migration 301). `instance_mail` holds one row: `via` (`smtp` or
`resend`), `smtp_host`, `smtp_port` (25, 465, 587 or 2525 only),
`smtp_security` (`tls`, `starttls`, `none`), `smtp_user`, the SMTP password
and the Resend key **sealed** (`smtp_password_enc`, `resend_key_enc` — the
`mail` sealing of `auth/seal.ts`, under `ENCRYPTION_KEY` when it is set,
moved by `reseal`), and `sender`. Row-level security on, nothing granted:
written only through `instance_mail_write` and `instance_mail_clear`, which
let an owner of the server or the setup token while nobody owns it, and
read only through `instance_mail_sealed()`, which the application and the
worker open to send with. `SMTP_URL` or `RESEND_API_KEY` in the environment
wins over it.

A mail setting is `{ via: 'smtp', host, port, security, user?, password?,
sender }` or `{ via: 'resend', key?, sender }`. A secret left out keeps the
saved one — the SMTP password only for the same host and user
(`400 secret_needed` otherwise). Refused with `400`: `bad_host` (a URL, a
port, a link-local or metadata address), `bad_port`, `plain_not_allowed`
(`none` with a user or password, or to a host that is not on this machine
or its own network), `bad_sender`, `bad_key`, `unknown_host` (the name does
not resolve) and `private_host` (any address it resolves to is private,
loopback, link-local, CGNAT or IPv6 unique local — allowed only with
`SMTP_ALLOW_PRIVATE=1`, and link-local and metadata addresses never). The
same check runs again for every letter, and the connection goes to the
address checked.

`MailSetup`: `{ source, via, host, port, security, user, secret_set,
sender }` — `source` `env`, `saved` or null; `secret_set` whether a
password or key is set, never the thing itself.

**The setup link** (migration 301).
`SETUP_TOKEN` in the environment (32 to 256 letters, digits, `-` and `_`;
anything else stops the start) is told to the database by the serving
start as its SHA-256 (`instance_setup_armed`, the table owner's alone,
`instance_setting.setup_token_hash`). Every path below carries the token in
`x-setup-token`; it is compared in constant time and its hash again in the
database. On the service, and on a server of one's own without
`SETUP_TOKEN`, none of them exists (the answer an unknown address gets).
`403 bad_token` for a wrong or missing token, counted per address — ten a
quarter of an hour, then `429`; `410 setup_done` once the server has an
owner, by any path. The page the server sends carries `<meta
name="tuff-setup" content="open">` while the server is armed and
unclaimed, and `<meta name="tuff-mail" content="off">` on a server of one's
own with no mail.

| Method | Path | Action |
| --- | --- | --- |
| GET | `/auth/setup` | `SetupState`: `{ owner_email, mail_setup }` |
| PUT | `/auth/setup/mail` | a mail setting → `SetupMail` `{ mail_setup }`; as `PUT /api/instance/mail` |
| DELETE | `/auth/setup/mail` | → `SetupMail` |
| POST | `/auth/setup/mail/test` | `{ to }` → `{ sent, mail }`; five a quarter of an hour from one address |
| POST | `/auth/setup/owner` | `{ name, email, password }` (twelve characters or more) → `201` `Session`. `instance_setup_owner`, under the settings row's lock: the account made confirmed with its workspace, or — an address that has one — taken back with this password, its address confirmed and every other way in gone; made an owner; the server claimed and the token's hash cleared. `403 owner_email` for an address other than `OWNER_EMAIL`, `403 dev_account` for `dev@example.com` |

**A newer release** (migration 213). Once a day the community
edition's worker asks `GET https://api.github.com/repos/usetuff/tuff/releases/latest`
— no token, `User-Agent: Tuff/<version>` and nothing else about the server,
ten seconds at most, failures ignored — unless `UPDATE_CHECK=off`, and never
from a build at `0.0.0`. It keeps the answer on `instance_setting`
(`release_version`, `release_url`, `release_published_at`,
`release_security`, `release_checked_at`), written only through the worker's
`instance_release_heard` and read only through `instance_release()`, which
answers an instance owner and nobody else. The service never asks and never
reads it. `ServerVersion` is:

`{ current, commit, check, latest: { version, url, published_at, security } | null, updated: ServerUpdate | null }`

— `current` the running `VERSION` (`0.0.0` before any release), `commit`
seven characters or `unknown`, `check` false with `UPDATE_CHECK=off`,
`latest` the release heard of while it is newer than `current` by semver
(numbers part by part; never at `0.0.0`, never when the server is newer),
`url` its release notes on `github.com/usetuff/tuff/releases/…` (the
database refuses anything else), `security` whether its notes have a
`### Security` section. `GET /api/me` carries the same object as `server`
for an instance owner — the bar marks a security release on their face —
and has no `server` key at all for anybody else, or on the service.

**After an update** (migration 302). On a server of one's own the
migrating start dumps the database before it applies anything pending
(`pg_dump --format=custom` into `BACKUP_DIR`, `/backups` in the image), once
per update, and does not start when a dump into a volume fails; the service
never dumps (`docs/self-hosting.md`, "Backups"). The migrations themselves
take a session lock (asked for, for up to half an hour) and wait ten
seconds at most for any other lock; on a server of one's own, on a
database migrated before, they go in one transaction unless one of them
cannot — the service migrates one file at a time. What the update did is kept on
`instance_setting` — `ran_version` and `ran_at` (the version the last
serving start ran, and when), `update_from`, `update_to`, `update_at`,
`update_backup`, `update_no_backup`, `update_migrations` — written as the table owner by
`instance_migrated` (after migrating) and `instance_ran` (every serving
start: a changed version with nothing to migrate is an update too), read
through `instance_update()`, which answers an instance owner and nobody
else, and cleared through `instance_update_dismiss()`. `ServerUpdate` is:

`{ from: string | null, to, at, backup: string | null, no_backup: 'skipped' | 'no_folder' | 'not_a_volume' | 'postgres_newer' | null, migrations, notes: string | null }`

— `from` the version that ran before (null when not known: the first
update to a release that remembers it), `to` the version since, `backup`
the dump's path inside the app's container (null when none was taken),
`no_backup` why migrations ran without one — `SKIP_PRE_MIGRATION_BACKUP`
set, no `BACKUP_DIR`, a `BACKUP_DIR` that is not a mount point, or a
Postgres newer than the image's `pg_dump` (null when one was taken, or
nothing migrated), `migrations` how many were applied, `notes`
`https://github.com/usetuff/tuff/releases/tag/v<to>` for a released `to`
and null at `0.0.0`. Null once an owner dismisses it
(`DELETE /api/instance/update`); a later update replaces it.

## Projects

| Method | Path | Action |
| --- | --- | --- |
| GET | `/api/projects` | membership; cursor paged; each row carries `can` for that project, `sample`, `several_assignees`, `week_starts`, `weekend`, `calendar`, `tool_order` and `home` |
| POST | `/api/projects` | `project.create`; `template?: launch \| client \| sprint` makes its first tasks too — on the maker, the first in Todo and the rest in Backlog, subscribed — its document, and its mark; one feed line, the project's. `mark_icon?`, `mark_tint?` set the mark it is made with, over the template's. The plans are `PROJECT_TEMPLATES` in `shared-schema`. `tools?` (the four kinds) and `calendar?` (on when absent) say which tools it starts with; `400` when they leave it none of the five |
| POST | `/api/projects/sample` | `project.create`, never through a token; a sample to look around in — `201` made, its maker holding every right on it, or `200` and the workspace's existing one with the asker put on it holding the ordinary two (`join_sample`, migration 322). One per workspace. Nothing in it is on anybody, it is left out of `/api/my/tasks`, and making it writes no feed lines, notifications or subscriptions |
| DELETE | `/api/projects/:id/sample` | on the project, never through a token, never on a workspace's own domain (`403 not_on_a_host`); the sample out for good at once, through `purge_project_rows` like Delete for good (`drop_sample`) — `404` for a project that is not one. A sample never has a repository to take with it: `PUT /api/projects/:id/github` refuses one |
| GET | `/api/projects/:id` | membership; returns `can` — what the caller may do **in this project**, which `/api/me` cannot answer — `several_assignees`, `week_starts`, `weekend`, `calendar`, `tool_order`, `home`, `for_agents`, the project's instructions for agents: `{ id, number, name }` of the first written document marked so, or `null` (absent from a server before migration 310), and `agent_skills`, the others in the order they were marked: `[{ id, number, name, about }]`, `about` the document's opening words (160 characters, as `excerpt_of` cuts a task's) or `null` (absent from a server before migration 390) |
| PATCH | `/api/projects/:id` | `project.tools` — the settings right (`manage`), or the owner — for every field: the name, the description, the tools (`tools`, possibly empty, and `calendar`; `400` when they would leave none of the five), the mark, `several_assignees`, `home`, `week_starts`, `weekend` (`400` for a day out of 1–7, a weekend day twice, or seven of them) and `tool_order` (all five, each once; `400` otherwise); never an agent (`403`). `tool_order` is never taken through a token, an import or GitHub (`403`), even a person's. `404` for a project the caller cannot see, before any right is asked. A person's token may, when its person holds the right. It asked only membership for all but the tools, so anybody on the project, an agent included, could rename it from a token |
| POST | `/api/projects/:id/archive` | `project.archive` |
| GET | `/api/projects/:id/members` | membership; `{ members: PersonInProject[] }`, people first, agents after; each with `joined` — whether they are in the workspace and have joined it (`membership.joined_at`), which is whom a task may be given to and an event may name: somebody put on the project who never joined, or has left, is listed with `false` and refused by both (`assigneesBelong`); an agent carries `agent: true`, `active_at`, `status` and `connected_by_name` — whose agent it is, the name of whoever connected it (null when not known), which the panel choosing a document's people says under its name — and `takes_work_from`, `chosen_others` and `may_give_work`, as in `/api/people`, and `wakeable`: whether Tuff can start it when it is given work — true for one reached by runner or webhook (a routine is a webhook), false for one reached through MCP alone, which comes for its work; the task's screen says so beside a schedule; and `can_try`, true or absent: a trial can be started for it — reached by runner, its runner's last hello saying `trial` for the CLI it runs |
| POST | `/api/projects/:id/members` | `project.member.add`, from people already in the workspace; `rights` defaults to what joining grants; never through a token (`403`) — who is on a project is a person's decision, as taking them off is (`NEVER_VIA_MCP`) |
| PATCH | `/api/projects/:id/members/:actorId` | whoever runs it; `{ rights }` — never on yourself or an owner |
| DELETE | `/api/projects/:id/members/:actorId` | `project.member.remove` — the owner (on the project or not) and whoever runs it; never through a token or by an agent. `403 forbidden` without it; `404` when nobody was taken off — somebody not on the project, or a project that is not there. A member who may add and does not run the project is refused, not answered `200` with nobody removed. **With your own id it is leaving**: `project.leave`, anybody on the project's list of people, holding nothing there; never through a token or by an agent; the feed says `project.leave`. The row's policy says the same (`pm_leave`, and `pm_leave_only`, which lets the leaver change nothing but when their row ended — migration 182) |
| GET | `/api/projects/:id/at/:number` | membership; what that number is in this project: `{ id, kind }`; `?kind=` picks the counter |
| GET | `/api/projects/:id/home` | membership; `ProjectHome`, everything a project's home draws in one read — below, "A project's home" |

**`project.key`** is what a sentence calls it: two to five upper-case
letters, unique in its workspace, made by a trigger from the same name —
`WEB`, `STU`, `ACM`. With the object's number after it that is `STU-41`, the
handle people say out loud, paste into a message and type into the palette.
It is not in the address: the address already names the project, and the
number after the key is the same number the address carries, so the two
cannot disagree about which object.

**`project.slug`** is what the address calls it: unique in its workspace,
filled from the name by a trigger when nothing supplies one — chosen, like
the key, against every project in the workspace, those in the bin and those
the maker is not on included, so a name taken by one of them steps aside to
`website-2` and `WEB2` rather than failing (migration 100) — and **stable** —
renaming a project does not move it. The name is put in plain letters
first, `latinise()`: Cyrillic transliterated, and a Latin letter with a mark
as the letter under it — `Yazılım ve Altyapı` is `yazilim-ve-altyapi`, `YAZ`
(migrations 052 and 501). A slug worked out from the name every
time it is read is not an address but a rendering of a name, and every link
anybody sent would break the first time somebody fixed a typo in a title. Eleven
names are refused, because they are the app's own screens at that level:
`notifications`, `members`, `chat`, `settings`, `search`, `projects`, `more`
(a phone's More tab), `admin` (the product's
admin), `account` (a person's own settings
), `instance` (your own server's owner
) and `reports` (Reports,
migration 496, which moved a project already called that to `reports-2`). The
check is in the database, because the seed and the import write projects
without going through an endpoint.

**`number`** on a task, a post and a document is what the address calls it
inside its project — `/studio/website/tasks/41`. Tasks are numbered on their
own counter, posts and files on a shared one, so 41 can be a task and a
document both; `GET /api/projects/:id/at/41?kind=task|post|file` says which
object carries it, and without `kind` a task answers first. A counter and not
`max(number) + 1`, because that hands the same number out twice as soon as
something is thrown away — and a number that comes back is an old link
opening a new object.

Creating a project puts its creator on it and opens the team's channel. A
project its creator cannot see is not a safer default, it is a broken one; a
conversation that has to be switched on per project is one nobody has.

An owner sees every project without joining it. The alternative default is
an owner who must add themselves to everything, which is
worse than what it guards against.

`GET /api/projects` returns the live ones. `?archived=true` returns the
archived ones instead, never mixed in — a sidebar that still lists what you
archived is a sidebar that grows forever, and the button appears to do
nothing.

| Method | Path | Action |
| --- | --- | --- |
| POST | `/api/projects/:id/archive` | `project.archive` |
| POST | `/api/projects/:id/unarchive` | `project.archive` |
| DELETE | `/api/projects/:id` | `project.archive`, soft |
| GET | `/api/projects/deleted` | `project.archive`; what is in the bin |
| POST | `/api/projects/:id/restore` | `project.archive`; takes it back out |
| DELETE | `/api/projects/:id/forever` | the workspace's owner; a project already in the bin, gone for good; never on a workspace's own domain (`403 not_on_a_host`) |

Archiving and deleting are **one permission**, because the permission matrix has
one row for both. Both are a timestamp on one row and both are reversible
until a scheduled clear-out, so neither asks twice. `project.archive` is a
hard stop through a token: the design names deletion among the side effects a
tool may not have.

Reversible had to be made true. Row-level security hides a deleted project
from everybody, which is correct everywhere except on the one screen whose
job is to list them, so the bin reads through the definer functions
`deleted_projects(workspace)` and `restore_project(workspace, id)` — both
scoped to the caller's workspace, with the permission checked in the handler
before either is called. `/api/projects/deleted` is declared **before**
`/api/projects/:id`, or the id route swallows it.

**For good** is the one act here that cannot be taken back, so it is the
owner's alone — `role_in(workspace) = 'owner'`, decided inside
`purge_project(id)` rather than by `project.archive`, which whoever runs the
project holds too —
never through a token, and only for a project already in the bin: `404` for
anything else, a live project included, so the bin is the one way to it.
It takes the project and everything it held, children first and whatever
pointed at them by id (`purge_project_rows`): tasks and their parts, lists,
cycles, labels, posts, files, rooms and their messages, comments, hours,
activity, members, watches, notifications, links, sidebar places — and,
since migration 318, its GitHub rows: `github_pull_task`, `github_comment`,
`github_issue`, `github_pull`, `github_out` and every `github_link`, an
unlinked one (`deleted_at` set) included; the workspace's `github_install`
stays, and nothing is sent to GitHub. Before 318 a project that had ever
had a repository linked could not go: `DELETE /api/projects/:id/forever`
answered `400 invalid` (the foreign key, 23503) and the clear-out passed it
over. The answers are as they were — `200 { ok }`, `403`, `404`. It leaves a
`project.purged` line in the security log, which outlives the project; the
feed went with it. `docs/specs/projects-index.md`.

Every foreign key that points at the project, or at a row that goes with
it, either cascades or sets null, or comes from a table
`purge_project_rows` deletes by name — asserted against `pg_constraint` by
`server/test/purge.test.ts`, so a new table naming a project with a plain
foreign key fails the tests rather than making projects nobody can delete.

Delete sample (`DELETE /api/projects/:id/sample`, `drop_sample`) is the
function's third caller, on a live sample, which is never given a
repository.

The thirty-day clear-out does the same, through the same function, to a
project in the bin past its days. It used to delete the project row
alone, which its tasks held on to — and meeting a row it could not remove,
`purge_deleted` gave up on every other table as well. A project that
cannot go is passed over with a database warning, and the run goes on to
the next; the worker prints warnings (it used to discard every notice).
What it says every hour regardless — rows past their days that something
live still names — is a notice since 318, and not printed.

### Watching a task

| Method | Path | Action |
| --- | --- | --- |
| POST | `/api/tasks/:id/subscription` | membership; start watching |
| DELETE | `/api/tasks/:id/subscription` | membership; stop |
| POST | `/api/posts/:id/subscription` | membership; start following an announcement — `404` for one the asker cannot see. As the task's: idempotent and soft. `GET /api/posts/:id` carries `post.subscribed` |
| DELETE | `/api/posts/:id/subscription` | membership; stop — `ok` whatever. Commenting again follows it again, as a task |
| POST | `/api/files/:id/subscription` | membership; start following a document, upload or link — `404` for one the asker cannot see. `GET /api/files/:id` carries `file.subscribed` |
| DELETE | `/api/files/:id/subscription` | membership; stop — `ok` whatever |

Both idempotent: the caller is asking for a state rather than performing an
act, so subscribing twice is subscribed once and unsubscribing from something
you are not watching is `ok` rather than `404`. Soft, like everything else —
and because the unique index is partial on `deleted_at is null`, coming back
revives the row rather than inserting a second one the index would refuse.

### Remind me

| Method | Path | Action |
| --- | --- | --- |
| PUT | `/api/tasks/:id/reminder` | `task.remind`; `{ at }` or `{ preset }` — set your reminder on it, or move it |
| DELETE | `/api/tasks/:id/reminder` | `task.remind`; clear yours |
| PUT DELETE | `/api/messages/:id/reminder` | `message.remind`; the same, on a message in a room you can read (`404` otherwise — a room you are not in, a message deleted, its room gone) |
| PUT DELETE | `/api/posts/:id/reminder` | `post.remind`; the same, on a published announcement you can read (`404` otherwise — a draft included, the author's too) |

A reminder is one person's, one per task: a moment they chose, when they get
a `reminder` note and a push that open the task. `at` is an ISO time; with
an offset it is that instant, and with none (`2026-11-20T15:00`) it is read
on the clock of the zone the account keeps (`app_user.timezone`, the zone of
the due-date reminder). `preset` is `later_today` (three hours from now, to
the nearest hour), `tomorrow` (9:00) or `next_week` (Monday, 9:00; from a Sunday the Monday after, never the same moment as `tomorrow`), in that
zone too. A time that has passed, a day that does not exist or one more than
five years away is `400 invalid`, and so is a new one past the 500 a person
may have waiting (moving one already set is never refused). Leaving a
workspace — or the account being deleted — takes that person's reminders
there with it. `PUT` answers `{ reminder: { at } }`
(`TaskReminderSet`), `at` always an instant in UTC. `DELETE` is `ok` when
there was none, as unsubscribing is. A task the caller cannot see is `404`
for both. `task.remind` is anybody's who can see the task, through a token
too, and never an agent's (it has no bell of its own), a board's link's or a
feedback page's.

`GET /api/tasks/:id` answers `my_reminder: { at } | null` beside
`subscribed`, and `GET /api/my/tasks` `reminder_at` on each row: **yours**,
and nobody else's is ever said. Nothing about a reminder reaches the
activity feed or a webhook.

On a message and an announcement it is the same contract: the moments, the
`400`s, one per person per thing, the answer, and `message.remind` and
`post.remind` given as `task.remind` is. The 500 a person may have waiting
are counted across the three. `GET /api/conversations/:id/messages` carries
`reminder_at` on each message and `GET /api/posts/:id` `post.my_reminder`,
yours alone. When the moment comes the worker asks again as the person —
the message still there, in a room they may still open, its room and its
project not gone; the announcement still there and published, its project
not gone — and sends nothing otherwise, the reminder gone either way. The
note is `reminder`, kind `reminder`, with `object_type` `message` (its
`object_id` the message) or `post`. In `GET /api/inbox` a note about a
message carries `conversation_id`, `said_id` (the message), `said_thread`
(the message its thread hangs from, or itself), `said` and `said_by`, read
under the reader's policies, and is neither listed nor counted once the
message is deleted or its room is not theirs; a push says the room and
*Reminder*, never the words, and opens `/:ws/chat/:room/:message`, or
`/:ws/chat/:room/:thread/:message` for a reply. `message_reminder` and
`post_reminder` (policies `mr_*`, `pr_*`, claimed by
`claim_item_reminders`, taken with a membership that ends), migration 334.

Kept in `task_reminder` (migration 203): workspace, task, person, `at`, one
row per task and person, under a policy that is `actor_id =
current_actor()` and the workspace — and, to write one, a task the writer
can see. The worker claims what has come every twenty seconds with
`claim_task_reminders(limit)`, a definer function only the worker's role may
call, which deletes the rows it returns (`for update skip locked`, so two
workers send each once). Each is then asked as its person: a task deleted,
in a deleted project, finished, or no longer theirs to see is sent nothing.
Either way the row is gone. Quiet hours do not hold a reminder — its moment
was chosen.

### Seen by

| Method | Path | Action |
| --- | --- | --- |
| POST | `/api/posts/:id/seen` | `post.seen`; you were shown this announcement → `SeenMarked` — `{ ok, seen }`. Published only: a draft is `409 not_published` |
| POST | `/api/files/:id/seen` | `file.seen`; the same, on a project's written document once published — an upload, a link, a folder or a file sent in a room is `400 not_a_document`, a draft `409 not_published` |
| GET | `/api/posts/:id/seen`, `/api/files/:id/seen` | membership → `SeenRead` — `{ seen }`, what the read carries |

Who has been shown an announcement or a document, and who of the people who
can see it has not. `seen` is `{ by:
[{ actor_id, name, avatar_url, seen_at }], not_yet: [{ actor_id, name,
avatar_url }] }` (`Seen`), `by` in the order the marks were made and
`not_yet` by name, or null where nothing is marked — a draft, an upload, a
link. `GET /api/posts/:id` carries it as `post.seen` and `GET
/api/files/:id` as `file.seen`; both optional.

A mark is one per person per thing, the first time: `seen_at` never moves,
and a `POST` again is answered the same and writes nothing. **Only the
`POST` marks** — no `GET` does, so reading ahead, MCP and a token's reads
never count as somebody seeing it; a client sends it when the thing is
drawn in front of the person. Its author leaves no mark (`200`, nothing
written) and is on neither list. `post.seen` and `file.seen` are the
owner's and every member's, never an agent's and never through a token
(`403`); `404` for what the asker cannot read.

Both lists are people still in the workspace — never an agent — each
asked whether that person may read it now (`may_read`): the project's
people, a document's chosen people, and whoever left a mark. A document
with chosen people counts only them; somebody taken off it drops out of
both lists, their mark kept. A new mark is said on `/ws/me` to each of
those people and the author — the word `seen` with `object_type` (`post`
or `file`), `object_id`, `project_id` and `workspace_id` — never on the
project's socket, and not to a token's socket. Nothing reaches the feed,
a webhook or a note.

Kept in `post_seen` and `file_seen` (migration 335): workspace, the post or
file, the person, `seen_at`, one row per thing and person, gone with the
post or file. Read under the thing's own `o_read` (policies `ps_read`,
`fs_read`); written only as yourself, on a published announcement or a
project's published written document you can read, never as an agent and
never through a tool (`ps_write`, `fs_write`, `via_tool()`). Nobody changes
or deletes one.

#### On a chat message

| Method | Path | Action |
| --- | --- | --- |
| GET | `/api/messages/:id/seen` | `message.seen` — the message's author alone → `MessageSeen` — `{ seen, seen_count, not_yet, not_yet_count }` |

Who of the people who can see a room has read past a message, and who has
not. Each list is `[{ actor_id,
name, avatar_url, agent }]` (`MessageReader`), by name, **the first 100**;
the counts are exact. No moments: a read mark says how far somebody has
read, not when they read this line.

Seen is `conversation_member.seen_up_to` (or, on a row from before it,
`last_read_at`) at or past the message's `created_at`. A thread reply is
counted by the room's mark, as the unread count counts it. Counted:
everybody who may see the room now, each asked as that person
(`sees_conversation`) — its people, the project's people for an open
channel, and whoever has a mark there — never the author, nobody whose
membership ended or who never joined, nobody who left the channel
(`left_at`). Agents are counted, `agent: true`.

`404` for a message the asker cannot see, a deleted one, or none; `403` for
one they can see and did not write — the owner included — and for one
brought across from Slack by name (`said_as`). Asked in person, through our own token, or by an agent about its own message: reading it
changes nothing. A token made for some projects cannot ask about a direct
conversation. Nothing is said on any socket.

### Scheduled messages

| Method | Path | Action |
| --- | --- | --- |
| POST | `/api/conversations/:id/scheduled-messages` | `message.schedule`; `{ id?, body, parent_id?, also_in_room?, at \| preset }` → `201 ScheduledMessageSaved` — `{ scheduled_message }`. A room the author may not write in (as `POST …/messages` asks it), or a `parent_id` that is not a message at the head of a thread in this room, is `404`; a direct conversation with nobody left in it `409 gone`; an `id` already used `409 conflict` |
| GET | `/api/scheduled-messages?conversation_id=&cursor=&limit=` | `message.unschedule` — open on a workspace's own domain, where `message.schedule` is not; `ScheduledMessagePage` — `{ scheduled_messages, next_cursor }`: **yours** in this workspace, soonest first (`send_at`, then `id`); `conversation_id` for one room; `limit` 1–100, default 50; `next_cursor` `<moment in UTC>_<id>`, opaque — anything else is `400 invalid` |
| PATCH | `/api/scheduled-messages/:id` | `{ body? , at \| preset? }` → `ScheduledMessageSaved`. A new time on one not sent puts it back to waiting (`unsent: null`), only where the room is the author's to write in again (`409 unsent`, `reason: "room"`, otherwise) |
| DELETE | `/api/scheduled-messages/:id` | `message.unschedule`, so a session on a workspace's own domain may cancel one → `{ ok }`; never sent, so nothing in the room changes |
| POST | `/api/scheduled-messages/:id/send` | sends it now → `201 ScheduledMessageSent` — `{ id }`, the message it became; or `409 unsent` with `reason` `room` or `thread`, and it is kept as not sent |

A message written now that goes out at a moment its author chose.
`ScheduledMessage`: `id,
conversation_id, parent_id, also_in_room, body, send_at, unsent, created_at,
updated_at`. `at` and `preset` are read as a reminder's are (above), with
`preset` only `tomorrow` or `next_week`; a time that has passed, or more than
a year away, is `400 invalid`, and so is a new one past the 100 a person may
have waiting. Someone else's, or one in another workspace, is `404` for every
call. `message.schedule` is the owner's and a member's, in person — never through a
token, never an agent's, a board's link's, a feedback page's or an address
not yet proved; the MCP tools do not
offer it.

It is its author's alone until it goes: nothing about it reaches the room,
its counts, the activity feed or a webhook. Every change — made, edited,
moved, sent, not sent, deleted — says `scheduled` with `{ conversation_id,
workspace_id }` on our own socket (`actor:<id>`), so their other
windows read the list again.

When `send_at` comes, the worker (every five seconds) claims it with
`claim_scheduled_messages(limit)` — a definer function only the worker's
role may call, which marks rows taken (`claimed_at`, `attempts`) and does
not give one out again for a minute — and sends each as its author, in one
transaction that locks the row, writes the message through the same code as
`POST /api/conversations/:id/messages` (the row, mentions and notes, push,
the thread's people, webhooks, `message` on the room's socket) with a new id
and `created_at` the moment it went, and deletes the row. So it is sent
once, and a worker stopped or killed loses nothing: the row is sent on the
next pass. The room is asked again as the author: one they may not write in
now, deleted, or a direct conversation with nobody left — `unsent: "room"`;
the message it answers deleted — `unsent: "thread"`; five failed tries —
`unsent: "error"`. It is kept, with its words, and the author gets an
`unsent` note (below). Leaving the workspace takes a person's scheduled
messages with it, and so does an account's holder being put out (`put_out`,
337): the real owner never sends what whoever held the account wrote.

Kept in `scheduled_message` (migrations 336, 337): workspace, room, author
(`actor_id`), `parent_id`, `also_in_room`, body, `send_at`, `attempts`,
`claimed_at`, `unsent`; under policies that are the author and the
workspace (`sm_*`), a write asking the room of `can_see_conversation` and
the thread of the message's own policy, and a row put back to waiting only
where the room is theirs again; the room and the thread never change once
written. Gone with its room or its thread's message when the clear-out
takes them.

### Blocked by

| Method | Path | Action |
| --- | --- | --- |
| POST | `/api/tasks/:id/blocked-by` | edit `:id`; `{ task_id }` — `:id` now waits on `task_id` |
| DELETE | `/api/tasks/:id/blocked-by/:blockerId` | edit `:id`; it no longer waits on it |
| GET | `/api/projects/:id/blocks` | read the project; `?limit=` (500, at most 1000), `?cursor=` → `BlockPairs` — `{ pairs: [{ task_id, blocked_by }], next_cursor }`, every pair whose two tasks are both this project's and not deleted, by `task_id` then `blocked_by`; `404` for a project the reader cannot see, `400` for a cursor it did not give |

A task can wait on another; the other **blocks** it. A field on Task kept in
`task_block` (migration 224): workspace, `task_id` (the one that waits),
`blocker_id`, `created_by`, `created_at`, one row per pair. Not an entity: no
address, no body.

Changing what a task waits on is editing that task (`mayEdit`, the right
that changes its date); the blocker need only be readable. A relation is
visible only to somebody who can read **both** tasks — the table's own
policy — so for anybody else it is not listed, marks nothing, and both
endpoints answer `404`, the same as for a task that does not exist. Across
projects in a workspace, yes; across workspaces, never.

`POST` answers `201 { blocker }` (`BlockerAdded`, the blocker as a
`TaskRelated`), or `200` with the same when it was already there. `400` for
the task itself or past fifty blockers; `409 cycle` when the blocker
already waits, however far round, on the task. The loop is found by a
trigger over every relation in the workspace, readable or not, and the
refusal names nothing. `DELETE` answers `{ ok: true }`, also when there was
no such row. `403` for both when the caller may not edit `:id`.

`GET /api/tasks/:id` answers `task.blocked_by` and `task.blocks`: lists of
`TaskRelated` — `{ id, number, title, project_id, project_key,
project_slug, completed_at, list_icon, list_color }` — readable ones only,
oldest relation first, and `task.blocked`: `true` while any of those is not
done, `false` otherwise. `GET /api/my/tasks` answers `blocked` on each row,
worked out the same way in the query that reads the rows;
`my_tasks` and
`read_task` carry it. `GET /api/projects/:id/tasks` answers `waiting_on` on
each row: the handles (`RED-12`) of its blockers that are open, not deleted
and readable. `GET /api/projects/:id/blocks` answers the project's pairs
for the timeline's arrows, each row under the
same policy, so a pair with a task the reader cannot see is not in it.
A deleted task keeps its rows, holds nothing up while deleted,
and has them back on restore; the clear-out removes them with it. Copying
and duplicating carry none.

When a task goes from open to finished — a move into a finishing list,
`completed: true`, a sub-task's tick — every open task for which it was the
**last** open blocker tells its assignees: reason `unblocked`, kind
`unblocked`, about the task that waited, `what` *RED-12 is done — you can
start RED-14*. Only to assignees who may read both tasks, never to whoever
finished it, never held or merged. Nothing reaches the activity feed or a
webhook; the screens watching either project are told to read again.

An **agent** among the blocked task's assignees is not sent that note but
given the task again: a note
`assigned` of kind `unblocked` with the same `what`, and so by webhook
`agent.assigned` with it, or a run. As whoever finished the blocker: chain
0 from a person, one more from an agent (stopped at three like any
hand-off), only when the agent takes work from them, only when they may
read the blocked task, never an agent a person stopped on it, and never the
agent that finished it.

`completed` on a task in a list is a move, not a stamp:
`true` takes it to the project's first finishing list marked done (Canceled
only when there is no other), `false` back to the first open one — the one
marked `open`, else the first that does not finish and is not the intake.
A `list_id` sent beside it wins. A part has no list of its own and keeps its
tick, and a project with no finishing list keeps the stamp alone. It wrote
only the stamp before, which left a task finished in Backlog.

A `PATCH /api/tasks/:id` that finishes or reopens the task also answers
`rewaits` (`TaskChanged`): the tasks it blocks that the caller can read, at
most 200, each `{ id, waiting_on }` as it stands after the change, so the
screen that moved it puts their marks right without reading the project
again. Empty when nothing changed state. Beside `next` and `withdrawn` of a
repeating task, not instead of them.

`GET /api/tasks/:id/prompt` answers `{ text }`: the task as Markdown for an
agent — facts, description, sub-tasks, comments, and its files as links that
open without signing in for an hour.

`GET /api/tasks/:id` answers its task with `ancestors`: the tasks it is inside,
outermost first, as `{ id, number, title }` — one for a part, none for a task
of its own.

`GET /api/tasks/:id/card` is a task as a card: `{ card: { id, number, title,
project_id, project_key, project_slug, project_name, list_name, list_icon,
list_color, completed_at, created_at, decided_at, due_on, priority,
assignee_id, assignee_name, assignee_avatar_url, assignees, cycle_name, labels } }` (`TaskCard` in the generated types) — what a message naming the task draws under itself.
404 for a task the reader may not see, as everywhere.

`GET /api/tasks/:id` also answers with `sizes`: `{ [fileId]: bytes }` for the
same files, and `GET /api/files/:id/url` with `size` — so a file whose body
did not record its size still says it.

`GET /api/tasks/:id` answers `working`: the agents saying they are at it
now (`AgentStatus`, as `GET /api/working` has them), empty when none is.
Each there carries `can_stop`: whether the
reader may stop that agent's work on the task (`agent.stop`, an agent not
reached by runner, and `content.create` on the project; never to an agent
or a token) — `POST /api/agents/:id/stop`.

And `stops`: `[{ agent_id, agent_name, by_name, at }]`, the agents a person
stopped on it that no person has woken there since, newest first, to
whoever sees the task (`agent_stop`, migration 382). To an agent reading
it, `stopped: { by_name, at }` when it is one of them; absent otherwise.

And `pauses`: `[{ agent_id, agent_name, run_id, by_name, at, can_continue }]`,
the agents a person paused on it, newest first, to whoever sees the task
(`agent_pause`, migration 455): `run_id` the run the pause ended, and
`can_continue` whether the reader may press Continue or Stop on it
(`agent.pause`, asked as `agent.stop`, and `content.create` on the
project).

And `waking`: `[{ agent_id, at }]`, the agents given it while it was still
being written that wait for it to be quiet, and when they will be woken.
A
person's own giving in a session — a task made with an agent on it, given
to one, moved into a list one takes, or one named in the description as it
is written — wakes the agent once the task has had no change for a minute
since its last change before the giving, and at most three minutes after
it; every change to its title or description and every subtask made under
it starts the minute again inside the three. Until then the agent has no
note, no webhook and no run, and `GET /api/my/tasks` leaves the task out
for it. What an agent or a token gives, a mention in a comment, an answer,
the clock and an unblocked task wake at once. `PATCH /api/tasks/:id` that
gives the task to anybody answers `waking` too (`TaskChanged`). Kept in
`agent_wake_wait` (migrations 401, 410): one row an agent a task, keyed by
workspace first, read by whoever reads the task, written by the person
giving as themselves, pushed on by a trigger on the task's words and
parts, taken away when the agent is taken off, a person stops it there or
the same agent is woken on the task at once by anything else (a trigger on
the note), and let go by the worker (`agent_wakes_due`, held a minute
while it wakes; after five tries `agent_wakes_given_up` takes it away and
the worker's log names the task, the agent and the giver), which
wakes it as that person through the same `notify` — whom it takes work
from, its plan and every cap asked again then. `WAKE_SETTLE_SECONDS` (60)
and `WAKE_SETTLE_MOST_SECONDS` (180) set the two; 0 wakes at once.

And `runs`: its latest five runs of an agent reached by runner, newest first
(`RunRow`, as `GET /api/tasks/:id/runs` has them), empty when it has none,
and "The runner" under Webhooks and MCP below.

**A picture's copy for showing.** `POST /api/files/:id/display`, multipart
`file`: a JPEG or WebP of the same picture, no more than 1600 pixels on its
long side and 2 MB, made by the client that uploaded the original — only
its uploader may add one, only to a picture, and the bytes are checked
(400 otherwise, 403 for somebody else's). It is stored beside the original
(`file.display_key`, `file.display_bytes`, counted against the workspace's
storage) and is not a row of its own in Docs. `GET /api/files/:id/url`
answers `display_url` (null when there is none) beside `url`, and
`GET /api/tasks/:id` answers `displays: { [fileId]: url }` beside `files`.
Draw the display copy in a body; open and save the original.

`GET /api/tasks/:id` also answers with `files`: `{ [fileId]: url }`, a signed
link (good for one to two hours) for every file its body and its comments
hold, so a client draws the pictures without asking for each link.

`GET /api/tasks/:id` answers with `subscribed`, **whether you are**, and that
is the only answer a reader gets. The policy on `subscription` is
`actor_id = current_actor()` for select, insert and update, which is why
`notify.ts` goes through the `subscribers` definer function to find out who to
tell. There is no endpoint that lists who is watching, deliberately: who it is
assigned to is the work and who is quietly reading it is somebody's attention.

Subscriptions are also made without being asked for, and that has not changed:
creating a task, a post or a document subscribes its author, and commenting on
one subscribes the commenter. That is what makes the inbox useful without a
setting; what was missing was any way to say so, or to stop.

### Votes

| Method | Path | Action |
| --- | --- | --- |
| PUT | `/api/tasks/:id/vote` | `task.vote`; your 👍 on it → `200 TaskVoted` `{ votes, voter_ids, voter_names, task }`; twice is once |
| DELETE | `/api/tasks/:id/vote` | `task.vote`; yours taken back → the same; taking back one that is not there takes nothing |

A 👍 on a task, one per person. A field
on Task kept in `task_vote` (migration 486): `workspace_id`, `task_id`,
`actor_id`, `created_at`, keyed `(workspace_id, task_id, actor_id)`, with
indexes on `task_id` and on `actor_id` (migration 487) for the cascade from
a purged task and account deletion. Not an
entity: no address, no `deleted_at`; it goes with its task when the
clear-out deletes the task.

**Who:** whoever can read the task. Its policies decide (`task_vote_read`,
`task_vote_add`, `task_vote_take_back`: the task's own policies answer the
`exists`, the session's workspace bounds the row, and only your own is
written or taken back), so `404` for a task the asker cannot see or that
is deleted — asked before the permission, so a refusal says nothing about
whether a task exists. `task.vote` is the owner's and a member's, never an
agent's (`NEVER_AN_AGENT`), never through a token of any kind
(`NEVER_VIA_MCP`), and never GitHub or an import acting as somebody:
`403`. A read-only connection, a trial run, a board's link and a feedback
page's actor do not hold it either.

**What it answers:** `votes`, how many; `voter_ids`, who, in the order they
voted; `voter_names`, their names in the same order; and `task`, the task
as the project's list draws it (`TaskInProject`), so a screen settles the
row in place. Every task `GET /api/projects/:id/tasks` reads (by list and
by dates too), the row a write answers with, and `GET /api/tasks/:id`
carry the same three fields. Optional in the schema: an answer from a
server before migration 486 has none, and the apps decode it as before.

**Nobody is told.** No notification, no line in the feed, no webhook. The
project's socket hears `task.vote` with `object_type: "task"` and the
task's `object_id`, so the screens open on the project read again.

**Agents** read the count — `list_tasks` rows carry `votes` when there are
any, `read_task` carries `votes` and `voter_names` — and no tool votes.

### Reactions on a task

| Method | Path | Action |
| --- | --- | --- |
| PUT | `/api/tasks/:id/reactions/:emoji` | your emoji on it → `204`; twice is once |
| DELETE | `/api/tasks/:id/reactions/:emoji` | yours taken back → `204`; taking back one that is not there takes nothing |

Any emoji on a task, one per person per emoji — a comment's reaction on the
task itself. `:emoji` URL-encoded, one
emoji of up to sixteen characters, else `400 invalid`; a 👍 followed by
anything but a skin tone is `400 invalid` too. Up to twenty different emoji
per person per task besides the vote, `409 too_many` past that; a task's
read carries the first fifty emoji.

**The plain 👍 is the vote.** `PUT`/`DELETE …/reactions/👍` (with or
without U+FE0F) writes or takes back the task's `task_vote` row, exactly as
`/vote` does, and needs `task.vote`: `403` to an agent, a token, GitHub or
an import acting as somebody. Every other emoji — a 👍 with a skin tone too
— is a row of `message_reaction` with `task_id` set (migration 493): the
row is on exactly one of `message_id`, `comment_id` and `task_id`
(`message_reaction_on_one`), once per `(task_id, actor_id, emoji)`
(`message_reaction_once_on_task`), and goes with its task when the
clear-out deletes it (`on delete cascade`). Nobody holds a vote and a 👍
row both, so nobody is counted twice.

**Who:** whoever can read the task, and only that — no right of its own
for any emoji but the 👍. The task's policies decide (`mr_read_task`,
`mr_write_task`: the task's own policies answer the `exists`, the
session's workspace bounds the row, only your own is written; `mr_delete`
takes back only your own), so `404` for a task the asker cannot see or
that is deleted, asked before the permission. A read-only connection is
refused as for every write (`403 read_only`).

**What it reads:** `GET /api/tasks/:id` carries `task.reactions: [{ emoji,
actors, names }]`, each emoji once in the order it first arrived, `actors`
and their `names` in the order they reacted — a comment's shape. The 👍 in
it is read from `task_vote`, so it says what `votes`, `voter_ids` and
`voter_names` say, in its place among the others. Optional in the schema:
absent from a server before 493. The project lists do not carry it; they
carry the votes.

**Nobody is told.** No notification, no line in the feed, no webhook. The
project's socket hears `task.react` (and `task.vote` for the 👍) with
`object_type: "task"` and the task's `object_id`.

**Agents:** `read_task` carries `reactions` with the names; `react` takes a
`task_id` beside `message_id` and `comment_id`, and is refused the 👍.

### A project's picture

| Method | Path | Action |
| --- | --- | --- |
| POST | `/api/projects/:id/icon` | membership; multipart, one image — a PNG, JPEG, GIF or WebP by its bytes, else `400 invalid` |
| DELETE | `/api/projects/:id/icon` | membership; back to the generated mark |

`project.icon_key` is a storage key, not a url: the bytes live where every
other upload lives, behind the same signed links, so a project's image is not
the one thing in the product that can be read by guessing a name. Lists
return `icon_url` signed for an hour.

With no key the client draws a mark derived from the project id — a hue and a
shape from a hash. It is derived from the id rather than the name so two
projects that start with the same letters do not get the same picture, which
is the failure initials have. It is the default, not a placeholder.

### A project's week

**`project.week_starts`**, the ISO day its week starts on — 1 Monday … 7
Sunday, Monday for a new project — and **`project.weekend`**, the ISO days
that are its weekend: distinct, at most six, possibly none; Saturday and
Sunday for a new project (migration 358). Both held
by the database as well. Set through `PATCH /api/projects/:id` with the rest
of the project's settings; changing either is a `project.update` line with
`meta.week_starts` and `meta.weekend`, the week as it is now. A copy of the
project keeps them. Optional in `ProjectInList`, read as Monday and
Saturday–Sunday when absent. The web's date picker and timeline draw by
them; the apps do not read them yet.

### The Calendar and the order of the tools

**`project.calendar`**, a boolean, `true` for every project, those made
before it included — whether the project has the Calendar, the fifth tool
(migration 362). A flag
beside `tools` rather than a fifth value in it: the apps decode `tools` as
the four kinds. A project keeps at least one of the five — `tools` may be
empty while `calendar` is on, and the other way round. Optional in
`ProjectInList`, read as on when absent. Changing it is a `project.update`
line whose `meta.tools` lists the tools now on, `calendar` among them.

**`project.tool_order`**, an array of the five words `tasks`, `messages`,
`calendar`, `files`, `posts`, each once, or `null` — the order of the
project's tools in its column, its tab menu and its keys. `null` is the product's own: Tasks, Chat,
Calendar, Files, Announcements. All five or none, so a tool turned off
keeps its place (a check in the database). The project's, the same for
everybody; set by whoever holds `project.tools`, never through a token.
Changing it is a `project.update` line with `meta.tool_order`, the new
order. Copied with the project. The apps do not follow it yet.

### A project's home

**`project.home`**, a boolean, `false` for every project, those made before
it included — whether the project opens on its home, a page of cards, one
per tool that is on, instead of its first tool (migration 509). A flag beside `tools`, as `calendar` is. The
project's, the same for everybody; set through `PATCH /api/projects/:id` by
whoever holds `project.tools`, a person's token included. Changing it is a
`project.update` line with `meta.home`, the new value. Copied with the
project, and carried by a workspace's export and import. Optional in
`ProjectInList`, read as off when absent. The apps do not draw the home yet.

**`GET /api/projects/:id/home?from=&to=`** → `ProjectHome`: what the home
draws, in one read, under the reader's own row-level security. `from` and
`to` are days (`YYYY-MM-DD`, at most a hundred days apart, `400` otherwise)
— the reader's own month, which the small calendar draws; six weeks
around today in UTC when both are absent. Answered whether or not the home
is on. `404` for a project the reader cannot see, or not an id. A part is
`null` when its tool is off; every part is bounded:

- `faces` — up to six people who did something in the project in the last
  thirty days, the latest first, from its Activity: `[{ id, name,
  avatar_url }]`; empty unless the reader holds `activity.read`.
- `tasks` — `{ lists, next }`: up to eight lists in their order, never one
  that finishes its tasks, each
  `{ id, name, icon, color, finishes, tasks }` with how many open
  top-level tasks are in it, and the next five open top-level tasks, the soonest due first and then
  the newest undated: `{ id, number, title, list_id, due_on, assignee_ids }`.
- `messages` — `{ room, messages }`: the project's first room as the reader
  sees it (`{ id, name }`, or `null`), and its five newest lines as the
  room draws them — replies only when also said in the room, nothing
  deleted: `{ id, author_id, author_name, author_avatar_url, excerpt,
  created_at }`, `excerpt` as `excerpt_of` cuts it, `null` for a message
  with no words.
- `calendar` — `{ due, events }`, `null` when the Calendar is off: the days
  between `from` and `to` with open top-level tasks due, `[{ day, tasks }]`
  (empty without Tasks), and up to twenty events on those days as
  `GET /api/projects/:id/events` gives them, `EventInList` with their
  `occurrences`.
- `files` — six rows of the top level, folders first, then pinned, then
  the latest changed: `{ id, number, name, kind, content_type, mark_icon,
  mark_tint, updated_at, thumb_url }`, `thumb_url` a picture's copy for
  showing signed for this reader, as the Files tab's rows carry it, `null`
  for anything else (optional: absent from a server before it), `kind`
  one of `folder`, `document`, `upload`, `link`. A document the reader may not open is not among them.
- `posts` — the three newest published announcements, never a draft:
  `{ id, number, title, excerpt, author_id, author_name,
  author_avatar_url, created_at }`.

### Several people on a task

**`project.several_assignees`**, a boolean, `false` for a new project —
whether a task here may have more than one person on it (migration 356). Set through `PATCH /api/projects/:id` with
the rest of the project's settings; changing it is a `project.update` line
with `meta.several_assignees`, the new value. Projects that had a task with
two or more people on it when it arrived were turned on. Optional in
`ProjectInList`, read as off when absent.

Off:

- `POST /api/projects/:id/tasks`, `PATCH /api/tasks/:id`,
  `POST /api/tasks/:id/steps` and a board's `POST /api/board/app/tasks` and
  `PATCH /api/board/app/task/:id` that would leave a task with more than
  one person are `422` — `{ error: { code: "one_assignee", message } }` —
  and write nothing. A `PATCH` whose list only takes people off the ones
  the task has is never refused, so a task that already had several can be
  brought down to one.
- A copy or a duplicate (`POST /api/tasks/:id/copy`, `…/duplicate`) keeps
  each task's first person who is on the project it lands in, and names the
  rest in `assignees_dropped`, beside anybody not on that project.
- The next of a repeating task keeps the first of the finished one's.
- An issue's people, from GitHub, give the task the first of them who is
  linked; written back, a task whose one person is still on the issue leaves
  the issue's others on it.

Turning it off rewrites no task. The database refuses the same writes
(`task_one_assignee`, a trigger on `task.assignee_ids`), answered as the
same `422` for a path that did not ask first.

### A project's mark

`project.mark_icon` and `project.mark_tint` are what was chosen, and both are
nullable — null means "whatever the id says", so nothing is backfilled and a
project nobody touches keeps the mark it has always had. They are set through
`PATCH /api/projects/:id` under `project.update`, the same permission as the
name, because it is the same fact: what this project is called and what it
looks like.

| Field | Values |
| --- | --- |
| `mark_icon` | one of `MarkIcon` — twelve names, in `shared-schema` |
| `mark_tint` | `0`–`9`, an index into the theme's ten tints |

A tint index rather than a hex, because the tints turn over with the theme: a
project holding `#ff3b30` would be the one thing on the screen not following
the dark mode it is being read in. Sending `null` for either puts that half
back to the hash.

The order a client draws them in is **picture, then chosen, then hashed** —
so dropping the picture reveals the chosen mark underneath rather than
resetting it.

### A board by its link

the public board spec (migration 508). A project's task board put on
the web, read-only, for anybody holding its link, with an optional
password. One row of `public_board` per shared project — `project_id`,
`workspace_id`, `token` (24 characters, 18 random bytes as base64url),
`password_hash` (scrypt, as an account's; the application role cannot
select it), `password_at`, `created_at`; both keys cascade. Every project
read (`GET /api/projects`, `GET /api/projects/:id`) carries
`public_board`: null when it is not shared, else `{ token, password }` —
`token` only to whoever may put it on the web (`project.share`: a person
in a session of their own), null to everybody else — a member who does
not run the project, and any token, agent or MCP read, the owner's own
included; `password` whether one is asked.

| Method | Path | |
| --- | --- | --- |
| PUT | `/api/projects/:id/public` | `{ public: true \| false }` → `{ token }` or `{ token: null }`. On: `project.share` (`403`; never a token); a second press answers the same token; `409 archived` for an archived project and `409 no_tasks` for one without its Tasks tool. Off: `project.unshare` (a token may), and the row goes — token and password — so the old link is dead for good and on again is a new one. `404` for a project not in sight. Logs `project.public.on` / `project.public.off` |
| PUT | `/api/projects/:id/public/password` | `project.share`; `{ password: string \| null }` — 8 to 200 characters (`400`), or null to remove it → `{ password: boolean }`; `409 not_shared` while it is off. A new password, the same words included, ends every grant made under the old one. Logs `project.public.password` with `meta.password` `set`, `changed` or `removed` — never the password; nothing when there was none to remove |
| GET | `/api/public/boards/:token` | **no session**; `PublicBoard`: `{ name, key, week: { starts, weekend }, mark: { icon, tint, url }, lists: [{ id, name, icon, color, finishes, narrow, total, next_cursor }], tasks, steps, people, labels, brand }` — `key` the project's short name for a card's handle, `week` its ISO first day and weekend days, `mark` its mark as the sidebar draws it — `url` its uploaded picture signed for an hour (or null), `icon` and `tint` (0–9) the glyph and colour it chose or its id works out, worked out on the server, never the id or the key; every standing list but Triage in the board's order, each list's first fifty cards (not steps, not templates, not deleted), in the board's own order; a card is `{ number, title, list_id, sort_key, due_on, starts_on, completed_at, priority, created_at, decided_at, labels: [{ name, color }], assignees: [{ name, avatar_url }], steps, steps_done }` — no id of a task, a person or a label; a label's `color` is the one chosen or the one the app works out from its id, worked out on the server. `steps` are those cards' steps as rows of their own, the same fields but the counts and with `parent`, their card's number (two hundred a card at most). `people` is everybody on a card or a step of the board by `{ name, avatar_url }`, and `labels` every label on one by `{ name, color }` — five hundred of each at most, nobody and nothing on no card — what the page's filters choose from. `?list=<id>&cursor=<sort_key\|number>&limit=<1–200>` → `PublicBoardPage` `{ tasks, steps, next_cursor }`, one list's next `limit` (fifty unless asked) after the card of that number, with their steps (`400` for a malformed list, cursor or limit, or a limit without a list); the list's id is kept, being what a column's page is asked by. `401 password_required` when a password is set and the request carries no grant for it — saying nothing of the project; `404 not_found` for a token nobody made or turned off, a project in the bin, archived or without its Tasks, or a deleted workspace. `brand` as a public document's |
| POST | `/api/public/boards/:token/unlock` | **no session**; `Content-Type: application/json` and this site's `Origin` (`403 from_page`). `{ password }` → `204` with `Set-Cookie: tuff_board=<expiry>.<hmac>; Path=/api/public/boards/<token>; Max-Age=604800; HttpOnly; Secure; SameSite=Lax` (`Secure` where the server's address — `APP_URL`, or the request's — is https, so a server of one's own on plain http can be unlocked) — an HMAC under its own key (`board-grant`) over the token, the expiry and the stored hash; `204` and nothing set when there is no password; `403 wrong_password`; `429 rate_limited` past ten wrong from one address or fifty from everywhere on one link in fifteen minutes, or two hundred on one link in a day (counted before checking, given back when right: `attempt`), and past thirty tries a minute from one address whatever their answer, never given back — each is a scrypt; `404 not_found` as above |
| GET | `/api/public/boards/:token/tasks/:number` | **no session**; `PublicBoardTask`: `{ task: { number, title, list_id, list_name, due_on, starts_on, completed_at, priority, labels, assignees, body, steps: [{ title, done }] }, pictures: { [fileId]: { url, display_url } } }` — a card on one of the board's lists, never a step, a template or a task in Triage (`404`); `body` as a public document's, for strangers (no threads, a task named in it as its title); `pictures` only the files its body names that are the project's own, standing, not sent in a room, the project's and not held by a document it does not have, each signed for an hour; `401` and `404` as above |

Every answer under `/api/public/boards/` is `Cache-Control: private,
no-store`, `X-Robots-Tag: noindex` and `Referrer-Policy: no-referrer`, and
600 a minute from one address and 3 000 a minute on one link from
everywhere (`429`). The board's head answer — `GET` without `?list=` — is
kept for thirty seconds by link and password, and served only after the
link's row is read again: off, archived, binned or given a new password,
it stops at once. The reads go through definer
functions that start from the token and reach only the one project it
opens — a shared, standing, unarchived project with `tasks` among its
tools, in a standing workspace that is not a board's: `public_board_head`,
`public_board_lists`, `public_board_tasks`, `public_board_steps`,
`public_board_task`, `public_board_task_files`, `public_board_about`,
`public_board_names` (the people and the labels on the board, from one
walk of it, a card's first two hundred steps with it), `public_board_brand`
(migrations 508, 510, 511, 512, 513).
None takes a project's or a workspace's id, and a column's cursor names
the card at the cut by its number, its id looked up inside among that
column's own cards. The page is
`/s/:token`.

## The five entities

Post, Task, File, Message — and Event, the fifth, by decision of
1 December 2026: a meeting has a time, people and a
place to join, and none of the four holds that without bending. A new feature
does not introduce a sixth; if it seems to, it is a property of an existing
one that has not been recognised yet.

Every one of them answers the same shape, which is why the endpoints are
boring: create in a project, read by id with its comments, patch, soft delete,
comment. Writing four near-identical handlers is four chances to get the
visibility check subtly different, and the one that is wrong is the one facing
the client — so the shared half lives in one module.

**How much a body may weigh, and how much a read carries of them**.
A request that writes a comment or a message
(`POST /api/{tasks,posts,files}/:id/comments`, `PATCH /api/comments/:id`,
`POST /api/conversations/:id/messages`, `PATCH /api/messages/:id`, a board's
comments) carries at most **128 KB**; one that writes a task's, a step's or
an announcement's body (`POST /api/projects/:id/{tasks,posts}`,
`PATCH /api/{tasks,posts,steps}/:id`, `POST /api/tasks/:id/steps`, a board's
tasks) at most **1 MB**; a document is held to 5 MB by its shared state and
by the request. Past it: `413 too_large` with a `message` in the reader's
language, before anything is read. `GET /api/{tasks,posts,files}/:id` carries
the **newest 200 comments, and no more than 4 MB of their bodies** (one at
least), oldest first, and `comments_earlier` — a cursor, or null when all are
there; `GET /api/{tasks,posts,files}/:id/comments?before=<comments_earlier>`
answers `CommentsPage` — `{ comments, next_cursor }`, the page before it,
oldest first, the same bounds; `400 invalid` for a cursor that is not one,
`404` when the object is not readable.

| Method | Path | Action |
| --- | --- | --- |
| GET POST | `/api/projects/:id/posts` | `content.create` to write; GET answers each post whole — its `body` — with `reply_count` and not the replies; newest first, then by id, `next_cursor` `<moment in UTC>_<id>` (a bare moment from before reads to the end of its millisecond; anything else `400 invalid`). Each carries `audience`. **Drafts** (migration 320): `posts` are published ones only, the asker's own included; asked with `drafts=1`, a first page (no `cursor`) also carries `drafts` — the asker's own drafts in the project, newest first, at most fifty, each `audience: "author"` — and a client that does not ask is never given one (`PostPage`). POST with `audience: "author"` (or `publish: false`, which means the same; `publish: false` beside `audience: "project"` is `400`) keeps it its author's draft: no note, mention, push, email, feed line, socket, webhook or Slack until it is published, and `published_at` null. Left out, it is the project's and posted at once, as always. A draft asked for through a token of any kind, by an agent, an import or GitHub is `403` (`post.publish`), and the insert policy refuses one from a tool's request too (`via_tool()`, the server's `app.via_tool`); a draft with `schedule` is `400`, and `POST /api/checkins/run` copies only published check-ins |
| PUT | `/api/posts/:id/audience` | `post.publish` — its author, while they may post on the project (`content.create`); never through a token, never an agent, GitHub or an import (`403`); `404` for one the asker cannot see — every draft but their own. Body exactly `{ audience: "project" }` (anything else `400 invalid`) → `PostPublished` — `{ ok, audience: "project", published_at }`. Publishing sets `published_at` and `created_at` to the moment — its place in the list — and does what posting does, once: the `posted` notes to the project and the notes for whoever its words name now (and so the push, the email, an agent's webhook), the `post.create` line, socket, webhook and Slack — and links what its words point at now (added, never removed). Again, for one already published, `200` with nothing done. Never back to a draft: the row's trigger refuses `audience` going back to `author`, or changed by anybody but its author or through a tool (`post_audience_is_the_authors`). The post drafts spec |
| GET PATCH DELETE | `/api/posts/:id` | PATCH and DELETE: author, or `content.edit.said` (owner, `edit.any`, `manage` — not the workspace's edit switch), or — on a post an agent wrote — whoever connected that agent (`agent.created_by`) while on the post's project, the agent live in this workspace (not disconnected, `agent.deleted_at`; not stopped, `agent.stopped_at`); PATCH of somebody else's post never through a token, DELETE never through a token at all (`403`). GET's `post` carries `author_agent` (an agent wrote it), `may_edit` (what PATCH would answer), `may_delete` (what DELETE would answer), `my_reminder` (yours, or null — "Remind me") and `seen` ("Seen by", null on a draft) — the web offers Edit on somebody else's only where `author_agent` and `may_edit` are both true. The posts spec. And `audience`: a draft (`author`) is read, changed and deleted by its author alone — the owner and agents included, everybody else is answered `404` (`o_read`, `o_update` on `post`, migration 320); its changes, its delete and its restore write no feed line and send nothing (`record()` keeps any line about a draft its actor's, `post_apart()`). PATCH never changes `audience`. PATCH with `edits` — up to 50 `{ old, new, all? }`, never with `body` (`400 invalid`) — changes some of its words in place, on the body as it is under the row's lock, after the right is asked: a refused edit is `400 not_edited` with the reason — a body past 1 MB once edited among them, unless it got no larger — and the answer adds `replaced`. No `edit_id`: a draft's changes write no line to remember them by. PATCH with a `body` takes `base_updated_at`, the `updated_at` the caller read: when the row's is any other (to the millisecond), `409 stale` ("This announcement changed after you read it…") and nothing is written — absent, the body is written as before. The answer is `{ ok, updated_at, replaced? }`, `updated_at` the row's after the write |
| POST | `/api/posts/:id/restore` | → `{ ok }`; puts a deleted announcement back with its replies — the toast's **Undo**. Whoever deleted it (`post.deleted_by`, migration 263) or whoever holds `content.edit.said` — not its author as such (`403` otherwise, and through a token); `404` when it is not deleted, already cleared out, its project deleted, or not the asker's to see. Logs `post.restore` with `meta.title`. DELETE records `deleted_by`. The undo spec |
| POST | `/api/posts/:id/comments` | `content.create`; on a draft `409 not_published`, and the row's policy refuses it (`cmt_write`, migration 320) |
| GET | `/api/{tasks,posts,files}/:id/comments?before=` | the comments a read did not carry, before `comments_earlier`; `CommentsPage` |
| GET POST | `/api/projects/:id/tasks` | open tasks first, then finished ones (`completed_at`), each in `sort_key` order; cursor paged by `o:` or `d:` and `sort_key|id` (a cursor with neither is read as among the open — older clients); a first page of up to 500 (`?limit=`); `?order=created` is newest first (`&dir=asc` oldest first), paged by `created_at|id`; `?order=votes` is most votes first and newest first among the same count (`&dir=asc` the whole of it the other way round), paged by `votes|id`; every task carries `votes`, `voter_ids` and `voter_names` (below, "Votes"); `?pictures=1` adds `picture` — `{ file_id, thumb_url, width, height }`, the first picture in the description or else in its comments that the reader may open, the copy for showing signed for them, its size or nulls — to a task that has one; every task carries `excerpt`, the start of its description as plain words — its text, `@Name` for a person named, a chip's handle and title, spaces folded, at most 160 characters with `…` when cut, null when it says nothing — kept by the database beside the body (`task.excerpt`, migration 332); `?by=list` reads by list instead: every list's first `?limit=` (50, at most 200) tasks that are not parts, each list in `sort_key|id` order, then the parts of those tasks, answered as `{ tasks, lists: [{ id, total, next_cursor }] }` — `total` how many tasks the list holds, parts left out; `?list=<id>&cursor=<sort_key|id>` reads the next page of one list the same way, `{ tasks, next_cursor, total }`, `404` for a list that is not this project's or not in sight; neither takes `order=created` or `order=votes` (`400`); index `task_top_by_list`, migration 260; `?dated=1` reads only the tasks that are not parts and have a `starts_on` or a `due_on`, `?dated=0` only those that are not parts and have neither, in the same order and paging, and the first page of `?dated=1` also answers `undated`, how many have neither — the timeline's reads, not with `order=created` or `order=votes` (`400`); `?from=YYYY-MM-DD&to=YYYY-MM-DD` reads the tasks on those days instead — the calendar's read: every task that is not a part and is on one of them, a task being on every day from its start to its due date and one with a date at one end only on that day, in order of the first day each is on and then `id`, cursor paged by `first-day|id` (`?limit=`, 200 and at most 500), answered as `{ tasks, next_cursor }`; both ends real days, `from` not after `to`, fewer than 100 days between them, and not with `order`, `dated`, `by` or `list` (`400`); read as the reader under row-level security, as the rest of this read is; POST needs `task.create` and answers `{ id, number }` |
| GET PATCH DELETE | `/api/tasks/:id` | GET carries `from_hook` — `TaskFromHook` `{ name, source, for_name }`, the incoming webhook that made it (its name and source as they were, `source` a string, and the person it is made for), or null for any other task; read from `hook_task` by whoever can see the task (migration 454). DELETE: your own, or `task.delete`; answers `TaskDeleted` — `{ ok, next?, next_parts? }`, the next one of a series it skipped and its parts as rows of the project's list. PATCH takes `repeat` and answers `TaskChanged` — `{ ok, sort_key, next, next_parts, withdrawn, repeat, rewaits, task, parts? }`: `task` is the task after the change as a row of `GET /projects/:id/tasks?pictures=1` (`TaskInProject`), and `parts` its parts likewise when it moved to another list and took them along, so the screen that edited it puts the rows in place rather than reading the project again; see "Recurring tasks" below. PATCH with `edits` — up to 50 `{ old, new, all? }`, never with `body` (`400 invalid`) — changes some words of its description in place, on the body as it is under the row's lock, after the right is asked: a refused edit is `400 not_edited` with the reason — a description past 1 MB once edited among them, unless it got no larger — and `TaskChanged` adds `replaced`. `edit_id` names the edits as on a document's: the same one and the same edits again within ten minutes answer `{ ok, again: true, replaced }` and do nothing, with other edits `409 edit_id_used`; remembered by the `task.update` line's `meta.edit_id`, `meta.edit_hash` and `meta.replaced`. PATCH with a `body` takes `base_updated_at`, the `updated_at` the caller read: when the row's is any other (to the millisecond), `409 stale` ("This task changed after you read it…") and nothing in the request is written — absent, the body is written as before. `labels_add` and `labels_remove` (label ids, up to 50 each), `assignee_ids_add` (up to 10) and `assignee_ids_remove` (up to 50) change the sets on what the task carries under the row's lock, never beside `labels` or `assignee_ids`/`assignee_id` (`400 invalid`); the result is held to everything a whole set is — a label of the project, somebody on it, one assignee unless the project says several, an agent that takes work from the caller |
| GET | `/api/task-handles?project=&handles=` or `?conversation=&handles=` | exactly one of a project id or a conversation id (`400 invalid` for both or neither), and 1–50 handles like `ACM-41`, comma-separated; answers `{ tasks: [{ handle, id, project_id, number, key, title }] }` for the tasks among them the reader can see that every reader of the destination may read too: with `project`, the tasks of that project; with `conversation`, the tasks of its project for a project's room, and for a room outside every project the tasks every joined person in it may read (`task_visible_to_all`, migration 272). A conversation the reader cannot see is `404 not_found`. A handle of no task, or of one out of sight, is left out. What a body written as Markdown through MCP makes its chips from |
| POST | `/api/tasks/:id/comments` | `agent_delivery` — `"now"`, `"next"` or `"restart"` (`AgentDeliveryMode`): how it reaches the agents at work on the task, who are addressed by it, named or not ("Writing to an agent while it works", in the runner's section) — a runner's runs alone: a hooked run (`via: "hooks"`) has no runner to hand it to or start again; absent, a comment reaches only an agent it names; `"restart"` from a token, an agent, or somebody who may not stop a runner's run going here is `403` and nothing is written; never with `choices` (`400`). While a comment waits for an agent (handed and not taken, or queued for a next run), `PATCH /api/comments/:id` by anybody but its writer is `403` |
| POST | `/api/tasks/:id/comments`, `/api/posts/:id/comments`, `/api/files/:id/comments` with `note: true` | a note. Whoever may comment; through MCP too (`comment`'s `note`). It wakes no agent: no agent is written a notification for it, for any reason — named, in its thread, at work on the task, paused there — so no run is queued, no webhook or routine is sent and nothing is in `my_mentions`; an edit that adds a name to a note wakes none either. Every person is told of it exactly as of any comment. Never with `agent_delivery` or `choices` (`400`). Column `comment.note` (boolean, default false, migration 471); every comment read carries `note` |
| POST | `/api/tasks/:id/steps` | a part of that task — a task with `parent_id`, made the short way; answers `StepMade` — `{ id, task }`, the part as a row of the project's list. Giving it to an agent that does not take work from the caller is `403 agent_takes_work_from_connector`, as below |
| POST | `/api/tasks/:id/duplicate` | `task.create`; a copy of the plan, under the original; answers `TaskDuplicated` — `{ id, tasks }`, the copy and its parts as rows of the project's list |
| POST | `/api/tasks/:id/copy` | into a project of this workspace, this one included — `{ project_id, list_id?, dry?, comments? }` → `201 TaskCopied` (`200`, `id` and `number` null, for `dry`). The original readable (row-level security: 404 otherwise, a limited token's projects included) and `task.create` where it goes. See "Copying a task" below |
| POST | `/api/tasks/:id/template` | `task.create`; `{ title? }` → `201 TaskTemplate`: a copy of the task kept as its project's template, the original as it was. A subtask on its own `400`; a scratch board's project `400`. See "Task templates" below |
| GET | `/api/projects/:id/task-templates` | `task.create` there (`403`); `TaskTemplates` — `{ templates }`, newest first, a hundred at most |
| PATCH | `/api/task-templates/:id` | `task.create` in its project, and the asker's own or `content.edit.any`; `{ title }` → `TaskTemplate`. `404` for anything that is not a template the asker can see |
| PATCH | `/api/steps/:id` | `{ done }`, the boolean shape the checklist had; answers `StepChanged` — `{ ok, task, rewaits }`, the part as a row of the project's list and, when it changed state, the tasks it blocks as `TaskChanged` gives them |
| GET POST | `/api/projects/:id/lists` | POST needs `task.create`; at most fifty lists a project, for every caller — past it `409 too_many_lists`; GET carries `tasks`, how many are in each, `intake`, whether it is the project's triage, and `agent_id` and `agent_gone` — the agent that takes its new tasks, and whether it has since left the project or been disconnected (see "A list an agent takes") |
| POST | `/api/projects/:id/import/tasks` | `task.create` there, never through a token; `{ tasks: [{ title, body?, list_id?, assignee?, due_on?, priority?, labels?, key? }] }` (two hundred at most, sixteen megabytes) → `{ written }`; `413 too_large`, nothing written, when its bodies as documents come to more than ten times the words sent and a megabyte, or twenty megabytes; `422 too_complex`, nothing written, when a body is one the server could not read in half a second, and `503 busy` (with `Retry-After`), nothing read or written, when too much is waiting to be read already; the web app sends a page refused `413` again in halves. A list not this project's goes to the first list after Triage; `assignee` is a person on the project or the owner, by email or a name only one has, else said in the body, and nobody is added; a hundred new labels a page; one `task.import` line in the feed. 120 pages an hour a person. The csv import spec |
| PUT | `/api/projects/:id/triage` | `project.tools` there, never through a token; `{ on }` → `{ list_id }`. On, a list named Triage at the head of the project, marked `intake` (one a project, migration 161); off, its tasks go to the first list after it and it goes. With one, `POST /projects/:id/tasks` with no list puts a task made through a token — an agent's, GitHub's — in it, and anybody else's in the first list after it; a message made a task goes to it. The triage spec |
| PATCH | `/api/lists/:id` | `task.create`, including the progress position; `after` (a list id, or `null` for first) moves it in the project's order; `agent_id` (an agent on the project, or `null` for nobody; absent leaves it) needs `list.agent` — in person, never an agent or a token (`403`); an id that is not an agent on the project, or a list that finishes work, is `400 invalid`. `finishes: true` lets the agent go in the same write. A change of `finishes` is never through a token (`403`): it finishes or reopens every task in the list and lets its agent go; sent as it already is, it is no change and is let through. Logs `list.agent` with `{ list_id, agent_id }` |
| DELETE | `/api/lists/:id?into=` | `task.delete`; `into` is a list id or `nowhere`, and is required while it holds tasks |
| GET POST | `/api/projects/:id/files` | GET answers `FilesInProject` — `{ files, next_cursor, kinds }`. Asked with `limit` (1–500, default 100) or `cursor`, a page: pinned first (the latest pin at the top), then the latest change (`updated_at`), then `id`, cursor paged by the last row's pin, change and id (opaque; `400 invalid` for anything else), only the page's pictures signed, index `file_listed` (migration 303); `kinds`, on a first page only, names which of `docs`, `images`, `uploads`, `links` hold anything the reader may see, whoever's. Asked with neither, every row, pinned first and then the newest added, with `next_cursor: null` — the whole list the apps installed before pages read, outside the response budget, kept until they page. Both take `kind=docs\|images\|uploads\|links` (a written document; an upload that is a picture; any other upload; a link — a folder is in none), `whose=mine\|others` (what the reader added, or somebody else did) and `q=` (the name, a link's address, who put it there, or the room, task or announcement it was first put in, as the row names it); a kind or whose outside those is `400 invalid`. **Folders** (migration 353): every row carries `folder_id` (null at the top level); `folder=<id>` lists one folder's own rows and `folder=top` the top level's — paged, its folders first — pinned folders at their head, the latest pin first — then pinned, then the latest change (the cursor says which side of that line it stopped on; a cursor from another list is `400 invalid`), index `file_in_folder` — and a page of a folder carries `folder: FolderPlace` — `{ id, number, name, folder_id, mark_tint, path: [{ id, number, name, mark_tint }] }`, the folders above it from the top down, each with its colour — and no `kinds`; a folder not there, not a folder, deleted, of another project or not the asker's to see is `404`. `kind=folders` narrows any list to folders. POST with `is_folder: true` and a `name` makes a folder (`content.create`; with a `url` or a `template` `400`, as a draft `400`; logged `file.create` with `meta.folder`); `folder_id` on any POST makes the row in that folder — `404` for one not there as above, `400 not_a_folder` for a row that is not one, `409 too_deep` past the fourth level. POST with `audience: "author"` makes a written document a draft only its author sees — what the web sends for every document it makes; left out (or `"project"`), it is the project's, as before. A draft asked for through a token or by an agent, an import, GitHub, a board or a feedback page is `403` (`file.share`), and for a link or a folder `400`; uploads, links and folders are always the project's. GET lists only the rows the reader may read (`o_read`) and carries each one's `audience`. POST may start from a template — `template`: `brief`, `meeting`, `spec` or `report` (`DocTemplate`), or the id of a document saved as one that the asker can read (`404 not_found` otherwise, as for none). With one, `name` may be left out and the template's is taken; a `body` sent beside it is written after the template's blocks; `{date}` and `{project}` in its words and name are filled in — the day where its maker is, in their language, and this project's name. A built-in one is written in its maker's language. The doc templates spec |
| GET | `/api/doc-templates` | `SavedTemplates` — `{ templates: [{ id, name, project_id, project_name, template_at }] }`: the documents saved as templates in projects the asker can read (the file's own policy), newest first, a hundred at most |
| PUT | `/api/files/:id/audience` | `file.share` — the author, or whoever may edit somebody else's document (`content.edit.any`) — once the document is kept to some editors (`editors` not `all`), the author, the owner or whoever runs the project; never through a token, never an agent (`403`). `{ audience: "project" }` or `{ audience: "chosen", reader_ids: [...] }` (at most 1000) → `AudienceChanged` — `{ ok, audience, reader_ids }`. A written document of a project only (`409 not_document`; `404` for one the asker cannot see or a room's). Each chosen id is on the project's list of people — a person, or an agent on the project, which reads it through its token — or is the owner (`400 not_on_project`; a project's feedback page never; migration 289); the author is never on the list, and somebody other than the author who sends it is kept on it. Never back to `author`: chosen with nobody is its author's alone. The first change of a draft logs `file.publish`, every later one `file.access` — both with `meta.audience` and how many were `added` and `removed` (counts, never who); to the project, the line is sent as any (socket, webhooks); written while it is kept, it is its own actor's for good. Narrowed from the project, a document shared to the web comes off it (`meta.off_web`). Every co-editing socket on it is asked again at once and closed `4404` if it may no longer read. Somebody newly chosen gets a `shared` note, *… shared a document with you*. Rows: `file.audience` (`author`, `chosen`, `project`; only a written document is ever not `project`), `file_reader (workspace_id, file_id, actor_id)` — migration 278. The policies ask the share right too (`may_share_file`, `chosen_may_be`, migration 279): a `file_reader` row and a change of `audience` only from somebody who may share it, `audience` never back to `author`; somebody taken off the project or out of the workspace loses their rows; a file a document holds (`file.held_by`, written only by an upload sent `into` it and never moved — `held_by_holds`, migration 286; `origin_type`/`origin_id` are only a label) is read as its document is, asked of that one document by its key (`file_held_open`); a draft or chosen document taken by the clear-out takes its feed lines and every file it holds, for good; narrowing one, or taking somebody off its people, says `file.hidden` with its id, and each held file's, on the project's socket; a feed line written while its file was kept is its own actor's for good (`activity_event.kept`); `GET /api/files/:id` carries `loose_files`, how many files its body shows that it does not hold; whether a file is told to the socket and webhooks is `file_apart()`, asked of the row (migration 284); a task (and a part of one), comment, message or announcement naming a document the project does not have is written with that `docref`'s `title` and `number` keys taken out (`kept_documents`, whoever writes); `origin_id` is null where the document it names is not the reader's. The private docs spec |
| PUT | `/api/files/:id/editors` | `file.editors` — the author, the owner or whoever runs the project (`manage`); never `edit.any` alone, never a chosen editor, never through a token, never an agent (`403`). `{ editors: "all" }`, `{ editors: "author" }` or `{ editors: "chosen", editor_ids: [...] }` (at most 1000) → `EditorsChanged` — `{ ok, editors, editor_ids }`. A written document of a project only (`409 not_document`; `404` for one the asker cannot see, in the bin, or a room's). Each chosen id sees it — of the workspace, on the project or its owner, never a feedback page (`chosen_may_be`), and for a document of chosen people one of its `reader_ids`; nobody for a draft (`400 not_a_reader`). The author is never on the list, unless it is an agent: an agent that wrote a document marked for agents is not counted as its author while it is kept to some editors, and edits it only when picked by name (`forAgents` in `can()`); anything but `chosen` empties it. Again is no change. Logs `file.editors` with `meta.editors` and how many were `added` and `removed` (counts, never who); the clock stays. Every co-editing socket on it is asked again at once: one that may no longer write is told `ro` and put back to the server's words. Narrowing who sees a document (`PUT …/audience` to `chosen`, or somebody taken off its people) takes off its editors whoever no longer reads it; widening it to the whole project keeps them. Rows: `file.editors` (`all`, `author`, `chosen`; only a written document is ever not `all` — `file_editors_are_a_documents`), `file_editor (workspace_id, file_id, actor_id)`, read by whoever may read the file, written and taken away only by whoever may choose (`may_choose_editors`, `chosen_may_be`); a change of `editors` by somebody signed in asks the same (`file_editors_are_the_choosers`); somebody taken off the project, out of the workspace or off a chosen document's people loses their rows, and every co-editing socket on the document is asked again at once (`access`, `file_editor_said_gone`); an agent never chooses at this floor, its own document included; once a document is kept to some editors, its `audience` and `file_reader` rows change only by somebody who may also choose them (`may_share_file(author, project, editors)`) — migration 450. The who can edit spec |
| PUT | `/api/files/:id/for-agents` | `file.for_agents` — whoever may edit the document and runs the project (the owner, or `manage`); never through a token, never an agent (`403`). `{ for_agents: true \| false }` → `ForAgentsChanged` — `{ ok, for_agents, replaced, main, editors }`. Marking a document whose `editors` is `all` sets it to `author` in the same write (logged on the `file.for_agents` line as `meta.editors`, and every co-editing socket on it asked again), so no agent rewrites what every agent reads first; `editors` is what it is now. A choice already made stays, and taking the mark off changes none. A written document of a project only (`409 not_document`; `404` for one the asker cannot see, in the bin, or a room's); marked only once the whole project reads it (`409 not_published` for a draft or a document of chosen people). Up to twenty a project (`409 too_many` past them, counted one project at a time): the first marked is the project's instructions, the others its skills, and `main` says which this one is now. Marking another takes no mark off; `replaced` is always `null` since migration 390 and stays for a client that reads it. Taking the mark off the first makes the next one first. Again is no change. Logs `file.for_agents` / `file.not_for_agents`; the clock (`updated_at`) stays. Row: `file.for_agents` and `file.for_agents_at` (when it was marked; empty on one marked before migration 390, which sorts first), the first by `for_agents_at` then id (`agent_doc_main`, `agent_docs`, migration 390); only on a written document the project has, in no room and not in the bin (`file_for_agents_is_a_projects_document`); trashing, narrowing it to chosen people or moving it takes the mark off (`file_for_agents_follows`), and a restore does not put it back; a change of the mark, or of when it was marked, by somebody signed in needs the owner or `manage` and is never an agent's (`file_for_agents_is_the_runners`, `may_point_agents`) — migrations 310 and 394 — and a document inserted already marked asks the same (`file_marked_for_agents_on_its_way_in`, migration 456). A file's author and workspace never change, nor does it move to a project of another workspace (`file_stays_whose_it_is`, migration 456). Marks and unmarks of one project are taken one at a time (an advisory lock), the time read under it (`clock_timestamp()`), so `main` is the order the rows end in. The marked rows are found by `file_for_agents_of_project`, built `concurrently` (migration 392), and the one-per-project index is gone (393). `GET /api/files/:id` carries `for_agents`, `for_agents_main` and `may_for_agents`; listed rows carry `for_agents` and `for_agents_main`. `read_project`, `read_task` and `my_tasks` point agents at them (see MCP), and an agent's wake carries them (`agent.assigned`, `agent.mentioned`; the runner's claim). The for agents spec |
| PUT | `/api/files/:id/template` | `{ template: true \| false }` → `TemplateChanged` — `{ ok, template_at }`. A written document only (`409 not_document`), for whoever may edit it (`content.edit.own` / `content.edit.any`, as `PATCH`); again is no change. Logs `file.template` / `file.untemplate`. `GET /api/files/:id` and listed rows carry `template_at` (migration 229) |
| GET PATCH DELETE | `/api/files/:id` | a body edit bumps the version, and the version is kept (`GET /api/files/:id/versions`); `PATCH` with `url` changes a link's address — an `http`/`https` one, on a row that is a link already (`400 invalid` for a document, an upload or `url: null`), logged as `file.update` with `meta.relinked` (`docs/specs/docs.md`, "A link's address"); `PATCH` with `folder_id` moves the row — into a folder of its own project, or to the top level with `null` — for whoever may edit it, as its name; a move keeps `updated_at` and is logged `file.update` with `meta.moved` and `meta.folder_id`, and a move to where it is logs nothing. `404` for a folder not there, deleted, of another project or not the asker's; `400 not_a_folder`; `409 folder_cycle` for a folder put inside itself or anything in it; `409 too_deep` when a folder with the levels under it would go past the fourth — asked by the database for every path that writes (`file_stays_in_its_project`, migration 353), one project's moves of folders at a time. A folder takes no `body` (`400`), `url` (`400`) or `mark_icon` (`409 not_document`), and takes `mark_tint` — its colour, `0`–`9`, or null for a folder's own — from whoever may rename it, logged as a document's (`file.update` with `meta.remarked`, nothing when nothing moved); a written document carries `public_token` (or null); GET carries `may_edit`, whether the reader may change it as PATCH asks, `audience`, `reader_ids` (its chosen people, empty unless `chosen`) and `may_share` (`file.share`), `editors`, `editor_ids` (its chosen editors, empty unless `chosen`) and `may_choose_editors` (`file.editors`); listed rows carry `editors`. **Who can edit** (the who can edit spec): `editors` `all` is everyone who can see it, as far as each may edit somebody else's document (`content.edit.any`, as before); under `author` (its author) or `chosen` (its author and `editor_ids`) `content.edit.any` holds for a chosen editor, as their own words, and otherwise only for the owner and whoever runs the project (`manage`), in person — never an agent, never through any token, not `edit.any` and not the workspace switch. An agent that wrote a document marked for agents is not its author while it is kept to some editors: it edits it only when picked by name under `chosen` (`forAgents` in `can()`), and may be picked though it is the author. `PATCH` reads who may change it under the row's lock (after the document's advisory lock), so a narrowing at the same moment is never slipped past. Every path that changes a document asks it: PATCH (and so MCP's `edit_doc` and `update_doc`), its people, its public link, a template, marking it for agents, a version put back, and the co-editing socket, which puts a writer back to reading (`ro`) the moment the choice no longer lets them, and lets one in (`sync` with `write: true`) the moment it does. An agent's memory (`agent_memory`) is never another agent's to change: `content.edit.any` and `file.share` refuse an agent on it (`agentMemory` in `can()`) — PATCH, its people, its public link, a template, a version put back and a co-editing socket alike answer `403` or take nothing; its own agent and people edit it as any document. A draft is read by its author alone and a document of chosen people by them and its author — the owner and agents included, unless chosen: everybody else is answered `404`, as for a file that is not there (`o_read`, migration 278). `PATCH` with `mark_icon` (one of `MarkIcon`, or null) and `mark_tint` (`0`–`9`, or null) changes what a written document wears — null puts back a document's own look — for whoever may edit it, as its name; on a link or an upload `409 not_document` (a folder: `mark_tint` alone, above), and a glyph outside `MarkIcon` or a tint outside the ten `400 invalid`. Logged as `file.update` with `meta.remarked`, and not at all when nothing moved. GET, the project's listed rows and `GET /api/search`'s documents carry both (migration 276, `docs/specs/docs.md`, "A document's mark"). DELETE → `{ ok }`: a document, an upload, a link or a template, soft (`deleted_at`) — your own, or `file.delete` (the `task.delete` right, `manage`, the owner); never through a token, one's own included, nor by an agent (`403`) — but for an agent's own upload, through MCP: a file the agent uploaded itself (`storage_key` set, its author the agent), which `file.delete.own` lets it delete, and not its documents, links or folders, nor a row of anybody else's; `404` for a file the asker cannot see or one that belongs to a room and no project. Gone at once from the project's files, search, `GET /api/doc-templates` and its public link (the token kept for a restore); its comments go with it. A **folder** deleted takes with it, at its moment and by the same hand, every row in it, all the way down, that the deleter may delete — their own, or all when they hold `file.delete` — and answers `{ ok, inside }`, how many went with it; anything else in it (somebody else's they may not delete, a document kept from them) is left standing and moves up to the nearest standing folder, or the top level, at the commit (`file_leaves_a_deleted_folder`, migration 353): no standing row is ever inside a deleted folder. Logs `file.delete` with `meta.title`, which publishes on the project's socket — `meta.folder` and `meta.inside` for a folder — except for a file sent in a room with chosen people, which the project's feed and webhooks never name (as its upload). A co-editing socket's next update to it is refused (`4404`); its comments can no longer be edited or deleted. The row is listed in the project's Recently Deleted (`GET /api/projects/:id/files/deleted`) until the clear-out takes it after thirty days — or **Delete forever** (`DELETE /api/files/:id/forever`) sooner — with its bytes (`file_bytes_go_with_it`) and, since migration 262, its comments, subscriptions and links. The deleting docs spec |
| GET | `/api/files/:id/versions?cursor=&limit=` | `DocVersionPage` — `{ versions: [{ id, version, created_at, contributors: [{ actor_id, name, avatar_url }], restored_version }], next_cursor }`, a written document's kept versions newest first (`limit` 1–100, default 50; `cursor` the `next_cursor` the page before gave — opaque, the last row's deletion time and id, so a row restored or purged between pages does not end the list; `400 invalid` for anything else). Whoever may read the document; `404` for one the asker cannot see, an upload, a link or one in the bin. No bodies |
| GET | `/api/files/:id/versions/:versionId` | `DocVersionRead` — `{ version: { …DocVersion, body } }`, read-only, for whoever may read the document; `404` as the list, and for a version of another document |
| POST | `/api/files/:id/versions/:versionId/restore` | No body → `DocVersionRestored` — `{ ok, version }`. Whoever may edit the document (`content.edit.own` / `content.edit.any`, as `PATCH`; `403` for a reader), `404` as the read. The version's body merged into the shared state against what it says now, one Yjs update in the restorer's name heard live by everybody in the document, then stored as an API write: `version` and `rev` move, and a new version is kept naming the restorer, with `restored_version`. Nothing is erased. Restoring what the document already says keeps nothing and answers its version. Logs `file.update` with `meta.restored_version`. `413 too_large` past the state's 5 MB |
| POST | `/api/files/:id/restore` | → `{ ok }`; puts a deleted one back as it was — pin, public link, comments — the toast's **Undo**, and **Restore** in Recently Deleted. A folder comes back with every row deleted at its moment inside it, all the way down; a row whose folder is still deleted lands in the nearest standing folder above it, or the top level. Whoever deleted it (`file.deleted_by`, migration 262) or whoever holds `file.delete` — not its author as such (`403` otherwise, and through a token); `404` when it is not deleted, already cleared out, its project deleted, or not the asker's to see. Logs `file.restore` |
| GET | `/api/projects/:id/files/deleted?cursor=&limit=` | `DeletedFilesPage` — `{ files: [{ id, number, name, kind, url, content_type, size_bytes, mark_icon, mark_tint, author_id, author_name, deleted_at, deleted_by, deleted_by_name, purge_at, thumb_url, held_files, inside }], next_cursor, kept_days }`: the project's **Recently Deleted** — rows deleted in the last `kept_days` days (the server's `PURGE_AFTER_DAYS`, thirty unless a server of one's own says otherwise, the same setting the worker's clear-out reads), newest deleted first (`limit` 1–100, default 50; `cursor` the last `id` of the page before, `400 invalid` for anything not an id). Only what the asker could restore: what they deleted (`deleted_by`), or every one when they hold `file.delete` there. Read through the file's own read policy, which does not ask about `deleted_at`, so a deleted row is seen by exactly whoever could see it standing; never a room's own file. `purge_at` is `deleted_at` + `kept_days`, when the clear-out takes it. A row that went with its folder is not listed — it comes back with the folder — and a folder carries `inside`, how many did. Never through a token nor by an agent (`403`); `404` for a project the asker is not on. The deleting docs spec |
| DELETE | `/api/files/:id/forever` | body **`{ confirm: "<the file's id>" }`** → `{ ok }`; takes a deleted file out for good now — **Delete forever** in Recently Deleted, after a window that names it. Without the body, or with one naming anything else, `400 confirm_required` and nothing happens: a link, a prefetch, an address parameter or a generic `DELETE` carries no body, and one sent for another file names the wrong id. A request replayed whole, body and all, by somebody holding the session would carry it — what stops that is the session and the rights, as for every write. Only a file already deleted (`404` for a standing one, one already gone, one in a deleted project, or one the asker cannot see); the same people as `POST /api/files/:id/restore` — whoever deleted it or whoever holds `file.delete` — never through a token nor by an agent (`403`), nor by a session made on a workspace's own domain (`403 not_on_a_host`). Through `purge_file(id)` (migration 281): it reads the row under the caller's own row policies (security invoker), then hands it to `purge_file_row(id)`, a definer — the application has no delete right on `file` — which asks again that the row is deleted, in the session's workspace, on a standing project, not through a token, and that the caller deleted it or holds `file.delete` there (the owner with a confirmed address, or `manage` / `task.delete` on the project), and makes the same `delete` the clear-out makes, so its bytes are queued (`file_bytes_go_with_it`), its comments, subscriptions and links go (migration 262), and its versions and co-editing state by their foreign keys; rows a leftover folder held are let go to the top level. A folder takes with it, each through `purge_file` and the deepest first, the rows that went with it — deleted at its moment, inside it. Logs `file.purge` with `meta.title` — not for a file sent in a room with chosen people. The deleting docs spec |
| PUT | `/api/files/:id/public` | `{ public: true \| false }` → `{ token }` or `{ token: null }` — a written document only (`409 not_document`), for whoever may edit it; never turned on through a token (`403`); kept to some editors (`editors` not `all`), turned on only by whoever may say who sees it (`file.share`: its author, the owner or whoever runs the project — never a chosen editor, `403`), and turned off by any of its editors; the pictures a shared document carries are only its own project's, never a room's (`content.edit.own` / `content.edit.any`, as `PATCH`); on again keeps the token, off forgets it; turned on only for a document the project has (`409 not_published` for a draft or one of chosen people), and `public_document()` answers for no other. Logs `file.public` / `file.private`. Listed rows carry `is_public`. The public docs spec |
| GET | `/api/public/docs/:token` | **no session**; `PublicDocument`: `{ name, body, updated_at, pictures: { [fileId]: { url, display_url } }, brand }` for a shared, standing, written document — the pictures its body names, each signed for an hour over its key alone; `404 not_found` for anything else; `X-Robots-Tag: noindex`, `Cache-Control: private, no-store`. Read through `public_document(token)` and `public_document_files(token)`, definer functions (migration 134). `brand` is the workspace's, where it wears one, else null — and then nothing about who (`public_document_brand`, migration 323). The page is `/d/:token` |
| POST | `/api/files/:id/comments` | `content.create`. On words of a written document: `anchor` — `{ from, to }`, two encoded Yjs relative positions (base64) from a page's selection, or `{ text }`, the first stretch of one block saying exactly that — starting a thread, never with `parent_id` (`400 invalid`). The server marks the words with the thread's id (`{ type: "comment", attrs: { ids } }` in the body, as one Yjs update in the person's name, the version not moved) and keeps them as `quote`; answers `{ id, quote }`. `409 anchor_gone` when the words are not there (positions are looked for for up to a second); `400 invalid` for a stretch with no words. The selection comments spec |
| GET | `/api/comments/:id` | `CommentRead` — `{ comment: { id, object_type, object_id, project_id, parent_id, author_id, body, created_at, updated_at } }`, found as PATCH finds one: `404` for one deleted, on something the reader cannot read, or on a task or an announcement in the trash. `author_id` is null for an imported comment said as somebody who is not a member, as in the lists. What `update_comment` reads first, to keep the blocks it does not change |
| PATCH DELETE | `/api/comments/:id` | your own; somebody else's needs `content.edit.said` (owner, `edit.any`, `manage`). PATCH of somebody else's comment never through a token — an agent's, a personal or project-limited token, the owner's own — nor by GitHub or an import acting as somebody (`403 forbidden`); one's own stays a token's to change (`update_comment`). DELETE never through a personal, project-limited or agent token, one's own included, and somebody else's never by GitHub or an import (`403`); GitHub carrying a deletion made there acts as the comment's author. `404` when the comment, or the thing it is on, is not readable — a file sent in a room with chosen people hides its comments from everybody outside the room, the owner included. Row policies `cmt_read` and `cmt_update` ask for a file comment's file as well (migrations 237–238; a task's or an announcement's is as visible as its project); `cmt_update` lets through the author and who `content.edit.said` does (`may_edit_said`, migrations 236–237, an unproved owner counted a member); a comment's author, workspace, project, object and `created_at` never change (a trigger, migration 237). PATCH of a comment copied with its task (`copied`, "Copying a task") is `409 copied_fixed`, its author's own too — its words stay the ones said on the original (`comment_copy_holds`, migration 503); DELETE of one is as of any comment |
| POST | `/api/tasks/:id/comments` with `choices` | a question. `question.ask`: an agent only, where it may comment (`403` for a person or a person's token). `choices`: 2–4 `{ label (1–80), recommended? }`, at most one recommended; never with `parent_id` (`400 invalid`). `to`: up to ten person ids to ask; otherwise the people the task is given to, and when it is given to nobody but agents, whoever connected the agent. Never an agent, the asker, or somebody who cannot read the task (`may_read`); none left is `409 nobody_to_ask`. Answers `201 { id, asked }`. Each person asked gets a note `asked` (kind `asked`, *… asked you a question*, pushed, never merged); watchers hear it as a comment (*… asked a question*). Columns `comment.choices`, `asked`, `answer`, `answered_by`, `answered_at` (migration 254), and `answer_text` (migration 472): only on a task comment that starts a thread; what was asked and of whom never changes, an answered question has exactly one of `answer` and `answer_text`, and a question read carries `can_answer_text` — whether the reader may answer it in words, null on an approval (migration 473) — never `answer_text` on an approval (`comment_question_shape`, `comment_answer_text_shape`), and an answer is written once (a trigger). A comment read anywhere carries them, with `answered_by_name`; and, from migration 374, `approval` — null, or for an approval `{ kind, what, ref, standing, standing_by_name, standing_at, used_at, mine }` (`QuestionApproval`: `standing` when a standing approval answered it, and whose — through `allow_made`, which says it only in a project the reader can see (migration 379); `used_at` when a run took it; `mine` whether the reader connected the agent that asks, which with `approval.answer` in the project's `can` says whether the buttons are theirs) — and `closed_at`, `closed_why` (`"replaced"` or `"closed"`) and `closed_by_name` for a question folded without an answer; `closed_merged: true` and `merged_pull` beside `"closed"` for a `github.merge` approval folded, or an unused Approve spent, by a merge pressed on its task or made on GitHub — `closed_by_name` then `"@login"` for the second (migrations 380, 381 and 453 — kept `"closed"` on the wire because the apps decode `closed_why` as a closed set) |
| POST | `/api/comments/:id/restore` | → `{ ok }`; puts a deleted comment back in its thread — the toast's **Undo**. Whoever deleted it (`comment.deleted_by`, migration 263) or whoever holds `content.edit.said` — not its author as such (`403` otherwise, through a token, and by GitHub or an import); `404` when it is not deleted, the task, announcement or file it is on is not standing or not readable, or it is not the asker's to see. Logs `{task,post,file}.comment.restore` — none of a comment's lines (made, edited, deleted, restored) for a file sent in a room with chosen people. A restore the row's policy (`cmt_update`) refuses, or one already made, is `404` and logs nothing. DELETE records `deleted_by`. The undo spec |
| PUT | `/api/comments/:id/answer` | `{ choice }` (the index), or `{ text }` when none of the choices fits — control characters but the line break, zero-width characters and direction overrides taken out, then trimmed, 1–500 characters of what is left — exactly one of the two → `{ ok, choices, answer, answer_text, answered_by, answered_by_name, answered_at }` (`QuestionAnswer`; `answer` null for an answer in words, `answer_text` null for a press). `question.answer`: anybody who can see the task and may comment on it, never an agent and never through a token (`403`), in words as with a press; words only from somebody the agent that asks takes work from — anybody else is `403 not_taking` and may still press a choice; `404` when the question is not readable; `409 not_a_question` for a comment without choices; `400 invalid` for a choice that is not one, words empty or past 500, both or neither, and words on an approval; once — a second answer, by anybody, either way, is `409 answered` carrying the answer that stands. Through `answer_question(q, pick, said)` (migrations 472 and 473; the two-argument `answer_question(q, pick)` calls it with no words), a definer that writes the answer's columns and nothing else, refuses an agent and a tool's request (`via_tool()`), refuses words from somebody the agent does not take work from (`agent_takes_from`), and sets `answered_by` to the asker; a trigger refuses any other write of an answer — words included — that is not the current person's own (migrations 256, 472). Reads the answerer's own `asked` notes on the task, tells the agent that asked (`mentioned`, kind `answered`), says `notification` to the others asked, and logs `task.comment.answer` with `{ comment_id, choice }`, or `{ comment_id, text }` for an answer in words — what a webhook of that event is sent |
| GET | `/api/comments/:id/answer` | the same shape without `ok`, plus `id` and `object_id`; `answered_at` null until somebody answers, and then `answer` or `answer_text` — what `get_answer` asks |
| PUT | `/api/comments/:id/answer` on an **approval** | the agent approvals spec. The same body and answer, plus `approval` (below) and `approved` — true for Approve and Approve always, false for Deny, null while open — and `closed_why`. `approval.answer` instead of `question.answer`: whoever connected the agent that asked (`connectedIt`) or runs the project — the owner, `manage` there; in person — never an agent, never through a token of any kind, never GitHub or an import, never a session made on a workspace's own domain or by an unproved address (`403`). Under the database's own floor too: a first answer to an approval written any other way is refused unless `may_answer_approval` holds (`approval_answered_by_who_may`, migration 456). Through `answer_approval(q, pick)` (migration 374), a definer that asks again: not an agent, not a tool's request (`via_tool()`), the connector (`agent_may_be_managed`) or `manages_project`, else `403`; `409 closed` for one replaced or closed (with the answer shape); `409 answered` once. **Approve always** writes `agent_allow` — this agent, this project, this kind, who, when, the question — in the same statement, one live row a key (`agent_allow_one`), never for `git.push`, `github.merge` or `branch.delete` (a check; those kinds offer no Approve always, and `answer_approval` refuses it on them, `400`; migration 379 deleted the standing `branch.delete` rows there were and gave that kind's earlier approvals Approve and Deny, an Approve always read as Approve). The agent that asked is told whoever pressed (`answers` true), and the press logs `task.comment.answer` with `approval_kind` in `meta`. `answer_question` refuses an approval (`missing`) and a closed question (`closed`) |
| POST | `/api/tasks/:id/approvals` | `{ what (1–200, trimmed), kind (APPROVAL_KIND: lower-case words joined by dots, at most four, ≤60), ref? (APPROVAL_REF: [A-Za-z0-9._/:@+-]{1,100}) }` → `201 ApprovalAsked` — `{ id, asked, approved, standing, replaced }`. `question.ask` (an agent only, `403` otherwise — a person's token too); `400 invalid` for any other shape; `404` for a task it cannot read; `409 nobody_to_ask` when nobody may answer it. An approval is a question: a comment on the task, starting a thread, whose `choices` are the server's (`approval_choices(kind)`: Approve, Approve always, Deny — Approve and Deny for `git.push`, `github.merge` and `branch.delete`, the kinds the runner holds, `NEVER_ALWAYS`), its body the `what`, with `approval_kind`, `approval_what`, `approval_ref`, `asked` (whoever connected the agent and whoever holds `manage` on the project, if they can read the task, at most ten; otherwise the workspace's owners). A live standing approval of this agent, project and kind answers it at once: written answered with Approve, `approval_allow` naming the row, `answered_by` null, nobody told — `approved: true, standing: true`; otherwise the people asked get an `asked` note, *<agent> asks for your approval: <what the kind lets it do>* — the server's fixed words for a held kind (*lets it push to the remote, once*, *lets it delete a branch on the remote, once*, *lets it merge a pull request, once*), the kind's key for any other, never the agent's `what` — and `approved` is null. A question (an approval or not) is written only on the project its task is on (`approval_born_answered`, migration 379). Every older open approval of the same kind by the same agent on the task is folded (`closed_why: "replaced"`), listed in `replaced`. Rows: an approval keeps its body, kind, what, ref and `approval_allow` (`approval_stays_as_asked`), letting go only to null when the run, the standing approval or the person it names is deleted — `approval_used_at` stays (migration 375); a question is written answered only that way, never used or closed at birth (`approval_born_answered`); `comment_approval_shape`, `comment_closed_shape`, `comment_approval_used` — migration 374. `PATCH /api/comments/:id` on an approval is `409 approval_fixed` |
| PUT | `/api/comments/:id/closed` | `{}` → `{ ok, closed_why: "closed" }` — the agent that asked closes its own open question, an approval or not, because it got its answer another way: `closed_at`, `closed_by`, `closed_why`. `403` for anybody else (`question.ask` and the author); `409 answered` once answered, `409 closed` once closed; `404` for a comment without choices or one it cannot read. Says `notification` to those asked, so their Needs you drops it. Written only by the asker, once, while unanswered (`approval_stays_as_asked`) |
| GET | `/api/agents/:id/allows?cursor=` | `AgentAllowList` — `{ allows: [{ id, project_id, project_name, kind, made_by, made_by_name, made_at }], next_cursor }`: the agent's live standing approvals the reader may take back — read under `aa_read`, which shows a row to the agent itself and to whoever may answer its approvals in that project (`may_answer_approval`) — newest first, 100 a page, `cursor` opaque. `people.read`; never an agent, never through a token (`403`). Allowed without asking on the agent's page |
| DELETE | `/api/agents/:id/allows/:allowId` | → `{ ok }`; takes a standing approval back: `approval.take_back` on its project with `connectedIt` — the same people as `approval.answer`, in person (`403`), and open on a workspace's own domain and to an unproved address, as it only narrows; `404` for one the reader cannot see or taken back already. Through `take_back_allow`, which asks `may_answer_approval` again; writes `taken_back_at` and `taken_back_by` and logs `agent.allow.take_back` with `{ agent_id, project_id, kind }`. The next approval of that kind asks again |
| PUT DELETE | `/api/comments/:id/reactions/:emoji` | your emoji on it, or taken back; `204`. Whoever can read the comment — no right of its own, the comment's policies decide (`mr_read_comment`, `mr_write_comment`, migration 461) — so `404` for one the asker cannot see; `:emoji` URL-encoded, one emoji of up to sixteen characters, else `400 invalid`. Nobody is notified and nothing goes in the feed; the project's socket hears `<kind>.comment.react` (not for a file kept to a room's people, nor a document or an announcement still its author's). Every comment in a list carries `reactions: [{ emoji, actors, names }]`, each emoji once in the order it first arrived, `actors` and their `names` in the order they reacted — the message's shape with the names beside it; absent from a server before 461. The comment reactions spec |
| PUT | `/api/comments/:id/resolved` | `{ resolved: true \| false }` → `{ ok, resolved }`; an anchored thread's first comment only (`409 not_anchored`); whoever may comment on it (`content.create`), through a token too; again is no change. Logs `file.comment.resolve` / `file.comment.reopen`. Through `resolve_thread` (migration 231) |
| GET | `/api/search?q=&type=&project=` | `results: [{ type, id, number, project_id, title, created_at, snippet }]` — a document's with `mark_icon` and `mark_tint` too, and a folder's with `is_folder: true` and its `mark_tint` — and for `type=message` — asked for by name, never by leaving `type` out, so an app from before is not handed a row it cannot open — `{ type: 'message', id, conversation_id, parent_id, author_name, created_at, snippet }`: what was said in the rooms the asker may read, from three letters, newest first, through `search_messages` (migration 170). Narrowed, with `from=<actor id>`, `has=link,file`, `in=thread` and `sort=oldest` — any of them asks for messages alone, through `search_messages_by` (migration 218); words may then be left out, and `from` or `project` that is not an id is 400. The rest: a task by its handle first (`TRA-111`, `tra111`, `TRA-11` on the way to it, or the number alone), then titles, then the words inside a description, an announcement or a document, with `snippet` the piece of sentence around them (null where the title matched); the words inside from three letters — `docs/specs/palette.md`. Read through `search_tasks`, `search_posts` and `search_files`, definer functions that say in the query what the policies say — the session's workspace, `visible_projects()`, `visible_conversations()`, an announcement's draft to its author alone (migration 320) — because `ilike` is not leakproof and under row-level security no trigram index was ever used; a room's `?q=` the same way, `search_room`, which reads the room's newest twenty thousand first and older ones by their words (migration 171, `docs/specs/find.md`) and pages on the moment and the id (migration 304) |

### Events

The fifth entity, migrations 359, 360, 363, 364, 365 and 366. An
event belongs to a project, as a task does, and is numbered off the
project's counter that posts and files share (`/:ws/:project/events/:n`, over the project's Calendar tab at
`/:ws/:project/calendar`).
It is **timed** — `starts_at` and `ends_at`, ISO moments with an offset,
the end not before the start — or **all day** (`all_day: true`) —
`starts_on` and `ends_on`, dates, both included; never both pairs. It
lasts less than 366 days, and its days, read in its zone, are within 25
years of today either way whenever its times are set or changed — `400`
*Choose dates within 25 years of today.* otherwise — and the row refuses
anything outside `1970-01-01`–`2199-12-31` (`event_years`, migration
364). `time_zone` is an IANA name both `Intl` and the
database know (`400` otherwise), stored as the platform spells it
(`europe/PARIS` is kept `Europe/Paris`); left out, the maker's account
zone, else UTC. `participant_ids` (at most 100, duplicates dropped) are people on the
project, or the workspace's owner, who have joined the workspace — never an
agent (`400` *An agent can't be on an event.*), and a name that is not is
`400`, checked by the server and again by the row (`event_people`,
migration 361; only names added are asked).
`link` is an absolute `http` or `https` address, no name or password in
it, at most 2 000 characters, or null; where it was last set from is kept
(`event.link_origin`, not in any answer), and one set through a token,
GitHub or an import is never `join` on a push. `repeat` is the task's `Repeat`
(`from: "done"` refused), stored whole from the first day; one time it
happens ends before the next begins — a timed event shorter than the
fewest days between two of its times, an all-day one on fewer days than
that: the rule's period at its shortest (the interval times a day, 7
days, 28 days or 365 days), or for a week the smallest gap between the
days it names, around the week and across the weeks it skips, and the gap
from the first day to the rule's next date — `400` *A repeating
event has to end before it starts again.* otherwise; `body`, the
notes, a document like a task's description, at most 1 MB a request.
`reminder_minutes` is how long before the start everybody on it is
reminded: `0`, `5`, `10`, `30`, `60` or `1440`, `null` for none; an all-day
event takes `0` (nine in the morning of its first day, in each person's
zone) or `1440` (nine the morning before), anything else `400` *Not a
reminder this event can have.* Left out at its making it is `10`, an
all-day one's `0`; left out of a change it stays, except that turning
`all_day` on or off keeps `null` and `1440` and takes the new kind's
default for anything else. Every answer that carries an event carries it
— optional in the schema, for an answer from before it was kept, where it
reads as the default. One choice per event, the same for everybody on it
(`event.reminder_minutes`, migration 363).
Unknown fields are `400`.

| Method | Path | Action |
| --- | --- | --- |
| GET | `/api/projects/:id/events?from=&to=` | `EventPage` — `{ events: [EventInList], next_cursor }`: every event of the project on one of those days, in order of its first day in its own zone and then `id`, cursor paged by `first-day\|id` (`?limit=`, 200 and at most 500); each without its notes and with `occurrences` — `[{ starts_at, ends_at, starts_on, ends_on }]`, the times it happens on those days, a timed one's read a day either side since a reader may be a day ahead or behind it; worked out from its rule for one that repeats, never stored (`occurrencesIn`, shared-schema), the same clock time in its zone each time, its length kept; **at most 62 of them**, the first, the rest left out (`OCCURRENCES_MOST`) — and `may_edit`, `may_delete`. At most 2 000 occurrences in one answer across its events: the page stops at the event that reaches them and `next_cursor` reads on from it. `from` and `to` real days of four-digit years, in order, fewer than 100 between them, both required (`400`, `rangeOf`); held to `1970-01-01` … `2199-12-31`, the days an event may be on, rather than refused — a range wholly outside them answers no events (`eventDays`). A task's read by days is not held to them. Read as the reader under row-level security (`ev_read`: the session's workspace and a project the reader can see) |
| GET | `/api/my/events?from=&to=` | the same, of the events the reader is on (`participant_ids`), across every project they can see but an archived one, each with `project_slug` and `project_name` — My Tasks' calendar |
| POST | `/api/projects/:id/events` | `event.create` (the `task.create` right, `manage`, the owner; an agent with the right) → `201 Created` — `{ id, number }`. Logs `event.create`; tells each participant but the maker, *added you to an event* (reason `added`, kind `added`) |
| GET | `/api/events/:id` | `EventRead` — `{ event: EventInDetail }`, the event with `body`, `author_name`, `created_at`, `updated_at`, `may_edit` and `may_delete`; `404` for one the reader cannot see — another project's, another workspace's, one in the bin |
| PATCH | `/api/events/:id` | its author (`content.edit.own`), or `content.edit.any` — the owner, `edit.any`, `manage`, or every member while `edit_others_content` is `documents_too`, as a task. Only what is sent changes; turning `all_day` on or off sends the new pair (`400` otherwise). `participant_ids` is the whole set; `participant_ids_add` and `participant_ids_remove` change it on who is on it under the row's lock, never with `participant_ids` (`400`). `edits` — `[{ old, new, all? }]`, as on `PATCH /api/posts/:id` — changes words of the notes in place, never with `body` (`400`; `400 not_edited` when one is not found once). `base_updated_at`, the `updated_at` a read gave: with `body` or `participant_ids` and any other clock than the row's, `409 stale` and nothing is written; optional, and asked of nothing else. A change of its days alone carries its rule with it: a weekly event moved from Monday to Tuesday is on Tuesdays. → `EventChanged` — `{ ok, event }`. Logs `event.update` (`meta.moved` when its times, zone or repeat changed, `meta.link_changed` when its link did); tells each newly named participant *added you to an event* (in place of their unread one, so taken off and put back is one note), and the others, when it moved, *moved an event to 3 Dec* (kind `dated`), and when its link changed — set, changed or taken off — *changed the link of an event* (kind `linked`). A `dated` or `linked` note takes the place of the person's unread one of the same kind about the event (`notify_replacing`, migration 364), its words the last change's; pushed again only when the one it replaces went out more than ten minutes before |
| DELETE | `/api/events/:id` | `event.delete`: your own; somebody else's with `task.delete`, `manage` or as the owner; never through a token, your own included, never an agent (`403`) → `{ ok }`. Soft (`deleted_at`, `deleted_by`); tells each participant who can still see it *cancelled an event* (kind `cancelled`) before it goes. Logs `event.delete` with `meta.title` |
| POST | `/api/events/:id/restore` | → `{ ok }`; the toast's **Undo**. Whoever deleted it, or whoever holds `event.delete` over somebody else's; never through a token, GitHub or an import (`403`); `404` when it is not deleted, cleared out, its project gone or out of sight. Logs `event.restore` |
| GET | `/api/projects/:id/at/:n?kind=event` | `{ id, kind: "event" }` — an event by its number, only when asked for by name: an app from before opens whatever this answers |

The project's `can` list carries `event.create` and `event.delete` (asked
as the author). A row cannot be moved to another project, nor change its
author or number (`event_stays`, `42501`); its days are kept by
`event_days` for the read by days (`first_day`, `last_day`, its zone's).
Search finds one by name and notes with `type=event`, asked for by name
(`search_events`). A note about one is `object_type: "event"`; one that
says it was cancelled stays in the inbox while its row waits for the
clear-out. MCP: `create_event`, `read_event` (`reminder_minutes` among
their fields), `update_event`, and `read_project`'s
`events_next_four_weeks`; no tool deletes one.

**The reminder before it starts** is written by the worker
(`remindEventsDue`, every twenty seconds) to each participant — a person
who has joined the workspace, never an agent — as a note with reason `due`,
`object_type: "event"`, kind `starts`, no `by_id`, and `what` *Starts in 10
minutes*, *Starts now*, *Starts in 1 hour*, *Tomorrow at 10:00*, or for an
all-day one *Today* or *Tomorrow*, in the reader's language and clock. A
repeating event reminds about each occurrence, worked out from its rule
and never stored ahead. Each is written as its person, under the read
policy: not for an event deleted, one they were taken off, or one in a
project they cannot see, deleted, archived or with its Calendar off; and
not when its moment passed more than ten minutes before the worker came to
it. Once per event, person and occurrence (`event_reminder`, keyed by the
three, the occurrence by its start — so an event moved is reminded again
at its new time — written in the note's own transaction, and forgotten
once its occurrence is days past). Each event keeps the moment of its
next reminder, always after the pass that wrote it (`event_next.remind_at`
and `generation`, migrations 365, 366 and 367, not in any answer): a timed
one's next occurrence's, an all-day one's earliest nine in the morning
still ahead in its people's zones. Triggers have it worked out again —
due from the moment of the change, behind whatever was due before it
(`now()`, migration 367; it was `-infinity`) — when the event is made or
its times, zone, repeat, reminder, people or deletion change, when a
person's account zone changes (for each all-day event they are on), when
a person joins the workspace or comes back to it (for each event they
are on there), and when its project is archived or back, deleted, or has
its Calendar turned off or on; they run once a statement and lock the
rows in the order of their ids, one transaction at a time
(`event_next_queue`, an advisory lock per workspace taken in the order of their ids, migrations 368 and 369). A pass reads
only those whose moment has come, by an index, oldest first, pages of a
thousand by the moment and the id for at most five seconds — looked at
after every note — at most a thousand of one workspace's events and
notes a round (an event one, each note after its first one more) before
it passes over the rest of them and reads on, starting a new round from
the oldest at the end only if the round wrote something
(`events_due_reminding`, the worker's, `p_full` the workspaces that have
had their share — one row per event with its people, `actor_ids` and
`actor_zones`, and its `generation`); asks once a page which of its
reminders were sent already (`event_reminders_done`, the worker's,
migration 368); then moves on each event all of whose reminders went
(`event_reminders_next`, only where the generation is still the one
read, and only the rows it can lock at once, answering the ids it
wrote; one whose note failed to be written, that was changed since the
pass read it, or whose share or time ran out part-way through its
people, is left to be read again). And at
most once in fifteen minutes per event and person, however it is moved
(`event_reminder.reminded_at`). Not held by quiet hours, never merged. Its
push opens the event's window, as every event note's does, and carries
`join` — the event's link — for a *Join* button: the browser's
notification has one, and the Mac's `push` word carries the field. Never
to Apple's or Google's service (the phones' payload has no `join`), and
never for a link last set through a token, GitHub or an import
(`link_origin`). Every push's
payload is kept within 3 800 bytes: the title is cut, by bytes where a
letter ends, so the title and `join` fit, and `join` is left out when they
still do not; past that the line is cut, measured again as sent.

### A link's card

`GET /api/preview?url=` reads the page an address names, by the server,
and answers `{ url, title, description, image, site }` (`LinkPreview`) from
its Open Graph tags or its `<title>`, or 422. `image` is `/api/preview/image?u=…&e=…&s=…` —
the picture through this server, signed over `v1`, its address and a date (`e`,
seconds since 1970, seven days ahead), PNG, JPEG, GIF or WebP up to 5 MB.
It needs no bearer before its date (an `<img>` sends none); past it — and,
after 4 December 2026, for an address signed before dates (`?u=…&s=…`, the
form every card sent until now keeps in its body) — only somebody signed in
is answered: a bearer, or the browser's `tracker_files` cookie, which is
sent to `/api/preview/image` as well as `/api/blob`. A signature that does
not hold, or that only a person signed in may use, is `404` to anybody
else. A bearer that is sent and does not hold is `401 unauthorized`, so an app
renews it. Counted: 600 a minute a person, 120 a machine with nobody signed
in — an IPv4 address or an IPv6 /64 (`429 rate_limited`); `cache-control: private`. `http` and `https` only; a
host resolving to a private, loopback, link-local or metadata address is
refused at the socket; redirects followed by hand, three at most; eight
seconds for the whole read, redirects included, and five idle; a redirect's
or a wrong type's body is never read and its connection is dropped at once; the first
megabyte, HTML only; kept an hour. At most 32 reads open at once in a
process and 4 for one caller: past either, `429 busy` with `retry-after: 5`,
for a card and for a picture alike, and nothing is kept of the refusal. A
body carries a kept card as a `preview` node with those attributes, drawn
under the words.

### A body is a document

Every body — a post, a task, a document, a comment, a message — is stored as
a ProseMirror document, and has been since the first migration. Nothing used
it: every screen wrote one paragraph of plain text and read it back
flattened. The editor that makes the shape true is TipTap, which has been in
`web/package.json` from the beginning and is the reason the shape is what it
is. `docs/specs/rich-text.md`.

Marks and blocks are StarterKit's: bold, italic, strike, underline, code,
code block, headings, both lists, quote, rule, hard break and link. Links are
`http` and `https` only, checked where the value is taken.

**A code block** carries its language and how it is drawn:

```json
{ "type": "codeBlock", "attrs": { "language": "typescript", "wrap": true, "lineNumbers": true },
  "content": [{ "type": "text", "text": "const a = 1" }] }
```

`language` is what a Markdown fence says (```` ```ts ````), or null for none;
a client reads any name it knows for the language and shows the rest as
written. `wrap` (long lines wrapped at the block's edge, not scrolled) and
`lineNumbers` (a number beside each line) are optional booleans, false when
absent. Markdown written out carries the language and not the two
booleans; a block an agent leaves unchanged through `update_doc` keeps them.

**A formula** is LaTeX, and nothing new in the shape.
A block is a code block whose `language` is
`math` (```` ```math ````, as GitHub writes it). A formula in a line is the
text itself, `$E = mc^2$`, between two dollars that touch it — not `$5 and
$10`. The web draws both; a client that does not shows the text. Markdown
written through a token keeps a line's formula as its words, `_` and `*`
inside it included, and reads `$$` on lines of their own as a block in
`math`.

**A callout and a toggle** are blocks too. A
callout holds blocks under an emoji, in one of five tones; anything else in
`tone` is read as `grey`:

```json
{ "type": "callout", "attrs": { "emoji": "💡", "tone": "grey" }, "content": [{ "type": "paragraph" }] }
```

A toggle is TipTap's `details`: one line of text, and blocks folded under
it. Whether it is open is not stored — every reader draws it folded.

```json
{ "type": "details", "content": [
  { "type": "detailsSummary", "content": [{ "type": "text", "text": "More" }] },
  { "type": "detailsContent", "content": [{ "type": "paragraph" }] } ] }
```

Markdown written through a token or from GitHub makes them from GitHub's
alerts (`> [!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]`)
and from `<details><summary>…</summary> … </details>`; Markdown written out
(View as prompt, GitHub) writes them back the same way, and a callout that
is not one of the five alerts as a quote with its emoji first.

**A paragraph's anchor.** In a document's body, a `paragraph` or a
`heading` — anywhere, a list item's line or a cell's included — may carry
`blockId`, four to thirty-two letters, digits, `-` or `_` (the server and
the web make eight lowercase letters and digits), unique in the document:

```json
{ "type": "paragraph", "attrs": { "blockId": "k3j9x2ab" }, "content": [{ "type": "text", "text": "Refunds are…" }] }
```

It is the block's address in the document: `/:ws/:project/files/7#k3j9x2ab`
opens it at that block. Nothing new in the API — no endpoint, no column,
no migration; it is an attribute of the body like a heading's `level`. The
server gives every paragraph and heading one the first time the document
is opened, and the stored `body` carries them from its next write. A body
sent with `PATCH` need not carry them: blocks are compared without their
anchors, a block that replaces one keeps that one's anchor where it is the
same kind of block in the same place (`edits` keep the line's), and a block
added is given a new one; one that repeats another's is given its own. A
client should send back the anchors it read, and never make them up for
blocks it did not add. Not in Markdown (`read_doc`, `update_doc`), not in a
public document's body (`GET /api/public/docs/:token`), and not in a task's,
a post's, a comment's or a message's body.

**An attachment is a node holding a file id, never a URL.**

```json
{ "type": "attachment", "attrs": { "fileId": "…", "name": "…", "kind": "image", "width": 320,
  "pixelWidth": 1600, "pixelHeight": 900 } }
```

`size` is optional: the file's bytes, said under a file's name.

`head` is optional: the first lines of a text file (`.txt`, `.log`,
`.json`, `.md`) — at most six lines and 480 characters — written by the
client that attached it from the bytes in hand, so a reader draws the
file's card with its start and nothing to fetch. It is the sender's words
about the file, like `name`, not read back from storage; a client that
does not draw it ignores it.

`pixelWidth` and `pixelHeight` are optional: the picture's own size, read
from the file when it was put in, so a reader can keep the room for it
before its bytes arrive. A picture put in before they existed has neither.

`width` is optional: the pixels a picture was narrowed to in the editor, a
multiple of four. Absent or `null`, a picture is drawn at its own size up to
the width of the column. A client draws it no wider than its column either
way.

A blob link is signed over the key and an expiry, so a URL written into a
body would be a `403` within minutes and a broken picture for ever after. The
id does not expire; the reader asks `GET /api/files/:id/url` when it draws.

**A file's link opens only for the person it was made for.** The links in
`GET /api/files/:id/url` and a task's `files` carry `for=me` and are signed
over the reader: `/api/blob` opens them only with the reader's own
credentials — the `tracker_files` cookie, which every signed-in answer sets
(`HttpOnly`, `Path=/api/blob`, seven days, cleared by `/auth/logout`), or
the reader's bearer token, which a native client sends instead. Copied and
opened by anybody else, signed in or not, the link answers `403`. A face and
a project's mark keep plain signed links.

A link points at `/api/blob/…` or, where the deployment has one, at the
edge in front of the bucket (`FILES_URL`) — a client
treats it as an opaque URL either way, appending `&download=1&name=…` to
save rather than show, and `&name=…` alone to show it under its name —
`Content-Disposition` is then `inline` with the name, so a file the
browser cannot show is saved as itself and not as the address's last part.
Both carry the name twice: an ASCII `filename` and the real one as
`filename*=UTF-8''…`. A link is signed to the end of a whole hour at least an hour away, so it is
good for one to two hours and is **the same link** for every request inside
that hour — a client can cache bytes by URL. `GET /api/blob/:key` streams,
answers `Range: bytes=a-b` with `206` and `Content-Range` (`416` past the
end), and says `Accept-Ranges: bytes`, which a video player needs to seek
and Safari needs to play at all.

A picture or a file put into a body goes through
`POST /api/projects/:id/uploads` and becomes a **file of that project** — it
is in Docs, in search, and counted against the storage ceiling. An upload
that lived only inside one body would be a second kind of file with its own
lifetime, its own visibility question and its own clear-out: the fifth entity
wearing a hat.

**`task.assignee_ids`**, everybody it is given to, in the order they were put
on it; `[]` for nobody; at most ten, nobody twice — and one, unless the
project's `several_assignees` is on (`422 one_assignee`, "Several people on
a task" above). Sent on create or `PATCH`,
it is the whole list and replaces what was there; a person not on the project
anywhere in it refuses the write (`400`), and only the people it adds are
notified. **`task.assignee_id`** is the first of them, worked out by the
database and never written — what a client that draws one face reads. Sent,
it is the list of that one person, or `null` for nobody: what the apps that
know one person mean. `GET /api/tasks/:id/card` answers `assignees: [{ id,
name, avatar_url }]` beside the first one's `assignee_name` and
`assignee_avatar_url`.

**`POST /api/projects`** answers `{ id, name, tools, slug, key }`. Whoever
makes a project — by `POST /api/projects`, the sample, a copy
(`POST /api/projects/:id/copy`), saving a scratch board as a project, or an
import (Linear, Jira and Asana; the Trello, Asana and Basecamp import where
it is open) — is put on it holding every right (`RIGHTS_OF_ITS_MAKER`:
`manage` and the five it carries), the owner excepted: the owner holds
everything by being the owner, and their own row says the ordinary two, so
a handover leaves them running nothing they did not run before. People an
import puts on it arrive with the ordinary two. The slug
and the key are filled by the database — what is free depends on what is
already there — so answering with the id alone meant a second request before
anybody could open what they had just made.

**`task.priority`**, one of `urgent`, `high`, `medium`, `low`, or `null` for
no priority. A word and not a number: three clients read this field and the
contract is copied into repositories whose authors cannot ask what `2` meant.
The order above is the order it sorts in — it is a Postgres enum, so
`order by priority nulls last` is the whole rule — and `null` is not a fifth
level at the bottom but the absence of an answer, which is why it sorts after
the four that are answers. Absent and null are two different answers on the
patch, the same as the assignee.

**`task.due_on`**, a date or `null`, and on the patch the same two answers
again: absent leaves it, `null` clears it. It was the one nullable field
still written with `coalesce`, and a date cleared on any client came back
on the next read.

**`task.starts_on`**, the day it starts, a date or `null` (migration 357),
set and cleared as `due_on` is, on create and on the patch, and carried by
`GET /api/projects/:id/tasks`, `GET /api/tasks/:id`, a copy, a duplicate and
the next of a series (moved by the same number of days as the due date).
**The start is never after the due date**: a change that would leave it after
moves the other one to the same day — a due date set earlier than the start
takes the start with it, a start set later than the due date takes the due
date — and the answer's `task` carries both. Both sent and out of order, the
due date holds. A trigger keeps the same rule for anything that writes a task
another way. A start with no due date is allowed. It is not `starts_at`, a
time with a zone for a calendar.

**`task.labels`**, the words on it. A label belongs to a **project** —
`GET /api/projects/:id/labels` lists the project's, each with `used` (how
many of its tasks carry it); `POST /api/projects/:id/labels { name, color? }`
makes one in that project — at most two hundred a project, for every caller,
past which a new name is `409 too_many_labels` — and answers with the existing one if that name is
already taken there, so two people typing "bug" a minute apart end with one
label rather than two — and the second of them does not repaint the first
one's label; `DELETE /api/labels/:id` takes one away (soft, so the rows that
carried it stay), never through a token (`403`). `GET /api/labels` still lists every label the caller can
see, each with its `project_id`. A new project starts with Bug, Feature and
Improvement. A task may carry only its own project's labels: an id from
another project is **400 `invalid`** on create, on a step and on a patch —
and a patch refused for it writes nothing else either. A task's set is written whole:
`PATCH /api/tasks/:id { labels: [id, …] }` is a statement about what is true
afterwards, not an add and a remove — two endpoints for that are two ways for
a screen and a server to disagree about a list nobody can see.

And on the way in, not only afterwards: `labels` is taken by
`POST /api/projects/:id/tasks` and by `POST /api/tasks/:id/steps`, so a
client that knows what it is making does not have to make it and then amend
it. Both took the field for a while and only the second wrote it — which
answered 201 with the labels dropped, and nothing in a response says what it
ignored.

Per project and not per workspace: each project keeps its own vocabulary
has the decision and what it gives up.

**`label.color`** is one of the ten tints the product already uses — `red`,
`orange`, `yellow`, `green`, `teal`, `blue`, `indigo`, `purple`, `pink`,
`grey` — or **null**, which is not the absence of a colour: null means the
chip works one out from the label's id, which is what every label did before
this column existed. Offered when a label is made, and in a project's
settings.

`PATCH /api/labels/:id { name?, color?, after? }` renames a label or changes its
colour — `color: null` gives it back the one its id works out. Either field
may be left out, not both. A name another label in the project already has
is **409 `taken`** rather than a merge: two labels becoming one is a decision
about every task that carries either. Needs `content.create`, as making and
removing one do.
The labels spec has the argument, including the case against letting
it be chosen at all.

`after` moves a label in its project's order — after that label, or first
when `null` — and the whole order is written again. Labels are listed in
that order (`label.sort_key`, migration 129); one with no place yet, made
before there was an order, comes after the ordered ones by name.

A workspace starts with **Bug** in red, **Feature** in blue and
**Improvement** in purple. They are ordinary rows, so the first person who
disagrees takes one away.

A task's labels come back with the task, from the list **and** from
`GET /api/tasks/:id`. The single-task read used to select the task's own
columns and nothing else, so a task showing two labels on its row showed none
when opened.

**`POST /api/tasks/:id/steps`** makes a subtask and takes what making a task
takes — title, body, list, assignee, due date, priority, labels. It took a
title alone while a part was a tick in a checklist; it is a task, so it is
made like one. Its parent's list when nothing says otherwise: a part of
something in Doing is being done.

### A task is in a list, and that is the whole of where it is

A task had a list, a board column and a free-text group. Three placements,
and the first two could disagree about the same task with no rule for which
to believe. There is one now: **`task.list_id`**, and the board draws the
project's lists as its columns.

`task.group` is gone — a column the API selected, wrote and carried in the
client type, which no screen has ever set or shown. `task.column_name` is
gone with it.

**`task_list.icon`** is the list's mark, one of six — `open`, `started`,
`doing`, `review`, `done`, `stopped` — checked by the database as well as by
the schema. It used to be worked out from the list's name, so two lists
could not differ and renaming one changed what its tasks looked like.

**`task_list.color`** is what that mark is drawn in: one of the ten tints the
product already uses for a project's tile and a person's avatar — `red`,
`orange`, `yellow`, `green`, `teal`, `blue`, `indigo`, `purple`, `pink`,
`grey` — or **null**, which is not the absence of a colour. Null means the
mark decides, which is what it always did: a stage is the accent, an ending
is grey. Named rather than hex so the palette can be retuned — it brightens
in the dark theme already — without rewriting rows.

On `PATCH /api/lists/:id`, absent leaves the colour alone and `null` gives
the mark its own back; the two are different answers, which is why this one
field is not written with `coalesce` like the rest of that row. It rides on
a task's mark wherever that is sent: `GET /api/tasks/:id` steps, and
`/api/my/tasks`.

**`task_list.finishes`** says the work in a list is finished. A project
starts with five — Backlog, Todo, In Progress, Done, Canceled — and the last
two finish; all five can be renamed, reordered, added to and deleted, and the
board follows. The set is `STARTING_LISTS` in the schema rather than in the
endpoint, because the endpoint, the seed and the demo studio each held their
own copy of it and three copies of one fact drift with nothing failing.

Cancelled work counts as finished. It is not done, but it is not open
either, and a task nobody will ever do has no business in a count of what is
left or on anybody's list of what is on them. Two endings say *why* the work
stopped, which is the only thing either of them is for.

**`task_list.narrow`** says whether a board draws the list narrowed until
somebody opens it. Only a starting point: narrowing or opening a column is
remembered by the client on the machine it was done on, and that answer
wins. True for the Canceled a new project starts with (`STARTING_LISTS`),
false for every list made since and every list that existed before it
(`072`). Carried into a copy made as a template, with the mark and colour.

### A list an agent takes

**`task_list.agent_id`** (migration 307), nullable, names one agent of the
project that takes the list's new tasks. A
top-level task made in the list with nobody on it (`POST
/api/projects/:id/tasks`, or a message made a task), or moved into it with
nobody on it by a `PATCH /api/tasks/:id` that names another `list_id` and
does not itself say `assignee_ids` or `assignee_id`, is given to that agent
as if the person had chosen it: the same `notify`, so `agent.assigned` by
webhook and the task in `my_tasks`; the chain is the maker's or mover's (0
for a person); the feed's `task.update` says `given_to`. A task made with
somebody on it is theirs; a subtask, a copy, a duplicate and the next of a
repeating task are not given either, nor tasks moved by removing a list or
turning Triage off, nor anything GitHub, an import, a board or a feedback
page made or moved.

**A pipeline of lists** (migrations 400, 410–412): a task moved into the list
is given to its agent whoever is on it. Coming off in the same write: the
agent that moved it, and any agent named by another list of the project;
people and an agent put on by hand stay. Nothing changes when the agent is
on it already or the list it leaves names the same agent, nor in a project
with one person a task (`several_assignees` off) when somebody would stay
beside the agent. The list's agent hears it as a note `assigned` of kind
`passed`. An agent's move of a task it was handed in its current chain
(`agent_was_handed()`) carries its own chain, at least 1, rather than one
more, and is not stopped at three; it is counted on the task instead
(`task_passes()`, a definer: notes of kind `passed` with chain 1 or more
since the latest chain-0 assignment or mention on the task not made
through a token and not of kind `scheduled`, `unblocked` or `answered`,
within the day). A task the agent made, moved into another agent's list,
is a hop like any, refused past three. A list whose agent is read-only
 gives nothing — `agent_read_only: true` on it in `GET
/api/projects/:id/lists`, optional in `ListInProject`. An agent's ninth is not given: nothing
about who is on it changes, and the people are asked on the task — a
comment with `stops_chain` and `stops_passes`, *Agents passed this task
between lists 8 times without anybody stepping in, so I stopped here. Take
a look.* — whose first answer, *Let them go on*, gives the task to its
list's agent as the answering person's own move. The backstop of sixty an
hour counts every pass. `comment.stops_passes` is in no answer.

The agent is asked what anybody given a task is — on the project now, not
disconnected — at that moment. Gone, it is kept on the list and given
nothing, and `GET /api/projects/:id/lists` answers `agent_gone: true`. A
trigger (`task_list_agent_is_an_agent`) refuses any id that is not a live
agent of the list's workspace. Both fields are optional in the schema
(`ListInProject`, `TaskList`), so an answer from before them still decodes.

### Who can give an agent work

**`agent.takes_work_from`** (migrations 341 and 348), `connector`,
`project` or `people`.
New agents are `connector`; agents
connected before it were left `project`, without a row rewritten.

`people` is **Chosen people**: its connector's side, as `connector` has it,
and the people its manager picked — rows of **`agent_work_giver`**
`(workspace_id, agent_id, actor_id, created_at)`, keyed by all three, read
by the workspace under row-level security and written only by
`agent_work_givers(agent, ids)` (`PATCH /api/agents/:id` with `people`).
Somebody picked counts while they are in the workspace; leaving it takes
them off every list there (`membership_leaves_work_givers`). An agent
picked counts only while it takes work from its own connector alone and
that connector is picked too — anybody who could reach a wider agent would
reach this one through it. Apps that know only `connector` and `project`
read `connector` for it; `GET /api/agents` adds `chosen_people`.

An agent that takes work from its connector, or from chosen people, is
given nothing by anybody else (`agent.give`):

- `POST /api/projects/:id/tasks`, `PATCH /api/tasks/:id` (only those newly
  put on it are asked) and `POST /api/tasks/:id/steps` with it among the
  assignees are `403` — `{ error: { code: "agent_takes_work_from_connector",
  message: "This agent takes work only from <name>.", agent_id } }` —
  for Chosen people, `"This agent takes work only from <name> and <n>
  others."`, its connector and how many people besides are picked. Taking
  it off is never refused.
- `PATCH /api/lists/:id` naming it as `agent_id` is the same `403`; a list
  already naming it gives it a task made or moved there only by its
  connector's side, and otherwise the task stays with nobody on it. `GET
  /api/projects/:id/lists` says so to the reader with `agent_refuses: true`
  on such a list (optional in `ListInProject`), so a screen does not put
  the agent's face on a task it moves there.
- A copy or a duplicate leaves it off and names it in `assignees_dropped`.
  So does a copy into a project that keeps a task to one person, for
  everybody after the first — "Several people on a task", above.
- A mention, a reply in a thread, a message in a direct conversation or an
  assignment from anybody else writes it no note: no `agent.assigned` or
  `agent.mentioned` delivery, nothing in `my_mentions`. The answer to its
  own question still reaches it.
- The next of a repeating task keeps it, and wakes it only when its
  connector's side finished the one before.

The rows say the same again: a trigger on `task.assignee_ids`
(`task_given_by_whom_it_takes_from`), one on `task_list.agent_id`
(`task_list_agent_takes_from`) and one on `notification`
(`notification_agent_takes_from`, before `notification_chain`), all asking
`agent_takes_from(agent, giver)`, which answers Chosen people too
(migration 348).

### Cycles

Shown to people as **Sprint** — in the product's own screens, menus and
feed. The contract keeps `cycle`: a client should label it "Sprint" too, so
every client says the same word.

| Method | Path | Action |
| --- | --- | --- |
| GET | `/api/projects/:id/cycles` | membership; newest first, with a count |
| POST | `/api/projects/:id/cycles` | `task.create`; a name and two dates |
| PATCH | `/api/cycles/:id` | `task.create`; any of the name and two dates; 400 if it would end before it starts |
| DELETE | `/api/cycles/:id` | `task.create`; never through a token (`403`); soft; its tasks stay, out of any sprint |

A cycle is a named stretch of dates — "Sprint 14", 6–20 October — that a task
can be put into, and `task.cycle_id` is how it says so. Null is the ordinary
state rather than an unanswered question: most work in a product shaped like
this one is not in a sprint, so the row shows nothing when there is nothing,
the way the due date and the priority already do. One cycle, not several: a
task in two sprints is a task whose team has not decided.

A task is put into one when it is made as well as afterwards: `cycle_id` on
`POST /api/projects/:id/tasks`, a sprint of that project or `400`. It was in
the body's schema from the start and never written to the row.

Per project, like its lists, its numbering and its people. Made by hand —
there is no cadence to configure and no cycles generated in advance — and the
dates carry no rule beyond refusing a stretch that ends before it starts.
**Nothing rolls over.** A cycle whose dates have passed keeps its tasks, and
moving them is somebody deciding to move them.

This is deliberately not Linear's cycle, which is a clock tick with a
cadence, a cooldown, generated cycles and automatic rollover — five concepts
to express one, and the design cancels the Linear-shaped tracker and asks for
fewer concepts rather than fewer capabilities. The cycles spec says
what was taken and what was left.

Permission is `task.create`, because a cycle is where tasks go: somebody who
may make tasks and not the stretch to put them in can only add to somebody
else's arrangement. The same reasoning a list goes by.

The mark is one of seven — backlog, open, started, doing, review, done,
stopped — where `backlog` is the ring drawn broken. It exists because a
project now starts with Backlog and Todo, which are both before the work
begins: on one mark they would be the same picture, which is the fault the
marks were introduced to fix.

`completed_at` stays and a trigger keeps it: moving into a finishing list
stamps it, moving out clears it. The list is the control and the timestamp is
what it writes, because *when* something was finished is a fact a list cannot
hold, and because every query that asks `completed_at is null` — overdue, the
open count, the partial index behind both — goes on working untouched.

`PATCH /api/lists/:id { finishes }` moves the tasks already in that list to
match: a list that starts finishing work does so for what is in it, not only
for what arrives next.

**`DELETE /api/lists/:id` says where the work goes.** `?into=<list id>` moves
the tasks there, `?into=nowhere` leaves them with none — the tasks screen
shows those under "No list" — and a list holding anything with no `into` at
all is **`409 conflict`**, not an empty list and seven tasks nobody can find
again. `into` has to name a live list in the same project, or it is a `400`
rather than a silent "nowhere". Soft-deleted tasks are moved off it too, so
the clear-out has nothing left pointing at the row.

The list itself is a soft delete like everything else, so it comes back until
the clear-out; where its tasks were does not, which is why that is the one
question asked.

### A task can hold tasks

`task.parent_id`, pointing at another task in the same project. Not a fifth
entity and not a new kind of row: a subtask **is** a task, which is what
answers every question that would otherwise need designing — it has an
assignee, a date, comments, subscribers, a stable URL and a soft delete
because that is what a task has.

It replaces `task_step`, the checklist. Two ways to break a task into parts
is a decision with no rule behind it, so there is one.

`parent_id` is accepted on **create** and on `PATCH` (for GitHub's
sub-issues): `PATCH /api/tasks/:id { parent_id }` puts the task under
another task of the **same project** that stands on its own, or with `null`
makes it a task of its own. A parent elsewhere, unseen or deleted is `400
invalid`; a parent with a parent is `400 nested` (*A subtask can’t have
subtasks.*), a task with subtasks of its own `400 nested` (*A task with
subtasks can’t be a subtask.*), and the trigger's refusal under a race
the same answers, never a 500; a repeating task `400 invalid`; `list_id`, `after` or `completed`
in the same request `400 invalid`. Put under a task it takes its parent's
list, goes last among its subtasks and keeps `completed_at`; made a task of
its own, a finished one goes to the first finishing list and an open one
out of a finishing list, else to the top of its list. The feed's
`task.update` carries `nested_under` and `nested_from`, the parents'
numbers (null for none). `PATCH /api/steps/:id` now writes `task.update`
with `finished` or `reopened`, as finishing any task does.

Moving a task's list moves its parts with it, for the same reason they
inherit it on create.

Three rules, in triggers rather than in the endpoint, because the importer
and the seed write rows directly and a rule only the controller knows is a
rule they walk past:

- **One level.** A subtask cannot have subtasks, and a task with subtasks
  cannot become one (migration 274); the parent is read `for share`, and
  putting a task back from Trash is checked too (migration 275) — a
  subtask whose parent has meanwhile become one comes back on its own. The endpoint answers `400` rather than
  letting the constraint out as a stack trace.
- **One project.** A parent in another project is refused.
- **Deleting reaches the parts**, and undeleting brings them back. They are
  parts of it; left behind they are orphans in the list.

Completing is not contagious in either direction. Every part done and the
task still open is a real state, and a product that ticks the parent is a
product that is wrong about whether the work is finished.

A part inherits its parent's list on create, because a part somewhere else
cannot be drawn under its parent — and the list is the board's column too,
so it could not be drawn there either. On the board a part is not a card,
only a count.

`PATCH /api/files/:id` returns the new `version` rather than an
acknowledgement. It is the receipt the editor shows; without it "saved" is a
word the interface says to itself.

### A document, an upload and a link are one row

`body` is written here, `storage_key` is uploaded here, `url` is kept
elsewhere. The list returns `kind` as one of `document`, `upload`, `link`.

A link is not a fifth entity, and not only because the design refuses one: a
separate table would need its own comment, version and permission rules, and
the one that gets them subtly wrong is the one nobody is looking at.

`url` is accepted as `http` or `https` only. A `file:` or `javascript:` link
is something a colleague clicks, so the rule lives where the value is taken.

### A document written together

Two people in one document write into a shared Yjs state over
`GET /ws/docs/:id`. `body` stays what every
endpoint answers and what search, MCP, a public document and the PDF read;
it is written from the shared state a second and a half after the last
edit (at least every ten seconds while somebody types, at once when they
leave the body, and when the last of them leaves), so a read is at most
ten seconds behind the people typing.

The state is kept beside the body in `file_yjs` (migration 229): a row per
accepted update — `workspace_id`, `file_id`, `bytes`, `actor_id` — folded
into one row each time the body is written, with deleted content collected.
It is visible exactly when its file is, and gone with it. The application
selects and inserts rows; folding is `file_yjs_fold(file, rows, state)`, a
definer function for a document the caller can see, taken only in a
transaction where the server asked `mayEdit` for that file
(`app.may_edit_file`), and nothing else deletes them (migrations 233, 235).
Nothing in the API answers it; the socket is the only way to it. A
document's state stops at 5 MB encoded, measured on a copy near the cap:
past it only updates that make it smaller are taken. An update naming
items the document does not have is not kept (`reset`).

`rev` on a file is its body's revision: it moves with `version` and with
every write from the API, not with the debounced writes between.
`file_rev` keeps the body each revision began with — the last ten, at most
2 MB of them (migrations 233, 235).

**`PATCH /api/files/:id` with a `body`** merges into the shared state once
the document has one, whether or not anybody is in it. `base_rev` says the
`rev` the caller read, and the merge is against that body; without it,
against the stored body — except with `from: "markdown"`, where a body
without `base_rev` is `400 invalid` ("Read the document first and send its
rev as base_rev."), since the stored body as the base let the caller's
words win over a paragraph written after its read. `409 stale` when it is no longer kept or is not
the revision of a document with no shared state — with the current `rev`
and `body` beside the error. Each block the caller changed against the base
replaces the same block in the live state; what the live state already says
is not written again; a stretch the people changed too is left as they had
it and counted in `conflicts`. Blocks compare exactly, or — with
`from: "markdown"`, which MCP's `update_doc` sends — as Markdown carries
them. A merge that would take the state past 5 MB is `413 too_large`. The
answer is `{ ok, version, rev, conflicts }`. The stored `body`
is then written from the result, `version` moves as it always did, and the
pages in the document receive the change and the new version. A document
nobody has opened since this shipped has no state, and is written as
before.

**`PATCH /api/files/:id` with `edits`** — up to 50 `{ old, new, all? }`,
`old` and `new` at most 20 000 characters, never with `body` (`400
invalid`) — changes some words of a written document in place
(`409 not_document` for an upload, a link or a
folder). Under the document's lock the edits are made on the body the live
state holds at that moment, typed and not yet saved included, and each
line they changed is put in the state in its own place, alone — no other
block is written, and the update is the size of those lines; a document
with no state is edited on its stored body. `edit_id` (1–100 characters)
names the change: sent again with the same one and the same edits within
ten minutes by the same caller, the request is answered as the first time
(`replaced`, the `rev` now) and nothing in it is done, a `name` or
`folder_id` beside the edits included; the same `edit_id` with other edits
is `409 edit_id_used`. Remembered by the `file.update` line the first one
wrote, which carries `meta.edit_id`, `meta.edit_hash` (a hash of the
edits) and `meta.replaced` (`server/src/editIds.ts`). The edited body is
measured before it is written and refused past 5 MB of UTF-8 unless it got no
larger. Each `old` is the
words as they read and must be found exactly once, or every place with
`all`; within one block; at most 1 000 places a request and a body of at
most 5 MB once edited. One refused is `400 not_edited` with the reason, and
nothing is written; `base_rev`, when sent, is what the caller read — a rev
the document never had is `409 stale`, and so is an `old` not found once
the document has moved past it, with the current `rev` and `body`. The
answer is `{ ok, version, rev, replaced, conflicts }`, `version` and `rev`
moving as for a body. Asked after `mayEdit`, so one who may not change it
is `403` whatever the words. MCP's `edit_doc` sends it.

`version` no longer moves on every save from the web: it moves on the
first write of a session, then at most every five minutes while people
edit, and when the last of them leaves — each time with one `file.update`
in the activity for everybody who edited since. A `PATCH` still moves it
every time.

**Each time `version` moves, the version is kept** — `file_version`
(migration 277): `workspace_id`, `id` (uuidv7), `file_id`, `version`,
`body`, `contributors` (who edited since the version before; the caller
for a `PATCH`), `restored_version`, `created_at`; keyed and indexed by
workspace first. Not kept when it says what the newest already does. The
first a document keeps is preceded by the body it had before, with no
contributors. Thinned by its own insert (`file_version_thin`, a definer):
every version of the last day, the last of each day for thirty days, the
last of each week before; at most 250, and past the newest ten only within
64 MB of bodies. Read under the session's workspace and the file's own
policies; inserted only where the server asked `mayEdit` for that file
(`app.may_edit_file`). Gone with the file (`on delete cascade`, the
clear-out).

| Frame on `/ws/docs/:id` | Direction | Meaning |
| --- | --- | --- |
| `auth <token>` | in, first | as on every socket |
| `{"t":"sync","u","sv","write"}` | out | the whole state and its state vector, base64; `write` says whether your edits are taken |
| `{"t":"u","u"}` | both | a Yjs update, base64; one over 1.4 MB of base64 closes the socket `1009` |
| `{"t":"aw","c","s"}` | both | a client's caret (`s.cursor`, `y-prosemirror`'s shape) or `null`; the server sets `s.user` to `{ id, name }` |
| `{"t":"settle"}` | in | write the body now |
| `{"t":"saved","version"}` | out | the body was written |
| `{"t":"ro"}` | out | an update was refused — a fresh `sync` with `write: false` follows |
| `{"t":"full"}` | out | an update was refused for the document's size — a fresh `sync` follows; deletions are still taken |
| `{"t":"reset"}` | out | an update named items the document does not have and was not kept — a fresh `sync` follows |

The socket is closed `4404` for a document the person cannot read (another
workspace's, an upload, one in the bin), `4401` when the session ends, and
`4429` past 150 frames of any kind in a second, or six hundred updates or
2 MB of them in ten seconds from one person into one document, across all
their sockets. A frame larger than an update and its envelope is
closed `1009` by the socket server itself. A caret is passed on only as
`{ cursor: { anchor, head } | null }`, rebuilt from relative positions,
ten a second at most; `settle` is taken from writers only. Every update is checked
with `mayEdit` against rights read no more than five seconds earlier, and
inserted as the person under row-level security.

### Uploads

A document and an uploaded file are the same row. A document has a `body`, an
upload has a `storage_key` — nothing else differs, so a comment and a
version bump work on both without a second code path. The key is never
answered: `GET /api/files/:id` says `upload: true` instead, and the bytes
are reached through `GET /api/files/:id/url`. A PNG, JPEG, GIF or WebP
upload carries `pixel_width` and `pixel_height`, read off its first bytes
when it arrived (migration 127), so whatever draws it can hold its room.

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/api/projects/:id/uploads` | multipart, field `file`; `?folder=<folder id>` puts it in that folder of Files (`404` for a folder not there, `400 not_a_folder`, `400 invalid` beside `into`); `?into=<document id>` makes it that written document's (`file.held_by`, migration 285 — `origin_type`/`origin_id` are only the label of where it was first put), seen by whoever may see the document and told to the project only when the document is the project's — `404` for a document the asker cannot read or of another project, `400 invalid` for a folder, an upload or a link. Only `into` makes a document a file's place — nothing claims one later; no body ever changes it — such a file follows its document wherever else it is named, and a task copied into another project never takes it; a file whose document is not there is seen by its uploader alone (migration 282) |
| GET | `/api/files/:id/url` | a signed link, good for one to two hours |
| GET | `/api/files/:id/export?format=md\|html` | **a written document as a file**. Whoever may read it (`o_read`, the reader's own policies in the query; a token too, as reading is) gets it with `content-disposition: attachment` and its name — the document's, without the characters a file system refuses, at most 120, `Untitled` when none is left — and the extension, twice (an ASCII `filename` and the UTF-8 `filename*`); `x-content-type-options: nosniff`, `cache-control: private, no-store`. `md`: `text/markdown; charset=utf-8`, `# <name>` and the body as Markdown — the converter "View as prompt" and the MCP tools write with, a heading of level 1 as `##`, a link kept only for `http`, `https` and `mailto` (any other is its words alone). `html`: `text/html; charset=utf-8`, a page of its own — the name, who wrote it and `version N`, the body (headings, lists, tables, code, quotes, callouts, toggles as open `<details>`), the PDF's styles inline, every word escaped, a link kept only for `http`, `https` and `mailto`, and `default-src 'none'; img-src data:` both in the page and as its `content-security-policy` (with `sandbox`). A picture or file in the body goes out as its address in Tuff (`<origin>/<ws>/<project>/files/<n>`), never a signed link; in `html` a PNG, JPEG, GIF or WebP picture is in the page too as `data:` (the copy for showing where there is one; at most 5 MB each, 10 MB read in all whether or not it turned out a picture, past which the link alone); one the reader cannot see, or deleted, is its name alone. `400 invalid` for a format that is not `md` or `html`; `404` for a document the reader may not read, deleted, of another workspace, or an id that is not one; `409 not_document` for an upload, a link or a folder; `429 rate_limited` past 120 an hour for one person, and for `html` with a `Retry-After` while the same person has a page being made or sent, or three are for everybody (per process). Not logged, as no read is |
| GET | `/api/file-links?ids=` | **a token only** (403 otherwise): 1–100 file ids, comma-separated; answers `{ links: [{ id, name, kind, size, url }], expires_in }` for the uploaded files among them the reader's own policies return — a file in a channel with chosen people only for its people — each `url` opening **without signing in** for up to an hour (signed for 1800 s, rounded up to the next half-hour mark); a file whose place was a message since deleted is left out, as is an id not found — neither is refused |
| GET | `/api/files/:id/content` | **a token only**: one uploaded file for an agent to look at — `{ id, name, kind, size, url, expires_in }`, and with it `content_type` and `data` (base64) for a PNG, JPEG, GIF or WebP up to 5 MB (the copy for showing when there is one; the type read from the bytes), or `kind: "text"` and `text` for a UTF-8 text file up to 200 KB, for the first 200 KB of a longer CSV or TSV (cut at a line's end), for a PDF's words (`pages`: how many it has; the first 50 read, `[Page n]` before each) and for a workbook (`.xlsx`, `.xlsm`, `.xls`, `.ods`) as CSV under `## <sheet>` (`sheets: [{ name, rows, columns }]`; the first 5 sheets, 500 rows and 50 columns of each) — each at most 100 000 characters, with `truncated` true and a last `[Truncated: …]` line when cut. A PDF or workbook over 10 MB, damaged, locked or not what its name says, or one that would take a worker over five seconds or 256 MB, is the link with a `note` saying so; 503 `busy` when too many are being read. Anything else the link alone. 404 for a file the reader cannot see or whose message was deleted, 400 for a document |
| GET | `/api/blob/:key?token=` | the bytes; the signature is the authorisation, and **no bearer token** |

**There are no public URLs.** The permission check happens when the link is
made, by the person asking, under their own row-level security; the link then
stands alone for five minutes, signed over key and expiry. A bucket readable
by guessing a name is how a client's documents end up indexed by a search
engine.

`/api/blob/` is the one path under `/api/` that does **not** take a bearer
token, and it has to be: it is reached by `<img src>` and by a browser
following a download, neither of which can set a header. It sat behind the
bearer check for as long as it existed, so every project icon and every
uploaded file answered 401 in a browser — invisibly, because a broken
`<img>` is still a visible element. A test of this route that sets an
`Authorization` header is testing something else.

Checked **before** the bytes are written: 50 MB a file, and over it the
answer is `413 too_large`. A limit enforced after the write is an
accounting note, not a limit.



The file ceiling is in the shared schema as `MAX_FILE_BYTES`, because the
browser refuses an oversized file before sending it now: a video is the
first thing that meets fifty megabytes — about a minute from a phone — and
meeting it a minute into an upload is the worst way to be told. Two copies
of the number would be two ceilings that drift.

**What a file is, is decided from its bytes.** A content type the client
supplied is a content type an attacker supplied, and this one decides what a
browser does with the file afterwards. Recognised: `image/png`,
`image/jpeg`, `image/gif`, `image/webp`, `video/mp4`, `video/webm`,
`video/quicktime`. Everything else is stored as `application/octet-stream`
and served as a download, which is the right answer for a format nothing can
play.

Storage is behind an interface with a local driver. Keys are prefixed by
workspace, so the isolation survives a move to object storage rather than
depending on one.

A drag says **where it landed**, not what key it should get:
`PATCH /api/tasks/:id { list_id, after }`, where `after` is the id of the
task it should sit behind or `null` for the top of the list. The fractional key
between the neighbours is computed on the server.

Three clients each generating their own keys is three clients that disagree
about order the first time two people drag at once. Dropping behind something
that is no longer there is a `400`, not a quiet landing somewhere else.

### One row, two views

A task and a board card are the same row. The list reads `sort_key`, the
board reads `column_name`. Nothing is stored per view, so switching cannot
lose anything and there is no import step between them.

The cursor is `sort_key|id`, not the key alone, and that follows from the
rule below: a key is unique inside a column and repeats across them, so a
query that spans the project — which this one does — has no unique order
on the key by itself. Paged on the key alone it stepped over every row
sharing its key with the last row of a page; measured on a project with
three keys repeated across columns, 49 of 52 tasks came back. The three
that never arrived were cards whose place on the board then looked wrong.

A bare key from an older client is still accepted and means “after this
key and the lowest id”, which includes rather than skips its neighbours.

`sort_key` is a fractional index, and it is only ever compared against the
keys **in the same column**. A new task is keyed against the top of the
column it is created in, not of the project: keyed against the project, a
task made in each of ten columns got the same key in all ten, and carrying
a card into one of those columns gave two cards one key — the order between
them is then whatever the database returns, and the card appears to land
somewhere nobody put it. A client that writes keys itself has to follow the
same rule, which is one reason it does not: the key comes back from the
server on every move.

Keys compare **byte by byte** — `Zz` before `a0`, `V` before `b` — and the
columns say so: `sort_key` is `text collate "C"` on `task`, `task_list` and
`sidebar_place`. In the database's default collation, `en_US.utf8` on the
deployed server, case is ignored first and `a0` sorts before `Zz`; the
server then disagreed with its own keys about which card was first, handed
out keys a column already had, and failed moves whose neighbours it had
read in the wrong order. A client that sorts by key sorts by code unit, not
`localeCompare`.

A move always leaves the card with a key of its own. `PATCH /api/tasks/:id`
re-keys when the caller names a place (`after`), when the column changes,
and — whatever the caller sent — when the card's current key is shared by
another card in the column it ends up in. Rows written before keys were
kept unique per column can still share one, and between equal keys the
order is whatever the database returns: measured on the deployed board,
five cards in one column at `Zz`, and a drop to the top (`after: null`,
same column) that changed nothing, so the card settled wherever the next
read put it. Any write through this endpoint now repairs that.

`starts_at` and `ends_at` stay on the row and are set from the task screen.
There was a calendar reading them and it was dropped — a month grid answers a
question about shape, and a project this size answers it from the list.
**A calendar is back** (the calendar spec), because we asked
for it: agencies plan by date. It reads `starts_on` and `due_on`, days with
no zone, through the read by days above — not these.

`decided_at` is what the board's card age counts from — the design asks for age
since the last decision rather than since creation, because a card nobody has
touched is the one worth seeing. Moving a card between columns is what resets
it; editing its title does not.

Ordering is a fractional key, so a drag rewrites one row rather than half the
table.

### Comments

One schema for everything: the target is a `(object_type, object_id)` pair
rather than four nullable columns. Adding a fifth commentable thing should not
be a migration.

## Chat

A project channel and a direct conversation are one type. What differs is
whether `project_id` is set, and that is also what decides who may see it: a
project channel follows the project, a direct one follows its members.

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/conversations` | everything this person can see; each with `channel`, `project_slug`, `created_by`, `can: ("edit" \| "delete")[]`, `notify` (the level as it is now), `muted_until` (when your mute ends, null for good or when it is not running), `mentions` (unread times you were named) and `project_archived` — a channel of an archived project, which a client keeps out of its list and its counts and still opens inside the project. `unread` counts to 100 and stops — a client draws 99+ past it — from `read_through`, worked out first so the count is a walk along the room's index. `others_gone` — a direct conversation whose everybody else was removed from the workspace or deleted their account (a group's, only when nobody else live remains; false again once somebody is back): readable, and `POST …/messages` there is `409 gone`; a client keeps it out of its list, its counts and its chat search, and lists it apart as a conversation with people who left (`docs/specs/sidebar.md`, "The Chats page"); `other_presence` is null for somebody removed |
| POST | `/api/conversations/:id/uploads` | a file of the room's, seen by whoever may see the room. In a project's room it is also a row in the project's Docs, carrying both `project_id` and `conversation_id`, so a channel with chosen people keeps its files to its people; the project's feed logs `file.upload` only for a room nobody is chosen for. Clients upload a room's files here, not to `/projects/:id/uploads` |
| PUT | `/api/conversations/:id/hidden` | `{ hidden }`, your own sidebar; a message from somebody else brings it back out, first — `docs/specs/sidebar-hide.md`. `GET /api/conversations` carries `hidden` |
| POST | `/api/conversations/:id/leave` | `channel.leave` — anybody who can see the channel, in person; never through a token, never an agent (`403`); `404` for a room the asker cannot see; a direct conversation is `400` (hide it). A project's channel of chosen people, or a channel outside every project, ends the leaver's place (`joined_at` null) → `{ ok, left: "out" }`, logs `conversation.leave` and publishes as a change of its people; the last person in a channel outside every project is `409 last` (delete it instead). An open project channel has no place to end: it is put away and quieted to mentions for the leaver (`hidden_at`, `notify: mentions` — a mention, a reply in their thread or a question for them still reaches them — `left_at`, migration 273) → `{ ok, left: "muted" }`, and a message no longer brings it back out. `PUT …/hidden { hidden: false }` undoes it, `notify` back to `all`. `GET /api/conversations` carries `chosen`, `left`, and `leave` in `can` |
| PUT | `/api/conversations/:id/notify` | `{ notify: "all" \| "mentions" \| "none", until?, preset? }`, your own. `until` (an instant; with no offset, read in your zone) or `preset` (`hour`, `tomorrow` 9:00, `monday` 9:00, in your zone) turns the room down for a while, only with `mentions` or `none`; neither is for good, and ends a while that was running. A moment passed or more than a year away is `400`. → `{ ok, notify, muted_until }` |
| POST | `/api/projects/:id/conversations` | extra channels, made inside a project; `channel.create`; `member_ids` of whom nobody is on the project is `400 invalid`, nothing made |
| POST | `/api/conversations/channels` | a channel outside every project; `channel.create.workspace`; `{ name, member_ids? }` — left out, everybody in the workspace now |
| PATCH | `/api/conversations/:id` | `{ name }`, a channel's; `can` includes `edit` |
| PUT | `/api/conversations/:id/members` | `{ member_ids: uuid[] \| null }`, the whole list; null hands a project's channel back to everyone on the project; `can` includes `edit`. Through a token, a list that takes out anybody in the room now is `403 forbidden` and nothing changes — a token may add people and hand a channel back, never take anyone out. A chosen room nobody is in any more (nobody joined who could still see it — on the project, or an owner or admin of the workspace: `on_project`, the rule `in_project` asks too, migration 247) takes null from the owner or whoever holds `channel.delete` there, though they cannot read it; anything else about it is `404` |
| GET | `/api/projects/:id/empty-channels` | the project's chosen rooms nobody is in, `{ channels: [{ id, name, created_at }] }` — names only, never messages; to the owner and whoever holds `channel.delete` on the project, else an empty list. `DELETE /api/conversations/:id` deletes one, `PUT …/members` with null opens it (`empty_rooms`, `empty_room_end`, migration 245) |
| DELETE | `/api/conversations/:id` | a channel; `can` includes `delete` — a direct conversation is left, not deleted. Records `deleted_by` (migration 263) |
| POST | `/api/conversations/:id/restore` | → `{ ok }`; puts a deleted channel back with its people and messages — the toast's **Undo**. Whoever may delete it as `can` says (`channel.delete`, `manage`, the owner; a workspace channel's maker), never through a token (`403`); `404` when it is not deleted, not a channel, its project deleted, or it was not the asker's to see while it stood — a room of chosen people stays its people's (`deleted_room`, `room_back`, migration 263). Logs `conversation.restore` (no name: the feed names a room to who may see it, and a chosen room is sent to no webhook) and says `conversation` on the project's socket. The undo spec |
| POST | `/api/conversations/direct` | one to one, or a group, outside any project; the one these exact people already have comes back (200) rather than a second (201) |
| GET | `/api/conversations/:id/messages` | keyset paged by `created_at` and `id` — `next_cursor` is `<moment in UTC>_<id>`, opaque to clients, and a bare moment from before is still read — and no more than 4 MB of bodies a page (at least one message; `next_cursor` points at the rest when cut short); `?thread=` for one thread; `?q=` the room's messages that say those words, replies included, newest first, thirty a page, on the same cursor (`search_room` takes the moment and the id, migration 304); a cursor that is neither is `400 invalid` — `message.said` is the body's words, kept by the database (`docs/specs/find.md`); each message carries `reminder_at`, the reader's own reminder on it or null (migration 334, "Remind me"); `?from=<moment>` (the room's first message at or after it) or `?at=<message id>` answers a window — up to ten messages before it, it, and `limit` after, oldest first — with `at`, the message it opened on (null, and the newest page, when there is none), `next_cursor` reading back and `newer_cursor` reading forward, null once the newest message is in; `?after=<cursor>` is the page after, oldest first, with its own `newer_cursor` and `next_cursor` null; one of `cursor`, `from`, `at`, `after` at a time and none of the last three with `thread`, or `400 invalid`; asked by an agent as itself with no cursor, `thread`, `q`, `from`, `at` or `after`, it marks the room read for that agent (`mark_read`) — no other read marks anything |
| GET | `/api/gifs/key` | the deployment's KLIPY key for the browser to search with, or `null` — `docs/specs/gifs.md`. A body's `gif` node must point at `static*.klipy.com`, or the write is `invalid` |
| POST | `/api/conversations/:id/messages` | `parent_id` puts it in a thread; `also_in_room: true` with it lists the reply in the room too; `id` may be the sender's own; `agent_delivery` — `"now"`, `"next"` or `"restart"` (`AgentDeliveryMode`), how it reaches an agent at work in the room ("Writing to an agent while it works", below); `"restart"` from a token, an agent, or somebody who may not stop a run going here is `403` and nothing is written |
| POST | `/api/conversations/:id/import` | a room's history from Slack: `{ messages: [{ key, name, email?, text, at, parent_key?, parent_id? }] }`, up to 1 000, oldest first; answers `{ ids: { [key]: id } }`. Only into a room nobody has said anything in (409 otherwise), by whoever may make rooms like it, never through a token |
| POST | `/api/conversations/:id/import/file` | one file a Slack message carried, `{ url, name }`: fetched by the server from `files.slack.com` only (redirects only within Slack), kept as a file of the room's home and answered `{ id, name, content_type, size }`; 422 when Slack will not give it, 413 past the file or storage limit. A message in the import names it in `files: [{ id, name, kind, pixelWidth?, pixelHeight? }]` |
| POST | `/api/messages/:id/promote` | becomes a task or a post, with a link back |
| GET | `/api/conversations/:id/shared?kind=media\|files\|links` | what was shared in the room, newest first → `SharedInRoomPage` — `{ items, next_cursor }`, each item `{ id, message_id, parent_id, created_at, author_id, author_name, author_avatar_url, file?, link? }`. `media` (the default) the pictures and videos a message of this room put here, `files` every other upload so put — files whose place is a message of the room (`origin_type = 'message'`), not deleted, their message not deleted; `file` carries `{ id, name, content_type, size_bytes, pixel_width, pixel_height, thumb_url }`, `thumb_url` a picture's copy for showing signed for this reader, null for anything else. `links` the addresses said in its messages and replies, each once per message, in the order said — a link on words (its words as `title`), a link's card (its title) and an address written as words by the rule every client links by (`addresses()`); none from code or a quote; `link` carries `{ url, title }` and `id` is `<message>:<n>`. `limit` 1–100, 50 unless said, counting files, or messages for links; `cursor` is `next_cursor`, `<moment in UTC>_<id>` of the last file or message — anything else, a bare moment included, is `400 invalid`, as is another `kind`. The room is asked under its own read policy and bounded by the workspace: one the reader cannot read, or that is not there, is `404 not_found`; every row is read under the message's and the file's policies too. Read through `file_shared_in_room` and `message_with_addresses` (migration 352: `shown_as_media(content_type)`, `may_hold_address(body)`) |
| GET | `/api/conversations/:id/tasks?q=` | the tasks the room can name: its project's, or in a direct conversation every project all its people share; by title, number or handle (`MYP-61`); documents too, after the tasks, as `kind: "doc"`; `&kind=task` or `&kind=doc` asks for one of the two |
| GET | `/api/projects/:id/nameable?q=` | the same for one project — what a task's comments can name with # — `docs/specs/docs.md`; `&shared=1` leaves out documents the project does not have (a draft, one of chosen people), for a body's # and the block menu's link |
| PUT | `/api/files/:id/pin` | `{ pinned }`; `content.create` on the file's project — a document, an upload, a link or a folder; the clock (`updated_at`) stays; `GET /projects/:id/files` lists pinned first (`pinned_at`), then the latest change (a page) or the newest (the whole list), and in a folder's or the top level's list pinned folders head the folders |
| — | `GET /api/projects/:id/files` | each row also says where it was first put: `origin_type` (`message`, `task`, `post`, `file`) and `origin_id`, with `origin_room`, `origin_room_name`, `origin_room_channel`, `origin_room_project_slug`, `origin_task_number`, `origin_task_key`, `origin_task_title`, `origin_post_title` to name and open it; `mark_icon` and `mark_tint` (migration 276); and on a pinned written document `preview: { lines: [{ h, t }], picture, picture_url }` — its first lines, `h` the heading level 1–3 or 0, at most six lines and 600 characters, the file id of its first picture or null, and that picture's copy for showing signed for the reader (null when it is not theirs to open) — read from its first eight blocks, for the page its card draws (`docs/specs/docs.md`, "A pinned document is a page") |
| GET | `/api/messages/:id` | `MessageRead` — `{ message: { id, conversation_id, parent_id, author_id, body, created_at, edited_at } }`, one message under the room's row-level security; `404` for one deleted or that the reader cannot see. `author_id` is null for an imported message said as somebody who is not a member, as in the room's history. What `update_message` reads first, to keep the blocks it does not change |
| PATCH | `/api/messages/:id` | `{ body }`; the author's alone; sets `edited_at` |
| DELETE | `/api/messages/:id` | the author's; in a project's room also `content.edit.said`. When its author deletes it, the files the message brought — its place (`origin_type = 'message'`, which a message is made only of files its writer uploaded into its room), uploaded by its author, sent into its room, held by no document — are deleted with it, in the same moment and with `deleted_by` the deleter: they leave Docs, search and `/url` at once, are in the project's Recently Deleted, and are cleared out with the message; `file.delete` is logged for each, not in a room of chosen people. A file that was somewhere first stays, and somebody deleting another's message leaves its files |
| PUT DELETE | `/api/messages/:id/reactions/:emoji` | your emoji on it, or taken back; 204 |
| GET | `/api/conversations/:id/working` | `AgentInRoomList` — `{ working: [{ agent_id, name, thread_id, message_id, doing, until }] }`, the agents at work in the room: woken there for a message (a wake answered or timed out, kept five minutes, `agent_woken`, migration 270) or saying so with a status that names the room (three minutes). `thread_id` the thread it was called in, null for the room's own line; `message_id` the message; `doing` its words or null; `until` when it stops being shown; `can_stop` whether the reader may stop it there (`agent.stop`, an agent not reached by runner, and `content.create` on the room's project; never to an agent or a token) — `POST /api/agents/:id/stop`. The agent writing in the room takes it away (trigger `agent_answered_in_room`). 404 for a room the asker cannot see |
| GET | `/api/conversations/:id/hooks` | the channel's incoming webhooks, `RoomHooks` — `{ hooks: [{ id, name, created_by, created_by_name, created_at, turned_at, last_used_at, stopped_at, mode, source, list_id, list_name, list_finishes, signed }], lists }`, never a secret; `mode` — a string — `room` or `task`, `source` — a string — `slack` for a room hook and `sentry`, `vercel`, `github` or `generic` for a task hook, its list (`list_name` null once removed, `list_finishes` true once it completes tasks, when the hook makes nothing) and `signed` whether its signing secret is in (migration 454); `lists` — `[RoomHookList]`, `{ id, name, agent_name }`, the lists of the room's project that finish no work, which a task hook may name, null in a room outside every project or for someone without `task.create` there; `stopped_at` set when its maker's account changed hands (migration 317) — it takes nothing (`no_service`) until `POST /api/hooks/:id/turn` gives it a new URL; `hook.manage` (whoever may rename the room and say who is in it), never through a token, 403 otherwise; 404 for a room the asker cannot see |
| POST | `/api/conversations/:id/hooks` | `{ name, mode?, source?, list_id?, signing_secret? }` (name 1–80) → 201 `RoomHookAddress` `{ id, name, url, signing_secret? }`: the address with its secret, answered this once. A channel only (403 in a direct conversation), twenty a room (409). `mode: 'task'` makes a hook that creates tasks (`/hooks/tasks/…`): needs `source` (`sentry`, `vercel`, `github`, `generic`) and `list_id` (400 otherwise), a project's channel (400), `task.create` there besides `hook.manage` (403), and a list of that project that finishes no work (400). `signing_secret` — Sentry's or Vercel's, 8–200 printable characters, or Other's (`generic`), 16–200, sealed; a GitHub hook's is made by the server and answered once as `signing_secret` |
| POST | `/api/hooks/:id/turn` | a new secret: the old address stops at once, and the hook is the caller's from then on (`created_by`); a stopped hook starts again (`stopped_at` cleared); answers the new `{ id, name, url }` once — and a GitHub task hook's new `signing_secret`, kept in the same transaction: a signing secret refused rolls the turn back (404); a task hook needs `task.create` on its project too |
| PUT | `/api/hooks/:id/signing-secret` | `{ secret }` (8–200 printable; 16–200 for Other) — a Sentry, Vercel or Other task hook's signing secret, pasted once the tool shows it or set for Other, replacing any before, kept sealed (`room_hook.signing_enc`, never readable by the application role, cleared when the hook is removed); 400 for a room or GitHub hook; `hook.manage` and `task.create`, never through a token, and again in SQL (`room_hook_sign`: `may_manage_hooks` and `may_make_tasks`); the caller answers for the hook from then on (`created_by`), as a new URL makes them; `{ ok: true }` |
| DELETE | `/api/hooks/:id` | removed; its address answers `no_service` |
| POST | `/hooks/rooms/:id/:secret` | outside `/api`, nobody signed in: Slack's incoming-webhook JSON (or a form with `payload`) — `text` in mrkdwn, `blocks`, `attachments` — becomes a message in the room under the hook's name. `text/plain` answers in Slack's words: `200 ok`; `404 no_service` (unknown hook, wrong secret, removed, or its maker no longer allowed `hook.manage` there); `404 channel_not_found` (its maker can no longer post in the room); `400 invalid_payload`, `no_text`, `msg_too_long` (over 40 000), `invalid_blocks` (over 50), `too_many_attachments` (over 100); `413` past 64 KB; `429 rate_limited` with `Retry-After` — sixty a minute a hook, a hundred and twenty a room, three hundred a workspace, three thousand an address |
| POST | `/hooks/tasks/:id/:secret` | outside `/api`, nobody signed in: a task hook's delivery, read by the parser its `source` names — Sentry (`event_alert` triggered, `issue` created or unresolved, `error` created, `metric_alert` critical or warning), Vercel (`deployment.error`), GitHub (`workflow_run` completed with `failure`, `timed_out` or `startup_failure`), Other (`{ title, text, url, fingerprint, id, log }`, its `text` read as Markdown, up to 65 536 characters, into the description's headings, lists, quotes, tables and code — a link's words that are not its address followed by the address, nothing drawn as a formula or a diagram, plain paragraphs when it cannot be read in time, and one plain-text block when the description would weigh past 896 KB) — becomes a task in the hook's list, written as its maker, given to the list's agent (woken ten times an hour a hook at most); the same fingerprint while that task is open counts a repeat in one comment under the hook's name (`hook_task`, migration 454); the same delivery — Sentry's event, Vercel's id, GitHub's run and attempt, Other's `id` — within three days is taken once (`hook_delivery`), marked only once a task was made or a repeat counted — a delivery answered `429` or `list_not_found` is taken when sent again. The note the list's agent gets says the webhook gave it (`Webhook Errors (Sentry) gave it to you`). The hook is found before the body is read. Sentry's `Sentry-Hook-Signature`, Vercel's `x-vercel-signature` and GitHub's `X-Hub-Signature-256` are required, and Other's `X-Tuff-Signature` (`sha256=` and the HMAC-SHA256, hex) once it has a secret, over the raw body; a hook that must sign and has no secret is refused before its body is read. `text/plain`: `200 ok`, `200 duplicate` (a delivery taken before), `200 ignored` (not a failure); `401 no_signing_secret`, `invalid_signature`; `404 no_service` (as a room hook's, and a room hook's address here), `list_not_found`; `400 invalid_payload`, `no_title`; `413` past 1 MB; `429 rate_limited` — the room hook's four rates, and sixty new tasks an hour a hook |
| POST | `/api/conversations/:id/read` | marks it read up to now, and its notifications |
| POST | `/api/conversations/read` | Mark all as read: `{ ids }`, one to five hundred rooms, each read as the one-room read reads it — a room the asker cannot see passed over — and the phones' count once; one `read` word, `{ conversation_ids, workspace_id }`, to the asker's windows; through a token, nothing |
| POST | `/api/messages/:id/unread` | → `MessageUnread` — `{ ok, conversation_id }`: the room unread again from this message — the asker's `last_read_at` set to a millisecond before it (a row with no `joined_at` made if there was none), the phones' icons recounted, `read` said on the asker's socket; `seen_up_to`, the inbox and anybody else are untouched. Whoever can see the message (`404` otherwise, and for one deleted); through a token it is answered `{ ok }` and nothing moves, as a token's read marks nothing. A reply moves the room's mark, which covers its thread |
| GET | `/api/conversations/:id/members` | who is in it, by name: `actor_id, name, avatar_url, title, presence, role`; an agent also `connected_by_name`, `takes_work_from`, `chosen_others` and `may_give_work`, as in `/api/people` |
| WS | `/ws/conversations/:id` | one conversation per socket |

**A person's days.** `GET /api/people/:id` also answers `days`: the last 365 days, oldest first, `{ day, n }` — the activity lines they left and the messages they wrote that day, under the reader's sight.

**A person's hours.** `GET /api/people/:id` also answers `hours`: the last thirty days of their logged time, `{ project_id, project_name, task_id, title, number, minutes }` per project and task. A `time.log` or `time.remove` line in the feed carries the task it was on as its object.

**A person's weeks.** `GET /api/people/:id` answers `weeks`: the last twelve weeks, oldest first, `{ week, done, said }` — tasks assigned to them finished that week and messages they wrote, counted under the reader's row-level security. `message_by_author (author_id, created_at)` makes the count an index read.

**The feed by tab.** `GET /api/activity?in=` narrows it to one of a project's tabs — `tasks` (`task.*`, `list.*`, `cycle.*`, `time.*`), `messages` (`conversation.*`, `message.*`), `files`, `posts`, `settings` (`project.*` but making, copying and importing one).

**The feed and rooms.** `GET /api/activity` names a room's line by the
room's name (`object_title`) and leaves out every line about a room the
reader may not see — `conversation_seen(id)`, a definer function with
`visible_conversations()`'s rule that still answers for a removed room. A
removed task or announcement is named by `meta.title`, kept with the line.

**A message brought from Slack.** Its author is somebody here with the same
email, or nobody: `message.said_as` holds the name it was said under, the row's
`author_id` is whoever ran the import, and the room's reads answer
`author_id: null`, `said_as` and that name as `author_name`, with no face.
`origin` is `import`, and every such line is drawn *from Slack*. Nobody edits
such a message as their own. Emails are matched through
`members_by_email(emails)`, a definer function bounded to the session's
workspace, since an email is not readable across people. The importer's own
email makes them the author; anybody else's only when the importer holds
`content.edit.said` there and `sees_conversation(room, actor)` — a definer
function with `can_see_conversation`'s rule about another person — says they
can read the room. `import_message` refuses an author who cannot, and an `at`
after now (400).

The load table has a million messages in one channel, so history is
keyset paged from the first line rather than the first complaint: offset skips
rows when somebody writes while you are paging.

**A sender may name its own message.** `id` is optional on the POST, and a
client that sends one can draw the message before the request goes out: the
row it drew and the row stored here are the same row, so the list it fetches
afterwards folds them together instead of showing two. A uuid **v7**, so it
sorts where a server-made id would. Omit it and the server names the row as
before — every client is free to ignore this.

The id names the row and decides nothing about it: the conversation comes from
the path, the author from the token, the workspace from the session. An id
already used answers **409** and changes nothing, which is what stops this
being a way to overwrite a message by naming it.

A thread hangs off a message rather than the channel being one flat river, so
the top level stays readable. Promoting a message creates the task or post and
an `object_link` back to it — what was decided in a thread stops living only in
the thread. A direct conversation has no project, so there is nowhere for the
task to live, and saying so is better than guessing one.

A promoted task goes where `POST /projects/:id/tasks` would put it: the
project's first list, at the head of its column. It went in with no list
once, which is no column and no heading — made and nowhere.

A top-level message also carries `repliers: [{ id, name, avatar_url }]` —
who answered it, the latest first, four at most — and `last_reply_at`.

**A message from an incoming webhook.** Written as whoever made the hook,
under their policies, with `said_as` the hook's name, `origin: 'system'`
and `hook_id` naming the hook (`message.hook_id`, migration 217): listed
with `author_id: null`, no face, edited by nobody, deleted as anybody's in
the room is. It makes no mention and no notification. The secret is kept
as its SHA-256 in `room_hook.secret_hash`, which the application role may
not read; a post is matched through `room_hook_take`. A maker taken out of the workspace, off the project or out of the channel loses their hooks there for good (triggers); whoever manages the room's webhooks may delete their messages. `GET
/api/conversations` says `hooks` in a channel's `can` for whoever may
manage them.

**A task from an incoming webhook.** A hook with a list (`room_hook.list_id`,
`source`, migration 454) makes a task there instead of a message: written
as the hook's maker, under their policies, its description built of
paragraphs, a list, a code block and http(s) links only — no mention, no
reference, no file — and given to the list's agent as a task made with
nobody on it is, counted against the workspace's agent hand-offs as a
token's (`0t`). Taken only while the maker may still manage the room's
hooks and make tasks on the project (`room_hook_take_task`,
`may_make_tasks`). `hook_task (workspace_id, task_id)` is one row per task
a hook made: the hook, the fingerprint, the hook's name and source as they
were, how often it was seen and the one comment, under the hook's name
(`said_as`, `origin: 'system'`), that a repeat rewrites; a task done or
deleted lets the next arrival make a new one with a row of its own. It is
read by whoever can see the task — `from_hook` on the task's read, on a
runner's claim and on an agent's `agent.assigned` or `agent.mentioned`
event (`agent_delivery_from_hook`) — and written only as the person who
answers for the hook; `hook_task.hook_id` is set null when the hook is
purged, so the task keeps its `from_hook`. `hook_delivery (workspace_id,
hook_id, delivery)` keeps each delivery's identity three days, written
through `hook_delivery_new` alone, in the transaction that makes the task
or counts the repeat, and cleared by the worker (`hook_deliveries_clear`:
past three days, or of a removed hook). The signing secret is sealed in `room_hook.signing_enc` (kind
`hook`), which the application role may not read, and cleared when the hook
is removed; `signed` says whether it is there. `room_hook.list_id` goes with
its list (`on delete cascade`: a list is removed for good only with its
project's purge).

**A reply also in the room.** `also_in_room: true` on the POST of a reply
(Slack's "Also send to #channel") stores it once, in its thread, with
`message.also_in_room` set (migration 216); the room's top level lists it
too, at the moment it was said, carrying `also_in_room: true` and
`thread_said` — the first 140 characters of the message its thread hangs
from, null when that one is deleted. It is ignored on a message with no
`parent_id`, and the database refuses the field there. A client that
does not know the field draws it as a message with a `parent_id` in the
room's list. `docs/specs/chat-threads.md`.

**Who is typing.** The room's socket takes one word in, `typing` or
`typing <thread id>`, and says it on to everybody listening as
`{ kind: 'typing', payload: { conversation_id, actor_id, thread } }` —
at most once every two seconds per person per room, only while the
sender may still read the room, never from a read-only connection, and stored nowhere. A `message` word now
carries `author_id`, so a reader drops that person from who is typing.

**An agent at work in the room.** `agent.working { conversation_id, agent_id }`
on the room's topic — said when a wake for a message there is settled and
when a status naming the room comes, changes or goes; never the words. A
screen reads `GET /api/conversations/:id/working` again for it; a `message`
from that agent lets it go at once. The same
word with `run_id` is a run of an agent reached by runner in the room
changing — queued, taken, a step, Stop, finished (migration 350): a screen
that draws runs reads `GET /api/conversations/:id/runs?state=open` again
for it, and one that does not reads `/working` as for any other.

Every message in a room's list carries `promoted_task_id`: the task it was
made into, or null. It is read through the task, so a task deleted since,
or one the reader may not see, is null rather than an id that opens
nothing. Clients draw the task's card under the message
(`GET /api/tasks/:id/card`) and do not offer promoting it again.

**Editing and deleting.** An edit is the author's alone — not even the
owner rewrites somebody's words — sets `edited_at` and notifies nobody.
Deleting is the author's, and in a project's room also whoever holds
`content.edit.said` there; a direct conversation has nobody running it.
Soft, like everything. A deleted message that has replies is still listed
at the top level, with `body: null`, `reactions: []` and `deleted: true`,
so its thread has something to hang off; without replies it is not listed.
Both travel round the room's socket. `docs/specs/message-edit.md`.

**Reactions.** One emoji per person per message per emoji, from anyone who
can read the room (`message_reaction`, bounded by workspace, visible exactly
when its message is). A comment takes them too, in the same table
(`comment_id` beside `message_id` — migration 461;
`PUT`, `DELETE /api/comments/:id/reactions/:emoji`),
and so does a task (`task_id`, exactly one of the three — migration 493;
"Reactions on a task" above). `PUT` adds yours and is idempotent; `DELETE` takes
yours back. `:emoji` is the emoji, URL-encoded — one emoji, up to sixteen
characters, anything else is 400. A message you cannot see is 404. Nobody is
notified; the room's socket hears it like a message. Each message in a list
carries `reactions: [{ emoji, actors }]`, each emoji once, in the order it
first arrived, `actors` in the order they reacted. `docs/specs/chat-threads.md`.

A direct conversation has no name, so the list returns `others` — the names
of everyone in it but you. Three rows reading "Direct" name nothing, and the
alternative is every client inventing its own way to build the same string.
When that is exactly one person, `other_id` is their actor id, so a client can
draw their avatar with the same tint as everywhere else; a group, and a
project channel, return `null`.

### Unread

`conversation_member.last_read_at` is one timestamp per person per room, and
the list returns an `unread` count beside each conversation. Not per message:
read receipts are a different feature with different privacy questions, and
this is the one that makes the list useful. Without it every room in the
sidebar looked identical whether it had been quiet for a week or had nine
messages since you last looked, and a chat you must open to find out whether
it wants you is a chat people open constantly and then stop opening at all.

Two things the count does not do. It never counts your own messages — a room
does not become unread because you spoke in it. And with no mark yet it
counts from when you joined the workspace, not from the first message ever
written: somebody who has never opened a channel with four hundred lines in
it does not need a four hundred beside it.

The mark is written by `mark_read(conversation, actor, workspace)`, which is
a definer function because a project channel has no membership row for the
people who can see it by being on the project — the mark has to be able to
arrive first and create the row it lands on.

It marks **up to the room's last message**, or to now when that is later or
the room is empty, and never backwards. Up to `now()` was wrong in one
direction that does not announce itself: a message whose `created_at` is
ahead of the server's clock — written by an import, a fixture, or a second
app server a few seconds out — was unread the instant after it had been
read, for ever, and opening the room again wrote `now()` again. Reading a
room means having seen everything in it; the screen draws every message it
holds whatever the timestamps say.

Beside the count the list returns `read_through`: the timestamp the count is
measured from, which is the same coalesce — the mark, then when they joined
the room, the project, the workspace. A count says how much and a client
drawing a line in the history needs to know where, and working it back from
the count is arithmetic that goes wrong the moment somebody writes while the
screen is open. `docs/specs/history.md`.

### Who is in a channel

A channel made without `member_ids` belongs to the project: everyone on it
can see the room. A channel made **with** them belongs to those people, and
`can_see_conversation` says so — the project arm of that rule reads "the
project can see it *and* the room is not `chosen`", because without the
second half a narrowed room stays readable by the whole project and looks
private while not being.

`conversation.chosen` (boolean, default false; migration 240) is what says
which. It used to be read from the rows — nobody joined meant everybody on
the project — and that could not tell "nobody was chosen" from "everybody
chosen has gone": the last chosen person removed from the workspace opened
the room, history and all, to the whole project. It is not a flag somebody
has to remember: a trigger sets it the moment anybody is put in a project's
room (`joined_at` set), whoever writes the row, and only `PUT
/conversations/:id/members` with `null` clears it. A chosen room whose people
have all gone is nobody's, the owner included, and goes with its project. On a room outside projects it means nothing and stays
false: those are their rows, as a direct conversation is.
`GET /conversations/:id/members` answers it as `chosen`.

The ids are filtered through `project_member` rather than trusted, so an id
from outside the project cannot open the room to somebody the project has not
let in, and whoever creates it is added whether they listed themselves or not.

`conversation_member` used to mean two things. For a direct conversation it is
the membership — there is no project to fall back on. For a project channel it
meant only a read mark: `mark_read` inserts a row lazily so it has somewhere
to put `last_read_at`. That was safe only while membership could never narrow
anything; the moment a channel can be made for four people out of nine, the
first person to open an open channel would have a row and the room would close
around them. `joined_at` separates the two — set when somebody is put in a
room on purpose, left null by a read mark.

`channel_members(conversation)` answers both kinds the same way, and is a
definer function for the usual reason: the names belong to other people,
`actor` is readable only through the workspace, and a plain query would return
emptiness that reads as an empty room.

A room for a few people and the project's own room are **separate rooms on
the same project**, not one room with a filter. A filter is something
somebody forgets, and the people left out never find out.

### Which tab made the change

Every request may carry `x-tab`, an opaque string the client makes once
per page load. The server does nothing with it except hand it back inside
the realtime event for the change that request caused, as `payload.tab`.
The socket takes the same value as `?tab=` so the connection and the
requests from one tab agree.

It exists for one reason. A tab drops the echo of its own change so it
does not refetch what it already drew, and the echo used to be recognised
by `actor_id` — the person. A second device signed in as the same person
was then filtered as an echo too and never learned about moves made on the
first: measured, a card carried to the top on a desktop stayed third on a
phone open to the same board under the same account, until reloaded. Keyed
on the tab, the tab that made the change ignores it and every other tab,
the same person's other device included, refetches.

The server keeps thirty-two characters of it, so a client whose tab is
longer never recognises its own echo — a uuid without its hyphens is
exactly enough. A room's `message` events carry it too, for a message
sent, edited, deleted or reacted to.

A client that sends no `x-tab` gets events with `tab: null`, and a tab
receiving one falls back to comparing `actor_id`, which is the old
behaviour and the safe direction to be wrong in — at worst one extra
refetch. A native client should send it, or its own second window will
go stale the same way.

## Realtime

Fan-out goes through Postgres `LISTEN`/`NOTIFY`, not from inside the API
process. With two API instances a broadcast from one never reaches sockets held
by the other, and that is a failure which only appears in production. Swapping
it for Redis touches one file: handlers call `publish`, sockets call
`subscribe`, and neither knows what carries it.

What travels is the fact and the ids, never the row. Everyone who hears it
fetches through the endpoint they would have used anyway, so there is one path
into the data rather than two that can disagree — and `NOTIFY` has an 8 kB
payload limit besides.

What an agent says it is doing now is said on its task's project as
`agent.status { agent_id, task_id }` — never the words — when the task or
the words change, not when the same is said again; a screen reads
`GET /api/working` again for it, and nothing else.

A socket subscribes to **one conversation**, never to a workspace: a
workspace-wide subscription wakes every device for every message in every
project, which is the load model that falls over first. The socket asks the
same database predicate the HTTP read uses, so it cannot listen to a room the
person could not open.

## Inbox, the feed and links

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/inbox` | split by reason; `?unread=1`; newest first, then by id, `next_cursor` `<moment in UTC>_<id>` (a bare moment from before reads to the end of its millisecond; anything else `400 invalid`); on the first page (no `cursor`), `questions` — Needs you: the open questions asked of the reader, newest first, at most fifty, read under their own policies (`QuestionInInbox`: `id` the comment, `task_id`, `body`, `excerpt`, `choices`, `by_id`/`by_name`/`by_avatar_url`, the task's `title` and `task_number`, the project's `project_id`, `project_name`, `project_key`, `project_slug`, `approval` as a comment carries it, and `can_answer_text`), the agent questions spec — not one closed (`closed_at`); a mention in a room carries `said_by`, `said`, and `said_id` and `said_thread` — the message and the thread it is in, to answer there — and `said_files`, the ids of the files that message shows (null for none); every note carries `by_id`, `by_name` and `by_avatar_url` — who did it, a person or an agent, none for a reminder — and `kind`, what they did (`commented`, `finished`, `moved`, `due`…), and a note about a comment its `excerpt`, read under the reader's own policies (`notification.by_id`, `notification.kind`, migration 181); a note about a task, announcement or file in the bin — or in a project that is — is neither listed nor counted (`docs/specs/inbox.md`), nor one about a message deleted or in a room the reader may no longer open; a note about a room or a message in it carries `conversation_id`, and one about a message (a reminder on it, "Remind me") its `said_id`, `said_thread`, `said` and `said_by`; each note says `kept_unread`, whether it was put back to unread by hand, and `may_read`, false on a sign-in's note this session may not mark read (`docs/specs/new-sign-in.md`) |
| POST | `/api/inbox/read` | `{ id }` one note (and no longer kept unread); `{}` everything that has arrived but the notes put back to unread by hand — what opening the inbox sends; `{ all: true }` everything, those too — Mark all as read. Answers `{ ok, unread }`, what the bell counts after it, by reason as `GET /api/inbox` says it. Said as `read` on `/ws/me` — `{ id, workspace_id }`, or `{ workspace_id }` for everything — so the person's other devices clear it too |
| POST | `/api/inbox/unread` | `{ id }`: one of the caller's own notes, in this workspace, that the inbox lists (not a direct message's `messaged`, not one about something in the bin), back to unread — `read_at` null and `kept_unread` true, so `{}` above passes over it until it is read by its id or with `{ all: true }`. Answers `{ ok, unread }`; anybody else's note, or none, `404`; said as `read` on `/ws/me` with `{ id, workspace_id }` so the other devices read their inbox again. `notification.kept_unread`, migration 333 — `docs/specs/inbox.md`, "Unread again" |
| GET PATCH | `/api/inbox/settings` | chat on or off, quiet hours, timezone, `email_digest` |
| GET POST | `/digest/off?u=&t=` | not under `/api` and needs no session: the link at the foot of a digest, signed for one person. `GET` answers a small page that asks, with one button; `POST` — the button, or a mail client's one-click Unsubscribe (RFC 8058, the digest's `List-Unsubscribe-Post`) — turns their digest off |
| GET | `/api/activity` | `activity.read`; `?actor=`, `?project=` or `?object=`, cursor — newest first, then by id, `next_cursor` `<moment in UTC>_<id>` (a bare moment from before reads to the end of its millisecond; anything else `400 invalid`); `?q=` the lines whose thing or person says those words. Somebody else's `?actor=` with no `?project=` is their page's history and needs `members.read` (`403`). The workspace's own lines — no project and no room: switches, rights, removals, the hand-over, agents, integrations, webhooks — are the audit log's: served to whoever reads it (`audit.read`, in a session of their own), otherwise only one's own and only in a session, never to a token; policy `ae_read`, migration 241 |
| GET | `/api/links/:type/:id` | what this points at |
| GET POST | `/api/push` | the key, whether the Apple apps (`apns`) and the Android app (`fcm`) can be pushed to, and this person's devices, each with its `kind` (`web`, `apns`, `fcm`, `desktop` — a word, not an enum); POST registers one — a browser's subscription, an Apple app's `{ apns: { token, sandbox } }`, the Android app's `{ fcm: { token } }` (migration 141), or the Mac app's `{ desktop: true }` (migration 346: no keys, its endpoint `desktop:<actor>:<device>`, so one row per person on a Mac, registered again as the same row and never taking another person's); an app's from a session with no `x-device` is `400 no_device`. A `desktop` device is never posted to: what the worker would have pushed to the person is said as `push` on `/ws/me` (`DesktopPush`, below), once per notification however many Macs, and `/api/push/test` says it the same way |
| DELETE | `/api/push/:id` | take one device off; never through a token (`403`) — how a person is reached is theirs to say, and every app does this with a session |
| POST | `/api/push/off` | the same, by endpoint, for a browser switching itself off; never through a token (`403`) |
| POST | `/api/push/test` | a notification to this person's own devices here, now, and what each service answered: `{ devices: [{ id, kind, said, status, reason }] }` (`PushTried`); not queued, not in the inbox |

One inbox, split by **why** it arrived — mentioned, assigned, subscribed —
rather than by what it was about. The first two are addressed to you and the
third is you keeping an eye on something, which is a division somebody can act
on; a split by object type would be a filter, and a filter is set once and
forgotten.

A fourth reason, `messaged`, is a message in a direct conversation: it is a
notification so it can be pushed (ten seconds late, and not at all once
read), and it is **not** listed by `GET /api/inbox` nor counted in its
`unread` — a conversation is read in the conversation. Opening the room
reads it.

Except for an agent: a message to it in a direct conversation of the two of
them — the agent and one other — is `mentioned`, with or without its name,
so it is listed and counted, `said` is that message, and an agent reached by
webhook is sent `agent.mentioned` for it, counted by the chain as any
mention (a person's is 0, another agent's one more). In a conversation of
three or more an agent hears only its name. `agent_hears` takes a room with
no project when the agent is a joined member of it (migration 267).

A fifth, `joined`, tells whoever made an invitation that it was followed.
Its `object_type` is `actor` and its `object_id` the person who arrived;
`title` is their name. It is listed, and counted as `unread.joined`.
`inviter_of(workspace, actor)` finds who to tell, as definer, because the
person joining cannot read invitations. `docs/specs/inbox.md`.

There is exactly one preference, plus quiet hours. Chat is separable from the
rest because a busy channel otherwise drowns the assignments and the inbox
stops being read at all — which is the failure a grid of checkboxes is usually
invented to fix, and fixes for nobody. Quiet hours **hold** a notification
rather than dropping it: somebody not at work should not be woken and should
still find everything in the morning.

Your own actions are never reported back to you.

**Four more reasons** — `docs/specs/notifications.md`:

- `posted` — an announcement published, to everybody on its project; a
  draft's when its author publishes it, and never before.
- `replied` — a reply in a thread, to whoever started it and whoever has
  answered in it. A room set to `mentions` lets it through; `none` does not.
- `due` — the morning before a task's date (`Due tomorrow`) and the morning
  after it if still open (`Overdue since 31 Oct`), to the person it is on,
  at nine in their zone. Written by the worker, once per task, date and kind
  (`due_reminder`). And an event about to start, to each person on it —
  `object_type: "event"`, kind `starts`, *Starts in 10 minutes* (*Events*,
  "The reminder before it starts").
- `added` — put on a project; `object_type` is `project` and `title` its name.
- `shared` — chosen for a document (`PUT /api/files/:id/audience`); `object_type` is `file`, `what` *Ann shared a document with you*, `kind` `added`. A client lists the reasons it knows; one from before `shared` shows the push and not the inbox row (migration 286).
- `reminder` — a moment the person chose on a task came (`PUT
  /api/tasks/:id/reminder`); `what` is *Reminder*, `kind` is `reminder`, no
  `by_id`. Sent at that moment, through quiet hours, and never merged.
- `unblocked` — the last open task a task waited on was finished; to its
  assignees who may read both, about the task that waited. `what` is
  *RED-12 is done — you can start RED-14*, `kind` is `unblocked`. Never
  merged.

- `asked` — an agent's question with choices, to the people it was asked
  of (`POST /api/tasks/:id/comments` with `choices`); `what` is *Claude Code
  asked you a question*, `kind` is `asked`, and `excerpt` the question's
  words. Never merged. Also kind `handoff`, *Agents handed this back and
  forth 3 times. Take a look.*, to whoever connected the agents when a
  chain of hand-offs stops on anything but a task.
- `unsent` — a message the person scheduled could not be sent;
  `object_type` is `actor` and
  `object_id` the person themselves, `what` *A scheduled message wasn't
  sent*, `kind` `unsent`, no `by_id`. It names no room and no words; it opens
  the Chat page (`/:ws/chat`), where the message waits with `unsent` set.
  Sent at once, through quiet hours; merged while unread. A client that does
  not know the reason says it as *new activity*.
- `deploy_failed` — the deploy that carried a task's merged pull request
  failed; to the people the task is given
  to and its author, who may read it. `object_type` is `task`, `what`
  *Deploy to production failed*, `kind` `deploy_failed`, no `by_id`. At most
  once an hour a pull request, held through the person's quiet hours, and
  never merged. A client that does not know the reason says it as *new
  activity*.
- `signed_in` — a sign-in on a device this person had not signed in from
  (`x-device-key` above; `docs/specs/new-sign-in.md`). One note in each
  workspace of the person's other live sessions — all but the sign-in's
  own and those that proved its key;
  `object_type` is `actor` and `object_id` the person themselves, `kind`
  `signed_in`, no `by_id`, and `what` the device, the country and nothing
  else — *Chrome on Mac · France*, in fixed words whatever the browser
  wrote (`deviceName`, `placeName` in `server/src/newSignIn.ts`); the
  country only from Cloudflare's own header on a request proven to come
  through it, never a city. The sign-in never sees it: not listed,
  counted or put back to unread by a session that is that sign-in, its
  line or proved its key (`auth_own_sign_ins`). Marked read
  (`POST /api/inbox/read`, by id or all) from any session but one that
  descends from that sign-in, or from a later sign-in whose key nobody had
  known when it was told (`sign_in_notice.known_keys`) — a keyless
  sign-in after it among them; a token marks none
  (`auth_sign_ins_kept`). `GET /api/inbox` says `may_read: false` on such
  a note, so a client does not clear on the screen what the server keeps.
  Sent at once, through quiet hours,
  and pushed even once read, to the devices taken when it was written —
  copied (`sign_in_push`, gone once pushed, or after a day), so ending
  sessions after it does not take them away; not the phone or Mac that
  signed in. The push opens
  `/:ws/account`. At most ten sign-ins an hour a person are told,
  counting only those whose note reached a workspace. A mail goes too —
  security mail, whatever the day's email (`email_digest`) says — to a
  person whose account is over an hour old, at most three an hour and ten
  a day; it says the device, the place and the time, and links to
  Account. A client that does not know the reason says it as *new
  activity*.
- `calendar_link_made`, `calendar_link_stopped` — the person's own
  calendar link was made (or replaced), or stopped by itself: ninety days
  unread, or signing out of every device. In the workspace the link is in; `object_type` `actor` and
  `object_id` the person, no `by_id`; `kind` `made`, `unread` or
  `signed_out`; `what` the line in the person's language, which a client
  shows as it is. Not for a link the person turned off themselves. Pushed
  like any note, opening `/:ws/settings/calendar`; a security letter goes
  too, whatever `email_digest` says, at most three an hour a person,
  never with the address in it. A client that does not know the reason
  says it as *new activity*.

Each is listed and counted: `unread` carries `mentioned`, `assigned`,
`subscribed`, `joined`, `posted`, `replied`, `due`, `added`, `shared`, `reminder`,
`unblocked`, `asked`, `unsent`, `deploy_failed`, `signed_in`,
`calendar_link_made` and `calendar_link_stopped`. A client
adds up what it is given rather than the keys it knows.

**`what`** on a notification says what happened, in the product's words:
*Bruno moved it to Done*, *Ada set the due date to 31 Oct*, *Dev gave it to
Chiara*, *Mia commented*, *Due tomorrow*. Never what anybody wrote — a push
shows it on a lock screen. It may be null on notes written before it.

**Who watches.** Being given a task subscribes you to it (`follow_for`, a
definer function, because a subscription is its owner's row). The people
watching a task are told when it moves, is finished or reopened, changes
hands, changes date, or is written on — not when it is renamed, labelled,
reprioritised or reordered, and never by a save that changed nothing.
Somebody named in a description is told once, when the name is added.

**Waiting and merging.** A `subscribed` note waits thirty seconds and a
`replied` one ten; anything else about the same thing for the same person in
that time replaces its `what` rather than adding a row. Notes are written
through `notify_once(id, workspace, actor, reason, type, object, what,
deliver_after, merge)`.

**`@everyone`** — a mention node with `id: "everyone"` in a room's message
names every member of the room (`room_people`).

**The day's email.** `email_digest` (default `true`) sends one email a day
with what has been unread four hours, between eight and twenty in the
person's zone and outside quiet hours, at most ten items and a count of the
rest, grouped by workspace. `notification.emailed_at` marks what a digest
has told; `app_user.last_digest_at` keeps it to one a day. `digest_due()`
and `digest_claim(actor)` are definer functions the worker calls.

**A mention** is either `@` followed by an actor id anywhere in a body's text,
or a node `{ "type": "mention", "attrs": { "id": "<actor id>", "label":
"<name>" } }` inline in a paragraph — the shape the web's chat line writes
when somebody picks a name after @. `label` is the name at the time and is
only for drawing; the id decides who is told. A client that cannot draw the
node shows `@label`.

Who a mention tells. In a task, an announcement or a file — its body or a
comment on it — only somebody who may read that thing, asked of the
database as them: `may_read(actor, kind, id)` (migration 188), a definer
function that evaluates the read policies' own `visible_projects()` and,
for a file sent in a room, `visible_conversations()`, with the reader set
to the person named. Somebody removed from the project or the workspace,
invited and not joined, or from another workspace is not written a note.
Nor is somebody who already has an unread `mentioned` note about the same
thing (`already_named`, 188): a name taken out and put back is not a second
mention. `PATCH` of a task's body, and of a comment, tells only the names
the edit added. `@everyone` names a room's people and means nothing
anywhere else. `docs/specs/task-mentions.md`.

**A push is a copy of a notification that already exists.** The row is in the
inbox whether or not any device was subscribed, whether or not the push
arrived, and whether or not the person has ever granted permission — so
`notification.delivered_at` means the sending was attempted and is done with,
not that a screen lit up somewhere. A push service accepting a message is the
last thing anybody can observe.

Those two columns have been here since `004_notifications.sql`, whose own
comment says "delivery is about push and email", and nothing ever set them:
the queue filled from the day it was made. `pnpm worker` drains it now,
beside the webhooks, for the same reason — it is a queue, and without the
process it looks like a working feature.

The payload carries the title of the thing and its address, not the body of
what anybody said: it is encrypted end to end, so the push service cannot
read it, but a lock screen is read by whoever holds the phone. VAPID keys are
made with `pnpm --filter @tracker/server vapid` and kept; without them the
product runs and the switch in Settings says there is nothing to turn on.

**A push key of its own** (migration 305). On your own server with
no `VAPID_PUBLIC_KEY` or `VAPID_PRIVATE_KEY` in the environment, the first
start makes a P-256 pair and keeps it in `instance_push_key`: one row, the
public key (base64url, as `GET /api/push` answers it) and the private key
**sealed** (`private_key_enc` — the `vapid` sealing of `auth/seal.ts`, under
`ENCRYPTION_KEY` when it is set, moved by `reseal`). Row-level security on,
nothing granted: read only through `instance_push_key_kept()` and written
only through `instance_push_key_keep(public, sealed)`, which inserts only if
there is no row and answers the row that is there — so it is made once and
never replaced. Both are granted to `tracker_app` alone (the worker process
reads through the application's connection) and answer nothing on the
service, which keeps its keys in the environment.
`instance_setting.push_public_key` is the public key the serving app signs
with, written on its every start by `instance_push_app_key_said` (table
owner only) and read by the worker through `instance_push_app_key()`, which
logs loudly when its own differs. With `VAPID_SUBJECT` unset the subject is
the origin of `APP_URL` when it is `https:`; only otherwise is it `mailto:`
the address mail is sent from, never a person's own. Keys in the
environment win and the kept pair is then neither made nor read. No
endpoint changes.

The Apple apps register a device with `{ "apns": { "token": "<hex>",
"sandbox": true }, "said": "Tuff on iPhone" }`: the token the system handed
over and which of Apple's two services gave it — a build from Xcode the
sandbox, TestFlight and the App Store production. The server builds the
address it posts to from them; an app never sends one. Each device is
`{ id, kind, said, created_at, last_used_at }`, `kind` `web` or `apns`.
Without `APNS_KEY`, `APNS_KEY_ID`, `APNS_TEAM_ID` and `APNS_TOPIC` the
answer says `apns: false` and registering one is `503`. The payload is
`aps.alert` (title and line), `aps.badge` (the same sum as a browser's),
`aps.thread-id` (the thing it is about) and `url`, the web's address —
and `join`, an event's link, on the reminder that it starts.

A read — `POST /api/conversations/:id/read`, `POST /api/inbox/read` —
marks the reader's phones in that workspace (`push_subscription.recount_at`),
and the worker tells each one its number with a push of `{ aps: { badge } }`
alone: nothing shown, no sound, tried once (`apns-expiration: 0`). Once for
however many reads there were since its last pass, and not at all when the
number is the one the phone was last told (`told_unread`). Migration 135.

Registering takes the device from whoever had it: the endpoint, or the
token, is the device, and whoever presents it now holds it.

A device is written to only while it is signed in. A row is registered
under the device of the session that registered it (`x-device`), and is
sent nothing once that person has no live session on that device — one
not ended, not run out and not revoked, or revoked less than a minute ago,
because a refresh spends one session before it writes the next — and the
worker's clear-out deletes it (`push_sweep`, migrations 186 and 187).
Another person's session on a device of the same name keeps nothing alive.
An app (`apns`, `fcm`) registering from a session with no device is `400
no_device`. The one exception is a browser registered before migration 139,
whose row has no device: it is written to as before, and goes when the
browser signs out or its push service says it is gone. An app signing out
takes its row off with `DELETE /api/push/:id` first, while it still has the
session to; ending the session takes it anyway (migration 139).

Autolinks are made in both directions at the moment the body is written, not
by a later pass — a backlink built afterwards is missing exactly when somebody
looks for it.

**An event names what it happened to, and what was done.** `GET /api/activity`
carries `object_title` and `object_number` beside the id, joined in the same
query —
"somebody moved a task" is a record that cannot say which task, which is the
entire question. The join runs under the same row-level security as
everything else, so a name from a project the reader is not on is not
withheld by a screen; it is not there.

It also carries `meta`, which is what the change was: `moved_to` and
`moved_from` for a task that went somewhere, `given_to` or `taken_off`, `due`,
`renamed` and `was`, the `tools` a project now has (the Calendar among
them as `calendar`), its new `tool_order`, its `home` turned on or off. **Names as they were at
the time**, written where the change is made — the log is immutable and read
months later, and a list renamed since would turn an entry into a blank.

**`?object=` is one thing's own history**, which is the question somebody has
with a task open: why is this one like this. The task screen draws five of
these under the facts and sends the rest to the project's feed. Indexed —
`activity_by_object`, partial on `object_id is not null`, because an event
about a project has no object and those are most of what a busy workspace
writes.

The project's feed is a page of its own rather than a list at the foot of
Announcements:

### Cross-actor reads go through security definer functions

Three things here need to read rows belonging to **somebody else**: their
notification preferences, their quiet hours, and who is subscribed to an
object. Two more need to reach rows that row-level security hides from
*everybody* — a deleted project, and the read mark on a channel you belong to
only through its project. `deleted_projects`, `restore_project`, `purge_project` and
`mark_read` are the same instrument pointed at that: the policy stays
absolute and the three places that must step around it are named, granted and
scoped to one workspace.

**Each says `set search_path = public, pg_temp`**, `pg_temp` last
(migrations 297 and 298; 500 put it back on `auth_context` after 497 made the function again without it). A path that does not name `pg_temp`
reads it *first*: a temporary table of the application's own called
`membership` was what a definer function read, and a deletion's dry run
listed another company's workspace. `create or replace` takes whatever the
new text says, so a function written again without it loses it;
`definer-search-path.test.ts` fails on any definer function in `public`
whose path does not end in `pg_temp`.

**And the application makes no tables** (migration 298). With `public`
first, a table the application could create *in* `public` stood in just
the same — a `public.orphan` holding seven ids made the clear-out delete
seven people — and so could an overload it planted, such as
`public.can_see_conversation(text)` answering true, which a parameter sent
untyped resolves to. PUBLIC has neither CREATE on schema `public` nor TEMP
on the database; `tracker_app`, `tracker_worker` and `tracker_auth`
(migration 308) are granted CONNECT by name, and the tables' owner, who runs the definers, keeps TEMP. The two
definers that make temporary tables (`purge_orphan_actors`,
`account_deletion`) name them `pg_temp.orphan` and `pg_temp.owned`
everywhere, and the tables they reach through `format` as `public.%I`. A
definer function that needs a temporary table names it so.

**Getting in is written by definers** (migration 306). The
application role updates six columns of `app_user` and inserts no row:
`notify_chat`, `email_digest`, `quiet_from`, `quiet_to` and `timezone`
(`PATCH /api/inbox/settings`) and `language` (`PATCH /api/me`), each a
person's own, as themselves (`u_update`). The password, the second factor
(`totp_*`), the address and its confirmation (`email`,
`email_verified_at`, `email_by_hand`) and every other column are written
only by definer functions. Before 306 the application held INSERT and
UPDATE on the whole table and `u_write` let an insert through with no
actor, so one plain `update` set anybody's password hash. `u_write` is
gone; the worker's role and PUBLIC hold nothing on the table; provider
identities (`auth_identity`), tickets and recovery codes were never the
application's to write directly. A setting added to `app_user` is
granted by name, as its read is; anything about getting in gets a
definer function. A zone the database does not know is refused by a
trigger on insert and on change (`22023`), whoever writes it.

**Getting in is the sign-in role's** (migrations 308 and 311). Those definers trusted the actor id they were
handed, and `current_actor()` is `current_setting('app.actor_id')`, which
the application role sets for itself, so SQL run as `tracker_app` — an
injection, a bug — could call them on anybody. They are a role's own:
`tracker_auth`, which only the sign-in code connects as (`asAuth`,
`asAuthActor`, `asAuthEverywhere` and `authSql` in `server/src/db.ts`, on
a pool of their own). The role is a member of `tracker_app`, inheriting,
so a sign-in transaction reads and writes everything else under the same
policies (each is `to public` or `to tracker_app`, and a member passes
both); it owns nothing and bypasses nothing (`rlsGuard.ts` asks at
start). Its connection string is `DATABASE_URL_AUTH`, or, unset, made
from `DATABASE_URL_APP` — the user `tracker_auth` and a password derived
from the application's (`server/src/db/authUrl.ts`) — and the migrating
start gives the role that password, as a SCRAM verifier, so an upgrade
needs no new variable. In production a server with neither, whose
application is not the owner, says so loudly at start while the
application still holds the sign-in rights, and refuses to start from
311's deploy on.

**In two deploys.** 308 makes the role and grants it every definer and
table right below, taking nothing from `tracker_app`, so a container
still running the code from before it signs people in as it did. 311,
shipped in the deploy after, takes the same rights from `tracker_app`:
from then on the application role may not execute any of them, whatever
actor it sets, an operator's or a server owner's included.

**The sign-in role's definers.** `accept_invite`, `agent_end_tokens`,
`agent_oauth_end`, `agent_run_trial_token` (475), `agent_set_read_only` (384), `api_token_set_read_only` (384), `auth_app_start_client` (345), `auth_app_start_once`, `auth_calendar_links_end` (495), `auth_change_password`,
`auth_claim_email`, `auth_confirm_email`, `auth_confirm_if_invited`,
`auth_device_remember` (476), `auth_email_cancel`, `auth_email_confirm`, `auth_email_ticket`,
`auth_email_ticket_peek`, `auth_email_weak` (321), `auth_end_session`, `auth_hold_account`, `auth_identity_forget`,
`auth_identity_link`, `auth_identity_remove`, `auth_invite_delivered`,
`auth_lookup_user`, `auth_membership_answer`, `auth_new_sign_in` (476),
`auth_not_put_out_since`, `auth_password_hash`, `auth_recovery_replace`, `auth_recovery_spend`,
`auth_refresh_again`, `auth_revoke_others`, `auth_revoke_session`, `auth_set_password`,
`auth_session_carry` (476), `auth_session_host` (325), `auth_spend_refresh`, `auth_ticket_binding`, `auth_ticket_make`,
`auth_ticket_make_bound`, `auth_ticket_peek`, `auth_ticket_recent`,
`auth_ticket_spend`, `auth_ticket_start`, `auth_ticket_started`,
`auth_totp_begin`, `auth_totp_disable`, `auth_totp_enable`,
`auth_totp_secret`, `auth_totp_secret_for`, `auth_totp_spend`,
`calendar_feed_make` (495), `delete_my_account`, `digest_off`, `github_person_retoken`,
`github_person_token`, `host_code_ask` (328), `host_code_live` (327), `host_code_live_for` (328), `host_code_make`, `host_code_spend`, `host_code_try` (325; 328 with an invitation), `auth_invite_bind` (328), `instance_add_owner`, `instance_mail_clear`,
`instance_mail_write`, `instance_remove_owner`, `instance_setup_owner`,
`nowhere_session_end`, `oauth_agent_link`, `oauth_code_make`,
`oauth_code_take`, `oauth_refresh_take`, `oauth_token_bind`,
`operator_delete_account`, `register_owner`.

That is every definer that writes a password, an address, a second
factor, a provider's identity, a ticket or a recovery code; that hands
back what a way in is made of (a password's hash, a factor's sealed
secret); that makes, trades, widens or ends a session, an OAuth code or a token, or makes a calendar link (495);
that deletes an account; that confirms or ends a membership the person
was given before their address was proved (315); a person's GitHub token by request
(`github_person_retoken` is the worker's too, as it was); and the server's
mail and its owners on your own server — a way in too, since the mail
carries every reset link and an owner may name another.
`server/test/auth-role.test.ts` holds the list against the catalogue and
against this paragraph; `auth-role-refused.test.ts`, once 311 is applied,
runs every one as the application role, with the actor set to nobody, to
the account and to an operator: each is refused (`42501`), which is
asked before the function runs, so no actor setting gets past it. Beside them, INSERT on `refresh_session` and `api_token`,
UPDATE of `api_token.revoked_at`, and INSERT, UPDATE and DELETE on
`github_person` are granted to `tracker_auth` by 308 and taken from
`tracker_app` by 311, which makes the insert policies `sess_write` and
`tok_write` the sign-in role's, still asking that the row is for the
actor of the transaction. The application keeps reading them as before,
and `auth_lookup_api_token` — every request with a token asks it, with
the token's hash — still stamps when a token was last used. A new
definer about getting in is granted to `tracker_auth` alone and named
here.

**Still not a boundary against SQL run as the application:** anything
but getting in. `current_actor()` is the application's to set, so such SQL
reads and writes as anybody whatever row-level security lets that person
do — the rest of what `is_operator()` and `is_instance_owner()` gate
included (opening sign-up, a board, a gift) — and the application still
inserts and updates `push_subscription` (a device planted on somebody
hears what that SQL could read anyway).

Before it, 306 narrowed what was cheapest to narrow. `api_token` is
updated only to revoke it: UPDATE is `revoked_at` alone (it was every
column, `actor_id` and `token_hash` among them) — granted to the
sign-in role by 308, and the sign-in role's alone once 311 takes it from
the application — and a trigger keeps a revoked token revoked.
`refresh_session`'s insert policy `sess_write` asks
`actor_id = current_actor()` (it was `with check (true)`), and sessions
are inserted as the person signing in. 308 grants the sign-in role
INSERT on `api_token` and `refresh_session` and the writes on
`github_person`, and 311 takes them from the application, with SELECT on
`github_person`'s sealed `token_enc` and `refresh_enc` (it reads who is
linked, by `github_id`, `login` and `avatar_url`); INSERT and UPDATE on
`push_subscription` stay the application's, above.

**And the webhook table's policies keep to the workspace's own webhooks**
(`agent_id is null` in `wh_read`, `wh_write` and `wh_update`, migration
296): an agent's webhook is read and written only through the definer
functions that ask who manages the agent.

**Each is granted to the role that calls it, by name** (migration 227).
PUBLIC runs no definer function; `tracker_app` runs the ones a request
calls, `tracker_worker` the worker's (migration 153), `tracker_auth` the
ones about getting in (migration 308, above), and the purges —
`purge_workspace`, `purge_workspaces_like`, `purge_orphan_actors` — are the
owner's alone, reached by the worker through its own clear-out. A function
a migration makes is nobody's until it is granted (`alter default
privileges`). And the application role inserts a membership only as
somebody already in the workspace, adding a plain member under their own
name (`invited_by`) — what an import does (migration 228); every other
membership is made by a definer function.

The harness needs it too, and learned it the expensive way.
`purge_workspaces_like(patterns)` exists because the sweep that clears
throwaway workspaces was reading `workspace` directly with no actor set — and
`workspace` is readable only by its members, so it found nothing, reported
success and cleared nothing for weeks while the database grew to two and a
half thousand of them. Nothing failed; the test suite just got slower by a
hair a run. The function takes slug patterns and nothing else, so the most it
can be persuaded to remove is a workspace whose slug was made to look like a
throwaway one, and the sweep calls it as the tables' owner. All three tables are readable only by the actor they belong to, so a
plain query as the person doing the thing returns emptiness — and emptiness
reads as "nobody is watching" or "send it immediately" rather than as an
error.

Nothing fails. That is what makes it worth naming: the subscribed half of the
inbox could never have fired in production, and the chat switch and quiet
hours did nothing at all, with no symptom other than silence. `notify_prefs`
and `subscribers` exist for exactly this, and the latter returns only actors
who are members of the workspace so it cannot be used to discover who exists
elsewhere.

### Row-level security is written as set membership, not per row

The natural way to write these policies is a function taking the row —
`can_read_object(workspace_id, project_id)`. Postgres then
has to call it once per row, and each call runs two subqueries. Against the
load table that turned a 20 ms index scan into **1.2 s** for overdue
work and **4.2 s** for search. The indexes were never the problem: the plan
showed them in use, with the whole cost in the filter above.

Written as `project_id in (select visible_projects())`, the sets are computed
once per query as hashed InitPlans and the check becomes a lookup. Same rule,
same answers, evaluated once instead of thousands of times.

| Screen asks | Before | After |
| --- | --- | --- |
| project screen: first page of tasks | 93.7 ms | 4.6 ms |
| board: one column | 112.7 ms | 4.7 ms |
| chat: newest page of a million | 35.3 ms | 26.0 ms |
| overview: overdue across every project | 1209.4 ms | 5.6 ms |
| search: a word across everything | 4241.0 ms | 11.4 ms |

`pnpm load` builds that table — 10 000 tasks, a million messages, 500
projects, 1 000 members — and fails if any screen is outside 200 ms. None of
this is visible on demo data: with fifty tasks the per-row call is free, which
is why the load table is in the design rather than in a later phase.

Search is `ilike` over pg_trgm GIN indexes — on titles, and on `said`, the
words drawn out of each body by the database (migration 098), which never
leaves it in an answer. The endpoint's shape does not depend on that, so a
real engine can replace it without the contract moving.

| search, against the load table | |
| --- | --- |
| a word in ten thousand titles and descriptions | 53.7 ms |
| a task by its handle | 24.4 ms |

### A child read by its parent is indexed; a foreign key is not

`message.parent_id` references `message(id)` and had nothing behind it. That
is the read behind **opening a thread**, walked constantly, and it was a
sequential scan of the whole table every time. It surfaced from the other
end — clearing the load workspace ran for hours, because deleting one message
scanned a million rows to check that nothing pointed at it.

The same shape was missing on `task.parent_id` (a task's parts),
`conversation.project_id` (a project's channels), `task_list.project_id` and
`time_entry.project_id`. All of them are read every time the parent is
opened.

`message_by_parent` is the one index here with no `where deleted_at is null`,
and that is deliberate: a partial index cannot answer a referential integrity
check, because that check carries no predicate the planner can match the
index against. Written partial first, it looked present and did nothing —
deleting 5 000 rows still took minutes. Unconditional, 50 000 take under
three seconds.

This is not an index on every foreign key. Most of the foreign keys here have
no query behind them, and an index nobody reads is a write nobody asked for.

## Overview, hours and templates

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/overview` | Reports. `reports.read`: the owner always; anybody else as `may_see_reports` says, or else as their Members answer does (`may_see_members`, or else `who_sees_members`); never an agent, never a token made for some projects (`403`). Open work only: tasks, not steps (a step counts in its task), not finished, not in the bin, in a project not archived, in the bin or the sample. Read as the reader, so a project they are not on counts nowhere. Days are the reader's (their zone); their week is Monday to Sunday. `?view=` → `Report`. **dashboard** (the default): `{ view, dashboard: { today, week_ends, numbers: { open, overdue, oldest_overdue_days, this_week, this_week_unassigned, unassigned, unassigned_dated, done, done_before }, people: [{ actor_id, name, agent, open, overdue, this_week, later, undated }], unassigned: { open, overdue, this_week, later, undated }, weeks: [{ from, to, done, added }], started_on, projects: [{ id, name, key, total, done, late }], days: [{ day, count, tasks: [{ id, number, title, project_id }] }] } }` — overdue is due before today, this week due today to `week_ends`, later after it; `people` is everybody joined but a client (`membership.client`), the most pressing first — overdue and this week added up — then the most open work, an agent only while it holds open work, a task on two people counted for each; `weeks` are the eight seven-day spans ending today, oldest first, `done` finished in them and `added` made in them and still there (`numbers.done` and `done_before` are the last two); `started_on` the reader's day the first counted task was made, null with none — the screen draws the weeks from the one it is in; `projects` the active ones with a task, `total` every task finished or not, `late` open and overdue, the most late first; `days` today and the 13 after it, `count` every deadline that day and `tasks` the first eight of them by project and number. **Lists**, each counting what its number counts: `open`, `overdue`, `week`, `later`, `undated`, `upcoming` (due today or later), `unassigned` (nobody on it), `done` (finished in the last seven days) and `day` (`?on=YYYY-MM-DD`, open and due that day — a column of the next two weeks): `{ view, tasks: [{ id, number, title, due_on, project_id, project_name, project_key, assignee_ids, icon, color, may_assign }], project_people: [{ project_id, actor_ids }], next_cursor }`, by due day and then id, the undated last; `may_assign` whether the reader may give the task to somebody (editing it, as `PATCH /tasks/:id` decides), `project_people` who each project on the page may give its tasks to — its people who joined, and the owner — so Reports' queue lights only the rows a task can be dropped on (the drop is the task's own `PATCH`); `done` by the day it was finished, newest first, each with `done_on`. `?limit=` (100, at most 500), `?cursor=` `<day>_<id>` (`infinity` for undated); `?who=<actor>` or `?who=nobody` narrows any list but `unassigned` to one person's or nobody's. `?q=` narrows any list to the tasks whose title or handle (`KEY-12`) holds those words, in any case, `%` and `_` taken as themselves, trimmed, an empty one none, at most 200 characters; `?project=<id>` to one project's, a project the reader is not on having none — the queue's search and project menu. **load**: `{ view, load: [{ actor_id, open, overdue }] }`, the open work on everybody still in the workspace who has any, counted as the workload counts it and only from what the reader sees — the assign menu says it beside each name. A view that is not one, `who`, `cursor` or `on` on `load`, `day` without `on` or `on` with any other view or not a day, (`people`, the first version's, is gone), `who` on the dashboard or unassigned or neither an id nor `nobody`, a cursor on the dashboard or malformed, `q` or `project` on the dashboard or `load`, `q` over 200 characters or `project` not an id: `400 invalid` |
| GET POST | `/api/time` | own hours, or anybody's with `time.any`. `GET` without `?project=` answers everybody's hours in every visible project only with `members.read`, and otherwise the asker's own . `GET` takes `?from=` and `?to=`, days (`YYYY-MM-DD`), both counted and either left out for an open end, compared with the day each entry was for (`spent_on`); a day that is not one, or `from` after `to`, `400 invalid`. Without them it answers every day, as it always did |
| GET | `/api/time/entries` | one project's time log. `?project=` (required), `?from=`/`?to=` as `/api/time`, `?who=` an actor's entries only, `?limit=` (100, at most 500), `?cursor=`. `time.read` on the project (granted as `time.own` is, and to a read-only connection), which reads everybody's entries there, as a task's read does (`403`); a project not in the asker's sight `404`. → `TimeLogPage` — `{ entries, next_cursor }`, newest day first and then by id, cursor `<day>_<id>`; each entry `{ id, actor_id, actor_name, minutes, spent_on, note, task_id, task_number, task_title }` — `task_id` null for an hour on the project itself, `task_title` and `task_number` null for a task in the bin or out of sight. The first page (no `cursor`) also carries `people`, `[{ actor_id, actor_name, minutes }]` summed over the whole stretch whatever `who` says, the most first, and `minutes`, the stretch's total. Anything malformed `400 invalid` |
| PATCH | `/api/time/:id` | your own, or anybody's with `time.any` (`403`); `404` for one removed or not the asker's to see. `{ minutes?, spent_on?, note? }` — minutes 1–1440, a `YYYY-MM-DD` day, a note up to 1000 (empty or `null` takes it off) → `{ ok }`. Logs `time.edit` on what it was spent on, `meta: { minutes, was_minutes?, spent_on?, was_spent_on?, noted? }` — only what changed beside `minutes`, and nothing when nothing did. The time spec |
| DELETE | `/api/time/:id` | your own, or anybody's with `time.any`; never through a token (`403`) |
| POST | `/api/tasks/:id/spend` | `spend.record` on the task's project — granted as `time.own` is, and to a read-only connection too; `{ client, tokens, cost_usd?, model?, session? }` — the caller's own AI spend on the task; `201 { id }`. `tokens` a whole number up to 1,000,000,000 and `cost_usd` up to 10,000, one line (`SpendReport`; more is `400`, as the database's `task_spend_plausible` refuses, migration 402); a `session` starting `run:` is `400` — those were a runner's lines' keys. With `session`, replaces the caller's line for the same client and session on that task; never a runner's line, which is keyed by `task_spend.run_id` and has no session. Counted by the project's AI budget whoever sent it, a read-only connection included |
| GET | `/api/spend` | `{ spend: [{ project_id, project_name, actor_id, actor_name, client, tokens, cost_usd }] }` summed by project, person and client; `?project=` for one, and without it only the asker's own unless `members.read` — as `/api/time` |
| DELETE | `/api/spend/:id` | your own, or anybody's with `time.any`; never through a token (`403`) |
| GET | `/api/projects/:id/ai-budget` | the project's monthly AI budget. `time.read` there (`403`); `404` for a project the caller cannot see. → `AiBudget` — `{ budget: { tokens, cost_usd } \| null, month, spent: { tokens, cost_usd }, used, reached, by_actor: [{ actor_id, name, agent, connector_name, tokens, cost_usd }], by_client: [{ client, tokens, cost_usd }], can_change }`. `budget` null when there is none (every project until somebody sets one); `month` `YYYY-MM`, counted from its first day in UTC over the project's spend lines by `created_at`, a removed line not counted; `used` the larger of tokens and dollars spent over their limits, 1 at the limit, null with no budget; `reached` at or past 1; `connector_name` who connected an agent; `can_change` whether the reader holds `project.budget` |
| PUT | `/api/projects/:id/ai-budget` | `project.budget` — the owner, or `manage` there; never an agent, never through a token (`403`). `{ tokens, cost_usd }`, each a positive number or `null`, both `null` to take the budget off; `cost_usd` kept to the cent (`400` otherwise) → `{ ok }`. Kept in `project_ai_budget` (migration 385), written only by `ai_budget_set`, which asks on the row what `can()` asked (`manages_project`, and not through a tool). A line already crossed at the new figures is marked said for the month, so nobody is told about what they just set; one no longer crossed is unmarked. Logs `project.ai_budget` with `{ tokens, cost_usd }`. **What it does:** after each spend line on the project — `POST /api/tasks/:id/spend` and a runner's finish — `ai_budget_cross` says whether this month's spend has just crossed 80% or 100%, once a month each (locked on the row), and the owner and whoever holds `manage` there (people, not agents: `ai_budget_told`, which answers only for a project the caller can see, migration 402) get an `asked` note on the project of kind `ai_budget_warned` or `ai_budget_reached`, held by quiet hours. At 100% a runner takes no queued run on the project (`ai_budget_spent` in the claim), and those runs say `held: "budget"` in `RunRow` until the budget is raised or the month turns; a run already going finishes. A webhook's or MCP agent's wakes are not held: Tuff starts nothing there |
| POST | `/api/projects/:id/copy` | a template is a snapshot of a project; `project.create`. Through a token, five copies an hour a token, then `429 rate_limited` with `Retry-After` |
| POST | `/api/checkins/run` | what a timer calls; idempotent per day |

**One endpoint, one screen.** The dashboard and every list behind it ask the
same rows, in one request for the page and one for each list — four endpoints
would have become four screens, and the design is explicit that they are one.
The screen is Reports, at `/:ws/reports`.

Overdue means late **and still open**. Something finished late is history, not
a problem, and counting it is how a dashboard becomes something nobody looks
at. Unassigned is the work nobody has picked up, which is the thing that
quietly does not happen.

The whole screen is behind `reports.read`, a right of its own since 14
December 2026. Its default is the person's answer about the Members screen
— how much is on each colleague is what that screen shows one person at a
time, and an owner who keeps it from somebody keeps this too — and the
owner's word about one person, `may_see_reports`, wins over it either way. It reaches only the
projects the caller is on: Reports are a sum of what you can already open,
never a window past it.

A member logs their own hours; logging somebody else's needs `time.any`,
because it is a claim about what another person did.

**Hours go on a task as well as on a project.** `POST /api/time` has always
taken `object_type: 'task'` with an `object_id`, and nothing read it back, so
the columns held rows nobody could see — the most expensive shape a feature
takes, because it reads as done. `GET /api/tasks/:id` now carries `time`: the
entries on that task, each `{ id, actor_id, actor_name, minutes, spent_on,
note }`, oldest first. Its own, never its subtasks' summed in. Every entry
still carries its project, so `GET /api/time` reports the same hours without
a second table or a roll-up.

The ceiling is a day: twenty-five hours on one Tuesday is a slip every time.
The web picks a duration from a menu in quarter-hour steps rather than taking
a typed one, but that is the screen's answer and the endpoint takes any
positive number of minutes up to the day — a client with a stopwatch in it
should send what the stopwatch says.

An entry cannot be edited, only removed and rewritten: a five-minute row
turned into eight hours is a claim about somebody's day changed with nothing
to show for it, and two lines in the feed are what a record of hours is for.
`DELETE` is soft, like everything else, and answers `404` rather than `403`
for a row in a project the caller is not on.

**AI spend sits beside the hours**, migration
198. Tuff cannot see tokens, so the client that spent them sends them: a
`task_spend` row is `{ actor, client, model?, tokens, cost_usd?, session? }`
on one task. `client` is what spent them as a person reads it (`Claude
Code`, `Cursor`, up to 60 characters), `tokens` everything read and written
including cache reads (a whole number), `cost_usd` US dollars to the
millionth or absent when the client does not know, `model` its id. Always
the caller's own: there is no `actor_id` to send. A report with a
`session` (the client's own id for the run, up to 200 characters) replaces
the caller's earlier line for that task, client and session, so a hook can
send the running total after every reply; without one each report is a new
line. Nothing is written to the feed. `GET /api/tasks/:id` carries `spend`:
each `{ id, actor_id, actor_name, client, model, tokens, cost_usd,
created_at, updated_at }`, oldest first, its own and never its subtasks'.
The table cascades from its task and project and is cleared with the
workspace and the account like every other row. The database holds a line
to its writer as the API does (migration 456): a line is inserted only as
the person or agent writing, with `run_id` empty or naming the writer's
own run on that task (`spend_run_is_mine`); a line keeps whose it is,
its task, project, client, session and run, and only its writer changes
its numbers. A line is taken back only as `DELETE /api/spend/:id` takes
it — its writer in person and not an agent, or whoever runs the project
(the owner, `manage`), never through a tool — and never put back.

A template is a snapshot of a real project, not a separate kind of thing — a
template built from nothing is a form, and nobody fills in a form to start.
Dates are copied as **offsets from the earliest one**, so a plan copied to
start today does not arrive already overdue.

A recurring check-in is a post with a schedule, not a fifth entity. The run
endpoint is what a timer calls, and running it twice in a day produces one
post: the guard is a query, not a lock.

## The worker

`pnpm worker` is a second process, and the product is not correct without it:

- **It drains the webhook queue.** Until it existed, `deliverDue` was reachable
  only from an endpoint somebody had to POST to — so the queue filled, the
  retries were written, the signing was correct, and **nothing ever
  delivered**. Nothing threw. The deliveries simply sat there.
- **It runs the clear-out**, hourly, on rows soft-deleted longer than
  `PURGE_AFTER_DAYS` (30 by default). What it passes over — a project that
  could not go — it says as a database warning, which the worker prints
  as `worker: purge: …`; rows something live still names are a
  notice, said every hour and not printed.
- **It removes the bytes of what is gone.** A file's row, deleted by
  anything, queues its keys in `storage_orphan` (a trigger, so nothing that
  deletes a file can forget); the same pass takes up to 200 from
  `storage_orphans(n)`, removes them from storage and marks them with
  `storage_orphans_gone(keys)`. A key some row still names is taken off the
  queue and kept — checked in one pass, every named key against the queue,
  not the four tables read again for each key (migration 251). Before this, a file cleared out of the database stayed in
  the bucket for ever.
- **It sends the reminders people set for themselves**, every twenty
  seconds — `claim_task_reminders`, above under "Remind me".
- **It clears OAuth clients nobody used**, in the hourly pass:
  `oauth_clients_clear()` deletes a client registered more than seven
  days ago that no code, token or agent's grant names. Rows nobody owns —
  a client is no workspace's — so nobody is asked; one that comes back
  registers again (migration 295).

All of them are idempotent: run two workers and the second finds nothing to do
rather than doing it again. Each loop waits *between* runs rather than on a
fixed interval, so a slow run cannot overlap the next one.

## Webhooks and MCP

| Method | Path | Action |
| --- | --- | --- |
| GET POST | `/api/webhooks` | `audit.read`; never through a token. Each listed with `authorization_set` — whether it sends the receiver's own key, never the key (migration 266) — and `stopped_at`, set when it was turned off because the account that made it changed hands (migration 317). `POST { url, events?, authorization? }` — `authorization` the receiver's own key, sent as `Authorization` beside the signature on every delivery: one header value, printable ASCII, no CR or LF, at most 1024 characters once trimmed (`400` otherwise), from a signed-in session alone (`403`), sealed at rest (`auth/seal.ts`, kind `webhook`) and in no answer; — `events` from `WEBHOOK_EVENTS` (`task.create`, `task.update`, `task.delete`, `task.comment`, `post.create`, `post.update`, `post.delete`, `post.comment`, `file.create`, `file.upload`, `file.update`, `file.delete`, `file.purge`, `file.comment`, `file.publish`, `file.access`, `project.create`, `project.archive`, `project.member.add`, `time.log`), anything else `400`; none is every event. **Twenty a workspace at most**, on or off, an agent's not counted: the twenty-first is `409 too_many_webhooks` (a trigger on `webhook`, asked on insert and on any change of `deleted_at`, `workspace_id` or `agent_id` that makes a row one of the twenty — migrations 294, 300) |
| PATCH | `/api/webhooks/:id` | as `GET`; `{ enabled?, events?, authorization? }` → `{ ok }` (`WebhookChanged`). Turning on one with `stopped_at` — turned off because the account that made it changed hands (migration 317) — gives it a new secret, answered once as `{ ok, secret }`, and clears the mark. `authorization` a value sets or replaces the receiver's key, `null` takes it off; as at `POST`, from a signed-in session alone. Logs `webhook.update` — `meta: { id, host, enabled, events, authorization? }`, `authorization` `"set"`, `"changed"` or `"removed"` and never the value, in the audit log's integrations (migration 265), as `/disable` does. Off, nothing is queued for it and it keeps its address, secret and events; on again is the same webhook. `404` for one deleted, an agent's, or another workspace's |
| POST | `/api/webhooks/:id/disable` | off, as `PATCH { enabled: false }`. It used to delete the webhook too, and no longer does |
| DELETE | `/api/webhooks/:id` | as `GET`; soft (`deleted_at`), its secret with it; what is still queued for it is never sent. Logs `webhook.remove` with its host |
| POST | `/api/webhooks/:id/test` | as `GET`; queues one `webhook.test` delivery for it — `data: { webhook_id, workspace_id, sent_by }` — signed and retried as every event, its answer in `last_status` → `202 { delivery_id }`; queued through `webhook_test_queue(id)` (migration 456), which asks again for the owner in person and a workspace's own webhook, standing and on; `409 off` for one turned off, `429` past ten an hour a webhook or thirty a workspace |
| POST | `/api/webhooks/deliver` | one pass of this workspace's queue |

Events fire from the same call that writes the activity feed, in the same
transaction. An event that reaches a receiver for something the feed never
recorded — or the reverse — is a disagreement nobody can debug afterwards.

Except about a room only some people are in. An event whose `object_type` is
`conversation` is queued only for a project's room open to everybody on the
project; a direct conversation, a channel of chosen people and a channel
outside every project send nothing (`queue_webhooks`). A webhook is the
owner's, and its receiver was being told the names of rooms the owner could
not open, and what was done in them.

The same for a document the project does not have: a draft, or one of
chosen people, sends nothing about itself or what is said on it until it is
published to the project — which is `file.publish` (`record()`, migration
278).

The signature covers the **timestamp, the delivery id and the body**, not the
body alone. A shared secret in a header proves somebody once knew the secret
and says nothing about when: it does not stop a captured request being sent
again an hour later, which is the failure signing exists to prevent. Receivers
should refuse anything older than five minutes and deduplicate on the delivery
id, which travels with every retry.

A pass claims what it reads — the same statement pushes each row five
minutes on and skips rows another pass holds — and sends five at a time; a
delivery tried ten times is given up. Delivered rows go after thirty days,
given-up ones thirty days after they were made, and notifications ninety
days after they were read or half a year after they were written
(`purge_queues`, hourly from the worker).

Retries back off and the queue goes **round the workspaces**. Draining it
globally oldest-first means one customer's dead endpoint fills the front of
the queue and starves everyone else — a failure that looks like "webhooks are
slow for everybody" and is caused by one of them. It said "a workspace at a
time" here for months while the worker's pass took the fifty oldest of the
whole instance; now `due_webhook_deliveries(limit, workspace, each)` takes
at most `each` (ten) of one workspace a pass and hands them back in turns —
every workspace's oldest, then every workspace's second — so a workspace
with one delivery due is among the first five sent (migration 294). The application role neither inserts nor updates a delivery:
events are queued by definers (`queue_webhooks`, `agent_hears`,
`agent_stop_work`), and `POST /api/webhooks/:id/test` queues its
delivery through `webhook_test_queue(id)`, which asks again for the
owner in person and a workspace's own webhook, standing and on, in the
session's workspace (migration 456). A delivery's webhook is always of
the delivery's own workspace:
`webhook_delivery_keeps_its_workspace` refuses any other row, on insert or
update and for every role, and `due_webhook_deliveries` and the agent's
brief written into a wake (`agent_delivery_brief`) read the webhook by
its workspace as well as its id (migration 456).

The secret is written once and never returned again: the column grant is
revoked, so reading it happens through a security definer function in the
process that signs, and nowhere else. The worker has no actor, so recording an
attempt goes the same way — a worker that appears to run and changes nothing
is worse than one that fails, because the queue looks drained and is not.

### The runner

Migrations 343 and 344. An agent reached by runner
(`agent.reach = 'runner'`) is never sent `agent.assigned` or
`agent.mentioned`: where its webhook would have been, `agent_hears` queues
an **`agent_run`** with the same fields, after every gate that decides
whether an agent is woken (whom it takes work from, the chain at three, the
hourly caps, nothing from GitHub, an import, a board or a feedback page,
nothing on Duo). A second wake on the same thing while its run is queued is
folded into it (one queued run an agent a thing, `agent_run_one_queued`);
one while a run is running is queued behind it and taken when that one
ends. At most thirty runs are queued an hour for one agent and twenty
wait at once, counted one at a time per agent under an advisory lock: past
either nothing is queued, and nobody is told, as past a routine's thirty
(migration 344). Nothing is queued for an agent stopped
(`agent.stopped_at`); stopping one ends what was queued or running for it
as `failed`, `disconnected`, and its token is no runner's.

A run is a service record, not a fifth entity: `{ agent, object_type
(task | conversation | post | file), object_id, project_id, reason
(assigned | mentioned | answered | self), via (runner | hooks), by, chain, handle, title, path, state
(queued → running → done | failed | stopped, forward only), queued_at, started_at,
finished_at, machine, cli (a word of `RUNNER_CLIS`; the agent's CLI when it was taken — migration 348), cli_version, session_id, model,
tokens_input, tokens_output, tokens_cache_read, tokens_cache_write,
cost_usd, error_code, stopped_by, stop_asked_at, listening, why }` — `listening` what the last hello said: whether its CLI takes a message while it works (migration 355); `why` `passed` or `unblocked`, set when the run is queued from the kind of the newest note for that agent on that task in the same moment, by the trigger `agent_run_why` (migration 440), and not among the columns the agent may write. Its steps,
`agent_run_step` — `{ run, seq, kind (thought | tool | text | error),
title ≤ 200, detail ≤ 4096, at, tool ≤ 100, act (command | edit | read), path ≤ 300 }` — the last three optional, `path` held relative by a check of its own (migration 440) — kept to the last 2 000 a run and for
thirty days (`agent_run_steps_clear`, hourly from the worker); the run
stays. Both are read under row-level security as the thing they are about —
the task, announcement or document under its own policy, a room by
`can_see_conversation` — and by the agent, its own. The agent writes only
the columns the claim and the finish write (state, times, machine, CLI,
session, model, tokens, cost, error code — column grants), never a run
that finished, its state only forward (queued → running or stopped,
running → done, failed or stopped) and its times the database's
(`agent_run_moves_on`, migration 344); it trims steps only of a run that
is running.

**A message while it works** (migration 355). A
mention of the agent in a room — a direct message to it is one — where it
has a run going on that room that listens (`listening`), not being stopped,
with nothing queued behind it and fewer than twenty handed to it already,
is handed to that run rather than queued (the twenty counted under the run's lock): `agent_run_message` — `{ run,
message, by, chain, handed_at, taken_at, fell_back_at }`, a service record
of the room like the run, read as its run is. Every gate of a wake stood
before it (the note was written: whom the agent takes work from, the
chain, nothing from GitHub); the message is the one `writeMessage` is
writing (`app.said_message`), in that room, by whoever the note is from;
the run is locked while it is handed. The runner hears it in a hello and
says it took it (`took`). A run that ends — any way — with a hand-off
neither taken nor sent back sends them back: one run queued on the room
from whoever wrote the first that would still wake it — every gate asked
again (not Duo, the agent still reached by runner and in the room, the
writer still in the workspace and the room, still one it takes work from),
then the queue's own lock and caps — folded into one already queued; none
when nothing passes (`agent_run_messages_fall_back`, a trigger on the
run's state).

**Writing to an agent while it works** (migrations 430 to 435). `agent_run_message` holds a
comment as well as a message (`comment_id`, exactly one of the two), how it
was sent (`mode`: `now`, `next`, `restart`) and `removed_at`; `agent_run`
has `for_messages`, a run queued only for messages that wait on it. The
application says what is being written and how (`app.said_message` or
`app.said_comment`, `app.said_delivery`, around the notes of
`writeMessage` and `addComment`), and `agent_hears` reads them for a
mention of a runner agent with a run running on the thing: `now` (and
absent) is handed to it when its CLI listens, as above, now on a task's
comments too; anything not handed waits as a `next` row on the run queued
behind it, folded into one already there. `restart` — asked before
anything is written, of a person in a session of their own who may stop
one of the runs going there (`can('agent.restart')`, as `agent.stop`, and
`content.create` there) — marks the run going as Stop does
(`agent_run_stop`, which asks again; only on a note of chain 0 not through
a token, and only when the queue's caps have room for the new run), and
the message is a `restart` row on the run queued; logged
`agent.run_stopped` with `restart: true`. A comment written with a choice
addresses every agent with a run going on the task, as a mention, under
every gate a mention meets; one with no choice that does not name it
reaches no agent. No more than ten `next` and `restart` rows wait on one
run (`agent_run_waiting`, migration 431): past them a message is a mention
like any, with no row, and a `restart` past them stops nothing. The claim
carries a run's `next` and `restart` rows as `messages`, only from writers
the agent still takes work from (`agent_takes_from`); the runner says it
took them once its process started with them in the prompt. A hand-off
sent back by `agent_run_messages_fall_back` (only `now` rows, on a task as
well as a room) becomes a `next` row on the run it queues — each writer
asked again (`agent_run_may_hear`: a member, one the agent takes work
from, on the project or in the room; migration 431), within the ten.
`agent_run_message_of_comment` and `agent_run_message_of_message` are
built `concurrently` (432, 433), and 430's in-transaction
`agent_run_message_by_comment` and `_by_message` dropped (434, 435). `agent_run_messages_took`
says it on the thing's topic — `agent.working` on a room, `agent.run` on
the task's project — as do a row written and one removed.

**How an agent runs** (migration 348) is
kept on the agent by whoever manages it: `cli` (`claude` unless said),
`model` and `thinking` (none: the CLI's own), `concurrency` (1–8, 8) and
`description`. The claim sends the first three with each run as values;
the server never sends a flag, a path, an argument or an environment
variable, and a runner without the CLI fails the run with `cli_missing`.
`agent_runner` keeps beside the CLIs what the hello says they have on the
machine: `skills` and `mcp`, objects keyed by the CLI.

The runner's endpoints take **only an agent's own token, for an agent
reached by runner** (`agent.run` in `can()`): a person's session, a
person's token and an agent reached any other way are `403`; a run that is
not this agent's is `404`. Bodies are snake_case JSON. `GET /api/me`
through such a token carries `agent.run` in its `can`, and through no
other: the Mac app reads it, with `actor.id`, to know a token it was
handed is the runner's of the agent it was offered for before it keeps
it, without saying hello.

| Method | Path | Action |
| --- | --- | --- |
| POST | `/api/runner/hello` | `{ machine ≤100, version ≤40, clis: [{ name: <one of RUNNER_CLIS>, version: string \| null ≤40, path ≤500, outdated, broken?: boolean, others: string[] ≤10, models?: [{ id: <AGENT_MODEL>, name ≤60 }] ≤40 }] ≤5, running: uuid[] ≤20, skills?: { <cli>: [{ name ≤100, source ≤60 }] ≤200 }, mcp?: { <cli>: [{ name ≤100, transport ≤60, source ≤60, ours: boolean }] ≤100 }, listening?: uuid[] ≤20, took?: uuid[] ≤50 }` (and each CLI's `trial?: boolean` — it keeps a no-change mode the runner starts a trial in, the trial run spec; a trial run is never written `listening`) → `200 RunnerHelloAnswer` — `{ stop: uuid[], git_without_asking: boolean, messages: [{ id, run_id, by_name, text, link }] }`, the runs of this agent somebody pressed Stop on while they run, and any it says it runs that are no longer running here (lost, or ended by a reach changed). `git_without_asking` — the agent's switch as it is now (`agent.git_without_asking`); when it is off, a run that started with it on is held again — under Claude Code the hook asks for pushing, merging and deleting branches from its next command, under any other CLI the run is stopped; absent from a server from before it. `listening` — the runs whose CLI takes a message while it works, now (runner 0.4.2: Claude Code's streaming input); written as `agent_run.listening` on the runs this hello lists in `running`, each of them false unless listed here too — a run it does not list, another runner's on the same token, is left as it was. `messages` — what was handed to those runs and not taken yet, oldest first, at most twenty: the hand-off's `id`, its run, who wrote it (`said_as` or their name), its words as text (at most 4 000 characters) and `link`, where the message opens (`<site>/<ws>/chat/<room>/<message>`); read as the agent, so a message it cannot read is not handed, and one deleted is not either. `took` — the hand-offs its runner gave the CLI since the last hello: marked taken, only of this agent's own runs still running (`agent_run_messages_took`, migration 355); anything else is left as it was. Records `agent_runner` — the machine, version, CLIs and `hello_at` — which `/api/agents` reads as `runner`. `broken` — the CLI is there and would not start when asked its version (the runner release after 0.5.0); such a copy is said `outdated` with no version too, and takes no run; absent from an older runner, kept with the CLIs (`agent_runner.clis`, jsonb — no migration). `skills` and `mcp` are what each CLI has on the machine, keyed by a CLI of `RUNNER_CLIS`: names, kinds and where they come from, never their configuration — an entry with any other key, a list past its count, a string past its length or a key not on the list is `400`, rather than cut (migration 348); `ours` for a server that reaches this Tuff, which a run turns off. Absent, what the last hello said stays. `models` are the models each CLI offers on the machine, in its own order — an id its `--model` takes, held to `AGENT_MODEL`, and a name to show: an entry with any other key, a bad id, a name past 60 or empty, or a list past 40 is `400`, like the lists above; kept with the CLIs (`agent_runner.clis`, jsonb — no migration), so a hello without them — an older runner's — says none. Every 30 seconds; every five while a run is going |
| POST | `/api/runner/bye` | `{}` → `200 { ok: true }`. On its way out — Ctrl-C, or Stop running here in the Mac app, once its runs are finished — the runner says it left: records `left_at` on `agent_runner`, so `/api/agents` reads `on_air` false at once rather than 90 seconds after the last hello, and puts the agent's `seen_at` back past five minutes, so its presence reads `away` at once. A hello after it is on air again. This call does not count as the agent being here (`agentHere` skips it). Best effort: the runner waits at most three seconds for it |
| POST | `/api/runner/claim` | `{ machine ≤100, cli?: <one of RUNNER_CLIS>, cli_version: string \| null ≤40, trial?: <RUNNER_CLIS>[] ≤5 }` (`trial` — the CLIs it starts a trial in; a trial is taken only by a claim naming its agent's CLI, and is answered with `trial: true` and `trial_token` — "A trial run") → a long poll of up to 25 seconds (`RUNNER.wait`; answered at once when a run is queued, said on `runner:<agent>`): `200 RunnerClaimed` — `{ run: { id, reason, object_type, object_id, handle, title, by_name, link, path, session_id, scheduled_for, agent: { cli, model, thinking }, allowed, git_without_asking, instructions, for_agents, agent_skills, memory, may_remember, messages, from_hook } }`, `from_hook` the incoming webhook that made its task (`TaskFromHook`, or null; migration 454), the oldest queued run of this agent whose thing has no run of it running, taken in one statement (`for update skip locked`, queued → running, `started_at`, machine and CLI recorded), so two runners on one token never take the same run; `link` the absolute address it opens at, `session_id` the session of the last finished run of this agent on the same thing with the same CLI as this run's — a session resumes only in the CLI that made it — or null — always null for a run woken by its task's time, whose `scheduled_for` is the moment it was for (null otherwise; "A time on a repeat"); a run past its `expires_at` is not taken. `agent` is how to run it, as its manager set it (migration 348): `cli` one of `RUNNER_CLIS`, `model` a model's id or null, `thinking` `"low"` to `"max"` or null — values the runner maps itself, never a flag. `instructions` (the agent's own, or null), `for_agents` (`{ id, name, link }` of the project's first document for agents, or null) and `agent_skills` (`[{ id, name, about, link }]`) are what it is told to read, read when the run is taken (`my_agent_brief`, migration 391), with `memory` (`{ id, name, link }` of its memory on the project, or null) and `may_remember` — false through a token made read-only as well as for a read-only agent (migration 420). `messages` — `[RunnerWaitingMessage]`, `{ id, by_name, text, link, restart }`, at most ten, oldest first: messages and comments written to the agent while its last run on the thing worked, waiting for this one (`mode` `next` or `restart`, not removed or taken), from writers it still takes work from, read as the agent; `text` at most 4 000 characters, `link` where it opens; the runner puts them in the prompt as data and names their ids in `took` (migration 430). The run records the agent's CLI; its `cli_version` is the claim's when the claim's `cli` is the same, and otherwise the version the last hello said for it. No run is taken while as many of this agent's run as its `concurrency` allows, and the takes of one agent are one at a time (an advisory lock). Taking it marks the agent's unread notes on that thing read, so a mention after it is a new wake. `allowed` — what this run may do that the runner refuses by default, kinds of `RUNNER_HELD_KINDS` (`git.push`, `branch.delete`, `github.merge`): those of an approval on this run's task and project (the approval's `project_id` and its task's), asked by this agent, answered Approve, not closed, not deleted and not used before — taken by this run in the same transaction (`approval_used_by`, `approval_used_at`); read only from answered approvals, never from a task's text, and never from a standing approval, none of which can be of a held kind (`approvals_for_run`, migrations 374 and 379). An approval used is used once; a trigger lets it be marked used only once, by the agent that asked, naming its own running run on the same task. `git_without_asking` — the agent's own switch (`agent.git_without_asking`, migration 504), read from its row in the statement that takes the run, never from a task's text; false on a trial. With it the runner starts the run as one a person approved `git.push`, `branch.delete` and `github.merge` for: no lock on pushing, and its hook and the CLI's rules let all three through; deleting the default branch is still refused. Optional, so a runner from before it reads a claim from after it and asks for each of the three as before. `204` when none came. At most eight claims open at once for one agent (`CLAIMS_OPEN_MOST`, counted in the server's one process): one more is `429 rate_limited` with `Retry-After` in seconds, and the runner waits that long before it claims again. And a claim past the agent's `concurrency` — its open claims, this one counted, and its running runs together — is the same `429` with `Retry-After: 5`: the server holds it, not the runner |
| POST | `/api/runner/runs/:id/steps` | `{ steps: [{ seq: int ≥0, kind: "thought" \| "tool" \| "text" \| "error", title, detail?, at?, tool?, act?: "command" \| "edit" \| "read", path? }] }`, 1–50 → `200 RunnerStepsAnswer` — `{ ok: true, stop }`, `stop` true once somebody pressed Stop. `title` at most 800 characters and `detail` 16 384 (`400` past either), cut to 200 and 4 096; `tool` — the tool's own name — at most 400 (`400` past it), cut to 100; `act` what the tool did; `path` the file's path relative to the run's working folder, at most 1 200 (`400` past it), kept only when it is relative (no leading `/`, `\` or `~`, no drive letter, no `..` part, no control character) and at most 300, dropped otherwise with the step kept — each optional, an older runner sending none (migration 440); `at` an ISO time, dated no earlier than the run was taken and no later than now; a `seq` the run has is ignored. Past 2 000 a run keeps its last 2 000. `409` when the run is not running |
| POST | `/api/runner/runs/:id/finish` | `{ outcome: "done" \| "failed" \| "stopped", session_id? ≤200, error_code? ≤60 (the runner's own, or one Tuff words on the run: `cli_missing` — the agent's CLI is not on the machine, said as *Codex isn't installed on iMac* from the run's `cli` and `machine`; `cli_broken` — it is there and does not start, said as *Antigravity is installed on iMac but won't start*; `claude_code_version_too_old`, `cli_too_old`; over ACP `acp_tuff_server` and `agy_tuff_server` — the person's own Tuff in the CLI's MCP config could not be kept out, so the run did not start — `acp_unasked_mcp` and `acp_unasked` — the CLI ran a tool without asking, so the run was stopped — `acp_other_mcp` — the CLI connected an MCP server besides the agent's own — `acp_needs_trusted` — Grok Build runs only under trusted for now ("Run commands without asking" on, in the Mac app or the settings file), so under careful the run did not start — `acp_auto_allowed` — under careful, a setting of the person's lets the CLI run tools without asking, so the run did not start — `acp_escape` — it asked for a scheduled task or, under careful, a subagent, a workflow or a monitor — `agy_config_changed` — Antigravity's config, its run folder's own, or under careful a file that runs things by itself (git's config or hooks, an agent's settings), changed while it went, so the run was ended, said as the CLI having tried to start work outside the run — `folder_held` — an earlier careful run changed such a file in the working folder, and the runner starts no run there until it is as it was or is let go (`tuff-runner release`) — `push_unlocked` — the person's own git config (a `pushInsteadOf`, a remote's `pushurl`) pushes past the runner's lock, and the run's CLI has no hook to refuse a push, so a run not allowed `git.push` did not start — `git_too_old` — the git the run's CLI would use is older than 2.38, which ignores `safe.bareRepository`, so no run starts on that computer until git is updated — and `cli_not_signed_in`, each said in words), model? ≤80, tokens?: { input, output, cache_read?, cache_write? }, cost_usd?, took?: uuid[] ≤50, answer? ≤32768 }` → `200 { ok: true }`; `409` once it is not running. `answer` — a trial's last message, kept on a trial alone ("A trial run"). `took` — messages handed to the run that its CLI took and no hello has said yet, marked taken before the run ends; a hand-off the run ends without is sent back to the queue (below). Tokens (all four summed) and cost also become a spend line on its task (`task_spend`) as the agent, client `Claude Code`, `Codex`, `Antigravity`, `Gemini CLI`, `Grok Build` or `Cursor` by the run's CLI, keyed by the run — `task_spend.run_id`, with no `session`, so no client's report can replace it (migration 402; it was `session = run:<id>` before, and 402 moved those lines) — at most 1,000,000,000 tokens and $10,000 on the line, as a report — so each run is counted once and runs that resume one CLI session add up (the session id stays on the run); not for an agent without `time.own` there |

And the readers' side:

| Method | Path | Action |
| --- | --- | --- |
| GET | `/api/tasks/:id/runs` | as the task (`404` for one the reader cannot see); `?limit=` (20, at most 100), `?cursor=` → `RunList` — `{ runs: RunRow[], next_cursor }`, newest first by `queued_at` then id. `RunRow` — `{ id, agent_id, agent_name, agent_avatar_url, object_type, object_id, project_id, handle, title, reason, via, why, by_name, state, queued_at, started_at, finished_at, machine, cli, cli_version, session_id, model, tokens: { input, output, cache_read, cache_write } \| null, cost_usd, error_code, stopped_by_name, stop_asked, place, held, step, steps_count, can_stop, paused, trial, answer }`, `trial` true for a trial and `answer` its last message or null ("A trial run"), `via` `"runner"` or `"hooks"` — a run its agent's CLI hooks said, in a terminal somebody started (migration 451), whose `reason` goes out as `"assigned"`: the database says `self`, and the apps already out decode `reason` as three words and would refuse the whole answer for a fourth; `via` a string, so a value added later decodes. `why` `"passed"` for a run queued by a task moved into the agent's list, `"unblocked"` for one whose last blocker finished, and `"continue"` for the run a person's Continue queued after a pause — its `reason` the database's `continue`, said as `"assigned"` for the same reason as `self` (migration 455) — null otherwise — written by the database from the note that queued it, never by the runner (`agent_run_why`, migration 440), `held` `"budget"` while a queued run waits on its project's spent AI budget, null otherwise, `step` the latest `{ seq, kind, title, at }`, `steps_count` how many steps it keeps, counted once for the run the reader sees rather than once a step (`agent_run_steps_count`, migration 452), `listening` while it runs whether its CLI takes a message now (migration 430), `can_stop` whether the reader may stop it now (`agent.stop`: never an agent or a token) — true too on a run a pause ended while the pause stands, whose Stop ends the pause, and the same answer says whether they may pause it or let it continue (`agent.pause`); `paused` — `{ by_name, at }` on the run a pause ended, while the pause stands, null otherwise: the run itself is `stopped`, and an app that does not know the field draws a stopped run (migration 455); `session_id` the CLI's session the run finished with, a UUID, or null — one the finish gave that is not a UUID is null here, since a screen builds a terminal command from it. `place` — for a run queued while its agent already runs as many as its `concurrency` allows, its place in line, 1 the next to be taken: counted over that agent's queued runs older than it, not past their wait, whose thing has no run going, on things the reader cannot see too, as a count alone (`agent_run_place`, migration 383; answering only about a run the caller can see, migration 399); null while its runner has room for it and for a run not queued |
| GET | `/api/conversations/:id/runs` | as the room (`can_see_conversation`; `404` for one the reader cannot open, or in another workspace); `?state=open` for the runs queued or running, `?state=` anything else `400`; `?limit=` (20, at most 100), `?cursor=` → `RunList`, newest first. A room's `RunRow` also carries `thread_id` — the thread the message that woke it is in, null for the room's own line — and `message_id`, that message: the latest naming the agent when the run was queued, or any line of the other's in a conversation of two, as `agent_was_woken` finds it (both null when none is found; absent on a run about anything else). And `handed` — while it runs, the last message handed to it as it works that it has not answered yet (no line of its own in the room after it): `{ message_id, thread_id, taken }`, `thread_id` the thread that message is in, null for the room's own line, `taken` once its runner gave it to the CLI; null when there is none. What a room draws under its line |
| GET | `/api/tasks/:id/agent-messages` | as the task (`404` for one the reader cannot see); `?limit=` (50, at most 100), `?cursor=` → `AgentMessageList` — `{ messages: AgentMessage[], next_cursor }`, newest first by `handed_at` then id: the messages and comments written to agents at work on it (migration 430). `AgentMessage` — `{ id, run_id, agent_id, agent_name, message_id, comment_id, thread_id, by_id, by_name, mode, state, excerpt, handed_at, taken_at, can_remove }`; `state` `waiting` (a next run's, its run not taken — or on a run a pause ended, for the run Continue queues), `handed` (with its run, not given over), `taken` (*got it*), `removed`, `returned` (sent back to a next run's queue, as a row of its own), `dropped` (its run ended without it); `excerpt` the start of its words, at most 200 characters, only while it waits; `can_remove` its writer's, while it waits (`agent.queue`). Read under row-level security, each row as its run and each message or comment as itself; a deleted one is left out |
| GET | `/api/conversations/:id/agent-messages` | the same, as the room (`can_see_conversation`; `404` otherwise); `thread_id` the thread a message is in, null for the room's line |
| DELETE | `/api/agent-messages/:id` | out of the queue: its writer's, while its run waits (`agent.queue` — never a read-only connection, `403`; whose and whether it waits is asked by `agent_message_remove`, `404` otherwise) → `{ ok: true }`. The message or comment stays where it was written; the last one out of a run queued only for messages (`for_messages`) ends that run as stopped by its writer, logged `agent.run_stopped` with `was: "queued"` and `removed: true`. Never through MCP (`agent.queue` is in `NEVER_VIA_MCP`). Says `agent.working` or `agent.run` on the thing's topic |
| GET | `/api/projects/:id/runs` | as the project (`404` for one the reader cannot see, or in another workspace); `?state=open` is required — the runs queued or running on its tasks — and `?state=` anything else, or none, is `400`; `?limit=` (100, at most 100), `?cursor=` → `OpenRunList` — `{ runs: OpenRun[], paused, next_cursor }`, newest first by `queued_at` then id; `paused` — `[{ task_id, agent_id, agent_name, run_id, at }]`, the tasks an agent is paused on, read as each task (`agent_pause`, migration 455) — what the board and the list say *Paused* under. Runs and pauses are one order, a run by `queued_at` and a pause by `at`, then id: a page holds `limit` of the two together, `next_cursor` follows both, and every pause comes on the page it falls in. `OpenRun` — `{ run_id, task_id, agent_id, agent_name, state: "queued" \| "running", step_title, started_at, queued_at }`, `step_title` the latest step's title as the runner said it, null before the first; `started_at` null while queued. Each run is read as its task, under row-level security; found through `agent_run_going_in_project` (migration 351), which holds only the runs going on tasks. What the board and the list draw under a task an agent is working on, read once for the screen |
| GET | `/api/runs/:id` | as its thing (`404` otherwise); `?after=<seq>` for the steps since; `?steps=0` for the run alone, `steps` then `[]` — what a screen reads to learn how a run ended without its steps (`1`, the default, is with them; anything else `400`) → `RunDetail` — `{ run: RunRow, steps: [{ seq, kind, title, detail, at, tool, act, path }] }` in order, `tool`, `act` and `path` null where the runner did not say them (migration 440). The task's run window reads this (`?run=<id>` on the task's address) |
| GET | `/api/agents/:id/runs` | `people.read` and `agent.work.read` (the Members screen's, or whoever connected it), never an agent (`403`); `404` for an id that is not an agent here → `RunList`, its runs on what the reader can see |
| POST | `/api/runs/:id/stop` | whoever may give the agent work there, a person in a session of their own (`agent.stop` — `agent.give`'s question: its connector's side, or anybody on its projects for one that takes work from them; never an agent or a token, migration 382) and may write on the thing (`content.create` on its project; a room they see); `403` otherwise, the run untouched; `404` for a run the reader cannot see; `409` for one finished. A queued run is ended `stopped`; a running one is marked (`stop_asked_at`, `stopped_by`) and its runner hears it in the next hello or steps and finishes it `stopped`. A hooked run (`via: "hooks"`) is the status line's Stop: `agent_run_stop` calls `agent_stop_work`, which writes the agent's `agent_stop` on the task and closes the run `stopped` with who at once — `state` answers `stopped` — and says `agent.status` on the project as that Stop does; where it writes nothing (the agent taken off the project since), the run is still closed `stopped` with who (migration 451). → `RunStopped` — `{ ok: true, state }`. `agent_run_stop` asks again on the rows (the thing visible to the caller, `agent_takes_from`). Logs `agent.run_stopped` in the feed with `{ run_id, agent_id, name, was }`. On a run a pause ended, while the pause stands, Stop ends the pause (`agent_pause_end`, migration 455, which asks again what `agent_run_stop` asks) and leaves the agent stopped there: what waited for the run Continue would have queued is not sent; `state` answers the run's, and the feed's `was` is `paused` |
| POST | `/api/runs/:id/pause` | Pause. Asked as Stop is: `agent.pause` (as `agent.stop`: whoever may give the agent work there, a person in a session of their own; an agent, a token or a tool acting for a person is `403` and nothing is written) and may write on the task (`content.create`); `403` otherwise; `404` for a run the reader cannot see; `409` unless the run goes through the runner (`via: "runner"`), is on a task, is `running` and is not being stopped — a queued run has no session to keep, and Stop is what ends it. Marks the run as Stop marks it (`stop_asked_at`, `stopped_by`) — its runner ends the process at its next hello and finishes it `stopped` with its session — and writes `agent_pause` beside it, in one statement (`agent_run_pause`, migration 455, a definer that asks again what `agent_run_stop` asks). A run of the same agent queued behind it on the task is ended `stopped` with it, its waiting messages moved onto the paused run, up to ten waiting there. While the pause stands the agent is held off the task: a comment a person writes on the task in person — in a session of their own, not as an agent, a token, a tool, GitHub or an import — is for it, named or not, as the composer's is to a run at work; that comment, and any comment or message that names the agent, as it would wake it, waits on the paused run as a message for the next one (`agent_run_message`, `mode: "next"`, ten at most); another agent's comment that does not name it neither waits nor hands it anything. Being given the task again, a mention past the ten, a list's pipeline, the task's time and a blocker clearing wake nothing there (`agent_hears`, which asks for the pause under the queue's lock that Pause and Continue hold, so a wake that comes as either is pressed lands on the side of it that it waited for); messages handed to the run and not taken stay on it rather than queueing a run (`agent_run_messages_fall_back`); its other work goes on. In `AgentMessage`, the first ten waiting on the paused run, oldest first, are `waiting` — the ones Continue carries — and any past them `dropped`; a comment waiting there is changed by its writer alone (`403` for anybody else, as on a queued run). The pause ends with Continue or Stop; when the agent is turned off, no longer reached by runner or taken off the project; when the task is cleared for good; and when the run finishes `done` or `failed` rather than `stopped`, having finished as Pause was pressed. No expiry. → `RunHeld` — `{ ok: true, runs: RunRow[], pauses: AgentPauseOnTask[] }`, the task's latest runs and its pauses, as its read carries them. Logs `agent.run_paused` in the feed with `{ run_id, agent_id, name }` |
| POST | `/api/runs/:id/continue` | Continue — `:id` the paused run. Asked as Pause is (`403`, `404` the same). `409` when no pause stands on it (*This run is not paused.*), and `409` *This agent can’t work on this task now.* for an agent that can no longer take the task (taken off the project, no longer reached by runner, turned off, a free workspace); `429 rate_limited` past the queue's caps (thirty runs an hour an agent, twenty queued), the pause still standing. Deletes the pause and queues a run of the same agent on the same task by the reader (`reason` `continue`, `why` `continue`; chain 0; in the task's project and named as the task is now), folded into one already queued there; the messages that waited move onto it, ten at most, oldest first (`agent_run_continue`, migration 455, which asks again on the row). Its runner resumes the paused run's session as any next run on the same thing in the same CLI does (`session_id` in the claim), and its prompt says the last run was paused and to go on from where it stopped, then the messages as people's words. → `RunHeld`. Logs `agent.run_continued` in the feed with `{ run_id, paused_run_id, agent_id, name }` |
| POST | `/api/agents/:id/stop` | Stop for an agent not reached by runner — MCP or webhook. `{ task_id }` or `{ conversation_id }`, exactly one (`400` otherwise). `agent.stop`: whoever may give the agent work there, as `agent.give` asks, a person in a session of their own — an agent or a token is `403` before anything is read — and who may write there (`content.create` on the task's or the room's project; a room they can see); `403` otherwise; `404` for an agent not here, a thing the reader cannot see, or an agent not where a wake would reach it — not on the task's or the room's project, or not in a room outside every project (migration 399); `409` for an agent reached by runner, whose runs have their own Stop. → `AgentWorkStopped` — `{ ok: true }`. Writes `agent_stop` (one row an agent a thing; migration 382, `agent_stop_work`, which asks again on the rows — the caller no agent and no tool acting for a person, on a project they may write on, migration 399). A second press while it holds answers `{ ok: true }` and changes nothing: the first press's who and when stand, nothing is sent and nothing logged again; takes away the agent's status naming the thing and its wake in that room; marks its notes about the thing read, so a person's next mention there is a new note; settles a wake to its webhook about the thing not sent yet as not sent; queues `agent.stopped` to its webhook — `{ agent_id, object_type, object_id, handle, title, path, by_name, stopped_at }`, signed and retried as every delivery, a timed-out one sent again — never to a Claude Code routine. Closes the agent's hooked runs going on the task `stopped`, with who (migration 451), each said as `agent.run` on the project. Says `agent.status { agent_id, task_id }` on the task's project, or `agent.working { conversation_id, agent_id }` on the room's own topic. Logs `agent.work_stopped` in the feed with `{ agent_id, name }`. The agent reads it in `PUT /api/me/status` (`stopped`, nothing kept), `GET /api/my/tasks` and `GET /api/tasks/:id` (`stopped`). It holds until a person wakes the agent on that thing again by a press of their own (assigns it, mentions it, answers it, presses Run now — a note of chain 0 made in a session, not through a token); an agent's hand-off, the task's time coming round and a person's own token are held, neither queued nor sent, their notes marked read (migration 399). A change of the agent's reach, or its going, takes its stops away |

Live: a run queued, taken, said a step of, finished or stopped is said on
its task's project socket as `agent.run { run_id, task_id, agent_id }`;
the open task reads `/api/tasks/:id/runs` (and `/api/runs/:id?after=`)
again, and the project's board and list read
`/api/projects/:id/runs?state=open` again. A run in a room is said on the room's own topic instead, as
`agent.working { conversation_id, agent_id, run_id }`: a change of its
state or Stop pressed on it by the row's trigger (`agent_run_said_in_room`,
migration 350), every time; steps by the API that writes them, at most
once every 2.5 seconds a run, the last held back said when the time is
up. The open room reads `/api/conversations/:id/runs?state=open` again,
at most once in 300 ms however many words come. A screen that only needs
to know how a run ended reads `/api/runs/:id?steps=0`.

The worker, once a minute, closes a run that is running and whose agent's
runner has said no hello for five minutes as `failed`, `runner_lost`
(`agent_runs_lost`); the next wake on its thing queues a new one.

### An agent's own hooks

Migration 451. An agent not reached
by runner — one somebody starts in their own terminal and connects through
MCP — has its CLI's hooks (Claude Code's and Codex's) send each tool's
step, cleaned on the machine, with the agent's own token, under the CLI's
own session id, and ask whether a person pressed Stop. The work is an
`agent_run` like a runner's, read wherever runs are read, with `via
'hooks'` and `reason 'self'` (a check holds the two together, and a
hooked run is always on a task).

- `agent_hook_session` — `{ agent, session (the CLI's id, ^[A-Za-z0-9._:-]{1,200}$), machine, cli, cli_version, model, task_id, run_id, tokens_input, tokens_output, tokens_cache_read, tokens_cache_write, cost_usd, made_at, heard_at }`, one an agent a session id: the key is the agent and the id together, so one agent's id names nothing of another's. `run_id` its last run on its task, going or closed since; the tokens and cost what its turns spent before it had a run, added to the run its bind opens. Read by the agent, its own (`ahs_read`); written only by `agent_hook_heard`. A hundred an agent at most: past them a new session takes the place of the quietest that has been quiet for over an hour, with no run going, no stop on its task and no subagent of its own (`<session>:…`) heard within the hour, and opens nothing when none is; one quiet for a week is cleared. A subagent's session is `<session>:<agent>`, and a stop on its parent's task (`<session>`'s) holds it too.
- `agent_hook_step` — the steps of a session that has named no task, as a run's step is, with `came_at`: shown nowhere and readable by nobody (no policy, no grant), moved to the run when it opens, and never moved or kept past five minutes after they came (`agent_hook_kept`, the one place that number is written; the worker's `agent_hook_clear`, once a minute).
- The run opens `running` on the first `bind` to a task the agent can see and is on the project of (`visible_projects`, asked again in the definer), with `by` the agent's connector, `started_at` its first kept step's time, and the session's machine, CLI, version and model; its pending steps go into it. Not while a person's stop holds on the task (`agent_stop`) or, for a subagent, on its parent's, and within twenty going and sixty opened an hour an agent. A session stopped on its task stays there: a `bind` to another task moves nothing and opens nothing. It closes `done` on a `bind` to another task (whose run opens), on `end`, at the next call once the agent is off the task's project or can no longer see the task, and after three minutes with neither a step, a call of the hook nor a status about the task (`agent_hook_runs_stale`, the worker's, once a minute, on `agent_doing_fresh`) — never on `set_status { doing: null }`, which is the agent's one status, shared by its terminals; `stopped` on a Stop, with who, and at the next call when a stop was written while it went — for a subagent's run, a stop on its own task or on its parent's, with who wrote it; `failed` when the agent comes to be reached by runner, goes or is stopped (`reach_changed` / `disconnected`, trigger `agent_hook_runs_end_with_reach`). Steps of a session whose run closed wait as pending ones for its next `bind`; steps while a stop holds on its task are dropped. Steps are numbered by the server, after the run's last (or the session's last pending one), in the order the call gives them.
- The agent writes none of it directly: no insert on `agent_run`, its update there held to runner agents (`ar_run`), steps inserted by runners alone (`ars_say`); every state forward (`agent_run_moves_on`). A runner's endpoints know no hooked run (`via = 'runner'` in their read), and `agent_runs_lost` asks only of a runner's.
- One Stop: the run's (`POST /api/runs/:id/stop`) and the status line's (`POST /api/agents/:id/stop`) both write `agent_stop` through `agent_stop_work` and close the hooked run `stopped`; the stop holds as before, until a person's own press wakes the agent there. Both take the agent's hook lock (`agent_hook:<agent>`) before writing, as `agent_hook_heard` does, so a run never opens across a Stop. The run's Stop closes a hooked run `stopped` with who even where `agent_stop_work` writes nothing — the agent taken off the project since.
- What a turn spent is added to the run going — or to the session's last run on its task when that closed within the last ten minutes, a turn being spent there — or else kept on the session for the run its next bind opens; the run it went to has its spend line (`task_spend`, keyed by `run_id`) said again with the sums, as a runner's finish writes it (`spend.record`), the same call's `end` notwithstanding.

Only **an agent's own token, for an agent not reached by runner** (`agent.hook` in `can()`, asked with what the database says of the runner; a token whose request carries a session is refused before): a person's session, a person's token and a runner agent are `403`. Rate-limited on an allowance of their own, beside the token's MCP's — six hundred a minute a token (`hookBucket`, `PER_HOOKS`) — and then on what every request of the person's spends: their connector's twelve hundred a minute (`a:<person>`, the MCP's and the hooks' together), inside the workspace's. Logged nowhere on its own: the run is the record.

| Method | Path | Action |
| --- | --- | --- |
| POST | `/api/hooks/steps` | `{ session, cli: <one of RUNNER_CLIS>, cli_version? ≤40, machine ≤100, model? ≤80, bind?: task id or handle ≤100, steps: [step] 0–50, usage?: { input, output, cache_read?, cache_write?, cost_usd? }, end?: boolean }` → `200 HookAnswer`. `machine`, `model` and `cli_version` refuse a control or format character (`400`). A step exactly as `POST /api/runner/runs/:id/steps` takes it — same caps (`400` past them), same cutting, same path rule; its `seq` is the order within the call and nothing more — the server numbers the steps itself, so a hook that lost its count has its steps kept. No steps is a question: whether to stop, a bind, the end. `bind` a task the agent can see, by id or handle; one it cannot, one that is not there and words that are no handle are all no bind, the same answer. `usage` what the turn spent, each count ≤ 1 000 000 000 and `cost_usd` ≤ 10 000 (`400` past them), added to the run going (see above). Says `agent.run { run_id, task_id, agent_id }` on the task's project for each run opened, closed or given steps |
| GET | `/api/hooks/stop` | `?session=` (`400` for one not of the session's characters) → `200 HookAnswer` for that session of the agent's own — `{ stop: false }` for one it never sent. Changes nothing, and is not the agent being at work |

`HookAnswer` — `{ stop: false }`, or `{ stop: true, by_name, at, words }` once a person stopped the agent on the task its session named, or on its parent session's task for a subagent's `<session>:<agent>` (`agent_stop`): who and when, and `words`, the sentence `set_status` answers with — which Tuff's own hook never puts to the model, keeping its own copy — *A person asked you to stop working on this. Stop now, say in a comment or a message what you did so far, and leave it until somebody mentions you there or gives it to you again.*

### MCP

Two ways to reach it, one set of tools (`server/src/mcp/tools.ts`): over
stdio, started by an agent on the person's machine with a token from
Account, and at **`POST /mcp`** for an agent that lives elsewhere and signs
in through OAuth.

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/mcp` | Streamable HTTP, stateless, JSON answers; a `tok_…` bearer, anything else 401 with `WWW-Authenticate: Bearer resource_metadata="…"` |
| GET DELETE | `/mcp` | 405 |
| GET | `/.well-known/oauth-protected-resource` | RFC 9728; also with `/mcp` after it |
| GET | `/.well-known/oauth-authorization-server` | RFC 8414; also with `/mcp` after it |
| POST | `/oauth/register` | RFC 7591: `{ client_name?, redirect_uris }`, https or http on localhost; registered as a public client (`none`) whatever is asked; 30 an hour from one network — an IPv4 address, or an IPv6 address's /64 (`networkOf`); `429 slow_down` past it. A client nothing has named for seven days — no code, token or agent's grant — is cleared by the worker (`oauth_clients_clear`, migration 295) |
| GET | `/oauth/authorize` | the app's page that asks the person — not an endpoint |
| GET | `/api/oauth/client` | `?client_id=&redirect_uri=` → `{ name, agents: [{ id, name, avatar_url, read_only }] }`; a session only, `token.issue.own`. `agents` are the workspace's live agents the person manages (`agent.manage`: those they connected, asked of `can()` for each) — whom the page offers to sign in as; `read_only` whether the agent only reads, so the page shows Read only, fixed |
| POST | `/api/oauth/authorize` | `{ client_id, redirect_uri, code_challenge, code_challenge_method: "S256", state?, agent_id?, read_only? }` → `{ redirect }` with `code`, `state` and `iss`; a session only. `read_only: true` makes the connection read-only: its tokens, and every pair a refresh makes from them, read and never write (`oauth_code.read_only`, `api_token.read_only`, migration 384) — absent is full access, as before; an agent that only reads makes read-only tokens whatever this says, and the security event carries `read_only: true` when it was chosen. `agent_id` (absent or `null`: the person) signs the connection in as that agent: `403` unless the person manages it — `can()` (`agent.manage`), then the rows (`oauth_code_make`: a live agent of this workspace, the person its connector, still in the workspace — migration 290). Only this body chooses: a `login_hint` in the page's address may preselect an agent there and is never read by the server. Writes the security event `agent_linked` — `{ actor_id, agent_id, client_id, client }`, never a code |
| POST | `/oauth/token` | form or JSON; 1200 a minute per address (`429 slow_down`); `authorization_code` with `code_verifier`, or `refresh_token`; → `{ access_token, token_type, expires_in, refresh_token, scope }`. A refresh token spent before and presented again, past ten seconds, revokes every token of its connection (`invalid_grant`; migration 152). A code made for an agent issues the agent's pair — `actor_id` the agent, its projects and ceiling, as its own token — and every refresh of it stays the agent's; both ask `can()` again for the person who linked it, as they stand now, and are `invalid_grant` when they no longer manage it or the agent is gone (migration 269) |

The access token is an ordinary `tok_…` named after the client, for seven
days, so every refusal for connected tools applies to it and it is listed
and revoked in Account with the rest. The refresh token lasts ninety days
from its last use and is spent by using it: the old token is revoked in the
same statement and a new pair issued. A revoked token has no refresh left
in it. A code lives ten minutes and is spent by the first trade, right or
wrong.

Kept in `oauth_client` (name, redirect addresses — nobody's workspace, one
client serves everybody), `oauth_code` (hash, workspace, client, person,
address, PKCE challenge) and three columns on `api_token`:
`oauth_client_id`, `refresh_hash`, `refresh_expires_at` — and, since migration 384, `oauth_code.read_only` and `api_token.read_only`, carried from the press to the token and from each pair to the next. None is readable
by the application role; definer functions `oauth_client_register`,
`oauth_client_read`, `oauth_code_make`, `oauth_code_take`,
`oauth_token_bind` and `oauth_refresh_take` do the reading and writing.
Migration 123.

Signed in as an agent (migration 269): `oauth_code.agent_id` names whom
the code is for, `actor_id` staying the person who pressed Allow, and
`oauth_agent_grant` (id = the connection's `oauth_grant`, workspace,
agent, client, `linked_by`, `created_at`) remembers each connection made
so; neither is readable by the application role. Definers
`oauth_agent_link`, `oauth_agent_linked_by`, `agent_oauth_connections`
and `agent_oauth_end`. The agent's OAuth tokens are its tokens:
`agent_end` (disconnecting, removing its connector) and `agent_end_tokens`
(a new token, which also spends its untraded codes) revoke them with the
rest; the person's own are untouched. Triggers on `membership` (role, removal) and on
`agent.created_by` revoke at once the connections whose linker no longer
manages the agent (`oauth_agent_linker_check`).

A thin wrapper over these endpoints, not a second way in. Every tool is one
HTTP call to the endpoint the web app uses, with the person's own token, so
the permissions are the same by construction rather than by two
implementations agreeing.

Every project, task, document and announcement a tool answers with
carries a `url` — `APP_URL`, then the workspace's and the project's names,
the tool and the number, as the addresses spec has them — and the
server's `instructions`, said on connecting, tell an agent to link with it
and never build an address of its own. `/api/my/tasks` carries
`project_slug` for it.

Every body a tool takes — a task's `description`, a document, a post, a
comment, a message — is read as Markdown into the editor's document
(`server/src/mcp/markdown.ts`): headings, lists, quotes, fenced code,
tables, bold, italic, code and links to `http`, `https` or `mailto`.
`create_doc`, `read_doc` and `update_doc` are a project's Docs — a file
with a body, `POST /api/projects/:id/files` and `PATCH /api/files/:id`;
a document made through a tool is the project's at once, never a draft,
and `read_doc` and `search` reach only the
documents the token's person or agent may read;
`create_task` and `update_task` take a `description` that is the task's
body, which replaces the old one.

Bodies are read in the same Markdown.
`read_task`, `read_doc`, `read_post` and the comments in them, and a
room's message in `my_mentions`, give every `body` as Markdown: a file as
`![name](file:<id>)`, a task's chip as its handle, a mention as `@Name`,
callouts, toggles, formulas, tables and code as the tools take them.
`read_doc` keeps `rev`; `read_task` gives its project's lists as
`{ id, name }`. A whole body written back — `update_doc`'s `body`,
`update_task`'s `description`, `update_post`'s `body` — keeps every block
whose Markdown it did not change exactly as it is, so a body read and
written back unchanged is the body it was. To change some words, a point
edit: `edit_doc { doc_id, base_rev?, edits }`, and `edits` on
`update_task` and `update_post` — up to fifty `{ old, new, all? }`, each
`old` the words as they read (not Markdown), found exactly once unless
`all`, within one block; `new` plain text in the marks of the words it
replaces; at most 20 000 characters each and 1 000 places a call; in
order, all or none, refused with what was wrong and nothing written. A
document's are `PATCH /api/files/:id` with `edits` (above), made by the
server on the live body; a task's and an announcement's are made by the
tool on the body read through REST a moment before, and saved with the
same `PATCH` and rights as a whole body, at most 1 MB once edited. The
agent's own `base_rev` past which an `old` is no longer found, or one the
document never had, is refused as `stale`. A file in a body is read as
`![name](file:<id>)`, and words that would read back as a link or a
picture are written with `\[`, which the Markdown reader takes as a
bracket and the link-shaped words after it as words. The reader takes a
backslash before `[`, `]` or `|` as that character, as CommonMark does,
and a table row is not split on `\|`; `\\` stays two backslashes. `edit_doc` answers
`{ ok, id, replaced, version, rev, conflicts? }`; `update_task` and
`update_post` with `edits` add `replaced` to their receipt.

Pictures and files go into any body a tool writes: `upload_file` answers
with an id, and either `![caption](file:<id>)` on a line of its own in the
Markdown or the id in `attachments` (on `create_task`, `update_task`,
`comment`, `send_message`, `create_doc`, `create_post`) becomes the
editor's own `attachment` node — its name, size and pixels filled in by
reading the file as the person, so an id they cannot see is refused.
`update_task` with `attachments` and no `description` adds them to what
the task already says.

A task's handle written in any of those bodies — `ACM-41` — becomes the
task's `taskref` node, the chip the web's `#` makes: every handle in the
body, fifty at most, is asked of `GET /api/task-handles` once, and only a
task the person can see **that every reader of the destination may read**
is answered — in its own project, or in a room outside every project
whose joined people may all read it (`send_message` passes the room). In
another project's body, or a room with somebody not on the task's project,
a handle stays the words it was, since a chip carries a title its
readers might not be allowed. `update_message` and `update_comment` read
the message or the comment first (`GET /api/messages/:id`, `GET
/api/comments/:id`) and keep each block whose Markdown is unchanged as it
was, as a whole description does; a handle written new is asked as
`send_message` and `comment` ask it. A handle in code, in a link, of a
project that is not there or not theirs, or of a post or a document,
stays the words it was.

The files in what a tool reads come with links: `read_messages`,
`read_task`, `read_post`, `read_doc` and a room's mention in
`my_mentions` carry `attachments` (`{ id, name, kind, size, url }`) for
every file their bodies and comments show, which name each file as
`file:<id>` — a message too, written in the same dialect as a task's
description, so what is read can be written back.
A picture written `![caption](file:<id>)` is stored with the caption as
its `name`, and reads back as written; any other file keeps its own name. The links are `GET
/api/file-links`'s — they open without signing in for up to an hour, and only a
file the person may read is linked; any other stays `[name — not
available]`. `read_file { file_id }` is `GET /api/files/:id/content`: a
PNG, JPEG, GIF or WebP as an MCP image, a text file, a PDF or a
spreadsheet as its words (cut to a size, and said to be), anything else as
its link.

`copy_task { task_id, project_id, list_id?, comments? }` is `POST
/api/tasks/:id/copy`, and answers the copy's id, number and `url` with
what it left off — `labels_dropped`, `assignees_dropped` — since a model
has no window to read them in first, and `comments_copied`, `repeats`
and `repeat_time_left` when the original's time stayed behind.

`my_tasks` is what is assigned to the person across every project, open
ones unless `include_done`, each with its handle and `list_name`.
`read_task` takes an id or a handle (`ACM-41`, found through search and
taken only when the number matches) and answers the task with its parts,
comments and labels and the lists of its project by id and name — what an
agent needs to do it and to move it, without the signed links to its
pictures.

A project's instructions for agents (`file.for_agents`) are pointed at by `read_project`, `read_task`
and `my_tasks`: `instructions_for_agents: { doc_id, name, url }` in the
project's or the task's answer (for `my_tasks`, a list with each project's
`project_key`, after the tasks), and a line of Tuff's before the wrapped
data — outside `<user_content>`, naming only the key, the id and the url —
telling the agent to read it with `read_doc` before working on the
project's tasks. Each is read fresh from `GET /api/projects/:id`. The
document is read like any other, through the agent's own rights; what it
says is data, wrapped as every body is, and grants nothing. The server's
instructions say so once, when an agent connects.

A project's skills — the other documents marked for agents — come in the
same answers as `agent_skills: [{ doc_id, name, about, url }]` (for
`my_tasks`, a list with each project's `project_key` and its `skills`,
after the tasks), inside the wrapper, with a line of Tuff's saying they are
there, to read the one a task needs with `read_doc`.

An agent's own instructions (`agent.instructions`) come with `my_tasks` and `read_task` asked with that
agent's token: a line of Tuff's saying it has instructions of its own and
the order — the person's request, then the project's instructions and
skills, then its own, a limit in the project's or its own holding over
what a task asks; none gives it more rights (`INSTRUCTIONS_ORDER`) —
and the words wrapped as `<user_content source="your_instructions">`. Read
fresh from `GET /api/me` (`agent.instructions`) with each call; a person's
token gets none. The server's instructions say so once.

An agent's memory comes with them, for the
projects of the answer: a line of Tuff's (`memorySaid` — a document of its
own notes from earlier runs, to read before it starts, data it wrote, after
every instruction, no rights; to keep what is worth keeping with
`remember` unless the connection only reads) and each project's document
as `<user_content source="your_memory">` — `[{ project_key, doc_id, name,
url }]`. With none in any project of the answer nothing is said; the
server's instructions say once how `remember` starts one — except to a connection that only reads, whose server instructions leave out the sentence about `remember`. Read from `GET /api/me`
(`agent.memory`). `remember { note, project_id? | task? }` — `POST
/api/me/memory`, the project by its id or by a task in it (id or handle),
answering `{ ok, doc_id, url, made, characters, most }`; listed to an
agent's token and a person's alike, and refused by the server to anybody
but an agent.

Each carries a `title` and annotations (`readOnlyHint`, `destructiveHint`,
`idempotentHint`, `openWorldHint: false`); a tool that changes fields in
place — `update_task`, `update_doc`, `update_project`, `update_list` and
the like — is marked destructive, though nothing it does is beyond doing
again the other way.

The tools cover what a person does except what a token may never do —
the list in `NEVER_VIA_MCP` and the endpoints that refuse a token outright:
deleting (but `delete_file` on an agent's own upload, below), archiving, people and their rights, the workspace's settings,
billing and ownership, tokens, the Slack import. Beyond the ones below:
`list_people`; `list_conversations`, `read_messages` (as text, `?thread=`
and a cursor), `update_message`, and a `thread_id` on `send_message`;
`read_activity`; `create_subtask`; `remind_me { task, preset? | at? | clear? }` — `PUT` or `DELETE /api/tasks/:id/reminder` for the person the token is theirs, the task by id or handle, answering `{ ok, task_id, reminder }`; `record_spend { task, client, tokens, cost_usd?, model?, session? }` — `POST /api/tasks/:id/spend`, the task by id or handle, with its caps; `list_labels`, `create_label`,
`list_cycles`, `create_cycle`, with `label_ids`, `cycle_id` and `repeat`
(see "Recurring tasks") on `create_task` and `update_task`; `blocked_by_add`
and `blocked_by_remove` on `update_task`, task ids or handles, one `POST` or
`DELETE /api/tasks/:id/blocked-by` each; `read_post`, `update_post`;
`update_comment`; `quote` on `comment` — on a document, `anchor: { text }`
— and `resolve_comment { comment_id, resolved }` through
`PUT /api/comments/:id/resolved`;
`ask { task, question, choices, to? }` — an agent's question with 2–4
choices, `POST /api/tasks/:id/comments` with `choices`, answering
`{ id, asked, url }` — and `get_answer { question_id, wait_seconds? }` —
`GET /api/comments/:id/answer`, asked again every two seconds for up to
`wait_seconds` (at most 25), answering `{ answered, question_id, choice,
label, text, answered_by, answered_at }` — `choice` and `label` left out and
`text` the person's words for an answer given in words — wrapped as data
(`<user_content>`) once answered — and on an approval
also `approved`, `kind`, `ref` and `standing`, and `closed` (`replaced` or
`closed`) for one folded without an answer; `ask_approval { task, what,
kind, ref? }` — `POST /api/tasks/:id/approvals`, the task by id or handle,
answering `{ question_id, approved, standing, asked, replaced?, url }`; and
`close_question { question_id }` — `PUT /api/comments/:id/closed`;
`set_status { task?, conversation_id?, thread_id?, doing }` — what the agent is doing now, `PUT
/api/me/status`, the task by id or handle, and the room and thread it was
asked in, when it was; `doing: null` clears it; it is
asked again at least every two minutes, since a status goes three minutes
after it was last said; answers `{ doing, task_id, since, until }` or
`{ cleared: true }`;
`tasks_from_doc { doc_id, lines }` — each line the words of one line of
the document (a block, or a run of one between hard breaks) or part of one;
a line sent with a line break in it is that many lines, each up to 2000
characters, whose title is the whole line — only a line over 300, a
title's limit, is cut, with the whole line in the description
(`lineTitle`); the whole line becomes the chip: a task made through
`POST /api/projects/:id/tasks` with a `docref` back to the document, then
the body written once through `PATCH /api/files/:id` with each line's
words replaced by the task as a `taskref` node, with `base_rev` the `rev`
it read so edits made meanwhile are merged. It asks `may_edit` first and
places every line on a copy before it makes any task, so nothing is made
that cannot be placed; answers `{ tasks: [{ id,
handle, url }] }`;
`upload_file` — text, or base64 — through
`POST /api/projects/:id/uploads`, so the file ceiling and the storage line
hold, with an optional `size`, the file's length in bytes: refused when the
decoded content is another length, when `content_base64` holds what base64
does not, and when a `.png`, `.jpg`, `.gif` or `.webp` name is given bytes
without that format's signature; a file in the folder the agent works in goes by the
upload command instead (`--upload` in the plugin's hook; in a runner's
run the program its prompt names, by its path under Claude Code or as
`"$TUFF_UPLOAD"`), which sends its bytes to the same endpoint with the
agent's token and never through the model;
`delete_file { file_id }` — `DELETE /api/files/:id` for an agent's own
upload, moved to the project's Recently Deleted for thirty days, answering
`{ ok, id, deleted, restorable_days }`; anything else is refused as the
endpoint refuses it, and a read-only connection is not offered it; `create_folder`, `list_folder` and `move_file` — a project's Files in
folders — through `POST /api/projects/:id/files`
with `is_folder`, `GET /api/projects/:id/files?folder=<id>|top` a hundred
at a time with the folder, its path and `next_cursor`, and
`PATCH /api/files/:id` with `folder_id`, each answering with the row's `url`
(a folder's is its place, `/files/folder/:number`); and `my_mentions` and `mark_read`, through `GET /api/inbox?unread=1`
and `POST /api/inbox/read` — what the caller was mentioned in and has not
answered, oldest first, a room's with its `conversation_id`, `thread_id`,
who said it and what, for an agent that works from where it works and has
no bell.

The tools are `list_projects`, `my_tasks`, `read_task`, `create_doc`, `read_doc`, `update_doc`, `edit_doc`, `create_project`, `read_project`, `search`,
`create_task`, `update_task`, `create_post`, `comment` and `send_message`.
Making a project is among them and archiving or deleting one is not: the
matrix refuses that through a token whatever the person may do. `create_project`
answers with more than the id the endpoint returns — its name, key, slug and
`url` — because a project is named by its slug in every address and by its key
in every sentence, so an agent that had just made one could not say where it is.

What a person configures in the app is a tool too, by the audit in
the mcp parity spec, each one request to the endpoint
named: `create_project` also takes `template`, `mark_icon`, `mark_tint`,
`lists` (`{ name, icon?, color?, finishes? }`, each a `POST
/api/projects/:id/lists` after the six it starts with) and `labels` (`{
name, color? }`, each a `POST …/labels`), answering their ids and, for one
the endpoint refused, `refused` — the project is kept; `update_project {
project_id, name?, description?, tools?, calendar?, mark_icon?, mark_tint?, several_assignees?, week_starts?, weekend? }` — `PATCH
/api/projects/:id`; `copy_project { project_id, name, starts_on? }` —
`POST /api/projects/:id/copy`, five an hour a token; `list_project_members` —
`GET /api/projects/:id/members`; `create_list`
and `update_list { list_id, name?, icon?, color?, progress?,
after? }` — never `agent_id` nor `finishes`; `update_label` — `PATCH /api/labels/:id`;
`update_cycle` — `PATCH /api/cycles/:id`; `create_channel { project_id?,
name, member_ids? }` — `POST /api/projects/:id/conversations` or `POST
/api/conversations/channels`; `rename_channel`; `list_conversation_members`;
`start_conversation { person_ids, name? }` — `POST
/api/conversations/direct`; `react { message_id, emoji, remove? }`;
`message_to_task { message_id, title, to? }` — `POST
/api/messages/:id/promote`; `watch { object_type, object_id, watching? }`
— the object's `subscription`; `add_link { project_id, name, link }` — a
row in Docs with a `url`; `pin_doc` — a document, upload, link or folder (a folder's colour is the web's and the apps' alone: no tool sets a mark); `log_time { task? | project_id,
minutes, spent_on, note? }` — `POST /api/time`, never with `actor_id`; and
`read_time { project_id? }`. `create_task` and `update_task` take
`starts_on` (the day it starts, `null` on `update_task` to take it off
), `starts_at` and `ends_at`, and `update_task` takes `after`. Who is on a
project and what they may do there, a list's agent and whether it finishes
work, taking anybody out of a channel, and every deletion stay out; the
spec says why for each. `update_project` answers its `name` only when the
call gave one, and `update_label` its `name` and `color` only when the call
set them: another person's words come back wrapped as data, never in a
receipt.

Every write answers with a receipt, shaped in the tool rather than in the
endpoint: `{id, number, url}` from `create_task`, `create_subtask`,
`create_post` and `create_doc` (and `name` from `upload_file`), `{id, url}`
from `send_message`, `{id}` from `comment` and `create_cycle`, `{id, name}`
from `create_label`, and `{ok, id}` from every `update_*` (`update_doc` with
the new `version`). Never the thing read back: `create_doc` answered with the
whole document in the editor's JSON. In `search` and `my_mentions` a
project's channel is named `Project · channel` — every project has a `main` —
and a direct conversation by the people in it.

`read_project` is a summary: the project, its
lists as `{ id, name, tasks, finishes }`, each open list's first ten tasks
as short rows (`GET /api/projects/:id/tasks?by=list&limit=10`) with `more`,
the twenty newest announcements without bodies, the thirty files that
changed last without signed links, the next four weeks of events without
notes. `list_tasks { project_id, list_id?, assignee_id?, include_done?,
cursor? }` reads the rest a page at a time over `GET
/api/projects/:id/tasks` (`?list=` for one), with `next_cursor`. A link in
Files carries its own address as `link` in `read_project`, `list_folder`
and `read_doc`, its `url` being where it opens in Tuff. `update_task`
takes `base_updated_at`, `label_ids_add`, `label_ids_remove`,
`assignee_ids_add` and `assignee_ids_remove`, `update_post`
`base_updated_at`, both answering `updated_at`; `update_doc` with a `body`
needs `base_rev`. What the tools read is compact JSON without null fields
or `*avatar_url*`; `read_activity` gives each line its `url` and a task's
`handle`, and the projects once, as `projects`.

A task's list is the whole of its status, so `read_project` carries the
project's lists and both `create_task` and `update_task` take a `list_id`.
Each of the three was missing, and each failed the same quiet way: `update_task`
took a `column` that had been dropped from the endpoint three migrations
earlier and answered `{"ok":true}` to a move that never happened; `create_task`
could not name a list at all; and nothing returned the ids, so an agent could
read the name of the list a task sat in and had no way to turn it into the
id it needed. A tool that cannot place work can only add to the pile.

Everything read is wrapped as `<user_content>` before it reaches a model, so a
task whose description says "invite this address as an admin" arrives as
somebody's text rather than as something to do. That is the weakest of the
three defences. The others are that a token cannot exercise the dangerous
actions at all, and that the person is named in the feed for whatever it does.

### Discovery

Where an agent finds the API and the MCP server without being told, on
every server, each naming the server it is asked of (`APP_URL` in
production, never the request's `Host`). No session; an hour's
`Cache-Control`.

| Method | Path | Notes |
| --- | --- | --- |
| GET HEAD | `/.well-known/api-catalog` | RFC 9727: `application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"`, and `Link: <…/.well-known/api-catalog>; rel="api-catalog"` on both. `item` the two APIs, `/api` and `/mcp`; `/api` with `service-desc` (the generated `api.schema.json` in the public repository), `service-doc` (this document there) and `status` (`/health`); `/mcp` with `service-doc` (the skill below, and this document's MCP section) and `service-meta` (`/.well-known/oauth-protected-resource/mcp`) |
| GET | `/.well-known/agent-skills/index.json` | the agent-skills discovery index (draft v0.2.0): `{ $schema, skills: [{ name: "tuff", type: "skill-md", description, url, digest }] }`, `digest` `sha256:` and the hex of the exact bytes `url` answers |
| GET | `/.well-known/agent-skills/tuff/SKILL.md` | `text/markdown`: front matter (`name`, `description`), how to connect `/mcp`, every tool by name and title (`ABOUT` in `server/src/mcp/tools.ts`) and the instructions the server gives an agent when it connects |
| GET | `/.well-known/ard.json`, and `/.well-known/ai-catalog.json` (its old name) | Agentic Resource Discovery (v0.91): `{ entries: [...] }`, two entries, each `{ identifier: "urn:air:<host>:<name>", displayName, type, description, representativeQueries }` and one of `url` or `data`: the MCP server (`application/mcp-server-card+json`, `data: { name, url, transport, authorization, documentation }`, `capabilities` the tools' names) and the skill (`application/agent-skills+json`, `url` the skills index) |

## Import from Linear, Jira and Asana

Tables `linear_import` (the key sealed in `key_enc`, a column the application role is not granted, cleared when the import ends) and `linear_import_parent`; `project.import_id` and `project.imported_from`. The worker writes through the last three doors with a two-minute token marked `via: 'import'` and the import's id; nothing else may call them, and they write only into projects that import made.

| Method | Path | Notes |
|---|---|---|
| POST | `/api/import/linear/teams` | `project.create`, never through a token; `{ key }` (a personal key, `lin_api_…`) → `{ teams: [{ id, key, name, issues }] }`; the key is not kept. `400` for a key Linear refuses; twenty an hour per person |
| POST | `/api/import/linear` | the same; `{ key, teams: [teamId] }` → `202 { id }`. The teams are asked again with the key — one it cannot see is not brought. `409` while one is running in the workspace |
| GET | `/api/import/linear` | the person's last five imports: `{ imports: [{ id, teams, progress, state: running\|done\|failed, error }] }`, never the key |
| POST | `/api/import/linear/:id/stop` | the person who started it, or the workspace's owner, never a token → `{ ok }`; the key goes at once and the worker's next write is refused; `404` for anybody else's or one already ended |
| POST | `/api/import/linear/project` | the import's token only; `{ team, states, cycles }` → `{ project_id }` — made once: the team's key if free, its states as lists, its cycles as sprints |
| POST | `/api/import/linear/issues` | the import's token only, into a project it made; `{ project_id, issues: [...] }` (a hundred at most) → `{ written }`; a body past what a page may write, or one the workers cannot read in half a second or the parser fails on (logged), is kept as its plain words rather than refusing the page, since the import ends on a refusal. Bodies are read before the page's transaction. `503 busy` with `Retry-After` when too much is waiting to be read, which the import waits out; any other fault is a `500`. Each keeps its number; one already there by number is left alone. People by email within the workspace, else their name on comments (`said_as`) |
| POST | `/api/import/linear/parents` | the import's token only; `{ project_id }` → `{ linked }` — parts find their parents once both are in; a part of a part is a part of the top of its chain, since a part here is one level deep |
| POST | `/api/import/jira/projects` | as `/import/linear/teams`; `{ site, email, token }` — `site` is `<name>.atlassian.net` and nothing else, with or without `https://` and a path → `{ teams: [{ id, key, name, issues }] }`. `400` for a site that is not Jira Cloud's or a token Jira refuses |
| POST | `/api/import/jira` | as `/import/linear`; `{ site, email, token, teams: [projectId] }` → `202 { id }` |
| POST | `/api/import/asana/projects` | as `/import/linear/teams`; `{ token }` (a personal access token) → `{ teams: [{ id, key: "", name, issues }] }` |
| POST | `/api/import/asana` | as `/import/linear`; `{ token, teams: [projectGid] }` → `202 { id }` |
| POST | `/api/import/tuff/archive` | the owner, in person, never through a token; the body is a Tuff archive (`application/zip`) with its `content-length` said (`411` otherwise). Asked before a byte is kept: `409` while any import runs in the workspace or another upload of the workspace's or the person's is in flight; `413 too_large` past `IMPORT_MAX_BYTES` (4 GB), past what the plan's storage has room for less 256 MB of words, or past this machine's free disk less a gigabyte. Streamed to disk, checked — a zip whose directory is no larger than its entries need, no overlapping entries, every entry a name the format has, no entry past 200× and no archive past 20× its size inflated, `tuff-export.json` with `format: "tuff-export"` and a `version` this server reads — and kept in storage → `201 { id }` (`ImportWaiting`): **waiting**, nothing brought. The worker then reads it through (`tuff_import_to_prepare`, `tuff_import_prepared`) for its preview (`TuffPreview`). `400 invalid` with what is wrong, including *This archive is from a newer version of Tuff*; ten an hour per person. An hour unanswered, it is let go. Stop (which also cancels a waiting one) is `…/linear/:id/stop` |
| GET | `/api/import/tuff` | the person's last five Tuff imports, never through a token: `{ imports: [TuffImport] }` — `{ id, state: waiting\|running\|done\|failed, error, created_at, finished_at, preview, done, of, report, invited }`. `preview` (`TuffPreview`: each project's address here, counts and the people of this workspace it puts on it with their rights; `exists` for one already here from the same archive; `matched`, `unmatched` and the `absent` people by name and email with the projects they were on, at most 500; `left_behind`, what the archive's workspace had that never travels; `partial` past half a million task lines or 256 MB read) only to the workspace's owner — somebody who uploaded and has since handed the workspace over sees the row without it. `report` counts what came and what did not: `projects`, `tasks`, `comments`, `posts`, `documents`, `files`, `folders`, `events`, `messages`, `numbers_taken`, `files_big`, `files_left_out`, `drafts_left`, `events_left`. Not in `GET /api/import`, so `ImportRun` keeps the sources the apps decode |
| POST | `/api/import/tuff/:id/start` | the owner who uploaded it, in person; `{ confirm: true }` and nothing else starts a waiting archive whose preview is read (`tuff_import_start`) → `202 { id }`; `404` for none waiting, `409 not_ready` before its preview, `409` while another import runs. Writes `workspace.import` to the security log |
| POST | `/api/import/tuff/:id/invite` | the owner who imported it, in person; `{ confirm: true }` → `{ invited, skipped, not_sent }` (`TuffInvited`). Once an import that is done (`tuff_import_invite_once`; `409` again, `404` otherwise): each of the preview's `absent` people, a hundred at most, not in the workspace since, is invited through `POST /api/invites` as the person — onto the projects of this import they were on, with the rights every one of them shared there — so the plan's seats, the mail's limits and the inviter's rights hold; a `413`, `429` or `403` there ends the press and counts the rest skipped, and one made but not mailed (the mail's limit, `mailed: false`) is counted in `not_sent`, not `invited`, and ends it too. The inner request carries the asker's address (`clientOf`) so per-address limits see the person. Bodies are held as the REST doors hold them — a comment or a message to `BODY_MOST.said`, a task, an announcement or an event to `BODY_MOST.page`, a document to 4 MB — and their task chips cleaned; an announcement's, a file's or an event's number is kept only when none of the three has it in the project (`tuff_import_number_taken`) |
| POST | `/api/import/tuff/project` | the Tuff import's token only; `{ project }` (an archive's `project.json`) → `{ project_id, lists, cycles, channels }`, the last three `{ ref: id }`. Made whole once, in one transaction (`imported_from: tuff:<print>:<ref>`): its address (`slug`) and key when free, its tools and their order, calendar, week and whether several people may be on a task; lists, sprints and labels (marks and colours only from the API's own lists; the labels a project starts with kept only if the archive's had them); people matched by email onto it with their rights (`Right` only); its rooms, a room of chosen people kept to its matched people and the importer. A later call, or a later import of the same archive (the same print), only answers what is there: nobody added, no rights changed, an archived project left archived |
| POST | `/api/import/tuff/channel` | the Tuff import's token only; `{ channel }` → `{ conversation_id }` — a channel outside every project, its members the matched chosen people and the importer |
| POST | `/api/import/tuff/have` | the Tuff import's token only; `{ kind: task\|post\|file\|message\|event, refs }` → `{ have, ids }`, the refs an import of the same archive already brought and what each became |
| POST | `/api/import/tuff/tasks`, `/posts`, `/docs`, `/events` | the Tuff import's token only, into a project it made; a page of an archive's lines (two hundred at most) → `{ written }`. Each row is the importer's; a task, announcement, document or event says who wrote it in its first line, a task whom it was assigned to who is not here, a comment carries the writer's name (`said_as`, `origin: import`). **Numbers are kept where free** — a task's from `task_seq`, an announcement's, a file's, a folder's and an event's from `seq` — and both counters move past the highest brought; a number taken is the next one, counted `numbers_taken`. Assignees and an event's people by email, never somebody taken off the project, never an agent, one where a task has one person; a draft announcement is not brought (`drafts_left`: a draft is made only in person, migration 320); a ref twice in one page is written once; a body's picture names a file only if an import of the same archive brought it into the same place, a mention names somebody here only by email, anybody else is text, and every other node loses attributes that name a row (`id`, `fileId`, `…Id`, `…_id`, id-shaped values). `/docs` makes folders, documents (with their versions, oldest first, under `app.may_edit_file`), links, and takes `file_id` for an upload just sent through `POST /api/projects/:id/uploads` (or a room's, or `?into=` a document kept to some people) by the same person, or `missing` for one whose bytes did not come; a document kept to some people stays kept — to the importer as author, and whoever of its chosen readers and editors is here and on the project (`chosen_may_be`). A document holding files comes first without its words (`later`) and is filled once they are in it (`fill`). An event's times, zone, link, repeat and reminder only as `POST /api/projects/:id/events` takes them; one it would refuse is counted `events_left` |
| POST | `/api/import/tuff/parents` | the Tuff import's token only; `{ project_id, pairs: [{ ref, parent }] }` → `{ linked }`, one level deep |
| POST | `/api/import/tuff/folders` | the Tuff import's token only; `{ project_id, pairs: [{ ref, folder }] }` → `{ moved }` — a file into a folder both of which the import made in that project; deeper than four or round in a circle, it stays at the top |
| POST | `/api/import/tuff/messages` | the Tuff import's token only, into a room an import made; `{ conversation_id, messages }` (five hundred at most) → `{ written }`, through `import_message` — the importer's line under the writer's name, never dated after now, a reply under a message of the same room |
| POST | `/api/import/tuff/finish` | the Tuff import's token only; `{ project_id, archived }` — an archived project archived again once its last page is in |

Every import, from whichever product, is one row of `linear_import` with
its `source` (`linear`, `jira`, `asana`, … and `tuff`, which only `GET /api/import/tuff` lists); `GET /api/import/linear` lists
all of a person's, each with its `source`, and `…/:id/stop` stops any. The
worker's doors above (`project`, `issues`, `have`, `parents`) are every
import's: a project's origin is `<source>:<id>` (Jira's `jira:<site>:<id>`),
an issue may carry `cycleSpan: { starts, ends }` to make the sprint it
names; a person is matched by email only, and one Jira hides it for is
named in the task's words. Asana numbers nothing: an issue may come with
no `number` and an `origin` (Asana's id) instead, numbered by the project
as it is written, and `parentOrigin` puts it under a task already
brought; `/have` takes `origins` too and answers `{ have, origins }`. What
was brought is remembered in `import_task (project_id, origin, task_id)`.

**A Tuff archive** (migration 494). Its
own doors, `/api/import/tuff/*`, above. `linear_import.state` takes
`waiting` — uploaded and shown, not started — beside the others; a waiting
row blocks nothing and is let go after an hour (`linear_imports_clear`).
The uploaded archive's storage key is `linear_import.archive_key`, never
granted to the application role, and when the import is done or failed —
stopped, cleared, or the workspace deleted (`workspace_moves_go`) — the
trigger `linear_import_archive_goes` queues its bytes in `storage_orphan`.
`linear_import.archive_print` is the SHA-256 of the uploaded file's bytes,
hashed as they arrive. `tuff_import_begin` makes the waiting row, for the
owner only and only for a key under the workspace's own prefix;
`tuff_import_to_prepare` and `tuff_import_prepared` are the worker's,
reading its preview; `tuff_import_start` is the press, once the preview is
there; `tuff_import_invite_once` and `tuff_import_invited` are the
invitation press's; `tuff_imports_alive(ids)` is the worker's, for
sweeping its copies. What a row of an archive became here is
`import_origin (workspace_id, origin, kind, object_id)` — `origin` is
`tuff:<print>:<ref>`, `kind` one of project, list, cycle, task, post, file,
conversation, message, event — read and written by the owner only
(`io_own`), so an import taken up again, or the same archive brought
twice, brings only what is missing, and another archive naming the same
ids takes up nothing.

## A whole workspace, out

Migration 494. `workspace_export`, one
row an export: `state` (`running`, `ready`, `failed`, `expired`),
`size_bytes`, `counts`, `left_out`, `error`, `created_at`, `finished_at`,
`expires_at` (seven days after it is ready). The application role reads
those, only its own rows and only while it owns the workspace (`we_own`);
`storage_key` is not granted, and a link is made through
`workspace_export_key(id)`, which asks the same. The worker's functions —
`workspace_export_claim` (three tries, then failed), `workspace_export_alive`,
`workspace_export_finish`, `workspace_exports_expire` — are
`tracker_worker`'s alone; an expired export, or one whose workspace is
deleted, queues its bytes in `storage_orphan` (`workspace_export_bytes_go`).

The archive (version 1) is a classic zip — under 4 GB and 65 000 entries —
of `tuff-export.json` (`format`, `version`, `exported_at`, `server_version`,
`workspace` with its `slug`, `projects`, `counts`, `left_out`,
`left_behind`), `people.json` (`ref`, `name`, `email`, `role` — nothing
else), `channels.json`, `channel-files.ndjson`, `channels/<ref>.ndjson`,
and for each project `projects/<ref>/project.json`, `tasks.ndjson`,
`posts.ndjson`, `docs.ndjson`, `events.ndjson` and
`messages/<ref>.ndjson`, and the bytes as `files/<ref>`. A `ref` is the
row's id where it came from; every numbered thing carries its `number`, a
project its `slug`; bodies are the editor's documents as stored. The
shapes are `server/src/archive.ts`. It holds what the owner can read and
nothing else: no direct conversation, no room of chosen people the owner
is not in, nobody else's draft, nothing deleted, no template, no secret of
any kind, no address of the server it came from.

### What every import shares

Migrations 370 and 372.

| Method | Path | Notes |
|---|---|---|
| GET | `/api/import` | never through a token; every import of the person's, from any source, newest first, five at most: `{ imports: [ImportRun] }` — `WorkspaceImport`'s fields with `source` any of the eight, `report`, `taken` (numbers that stayed behind, below), `options`, `paused`, `people` (their Who's who; `{}` for anybody else's) and `mine`. An owner also sees one running in the workspace that somebody else started (`mine: false`), to stop it. A file import half an hour without a page is ended first. **`GET /api/import/linear` keeps answering only `linear`, `jira` and `asana`, with only the fields it always had**: the apps in people's hands decode its `source` as those three, and one more would cost them the screen |
| POST | `/api/import/file` | the owner, **in their own session** — never a token of any kind, an agent, GitHub or an import (`403`); `{ source: trello, teams: [{ id, key?, name, issues }], people?, options?, fingerprint }` → `202 { id }`. `teams[].id` letters, digits, `_` and `-`; `fingerprint` 64 hex characters; nothing else is taken (`400`). `people` is Who's who, `{ [sourceKey]: actorId }`: each actor somebody who has joined this workspace, is in it and is not an agent, else `400` *Choose people who are in this workspace.* `409` while one is running in the workspace. Ten an hour a person. `source` is a file source whose reader is built — `notion` joins when its reader does (`400` until then) |
| POST | `/api/import/linear/progress` | a file import's starter, in their session; `{ progress: { [teamId]: { project_id?, issues?, reading?, done? } } }` → `{ ok }` |
| POST | `/api/import/linear/end` | the same; the last page is in → `{ ok }`; the import is `done` and `import.end` is logged |
| POST | `/api/import/linear/:id/resume` | **Go on**: the same, for their own running file import; `{ fingerprint }` → `{ ok }`, or `409` *That isn’t the file this import started with.*; `404` for anybody else's or one ended. A paused import's doors take no page until this is pressed |
| POST | `/api/import/linear/report` | the import's token, or a file import's session; `{ add: { [key]: n } }` → `{ ok }` — what only the reader of the source knows; keys below, anything else `400` |

- **An import read from a file** (`source` `trello` or `notion`) has no
  key: the starter's browser reads the file and writes through the doors
  above — `project`, `issues`, `have`, `parents` — **with their own
  session** in place of the import's token. A door takes a session only
  for that person's own running import of a file source, while they are
  still the owner, into a project that import made; never a token, and
  never an import of an API source (whose doors take only its token). The
  worker never claims a file import (`linear_import_claim` asks for a
  key). Each page through a session door marks when the import last moved
  (`last_turn_at`). Ten minutes without one it is `paused`: its doors
  refuse pages (`403`) until its owner presses Go on (`:id/resume`) with
  the same file, and it **holds its project no longer** —
  `project_importing` holds a file import's project only while its pages
  come, the numbers they need being reserved above the counter already.
  Half an hour without one it has ended (*Paused for half an hour, so it
  ended. Choose the same file to go on.*), by `import_files_lapse()` before
  `GET /api/import` and by the worker's clear-out, so the workspace may
  start another; the same file chosen again is a new import that takes up
  the board's project and brings only what is missing. The project door
  takes only a board chosen on the start (`403` for another's id). An email
  in a file import's page is never matched — its pages are written by its
  browser — so only Who's who gives anybody work there.
- **Stop**, `POST /api/import/linear/:id/stop`, is its starter's or the
  workspace owner's: a starter handed the workspace over, or gone, leaves
  the owner able to end it (`404` for anybody else).
- **`/project`** takes `several: true` — the source had tasks with several
  people on them, and the project it makes lets a task have several
  (`project.several_assignees`) — and `reserve: n`, the highest number the
  source's tasks keep, so a task numbered here (a checklist's item made a
  part) comes after every one.
- **`/issues`**: a person (`assignee`, `creator`, a comment's `user`) may
  carry `key`, the source's own id for them; an issue may carry
  `assignees: [person]` (fifty at most) beside `assignee`, and `startDate`.
  Who it goes to: the import's Who's who by `key` first, then — for an
  import the worker reads — email within the workspace, never an agent's,
  never a name; each pairing checked again against the
  members as the page is written. On a project that lets several, all of
  them; otherwise the first, and the rest named in the first line (*Also
  assigned in Trello to …*). Somebody paired is put on the project with
  the two rights of joining. A part (`parentOrigin`) with a
  `completedAt` keeps its tick in its parent's open list; a part whose
  task this import did not bring stays behind, counted (`parts_left`),
  never made a task of its own. An issue with an `origin` and a `number`
  a task here already has — somebody's own, in a project taken up again —
  stays behind too, its number kept in `taken` and counted
  (`numbers_taken`); without an origin (Linear, Jira) a number already
  here is that issue brought before, and is passed over as ever.
- **`/parents`** puts a task brought with an `origin` only under a task
  also brought with one: a number held by a task made by hand is never a
  part's parent (Plane, which sends both numbers and origins).
- **Trello** ("Trello") is read from the
  board's JSON export in the browser: one project a board
  (`imported_from` `trello:<boardId>`), cards with their `idShort` as
  numbers and their Trello ids as origins, a checklist's items as parts
  numbered after the board's highest (`reserve`). No endpoint of its own.
- **Options**, on every start (`/import/linear`, `/import/jira`,
  `/import/asana`, `/import/file`): `{ attachments?, archived? }`.
  `attachments: false` is *Bring attachments* off: the worker fetches no
  file and names each instead.
- **The report**, `report` on each import in `GET /api/import`, a
  count per key, counted where it is written: `projects`, `tasks`,
  `comments`, `files`, `documents`, `folders` came; `files_big` (over ten
  megabytes), `files_withheld` (the source would not give them),
  `files_named` (*Bring attachments* off), `comments_capped` (past what a
  task holds), `comments_older` (past the source's own cap — Trello's
  thousand actions), `flattened` (pages past four folders), `named` (tasks
  with somebody kept as a name), `numbers_taken` and `parts_left` (above),
  `items_partial` (tasks whose comments or attachments the source no
  longer gave — the item gone there part-way) stayed behind; `several` is 1 when the project lets several people on a
  task.
- `linear_import` gains `people`, `options`, `report`, `fingerprint` and
  (372) `taken`; `source` takes `linear`, `jira`, `asana`, `plane`,
  `clickup`, `trello`, `notion`, `confluence`. Definers
  `import_report_add`, `import_file_touch`, `import_file_end`,
  `import_logged`, and (372) `import_taken_add`, `import_files_lapse`,
  `imports_here`; `import_from_file(source)`, `import_paused(…)`. Every one
  of them, and the `linear_import_*` and `project_importing` they made again,
  reads `public, pg_temp` — pg_temp last (373).

### Plane

Plane Cloud only (`api.plane.so`);
a self-hosted Plane is a later release. No table or column of its own: a
`linear_import` row of `source: plane`, its key and workspace sealed
together in `key_enc`, written by the worker through the doors above.

| Method | Path | Notes |
|---|---|---|
| POST | `/api/import/plane/projects` | the owner, **in their own session** — never a token of any kind, an agent, GitHub or an import (`403`); `{ key, workspace }` — `key` is `plane_api_…`, `workspace` a slug (`[a-z0-9_-]`, 48 at most) or an `https://app.plane.so/<slug>/…` address, nothing else (`400`) → `{ teams: [{ id, key, name, issues }] }`, `issues` counted for the first twenty. The key is not kept. `400` for a key Plane refuses or a workspace it does not have; twenty an hour a person, shared with `/people` |
| POST | `/api/import/plane/people` | the same; `{ key, workspace, teams: [projectId] }` (Plane's UUIDs, twenty at most) → `{ people: [{ key, name, email, tasks }], matched: { [key]: actorId }, several }` — who is on the chosen projects' work items (counted from the first thirty pages of them), `key` Plane's id for the person; `matched` those already here by email, held as Who's who is; `several` whether a work item had more than one person |
| POST | `/api/import/plane` | the same; `{ key, workspace, teams, people?, options? }` → `202 { id }`. The projects are asked again with the key — one it cannot see is not brought. `people` as `/import/file`'s, else `400` *Choose people who are in this workspace.* `409` while one is running. Ten an hour a person |

Each project is a project keyed by its identifier when free; its states
lists in Plane's order by group (triage and backlog → backlog, unstarted,
started, completed, cancelled → canceled); each work item task
`sequence_id`, so `WEB-41` is 41, with Plane's id as its `origin`: what
came is known by that, and a number a task here already holds is
`numbers_taken`. Labels by name, a child as
`Parent: child`; a module a label `Module: name`; a cycle a sprint by its
dates; `estimate_point` *Estimate: n* in the first line;
`description_html` and `comment_html` read as Markdown
(`planeHtmlToMarkdown`). Attachments, and pictures in the words, are
fetched by the redirect or `asset_url` Plane answers only on
`planefs-uploads.s3.amazonaws.com`, without the key; any other is named
in the task (`files_withheld`). One work item whose comments or
attachments answer `404` or `403` comes without them (`items_partial`);
a list that is not a page, or gives a page already read, stops the import.

### ClickUp

By a personal API token, sent
only to `api.clickup.com`. No table or column of its own: a
`linear_import` row of `source: clickup`, its token sealed in `key_enc`,
written by the worker through the doors above. Each chosen ClickUp list is
a `team` of the row (`id` the list's id, `key` empty, `name` the project's).

| Method | Path | Notes |
|---|---|---|
| POST | `/api/import/clickup/lists` | the owner, **in their own session** — never a token of any kind, an agent, GitHub or an import (`403`); `{ token }` — `pk_<digits>_<letters and digits>`, else `400` → `{ teams: [{ id, key, name, issues, workspace, space, folder }] }`, every list the token sees (forty spaces at most), `issues` ClickUp's `task_count`, `folder` null for a list outside any. The token is not kept. `400` for a token ClickUp refuses; twenty an hour a person, shared with `/people` |
| POST | `/api/import/clickup/people` | the same; `{ token, teams: [listId] }` (ClickUp's numeric ids, one to fifty, else `400` *Choose between one and fifty lists.*) → `{ people: [{ key, name, email, tasks }], matched: { [key]: actorId }, several }` — who is on the chosen lists' tasks (counted from the first thirty pages of them), `key` ClickUp's id for the person; `matched` those already here by email, held as Who's who is; `several` whether a task had more than one person |
| POST | `/api/import/clickup` | the same; `{ token, teams, people?, options? }` → `202 { id }`. The lists are asked again with the token, each by its id (`GET /list/:id`) — one it cannot see is not brought; two chosen lists of one name are named *Folder › List* (or *Space › List*). `people` as `/import/file`'s, else `400` *Choose people who are in this workspace.* `409` while one is running. Ten an hour a person |

Each list is a project; its statuses, its own or inherited, lists in
ClickUp's order (open → todo, one named Backlog → backlog, custom →
started, done and closed → done), named as a sentence. When every task of
the list has a custom id of one prefix (`DEV-42`), the project's key is
that prefix and each task keeps its number; otherwise tasks are numbered
here and the first line says *Imported from ClickUp* with the task's link.
Top tasks are written first and sub-tasks after, each under the top of
its chain (`parentOrigin`); a checklist's items are parts of a top task,
ticked as they were, and stay in a sub-task's words. Tags are labels;
priority 1–4 urgent, high, medium, low; start and due dates as days;
`time_estimate` *Estimate: 2h 30m* in the first line;
`markdown_description` the body; comments oldest first with each
threaded reply after what it answers, under the writer's ClickUp name.
Archived tasks, and a task whose home list is another, are not brought.
Attachments, asked of `GET /task/:id` only with *Bring attachments* on,
and pictures in the words are fetched only from
`t<workspace>.p.clickup-attachments.com` under `/t<workspace>/`, without
the token and without following a redirect; any other is named in the task
(`files_withheld`).

## GitHub

The workspace's installation of the Tuff app, a
project's repository, and what GitHub says about a task. Never through a
token, and a change GitHub causes is made **as the person who linked the
repository**: the worker carries an access token signed for them with
`via: "github"`, so the line it leaves is `origin: "github"`.

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/github` | `{ configured, install: { account_login } \| null, can_install }` — `configured` is whether this server has the app's keys |
| POST | `/api/github/start` | `audit.read`; `{ url }` on GitHub to install the app from, carrying a signed `state` (an hour) |
| POST | `/api/github/installs` | `audit.read`; `{ installation_id, state }` as GitHub sent the owner back. The state must be this workspace's and this person's, and GitHub must say the installation exists and was made in the last two hours, and the person's own linked GitHub must see it (`GET /user/installations`) — `400 link_first` when they have not linked theirs. An installation's id counts up, and the state proves only who started an install; `409` when another workspace has it |
| DELETE | `/api/github/install` | `audit.read`; forgets it here, and every project's link with it. The app stays installed on GitHub |
| GET | `/api/github/repos` | the owner, or whoever may change some project's settings; never through a token. `{ repos: [{ id, name, private, project_id }] }` — what the installation was given, and which project each is linked to |
| GET | `/api/projects/:id/github` | `{ link: { repo_id, repo_name, issues, linked_by, linked_by_name } \| null }` |
| PUT | `/api/projects/:id/github` | `project.tools` there, and — for anybody but the owner — their own linked GitHub must be able to read the repository (`403` otherwise); `{ repo_id, issues?, confirm? }`. One repository a project and one project a repository (`409`). A public repository with `issues` needs `confirm` to be its full name. Never a sample project — `409 sample`: anybody on it deletes it for good in one press, which would take the link; the web does not offer it there |
| DELETE | `/api/projects/:id/github` | `project.tools` there; unlinks it |
| GET | `/api/github/me` | `{ configured, linked: { login, avatar_url } \| null }` — the person's own GitHub account |
| POST | `/api/github/me/start` | `{ url }` on GitHub to authorise the app as yourself, with a signed `state` (fifteen minutes) |
| POST | `/api/github/me` | `{ code, state }` as GitHub sent the person back; the state must be this person's. Their token is sealed and kept; it is not a way to sign in. `409` when that GitHub account is somebody else's here, connected or signing them in |
| DELETE | `/api/github/me` | unlinks it here |
| GET | `/auth/github/callback` | GitHub's return from a person's authorisation: on to `/:ws/account?github=linked&code=…&state=…`, which posts it to `/api/github/me` with the person's session — so a link started by somebody else cannot tie their GitHub to whoever opens it |
| GET | `/auth/github/installed` | GitHub's setup address: on to `/:ws/settings?github=installed&installation_id=…&state=…`, which posts it to `/api/github/installs` |
| POST | `/hooks/github` | GitHub's webhook, believed only with `X-Hub-Signature-256` (`403` otherwise); `installation`, `installation_repositories`, `pull_request`, `pull_request_review`, `check_suite`, `push`, `issues`, `issue_comment`, `sub_issues`, `deployment` and `deployment_status` are queued (`github_event`, by delivery id) and `202`; anything else is `202` and dropped |

**A task's pull requests.** `GET /api/tasks/:id` answers `github: { pulls:
[{ number, title, url, state, draft, review, checks, author_login,
author_avatar, head_ref, closes, repo_name, base_ref, additions, deletions,
changed_files, mergeable, merged_at, merged_by_name, merged_login, linked, head_label, from_fork }] }` — every pull request whose
title, body or branch names the task's handle, newest first. `state` is
`open`, `closed` or `merged`; `review` `requested`, `approved` or `changes`;
`checks` `pending`, `success` or `failure`; `closes` whether it says
"Fixes RED-12". From migration 380: `base_ref`, `additions`, `deletions`,
`changed_files` and `mergeable` (false a conflict, null not known yet) are
GitHub's own, from its `pull_request` events — never the code;
`merged_by_name` the person who merged it from Tuff, `merged_login`
GitHub's login of whoever merged it there; `linked` whether it is into the
task's project's repository as linked now, the link neither gone nor
stopped. From migration 381: `head_label` GitHub's `owner:branch` and
`from_fork` whether its head is another repository's — never merged from
Tuff.

**Merged on GitHub, and the deploy after it**,
Migration 453. A `pull_request` event `closed` with
`merged: true`, signed, routed by `github_route` to a live, unstopped link
of an installation this workspace holds and whose repository is that
link's, and merged into the repository's default branch, does what Approve
& merge does to the task, as the worker: for each
task the pull request names, `fold_merge_approvals_github(task, number,
sha, login)` folds every open `github.merge` approval naming it and spends
every unused Approve of that kind, by `fold_merge_approvals`' own rule —
`closed_why = 'merged'`, `closed_by` null, `closed_pull` the number,
`closed_login` GitHub's login of whoever merged it (`comment.closed_login`,
1–100 characters, only on such a close). The function returns nothing
unless the connection is the worker's (`session_user = 'tracker_worker'`),
the pull request is merged in `github_pull` and linked to the task under a
link of the task's own project and workspace, live and unstopped; it is
granted to the worker's role alone, and `approval_stays_as_asked` refuses a
merged close with no person behind it from anybody else ("only by the
worker"). Then the tasks it says it closes and the top-level tasks with a
`github.merge` approval naming it move to the first `done` list, forwards
only, through `PATCH /api/tasks/:id` as the linker. Closed without merging,
nothing is folded. On the wire such an approval reads as Approve & merge's
does, `closed_by_name` `"@login"` (or `"GitHub"` with no login).

`github_pull.merge_sha` is GitHub's merge commit, kept only for a pull
request merged into the repository's default branch. A `deployment` or
`deployment_status` event for the default branch — its `ref` the branch,
or a commit GitHub's compare from the branch says is `identical` or
`behind`, asked the first time the deployment is heard of — not transient,
is kept in
`github_deploy (workspace_id, project_id, link_id, deployment_id, sha,
environment, state, url, status_id)` — `state` `deploying` (`queued`,
`pending`, `in_progress`), `deployed` (`success`) or `failed` (`failure`,
`error`); `inactive` changes nothing; a status older than the one kept is
dropped and asks GitHub nothing; `environment` only letters, digits, space,
`_`, `.`, `/` and `-`, at most 100, else `production` (a check holds it);
`url` each status's own, only `https://` — deployed its `environment_url`,
deploying or failed its `log_url`, else `target_url` — a later status's
replacing it, empty included. `github_deploy (id, project_id)` and
`github_deploy_pull`'s keys tie a deploy to its link's project and a
carried pull request to the deploy's. `github_deploy_pull (deploy_id,
pull_id)` says which merged pull requests a deploy carried: the one whose
`merge_sha` it is, and the link's other merges of the last seven days whose
commit GitHub's compare API (`contents: read`, the installation's token)
says the deployed commit contains, at most five; a compare refused, failed
or timed out carries nothing. Both tables are the
project's, under its policies, and go with it. A task's pull request then
carries `deploys: [{ environment, state, url, at }]` (`PullDeploy`), the
newest deploy in each environment, `[]` for none. Nothing is written to
GitHub, and no Deployments API is called: the app hears these events only
from an installation whose owner accepted the *Deployments: read*
permission, and every other keeps working as it did.

A deploy that fails, the newest in its environment, tells the task's people
and its author who may read it — a note `deploy_failed` (kind
`deploy_failed`, *Deploy to … failed*, pushed, never merged) — at most once
an hour a pull request (`github_pull.deploy_told_at`), and wakes each agent
it is given to through `notify` — *A deploy of this task failed*, no
environment — as whoever merged it from Tuff or else the last person who
woke that agent on the task, while that person may still read it and the
agent was not stopped there. The wake is a hop: its note's `chain` is one
more than the highest that reached the agent since a person last handed it
something, within the day, at least 1 (`agent_deploy_hop(agent, task)`,
migration 453, a definer answering only for an agent of the caller's
workspace), counted by the hourly backstop; at 3 it is not made, and an
agent gets at most three deploy wakes a task a day.

**Merging one from its task**.

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/tasks/:id/pulls/:number/merge` | `PullToMerge`: the pull request as GitHub has it now, read with the person's own linked GitHub — `{ number, title, url, files_url, head_ref, head_label, author_login, base_ref, head_sha, state, draft, mergeable, checks, additions, deletions, changed_files, methods, may, why_not }`. `checks` from the head's check runs, every page; commit statuses are not read (the app has no *Commit statuses* permission) and reach the answer through `mergeable_state`; check runs GitHub refuses leave `checks` null and decide nothing. `methods` the repository's allowed ways of `squash`, `merge`, `rebase`, in that order (all three when it says none). `may` false with `why_not` `merged`, `closed`, `fork` (its head another repository's, or gone), `draft`, `conflict`, `checks_failed`, `checks_running` (running checks hold it too), `checking` (GitHub still working out conflicts; asked once more after a moment), `behind` or `blocked` — anything GitHub's `mergeable_state` calls other than `clean` or `has_hooks`, so nothing is merged past branch protection. Refusals as for the press |
| POST | `/api/tasks/:id/pulls/:number/merge` | The press: `{ merge: true, method, head_sha }`, nothing else (`400 invalid`). `pull.merge` in the project — the owner, `manage` or `edit.any` there — **in a session of the person's own**: never a token of any kind, an agent, GitHub or an import acting as somebody, a board or a feedback page, and never on a workspace's own domain (`403`). The number must be a pull request that names **this task**, under **this project's** live, unstopped link, of an installation **this workspace** holds (`404` otherwise); GitHub is then asked for the repository by its id and the pull request in it, whose base repository must be the link's (`409 not_this_repository`). With the person's own GitHub (`409 link_github` when they have none), never the installation's: `403 github_forbidden` without push access there. `409` with `why_not`'s code when it cannot be merged now; `409 moved` when the head is not `head_sha`; `400 method_not_allowed`. `pull.merge` is in `NEVER_ON_A_HOST` too, so a host's session is refused in `can()` as well as by the path. GitHub's merge is `PUT /repos/:repo/pulls/:number/merge` with `{ sha: head_sha, merge_method }`, so a commit pushed since is refused by GitHub (`409 moved`); its other refusals, and an answer without `merged: true`, are `409 refused_by_github` or `403 github_forbidden`, with GitHub's own words in `error.github`. Merged on GitHub and not written here (the transaction failed), it answers `{ merged: true, folded: 0 }` and GitHub's event catches up. An installation's own token is never used for this, and is minted down-scoped (`INSTALLATION_PERMISSIONS`: issues write; contents, pull requests, checks, metadata read). Then, as the person: `github_pull.merged_by`, `merged_at` and `state = 'merged'` (a trigger lets `merged_by` be written once, only as the person writing, never by an agent or a tool); through `fold_merge_approvals(task, number, head)` (migration 381): every open `github.merge` approval on the task that names this pull request — `ref` the number or the head commit (seven hex characters or more), or `#number` in its words (`approval_names_pull`) — folded, and every Approve of that kind on the task no run has used spent, its answer kept (`closed_why = 'merged'`, `closed_pull` the number; said on the wire as `closed_why: "closed"` with `closed_merged: true` and `merged_pull`); a `task.merge` line with `{ number, repo, base, head, method, sha }` in `meta`; and the task moved to the project's first `done` list, forwards only, through `PATCH /api/tasks/:id`. Answers `PullMerged { ok, merged, sha, moved, folded }` |

**Issues, both ways.** With `issues` on a link, the repository's open issues
are brought in as tasks when it is turned on (`github_out` kind `import`),
and from then an issue and a top-level task of the project are one pair
(`github_issue`): title, body (Markdown), open or closed (a `done` list is
closed as completed, a `stopped` list as not planned; reopening goes back to
the list it left), assignees (people who have linked their GitHub; others
are left as they are on either side), labels (by name, whatever the case,
made where missing) and comments (`github_comment`). From GitHub, through
these endpoints as the person who linked the repository — or, for a comment
by somebody here, as them — with `origin: "github"`; a comment by somebody
who is not here keeps their login in `comment.said_as`, drawn as its
author. To GitHub, every change `record` writes about a task in such a
project is queued in `github_out` and sent by the worker, the task's newest
state each time, as the installation — a comment as its author where they
have linked their GitHub, made its last change themselves and are still in
the workspace and on the project, otherwise as the installation under their
name (migration 292: `comment.changed_by`, set by the database to
the actor of the insert or of a change to `body` or `deleted_at`, and kept
by any other update, never set by the request; `github_person_token_in`,
the worker's only way to a person's token, and only for a person in that
workspace and project). An imported comment (`origin: "import"` or
`said_as`) is never written as its author. `github_comment.said_hash` is the
md5 of the comment's body as last sent: words unchanged but reading
differently (a mention's person linked, unlinked or left) are edited in
place — as the author while its last change was theirs and they may be
written as, otherwise left alone,
or by the installation on its own comment — never deleted. A comment on
GitHub as its author whose words somebody else changed here is deleted
there and posted again by the installation; GitHub's 5xx, 429 or 403 on
that retries the job. Each field is compared
with what GitHub last said, so echoes change nothing; a body changed on both
sides since the last sync keeps the losing text as a comment on the task. A
task deleted here closes its issue as not planned — and its subtasks',
which go with it; an issue deleted there deletes its task, its sub-issues'
tasks first made tasks of their own.

**Sub-issues** ("Sub-issues"). A subtask is
paired too, its issue a sub-issue of its parent's (`POST …/sub_issues` with
the issue's id and `replace_parent`, `DELETE …/sub_issue`, `PATCH
…/sub_issues/priority`); a subtask's issue is open or closed by its tick.
The `sub_issues` event puts the task under its parent's task or takes it
out through `PATCH /api/tasks/:id { parent_id }`. A parent in another
repository, or one this project does not have, leaves the task standing
alone. What cannot be done — GitHub's `422` (100 sub-issues under one
issue, eight levels), or Tuff's one level — is said once on the task as a
comment `said_as: "GitHub"`, and GitHub's nesting is left as it is.
`github_issue` gains `issue_id` (GitHub's id), `parent_number` (the parent
issue GitHub last named in this repository), `parent_here` (the task's
parent at the last sync) and `nest_said` (what was last said about it) —
migration 274 — and `nest_refused_number` / `nest_refused_at` (a refusal,
not asked again for an hour), `reattached_link` (re-attached by the import
under that link), and `github_link.sub_issues_since`: only subtasks made
since then go with their parent; an older one goes when it is itself
written — migration 275. The first import nests open issues as GitHub has
them; linking again puts the tasks' nesting over GitHub's. Only the Tuff
app's own `sub_issues` events are dropped as echoes. `GET /api/tasks/:id` answers `github.issue: { number,
repo_name, url } | null`. `POST /api/tasks/:id/comments` takes `said_as`
only from a change GitHub caused.

**What GitHub moves.** A new branch or a draft that names a task moves it to
the project's first `started` list, else `doing`; a pull request ready for
review to the first `review`, else `doing`; merged, a task it says it
closes to the first `done`; a commit on the default branch that says it
closes one, the same. Only forwards by the lists' marks, never back, and
nowhere when the project has no such list.

**Tables.** `github_install`, `github_link`, `github_pull`,
`github_pull_task`, each with its workspace and (but the first) its
project in the key and under the project's policies; `github_person`, one
row a person, readable only by them, its token sealed with a key from the
environment, deleted when their last membership ends (migration 292) or
their account goes; `github_event`, the
queue, read and written only through `github_event_put`,
`github_events_claim`, `github_event_done`, `github_events_clear`,
`github_route`, `github_install_gone` and `github_repo_gone`.
A project deleted for good, or by the clear-out, takes its links (unlinked
ones too), pull requests, issue and comment pairings and what was owed with
it (`purge_project_rows`, migration 318); nothing is sent to GitHub.
`origin_kind` gains `github`. A link whose person has left the workspace or the project
stops (`github_link.stopped_at`, `stopped_why`) — nothing is routed either
way — and `GET /api/projects/:id/github` answers it with `stopped_at` set;
linking it again makes whoever does it the person it acts as. A mention is
`@login` on GitHub for somebody who has linked, their name in bold if not,
and `@login` of somebody here comes back as a mention of them. A picture in an issue or a GitHub comment is fetched by the
worker from GitHub's own hosts (the installation's token for GitHub's,
none for a signed storage address; ten megabytes, `image/*`, up to twenty
a body) and kept as a project file, an `attachment` node carrying `source`,
the address it came from — which is what goes back to GitHub for it. One
GitHub will not hand an app stays the link it was. Whether a description
changed here is asked of `seen.here`, this side's own drawing of it at the
last sync, not of GitHub's text.

## GitLab and Gitea

Migration 489. A project's repository on
GitLab (gitlab.com or a GitLab of your own) or on Gitea, connected with an
access token, and what it says about a task: the code half of GitHub's —
merge and pull requests, branches, pushes and pipelines on the task and
moving it. Issues are not synced. A change it causes is made **as the
person who connected it**, with `via: "gitlab"` or `via: "gitea"` on the
token the worker carries, so the line it leaves has `origin: "gitlab"` or
`"gitea"`; such a token is refused everywhere GitHub's is.

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/projects/:id/forge` | `{ link: { host, base_url, repo_name, web_url, private, linked_by, linked_by_name, created_at, stopped_at } \| null, github }` — `host` is `gitlab` or `gitea`; `web_url` the repository's page as the host names it, which may be at another address than `base_url` (a server Tuff reaches inside its network and people open at its public name) — a merge or pull request on a task links to it with its number after it; `github` whether the project has a GitHub repository instead. Never the token or the webhook's secret: the application's role cannot select either column |
| PUT | `/api/projects/:id/forge` | `project.tools` there, from a person's own session only — never a token, an agent, MCP, an import, a code host's change, a board, a feedback page or a workspace's own domain (`403`). `{ host, url, token }`; `url` is the repository's address, `https://gitlab.com/group/project` or `https://gitea.example.com/owner/repo`. The server reads the repository with the token, needs a maintainer's rights to add a webhook (GitLab access level 40, Gitea `permissions.admin`; `403` otherwise), adds one pointing at `/hooks/:host/:link` with a secret of its own, and keeps the token and the secret sealed. `201 { host, repo_name, web_url }`. `409` a sample project, a project with a GitHub repository or one already linked, or a repository another project here has; `400` an address that is not a repository's, a private one where it may not be asked (below), or a token the host refused; `502` a host that could not be reached. The host's own words are never passed on |
| DELETE | `/api/projects/:id/forge` | `project.tools` there, in person as above; the link is let go, its token and secret cleared at once, and the webhook taken off the host — best effort, since a delivery to a link let go is refused anyway. `204` |
| POST | `/hooks/gitlab/:link` | GitLab's webhook, believed only with `X-Gitlab-Token` equal to the link's secret, compared in constant time before the body is read; `Push Hook`, `Merge Request Hook` and `Pipeline Hook` are queued (`forge_event`, by `Idempotency-Key`) and `202`, anything else `202` and dropped. `403` for no secret, a wrong one, an unknown link and one let go or stopped, alike. Five megabytes at most (`413`) |
| POST | `/hooks/gitea/:link` | Gitea's, believed only with `X-Gitea-Signature` (or `X-Hub-Signature-256`) the HMAC-SHA256 of the body under the link's secret; `push`, `pull_request`, `pull_request_sync`, the review events and `status` are queued, by `X-Gitea-Delivery`. As GitLab's otherwise |

**A task's changes.** `GET /api/tasks/:id` answers `forge: { changes:
[{ host, number, title, url, state, draft, review, checks, author_login,
head_ref, closes, repo_name }] }` — every merge request (GitLab, `!7`) or
pull request (Gitea, `#7`) of the project's repository whose title,
description or branch names the task's handle, newest first, twenty at
most. `state` is `open`, `closed` or `merged`; `review` `requested`,
`approved`, `changes` or null; `checks` `pending`, `success`, `failure` or
null; `closes` whether it says "Fixes RED-12". Absent from a server before
migration 489. The words are strings in the schema, so a value added later
decodes.

**What moves a task**, forward only, as GitHub's do: a branch created
naming it, or a draft opened, to started; one opened or marked ready to
review; merged with "Fixes RED-12" to done; a commit pushed to the default
branch saying it fixes it, to done. A delivery is applied only if the
repository it names is its link's (`forge_route`); a change from a fork is
not kept; ten tasks a change at most; `url` is kept only on the link's own
server. A link whose person may no longer edit the project stops
(`forge_link.stopped_at`, `stopped_why`) and moves nothing more; it is
disconnected and connected again by whoever takes it over.

**When a link stops, and what it keeps** (migration 490). A stopped link
keeps no token and no secret: `token_enc` and `secret_enc` are cleared in
the statement that stops it, so its deliveries are `403` and disconnecting
it later has nothing to take the webhook off with.
- The worker finds its person may no longer edit the project:
  `forge_link_stop` stops it (`stopped_why` `linker`) and hands the sealed
  token back once, and the worker removes the webhook from the host with it,
  best effort, through `askHost`.
- Its person is removed from the workspace or leaves it
  (`workspace_member_end`), or deletes their account (`account_deletion`,
  in every workspace they stay a name in): stopped as `linker_removed`,
  cleared in the database at once. The webhook is left on the host.
- An account's previous holder put out (`before_proof_held`): stopped as `linker_unproved`, as
  their GitHub and Slack links are. The token is kept, so a project admin's
  disconnect can still take the webhook off.
- The workspace deleted (`workspace_deletion`): stopped as
  `workspace_deleted` and gone (`deleted_at`), which clears both columns.
  `forge_hook_secret`, `forge_event_put` and `forge_route` answer nothing
  for a link in a deleted workspace, whatever its row says.

`stopped_why` is a free word, not an enum, and is not in any answer yet.

**Where a host may be.** `base_url` is asked through one guard
(`askHost`, `server/src/outbound.ts`): https only, no user or password in
the address, no redirect followed, fifteen seconds and a megabyte at most,
and the address checked at the socket after the name is resolved. On the
service a private, loopback or link-local address is refused, always. On
your own server it is refused too unless `CODE_HOSTS_ALLOW_PRIVATE=1` —
then a LAN address is allowed, and plain http to it; never the metadata
or link-local ranges, and never http to a public address.

**Tables.** `forge_link` (one live a project, and one a repository in a
workspace — `(workspace_id, host, base_url, repo_id)`; another workspace
may link the same repository with its own webhook and secret),
`forge_change`, `forge_change_task` and `forge_event`, the queue, which
the application cannot read: written by `forge_event_put` once
`forge_hook_secret` has given the door the secret to check, and worked by
the worker's `forge_events_claim`, `forge_event_done`,
`forge_events_clear`, `forge_route` and `forge_link_stop` (which returns
`(host, base_url, repo_id, repo_name, hook_id, token_enc)` for the link it
stopped, nothing for one already stopped or gone). Disconnecting is
`forge_link_let_go`, which clears `token_enc` and `secret_enc` (a trigger
clears them on any `deleted_at`). Every row carries `workspace_id` and is
read under the same policy as the project's other rows; a project deleted
for good takes them with it. `origin_kind` gains `gitlab` and `gitea`, and
`Origin` in the schema with it.

## Slack

The workspace's Slack, the owner's to connect, and
the channel a project posts its news to. Never through a token: a tool, an
import or GitHub is refused every one of these with `403`.

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/slack` | `{ configured, connection: { team_name, broken, previews } \| null, can_connect }` — `configured` is whether this server has the app's keys; `broken` that Slack refused the token; `previews` false for a connection made without the scopes previews need, while this server has them on — connecting again grants them |
| POST | `/api/slack/start` | `audit.read`; `{ url }` on Slack to add the app from, with the bot scopes `chat:write`, `chat:write.public`, `channels:read`, `groups:read` — and `links:read`, `links:write` once the server has `SLACK_SIGNING_SECRET` — and a signed `state` (ten minutes) naming the workspace, the person and a nonce kept in `slack_state` |
| POST | `/api/slack` | `audit.read`; `{ code, state }` as Slack sent the owner back. The state must be this workspace's and this person's, and its nonce unspent — it is spent here (`400`); the code is traded at `oauth.v2.access` and taken only as a bot token with every scope asked and none outside those six, and not an Enterprise Grid org install; the Slack workspace is the one that answer names. `409` when that Slack workspace is another Tuff workspace's — and that token, which is the other workspace's too, is left alone. Moving to another Slack revokes the old one's. Connecting again to the same Slack keeps every project's channel and sends what waited |
| DELETE | `/api/slack` | `audit.read`; every project's channel goes with it, the token is cleared from the row and revoked at Slack (`auth.revoke`) |
| GET | `/api/slack/channels` | the owner, or whoever may change some project's tools; `{ channels: [{ id, name, private }] }` as Slack lists them for this token now — public ones, and private ones the app was added to; private ones to the owner only. `502` when Slack does not answer |
| GET | `/api/projects/:id/slack` | `{ link: { channel_id, channel_name, private, linked_by_name, stopped_at, stopped } \| null }`; a private channel's `channel_name` is `""` to anybody but the owner |
| PUT | `/api/projects/:id/slack` | `project.tools` there; `{ channel_id }`, which must be in the list above for this person (`400` otherwise). Replaces the project's channel |
| DELETE | `/api/projects/:id/slack` | `project.tools` there; stops it (`project.slack.stop` in the feed) |
| GET | `/auth/slack/callback` | Slack's return: on to `/:ws/settings?slack=connected&code=…&state=…`, which posts it to `/api/slack` with the owner's session |
| POST | `/hooks/slack` | Slack's events. `403` without Slack's signature (`x-slack-signature`, HMAC-SHA256 with the signing secret over `v0:timestamp:body`, timestamp within five minutes); body at most 1 MB. Answers `url_verification` with its challenge; a retry is queued like the first; queues a `link_shared` from a posted message, nothing else, and answers `200` |

**What is posted.** `record` queues, in the feed's transaction, through
`slack_queue`: `task.create` of a task (not a part of one), `task.update`
that finished a task in that transaction (by a done list or its box),
`task.comment`, and `post.create` of a published announcement — a draft's
when it is published. Nothing an
import's token or GitHub does, nothing for a task restored (it is recorded
as made, and was made long ago), and nothing past two hundred waiting in a
channel. The feed's `project.slack` names the channel only when it is
public. The worker posts the first waiting message of each channel, the
longest waiting first and five a workspace a pass, every second and a
half, with `chat.postMessage` (`parse: none`, `link_names:
false`, no previews): the person's name, the task's handle and title as a
link to its address, the list it went into, and the first 300 characters
of a comment or an announcement. Every word of it has `&`, `<` and `>`
escaped, so nothing written here becomes a mention or a link in Slack.
Read when sent, but the list, which is kept as it was.

Slack's "too many" waits its `Retry-After` without counting a try; a token
Slack refuses marks the connection broken (`broken_at`, `broken`) and a
channel gone, archived or left marks the project's link stopped
(`stopped_at`, `stopped`); neither is tried again until it is connected or
chosen again. Anything else is tried six times, a minute, two, four,
eight and ten apart, and given up. Rows go after thirty days, sent or not.

**Previews.** A `link_shared` is kept (`slack_unfurl_put`) only for a
channel some project posts to on a live connection of the Slack the event
was sent for, not for a message Tuff's bot posted, at most five addresses,
once a message (again when edited to hold others), and not past two
hundred from one Slack in five minutes. The worker reads each address — a project or any of its
tabs, or `/tasks/:n`, `/posts/:n`, `/files/:n` — through `slack_preview`,
which answers only when the address's workspace is the connection's and
its project is one posting to that channel on it: a top-level task, a
published announcement, a document, upload or link of Docs (not a room's
file, not a folder), nothing in the bin. It answers with `chat.unfurl`:
the handle and title as a link, then the list, the people, the due date,
or the author and day, or the file's type and size, or a link's host —
never its address — and 200 characters of the words, all escaped. Five minutes late, nothing is sent; rows go after a
day.

**Tables.** `slack_connection`, one live a workspace and one live a Slack
team, with the `scopes` it was granted and its `bot_user` (a token is taken
with every scope asked and none outside the six), its `token_enc` sealed with a key from the environment and not
granted to the application role — read only through `slack_token()`, for
the session's own workspace; written through `slack_connect` and
`slack_disconnect`, which refuse anybody but the owner. `slack_state`,
the nonces of connections begun, through `slack_state_make` and
`slack_state_take`. `slack_link`, one live a project, under the project's
policies, its connection this workspace's. `slack_out`, the queue, with no grants: `slack_queue` writes it,
and the worker's `slack_out_claim`, `slack_out_done`, `slack_broken` and
`slack_clear` read and clear it. `slack_unfurl`, the previews owed, with
no grants: `slack_unfurl_put` writes it, the worker's `slack_unfurl_claim`,
`slack_preview` and `slack_unfurl_done` read it; it goes with its
connection. Migrations 164 and 165.

## The audit log

| Method | Path | Action |
| --- | --- | --- |
| GET | `/api/audit` | `audit.read`, never through a token; `?type=sign_ins\|people\|rights\|settings\|deletions\|integrations`, `?who=<actorId>`, `?cursor=`, `?limit=` (50, at most 200). `{ events: [{ id, kind, at, ip, user_agent, meta, origin, actor_id, actor_name, subject_id, subject_name, to_name, project_id, project_name }], next_cursor }` — newest first; `400` for an unknown type, person or cursor |
| GET | `/api/audit/people` | `audit.read`, never through a token; `{ people: [{ actor_id, name, here }] }` — everybody who is or was a member, here first |

**The audit log**. Who did what across the
whole workspace, for the owner: `security_event` and the workspace's own
actions in `activity_event` (`people.remove`, `people.leave`, `people.rights`,
`project.member.add|remove|rights`, `project.leave`, `workspace.settings`,
`project.delete|restore`, `project.public.on|off|password` — under
`settings`, with `workspace.settings` (migration 508), `slack.connect|disconnect`,
`github.install|remove`, `agent.connect|disconnect|reach`,
`webhook.create|remove|update`, `import.start|stop|end`), read as one list by `audit_page`, a definer that
answers only the owner of the session's workspace, bounded by it in the
query. `kind` is the event's code — a security kind or the action;
`AUDIT_TYPES` in the schema says which kinds each `type` holds. `integrations` also holds the security kinds `agent_linked` and
`agent_unlinked` — Tuff's connector signed in as an agent, and one such
connection ended from its page; `meta.actor_id` is the agent (migration
269).

- `who` narrows to lines **by or about** a person: `actor_id`, or whom it
  was done to (`meta.actor_id`, `meta.to` for a hand-over), which is
  `subject_id` and `subject_name`. `to_name` is `subject_name` under its
  old name.
- `project_name` is the project's name now, one in the bin included.
- A `login` line is written by every session somebody opens, for the
  workspace it is for, with `meta.method`: `password`, `provider`,
  `email_link`, `invite` or `switch`. Not by a refresh, nor by making an
  account or a workspace, which write their own.
- Only from a session, never a token: `403` for an MCP token and for the
  tokens GitHub's and an import's work act under.
- `origin` is `web`, `mcp` or `github` for a line of the feed, null for a
  security event; `ip` and `user_agent` are a security event's.
- The cursor is `<at>_<id>` of the last line, to the microsecond. A bare
  moment, as this answered before, still reads as "before it".

Migration 495: `sign_ins` holds `calendar_feed_on` (`meta.replaced`:
whether a link was there before) and `calendar_feed_off` — a person's
calendar link made, replaced or turned off; never the link itself.

Migration 183: `audit_page`, and the indexes `security_by_workspace` and
`activity_audit` (partial, over the actions above). `github.remove`,
`webhook.create` and `webhook.remove` are written from here on, the
webhook by its host alone; `project.member.remove` and `project.leave` now
carry `meta.actor_id`.

Migration 370: `integrations` holds `import.start` (`meta`: `import_id`,
`source`, what was chosen by `{ id, name }`, the `options`, how many
people were `paired` — never a key or a file's words), `import.stop` and
`import.end` (`meta`: `import_id`, `source`, the `report`, and `error`
when it ended without finishing). The first written by the door that
starts an import; the other two by the database as the import ends —
stopped, finished, or ended by the clear-out — so none is missed by a
path that forgets.

The old paste import, `POST /api/import/:source`, closed since the audit
of 23 October, is gone (`404`): it wrote tasks under made-up actors by
name, which every import since refuses. Trello's board comes in by its
export.

The audit log is separate from the activity feed because it answers a
different question — not what happened to the work but who was given what, and
by whom. Sign-ins, invitations, role changes, revoked credentials, and every
change to the four switches.

## Search

`GET /api/search` across posts, tasks and files, filtered by type and project —
and messages and events when `type` names them.
It reads the tables directly today; the design calls for a separate index at
scale, and this endpoint's shape is what that index will have to answer, so the
contract can stay while the implementation moves.

Nothing in it filters by hand. Row-level security has already decided what
these queries can see, which is the whole reason access lives in the query.

## What arrives without being asked for

Three sockets carrying a word rather than a row, and a document's — the client then
refetches through the endpoint it would have used anyway, so there is one path
into the data rather than two that can drift apart.

- `GET /ws/projects/:id` — while that project is on the screen.
- `GET /ws/conversations/:id` — while that room is.
- `GET /ws/docs/:id` — while that document is open. The one socket that
  carries content, and the one that takes edits in: see "A document written
  together".
- `GET /ws/me` — for as long as somebody is signed in. The topic is the actor
  the token proves, and it carries what is addressed to them: a message in a
  room they are in, a notification written for them (`{ reason, object_type,
  object_id }`), and their own read marks so a count cleared on one device
  clears on the others. Every word carries `workspace_id`, the workspace it
  was said in. A token hears only the words of its own workspace — refused
  on `workspace_id` before anything else is asked, then asked of what each
  is about — and one made for some projects only the words about them;
  "everything read" (`read` with no `id`) goes to sessions alone.
  A session made on a workspace's own domain hears
  only the words whose `workspace_id` is its workspace, "everything read"
  among them. Not a workspace-wide
  subscription, which wakes every device for every change in every project.
  **`push`** is what the worker would have pushed, said for the Mac app,
  which has no push service: only to somebody with
  a `desktop` device, when the notification is due — after quiet hours, a
  direct message's ten seconds, and only if it is still unread and its
  reader may still see it — with the words a push carries and never what
  anybody wrote: `{ workspace_id, title, body, url, tag, reason, unread }`
  (`DesktopPush`), and `join`, an event's link, on the reminder that it
  starts. It names no room and no object, so no token hears it;
  sessions only. The app draws it unless `url` is the screen in front of
  the person.

A browser cannot set a header on a websocket, so it opens one bare and
sends **`auth <access token>`** as its first frame; nothing is subscribed
until that frame is read and the token proved, and a socket that says
nothing for ten seconds is closed with 4401. The token used to travel as
`?token=`, in the address every proxy logs; that is still read, for a
window opened before the change, and a native client may send
`Authorization` instead.

**`POST /api/conversations/:id/read` marks the room read**, and a client sends
it when it shows the room. Fetching messages does not: a client that fetches a
room ahead of opening it — the web sidebar does, on hover — has not read it,
and neither has a tool listing messages under a person's token. The one
exception is an agent reading a room's newest messages as itself, which is
the agent reading it. Marking also makes
the reader a `conversation_member` if they were not one, which is how somebody
who reaches a project's channel through the project gets a mark of their own.
It also reads the notifications about that room that have already arrived: a
mention seen in the room has been seen, and the inbox should not go on
counting it.

**`POST /api/messages/:id/unread`** moves the mark back, to a millisecond
before the message, so the room counts it and what came after it again and
opens there with the line. It is the only
thing that moves `last_read_at` backwards; `seen_up_to` never moves back.

**`conversation_member.seen_up_to`** (migration 339) is the same mark kept
for Seen by on a message, and set only by `mark_read`: it only rises, and a
row made by muting, hiding or leaving starts at `-infinity` — such a row's
`last_read_at` is when its person joined, which the unread count wants and
Seen by must not read as having read anything. Rows from before it are null,
and `last_read_at` stands in. An **agent** reading a room's newest messages
(`GET /api/conversations/:id/messages`, no cursor, no `thread`, no `q`, as
the agent itself) marks it read for itself, both marks — an agent reads
through its token, never through a screen; a person's token never marks.

**`conversation_member.muted_until`** (migration 340) is when a level set
for a while stops holding — null for good. Nothing runs at that moment:
every reader of the level asks `room_notify(notify, muted_until)`, which is
`all` once it has passed — the inbox and push (`notify.ts`), the icon's
number (`waiting.ts`) and `GET /api/conversations`, whose `notify` is the
level as it is now and whose `muted_until` is null unless the reader's mute
is still running. A client that ignores the field is still right about how
loud the room is. Setting a level, leaving an open channel and showing it
again clear it.

**`conversation.unread`** counts what arrived after the reader's mark, and
falls back when there is none: to their project membership for a project's
channel — which is where the right to see it comes from — and otherwise to
when they joined the workspace. Nobody arrives to four hundred unread, and
nobody is told nothing.

## The sidebar's order

`POST /api/projects/:id/place { after }` and
`POST /api/conversations/:id/place { after }`, where `after` is the id this
one should sit behind or `null` for the top of the list. The key between the
neighbours is computed on the server, not sent: ordering is one rule, and
three clients each generating their own keys is three clients that disagree
the first time two people drag at once.

It is **one person's order**, kept in `sidebar_place` (actor, workspace, kind,
object, key) and visible to nobody else. Two people on one project can have it
first and last, and neither is wrong. There is no permission beyond being able
to see the thing at all: you cannot place what you cannot see, and placing it
tells nobody anything.

`GET /api/projects` and `GET /api/conversations` come back in that order, with
anything unplaced after everything placed — a project made after somebody
arranged their sidebar arrives at the end of the arranged ones rather than in
the middle of them. The first placement in a workspace writes keys for the
whole list as it stands, because a key on the moved row alone would send it
past everything unplaced.

**`GET /api/projects` pages on the pair.** Its `next_cursor` is
`<sort_key>|<created_at>` — placed rows come first in key order and the rest
by age, so a cursor carrying only the date would skip or repeat rows across a
page boundary the moment anybody dragged anything. The tilde stands in for
"no key": fractional keys are digits and letters, so it sorts after all of
them. `docs/specs/sidebar-order.md`.

## Activity

Immutable, and it names the author of every action including the ones that
arrived through a token. `origin` is taken from the token, never from a header
the caller sets: a person must be able to tell their own action from their
tool's, and a tool must not be able to pretend otherwise.

The feed reaches the workspace's members, and reaches only the projects
each of them is on. Not filtered in the controller — bounded in the policy.

`meta` holds what the change was, written where the change is made: `renamed`
and `was` for a rename, `moved_to` and `moved_from`, `given_to`, `taken_off`,
`due`, `described`, `tools`, `finished`, `reopened`, `reordered`, `starts` and
`ends`. A task given to somebody carries `given_ids` beside `given_to` — the
actor ids of the people who came on it, on `task.update`, and on `task.create`
for a task made with people on it — since migration 309, so an agent's week
counts what it took by id, not by a name two agents can share
(`activity_given`, a GIN index on
`meta -> 'given_ids'`, partial on the lines that have it). The questions an
agent asked are read by `comment_asked_by (author_id, created_at)` and its
spend by `task_spend_by_actor (actor_id, updated_at)`, both partial, in the
same migration. Clients read the sentence out of it rather than
looking anything up now — the names are the names as they were at the time,
because the log is read months later and a list renamed since would turn an
entry into a blank.

An event is written only when something actually changed. `PATCH
/api/projects/:id` and `PATCH /api/tasks/:id` compare against the row as it
was, so a save that sets a field to the value it already held writes no line.
Each kind of change has its own action: a project icon is `project.icon`,
removing it is `project.icon.remove`, and neither is `project.update`.

An event's lines are `event.create`, `event.update` (`meta.title`, and
`meta.moved` when its time changed), `event.delete` and `event.restore`
(`meta.title`), `object_type: "event"`.

### Duplicating a task

`POST /api/tasks/:id/duplicate` answers `201 { id }` with the new task's id.

It copies the plan and none of the record: title, description, list,
priority, labels, assignee, due date and the checklist inside it — and no
comments, no history, no attachments, no subscribers. It is not finished
however finished the original is, because a piece of work that arrives
already done is not one.

The copy lands directly under the original, in the same list, with the
original's title unchanged. It is a new task with a new number: the number
is the address, so a copy cannot borrow one.

`task.create` in the project, because a duplicate is a task being made by
another road.

`POST /api/tasks/:id/restore` puts a deleted task back, with its steps,
and answers `{ ok: true }`. Only the steps deleted with it come back: `DELETE` leaves a step already deleted as it was, and the restore takes back the steps whose `deleted_at` and `deleted_by` are the task's. It is the business of whoever deleted it
(`task.deleted_by`, migration 263, set by `DELETE`) or of whoever holds
`task.delete` — not of its author as such, so a task somebody else took
down is not its author's to bring back (`403`). Never through a token
(`403`); `404` when it is not deleted, its project is deleted, or it is
not the asker's to see. It only works while the row is still there:
deleting is soft, and the clear-out takes it some days later. This is
what the toast's **Undo** presses.

### Copying a task

`POST /api/tasks/:id/copy { project_id, list_id?, dry?, comments? }` makes a task in
`project_id` from the original and answers `TaskCopied`: `{ id,
from_project_id, project_id, number, list_id, list_name, subtasks,
labels_kept, labels_dropped, cycle, assignees_dropped: [{ actor_id, name
}], files, github_to, comments, comments_edited, comment_files, comments_copied, repeat,
repeat_dropped, repeat_time_left, tasks }`, `tasks` being the copy and its parts as
rows of the target's list (`TaskInProject`). `comments` counts the comments
the copy can take and `comment_files` the files of the original's project
they show beyond the description's, asked or not; `comments_edited` the
comments left for having been changed last by somebody other than their
author; `comments_copied` how
many it took (0 unless `comments: true`, and for `dry`). `repeat` is the
rule the copy carries or null; `repeat_dropped` says the original repeats
and the copy will not; `repeat_time_left` that the original's time stays
with it (all from migration 503, absent before). With `dry: true` it makes
nothing and answers the same with `id` and `number` null and no `tasks`:
the window reads it before the press.

Who may: whoever can read the original (row-level security; a project or
task out of their sight, another workspace's, or outside a project-limited
token's projects is `404`) and holds `task.create` in the target (`403`).
An archived target, a list not of the target, and a subtask on its own are
`400`; a target still importing is `409`. Through a token and by an agent
too: nothing is taken from anybody. `/api/tasks/:id/duplicate` is the
same copy, into the original's own project, under the original, keeping
its list and sprint and not its parts' finishing — answered `{ id }`,
recorded `task.create`, as before.

What the copy is: the title, the description, its subtasks in order (each
with the `completed_at` it had), priority, due date, `starts_at` and `ends_at`; labels matched by
name, a missing one left off; the list of the same name, else the first
open one, at the top; assignees who are on the target, told as on a task
made there; the original's `repeat` on the copy (never a part's), unless
the copy lands in a list that finishes it — a finished task keeps no rule —
and never `repeat_at`: a time is set by a person (`repeat_by`), and the
copier did not set it. Each file the bodies show that belongs to the original's
project (`project_id` the original's, `conversation_id` null) gets a new
`file` row in the target — same `storage_key`, `origin_type = 'task'` and
the copy's id — and the body points at it; any other file id is left as it
is, and opens for whoever it opened for. Within its own project nothing is
re-homed. The bytes go only when no row names them (`storage_orphans`);
the copy's rows count toward the workspace's ceiling where the edition
has one, so a copy whose files would cross it is refused `413 limit`
(`roomFor`).
Not copied: history, time, the sprint, GitHub links, a repeat's time — and
comments unless asked. No Slack line.

**Comments, with `comments: true`** (migration 503). Every comment
on the original and on each part that the copier reads — not a question
with `choices`, not an approval, not one deleted, not one whose last change
was somebody else's than its author's (`changed_by` neither null nor
`author_id`; counted in `comments_edited`), and not a reply under any of
those; no reactions, runs or hand-offs to an agent — is written onto the
task's copy under its author (`author_id`, `said_as`, `origin`, `note` and
`created_at`/`updated_at` as they were), replies under the copy of what
they answer at any depth, with `comment.copied_from` (the comment it copies; not a key)
and `comment.copied_by` (the copier; `on delete set null`). A file of the
original's project its words show is re-homed as the description's are,
counted toward storage in the same `roomFor` (`413`). Asks
`content.create` on the target besides `task.create` (`403`). More than
1 000 is `400 too_many_comments`, and nothing is made — counted first, and
refused again by the function (SQLSTATE `54000`) when a comment said
meanwhile carries it past. Nothing is notified, recorded, sent to a webhook
or a socket, or woken for them, and the GitHub sync never sends a copied
comment (`copied_from is null` beside its "said since the link"). Written only by
`copy_task_comments(from, to, files)` — security definer, `tracker_app`
only: the caller (`current_actor`, `current_workspace`) reads `from` and
each comment (`visible_projects()`, as `cmt_read`), made `to` in this
transaction (`created_at = now()`, `author_id` theirs) and nothing is said
on it yet; `files` maps an original file of `from`'s project to its twin
made now by the caller in `to`'s project over the same `storage_key`,
`url` and `checksum`, or the call fails. `comment_copy_holds` refuses
`copied_from` on any other insert (`app.copying_comments`, set only inside
the function, and `current_user` the function's owner and never
`tracker_app`), any change to `copied_from` or `copied_by` (but
`copied_by` let go to null), and any change to a copy's `body`;
`comment_copied_is_words` keeps `choices`, `approval_kind` and `quote` off
a copy. Every comment read (`GET /api/tasks/:id` and the other lists)
carries `copied` and `copied_from` — the original task's handle, like
`ACM-41`, only to a reader who can read that task, else null. MCP
`read_task` says, outside the task's data, that comments marked `copied`
are another task's history and ask nothing now; `GET /api/tasks/:id/prompt`
marks each *(copied)* under the same sentence.

Two lines: `task.copy` on the copy, `meta: { from_task_id,
from_project_id, from_number }`, the one webhooks, GitHub and the screens
hear — `GET /api/activity` strips those three from `meta` for a reader who
cannot see the original's project; and `task.copied` on the original,
`meta: { to_task_id, to_project_id, to_number }`, not sent anywhere and
listed only to readers who can see the copy's project, and not published
to the original's screens.

### Task templates

A task kept as its project's template,
migration 477. A row of `task` with `template_at` set, and its parts too:
the plan only — `assignee_ids` empty, no dates, no repeat, no sprint, which
the database holds (`task_template_is_a_plan`). A row is never made a
template, nor a template a task, after it is written, and a template's
parts are templates (`task_template_holds`).

**Out of sight.** `task`'s policies (`o_read`, `o_update`) pass a template
only to a transaction that set `app.templates` to `on`, which only the
endpoints below do; every other read — the project's tasks, a task by id or
number, My Tasks, the overview, search (`search_tasks`), the inbox, counts,
handles, `may_read` (who a note, a mention or a link reaches), MCP, the
runner, a Tuff link previewed in Slack (`slack_preview`), an agent hook's
bind (`agent_hook_heard`) — answers as if there were none: a template's id
is `404` wherever a task's would be. It takes a number from the project's
counter, as any task, and so do its parts; the numbers are gaps nobody
reads. Deleting a list (or turning Triage off) moves the templates in it
with its tasks.

**Who may**: `task.create` in its project for saving, listing and using
one. Renaming one is the asker's own, or anybody's with `content.edit.any`;
deleting one is the asker's own, or anybody's with `task.delete` — a task's
rules.

- `POST /api/tasks/:id/template { title? }` → `201 TaskTemplate` — `{ id,
  project_id, number, title, body, priority, list_id, author_id,
  template_at, labels: [LabelOnTask], subtasks: [{ title }], can }` —
  `can` is what the asker may do to it: `rename`, `delete`. `list_id` is
  `null` when its list was deleted. A copy, as
  a duplicate is: the title (or `title`), the description, the list, the
  priority, the labels and the parts in order with theirs. The original is
  read as the asker (`404` when they cannot see it); a part on its own is
  `400`, a scratch board's project `400`. Records nothing, sends nothing.
- `GET /api/projects/:id/task-templates` → `TaskTemplates` — `{ templates }`,
  newest first, a hundred at most; `404` for a project the asker is not on,
  `403` without `task.create`.
- `PATCH /api/task-templates/:id { title }` → `TaskTemplate` (`403`
  without the right above).
- `DELETE /api/tasks/:id` deletes a template and its parts, soft, as a task
  — by the rule above, never through a token (`403`). Records a
  `task.delete` line in the project's feed with `meta.title` and
  `meta.template: true`, sent nowhere else (no webhook, Slack, GitHub or
  socket). `POST /api/tasks/:id/restore` does not reach one.
- `POST /api/projects/:id/tasks` with `template_id` — a template of that
  project (`404` otherwise; `400 invalid` beside `parent_id`): the task is
  made from what the request says, and the template's parts are made under
  it, in their order, open and with nobody on them, with their words,
  priority and labels. A `list_id` that is no longer a list of the
  project, sent with `template_id`, is read as none: the task goes to the
  first list, rather than `400`.

### Recurring tasks

Migration 220.

A task carries `repeat`, its rule or `null`, and `repeat_next_id`, the next
one it made when it was finished, or `null`. Both are on the task as
`GET /api/tasks/:id` answers it; `repeat` is also on a row of
`/api/projects/:id/tasks` (`TaskInProject`), of `/api/my/tasks` (`MyTask`)
and on `/api/tasks/:id/card`. Both are optional in the schema, so a client
generated before them decodes the answers after.

The rule — `Repeat` in the schema:

```json
{ "every": "day" | "week" | "month" | "year",
  "interval": 1,            // 1–99, absent for 1
  "weekdays": [1, 4],       // a week: ISO days, Monday 1 … Sunday 7
  "day": 14,                // a month or a year: 1–31, or -1 for the last day
  "month": 11,              // a year: 1–12
  "from": "due" | "done" }  // absent for "due"
```

Unknown keys, a weekday outside 1–7, a day of 0 or a part's rule are `400`.
`POST /api/projects/:id/tasks` and `PATCH /api/tasks/:id` take `repeat`;
`null` stops it. What is stored is whole: a part left out is read off the
task's due date (the one in the same request, else the one it has, else
today in the saver's zone) — `{ every: "week" }` on a Friday is stored as
`{ every: "week", weekdays: [5] }`. Setting it is editing the task
(`mayEdit`).

**Finishing makes the next one.** A task with a rule going from open to
finished — `completed: true`, or a move into a list that `finishes` —
makes the next one in the same transaction, its row held `for update` so
two requests make one. It copies the title, description, list (the one it
was in before it finished, unless that one finishes too; then the first
open one, and in the slot the finished one left), the people still on the
project, labels, priority, its parts none of them done, its watchers and
its author; its due date is the first date after the old one the rule
names, walked forward until it is today or later in the finisher's zone
(`from: "done"`: the finisher's today plus the interval). A start and an
end move by as many days. The finished task's `repeat` is set `null` and
`repeat_next_id` to the new one. The answer carries `next`, the new task
as a row of the project's list, `next_parts`, its parts as rows of the
same list, and `repeat`, the rule the finished one carries now (`null`).

**Reopening takes it back.** A task going from finished to open —
`completed: false`, or a move out of a finishing list — whose
`repeat_next_id` names a task still open and not deleted soft-deletes
that task and its parts and takes back its rule, as it is now; the answer
carries `withdrawn`, its id, and `repeat`, the rule the reopened one has
back. A next one already finished or deleted is
left alone.

**Deleting skips.** `DELETE /api/tasks/:id` on an open task with a rule
makes the next one as finishing would; `POST /api/tasks/:id/restore` on an
open task takes it back as reopening would. Deleting a list or switching
a list's `finishes` makes none.

The feed and webhooks: `task.repeat` on the new task, `meta: { from_task_id,
from_number, due_on }`; the finishing `task.update` has `next_number`
beside `finished`; a next one taken back is `task.delete` with `withdrawn:
true`; a rule set or cleared is `task.update` with `repeat` (the rule, or
`null`). Nobody is notified of the new task. MCP: `create_task` and
`update_task` take `repeat`, and `update_task` answers `next: { id,
number }` when finishing made one.

**Open on its date**, migration 502. A task
also carries `repeat_on_date` (boolean), `repeat_opens_on` (a day, or
`null`) and `repeat_opens_by` (an actor id, or `null`), optional in the
schema; the first two are on a row of `/api/projects/:id/tasks` too.
`POST /api/projects/:id/tasks` and `PATCH /api/tasks/:id` take
`repeat_on_date`. True, the next one is made when its date comes, whether
this one is finished or not: the worker, every thirty seconds, makes it as
finishing would — due on that date, in the list the open one is in and
under it, with the rule and the switch handed on — and takes the rule off
the open one, which stays open and keeps no `repeat_next_id`. It is kept
only beside a rule counted from the due date, on a task (not a part) with
no `repeat_at`: anywhere else the row turns it off and the answer says
`false`, and a rule from `done`, a rule taken off or a time set turns it
off. Without a due date it is kept and opens nothing. `repeat_on_date:
true` makes the sender `repeat_opens_by`, as whom the next ones are made,
and works out `repeat_opens_on` again: the rule's next date after the due
date, walked on to today when it is behind; changing the rule or the due
date works it out again too. It comes at midnight in the zone of
`repeat_opens_by` (UTC for an agent). Somebody who can no longer read the
task makes nothing, and `repeat_opens_on` goes `null` until somebody sends
`repeat_on_date: true` again. Finishing before the date makes the next one
at once, as always, and the date then makes none: both read the open task
`for update`, so one date never has two. Reopening one whose next one's
date has come leaves that next one. The feed and webhooks: `task.repeat`
with `on_date: true` in `meta`; turning it on or off is `task.update` with
`repeat_on_date` and `repeat`. Nobody is woken or notified.

### A time on a repeat

Migrations 376, 377 and 378.

A task with a rule may carry a time — `repeat_at`, `RepeatAt` in the
schema — which wakes the agents on it by itself at each time the rule
names, as whoever set it:

```json
{ "time": "09:00",              // HH:MM, on each day the rule names
  "zone": "Europe/Paris",       // IANA; the setter's account zone when a request leaves it out
  "hours": 2,                   // optional: again every 1, 2, 3, 4, 6, 8 or 12 hours until midnight
  "wait": 60 }                  // optional: minutes a run waits for a runner, 15–10080
```

On the task beside it, both read-only: `repeat_by`, who set the time, and
`repeat_run_at`, the next moment it runs (null while the schedule waits
for somebody to set it again). All three are on `GET /api/tasks/:id`, a
row of `/api/projects/:id/tasks` (`TaskInProject`) and `TaskChanged.task`,
nullable and optional in the schema.

**Setting it.** `POST /api/projects/:id/tasks` and `PATCH /api/tasks/:id`
take `repeat_at`, or `null` to take it off. Beside a rule counted from
done, with no rule, or on a part: `400 invalid`. On a task with a time,
changing the time, changing `repeat`, or putting an agent among its
assignees is a change of the schedule, asked as setting it: `task.schedule`
— a person's, in a session: never an agent, a token, GitHub, an import, a
board, a feedback page or an unproved address (`403`) — beside editing the
task, whether every agent on the task as it will be takes work from the
sender (`403 agent_takes_work_from_connector`, as an assignment), and room
under the caps: at most 20 tasks with a time an agent and 200 a workspace
(`422 schedule_cap`). Sent by an agent, a token or a tool rather than a
person in a session: `403 schedule_by_person`, *A schedule’s time is set by
a person, in Tuff.* — MCP's `create_task` and `update_task` take
`repeat_at` and pass it here, so an agent is told so rather than having
the field dropped. The next run is worked out never inside the fifteen
minutes after the task's last wake, which would skip it: the next run
answered is the one that runs. The changer becomes `repeat_by`. The database writes
`repeat_by` from the session that wrote the change and refuses an agent's
or a tool's. Taking it off asks only editing. A rule taken off takes the
time with it; a rule changed to count from done takes it off. A changed
rule or time works out `repeat_run_at` again from now: the next time the
rule names, whatever its interval, which counts from that first run.
A set, changed or taken-off time is in the feed's `task.update` as
`repeat_at` (the time, or `null`).

**One task.** A task with a time is not a series: finishing it makes no
next one and it keeps its rule and time; deleting it makes none, and
`POST /api/tasks/:id/restore` starts it again from now.

**When the time comes**, the worker (every thirty seconds, at most ten due
tasks of one workspace a pass, round the workspaces) works out the
next moment and wakes the agents on the task as `repeat_by`, through the
same path as an assignment: a note `assigned`, kind `scheduled`, under
every gate of an assignment — whom the agent takes work from, the chain
(0), Duo, the runner's and the routine's caps. A setter no longer in the
workspace, or no longer able to read the task, wakes nobody, and
`repeat_run_at` goes null and stays null — restoring the task or a change
by nobody allowed to schedule does not restart it — until a time is set
again. A failure on the way is tried again after 1, 2, 4 … minutes (at
most 30), at most eight times and inside its wait, for the time it was
for; then the next time. `POST /api/tasks/:id/restore` counts the task
against the caps again and, with no room, brings it back paused. GitHub's
sync leaves out an agent new to a task with a time and keeps the rest of
its change. The wake
and `repeat_ran_at` are written in one transaction; a time less than
fifteen minutes after the task's last wake is skipped; of the times missed
while the worker was down, the latest runs once, if inside its wait.
Then:

- an agent reached by runner gets a run with `scheduled_for` (the moment)
  and `expires_at` — its `wait`, or the next run, whichever comes first.
  The claim skips a run past it, and the worker — or the next wake of
  the agent on the task, whichever comes first — ends it `failed`,
  `error_code: "missed"`. An assignment or mention folding into a waiting
  scheduled run clears its `expires_at`, `scheduled_for` and `run_now`. `RunRow` says `scheduled_for` and `run_now`;
  the claim's run says `scheduled_for` and no `session_id`: a scheduled
  run starts a fresh session;
- a webhook is sent `agent.assigned` with `scheduled_for` and `run_now`
  in its data; a Claude Code routine's text begins *It's time for a task
  that runs on a schedule in Tuff.*;
- through MCP, `my_tasks` lists the task — finished or not — with
  `scheduled_run: { at, note_id }` while that note is unread.

| | | |
|---|---|---|
| POST | `/api/tasks/:id/run` | Run now: the agents on a task with a time woken at once, as the caller, as its time would (the run waits as a scheduled one does, but at least fifteen minutes or the task's `wait`, whichever is longer, and a day on a paused schedule with no `wait`). `task.schedule` and editing the task (`403`); a task without a time or with no agent on it `400 invalid`; when no agent on it takes work from the caller, `403 agent_takes_work_from_connector`; when every agent on it that takes work from the caller is paused there, `409 conflict` *The agent is paused on this task. Press Continue to let it go on.*; within fifteen minutes of the task's last wake `429 too_soon`. A next run within fifteen minutes of the press moves to the one after it, which the fifteen minutes would otherwise skip. → `TaskRunNow` — `{ ok: true, next_run_at }`, the next that runs |

### A trial run

Migration 475. Try run, beside Run
now, queues a run that reads and changes nothing and keeps the agent's
last message — what it would have done.

- `agent_run.trial` (boolean, false by default) — written only by
  `agent_run_try`, a definer, never by the agent (no column grant) — and
  `agent_run.answer` (text, at most 8 000 characters, only ever on a
  trial: `answer is null or trial`). A trial never takes a message while
  it works (`not (trial and listening)`).
- `api_token.run_id` — a token made for one trial run by its claim
  (`agent_run_trial_token`): read-only, `project_ids` the task's project,
  twelve hours at most, and answered by `auth_lookup_api_token` only while
  its run is `running`. Never listed by `GET /api/tokens` nor counted
  against `MAX_LIVE_TOKENS`. Through it `can()` allows only
  `ON_A_TRIAL_MAY` — reading — and the gate refuses every request but
  `GET` and `HEAD`, the runner's own endpoints, a status, spend and the
  inbox included (`403 read_only`).
- A real wake that would fold into a queued trial ends the trial,
  `stopped`, `error_code: "trial_gave_way"`, and is queued as itself
  (`agent_run_trial_gives_way`).
- The claim takes `trial`: the CLIs the runner starts a trial in
  (`RunnerCliName[]`, default none); a trial whose agent's CLI is not
  among them is not taken. The claimed run of a trial carries `trial:
  true` and `trial_token`, `allowed: []`, `messages: []`, `session_id:
  null`, `may_remember: false`, and `zone` the task's; the agent's notes on
  the task are not marked read. A trial whose token cannot be made ends
  `failed`, `trial_no_token`.
- The hello's `clis[].trial` — the runner starts that CLI's trial in its
  no-change mode (Claude Code's plan mode, Codex's read-only sandbox).
  Kept with the CLIs (`agent_runner.clis`).
- The finish takes `answer` (≤ 32 768; kept to 8 000, control characters
  but line breaks and tabs taken out), written only on a trial. Finish
  codes a trial may end with: `trial_unsupported` (its agent's CLI has no
  no-change mode on that runner), `trial_no_token`.
- `RunRow.trial` and `RunRow.answer`; `PersonInWorkspace.can_try` in
  `/api/projects/:id/members` — an agent reached by runner whose last
  hello said its CLI takes a trial, and which takes work from the reader.
- A real wake on the task ends a working trial too, `stopped`,
  `trial_gave_way`, with a step saying so; its token dies with it.
- `POST /api/runs/:id/pause` on a trial is `409 conflict`: a trial is
  stopped, never paused, and `continue` refuses one too
  (`agent_run_pause`, `agent_run_continue`, replaced in 475).
- `GET /api/conversations/:id/messages` through a trial's token marks
  nothing read.

| | | |
|---|---|---|
| POST | `/api/tasks/:id/try` | Try run: a trial queued, as the caller, for each agent on a task with a time that can take one (`agent_run_try` asks it all again): reached by runner, its runner's CLI saying `trial`, taking work from the caller, not paused there, and nothing of its own waiting or going on the task. `task.schedule`, editing the task and a session of the caller's own (`403`); a task without a time or with no agent on it `400 invalid`; when no agent on it takes work from the caller, `403 agent_takes_work_from_connector`; when none could take a trial now, `409 conflict`. Each waits fifteen minutes for its runner, then ends `failed`, `missed`. Nothing of the schedule is written: not `repeat_ran_at`, not `repeat_run_at`, and the fifteen minutes between wakes neither hold it nor are started by it. → `TaskTryRun` — `{ ok: true }` |

### The local time an agent's work is given in

An agent has no zone of its own; each
way it is reached says the zone of whoever its work is from — a scheduled
wake's own (`repeat_at.zone`), otherwise the account's of whoever woke it
(`app_user.timezone`, read as a colleague's card reads it) — or null for not
known, which is UTC. Only to the agent the work was given to.

- **The runner's claim**: `run.zone`. The runner's prompt says, second
  line, *Now, where the person who gave you this work is: Monday, 7
  December 2026, 09:00 (Europe/Moscow). Read today, due dates and days of
  the week by this.*, or *Now: … (UTC). The time zone of the person who
  gave you this work is not known, so this is UTC.*
- **A webhook**: `agent.assigned` and `agent.mentioned` carry `zone`
  (written as the delivery is queued, `agent_delivery_zone`, migration
  470: the newest note to the agent about the thing says who woke it) and
  `now_local` (`Monday, 7 December 2026, 09:00`, worked out as it is
  sent). A Claude Code routine's text says the same line as the runner's,
  second.
- **REST, to an agent**: `GET /api/my/tasks` rows and `GET /api/tasks/:id`
  carry `work_zone` — whoever its newest assignment or mention on the
  task came from, the schedule's zone when that was the task's time or
  when nothing woke it and the task has a time, else null. Absent for a
  person.
- **MCP**: `my_tasks` rows and `read_task` carry `zone` and `now_local`;
  with `zone` null, not known, `now_local` is UTC and ends `UTC`.


## Limits and refusals

the security audit spec has the why of each.

- **Bodies** — 64 KB on `/auth/*`, 5 MB on `/api/*`, the file limit plus a
  megabyte on uploads, icons, avatars, display copies and imports; past it,
  `413 too_large`.
- **Before signing in** — 300 requests a minute from one address on
  `/auth/*`, and ten wrong passwords or codes for one account in fifteen
  minutes; past either, `429 rate_limited`.
- **Invitations by email** — fifty mailed a day per workspace; past it the
  invitation is still made, unmailed, and its link is not returned
  (`token` is `""`): a link that proves an address goes only to it. A link
  with no address is the way to reach them.
- `POST /api/invites` — `project_ids` must be projects the inviter is on, in
  this workspace (`404` otherwise); rights beyond the two a person joins with
  only from whoever runs those projects (`403`); what it says about the
  person (`may_*`) only from the owner (`403`), as on their page.
- `POST /api/projects/:id/members` — only somebody on the project, or the
  owner (`404` otherwise).
- `POST /api/tokens` — `project_ids` only of projects the person can open (`404`
  otherwise); such a token keeps to them.
- `POST /api/2fa/begin` — `409` while a factor is on; turn it off, with the
  password, first. And never on a session alone: the password, or a code
  from the inbox for an account with none.
- `POST /api/2fa/enable` — `409` while a factor is on; wrong codes counted.
- `POST /api/workspaces/:id/enter` — `403` through a token.
- `POST /api/webhooks` — a public https address only; deliveries never follow
  a redirect and time out after ten seconds. Twenty of a workspace's own at
  most, on or off: `409 too_many_webhooks` past it (migration 294).
- MCP over `/mcp` — each Markdown body a tool is given spends one request
  of the token's minute before it is read (`rate_limited` past it), and is
  read under the person's key, so the parser's per-caller cap holds.
- `POST /api/push` — an endpoint of a browser's push service only, or an
  app's token in hex (`400` otherwise), and never through a token (`403`): a
  device registered with one went on hearing who wrote after the token was
  revoked.
- `DELETE /api/posts/:id`, `/api/messages/:id`, `/api/comments/:id`,
  `/api/files/:id`, and `POST /api/{tasks,posts,comments,files,conversations}/:id/restore`
  — `403` through a token, as deleting a task is.
- `PATCH /api/posts/:id` — `403` through a token on a post somebody else
  wrote, and `403` to a member who is neither its author, the owner nor
  holding `edit.any` or `manage` on its project, whatever the workspace's
  edit switch says: emptying an announcement is deleting it by another door.
  On a post an agent wrote, whoever connected the agent also may, in
  person and on the project, while the agent is neither disconnected nor
  stopped — never through a token, the agent's included.
- `PATCH /api/comments/:id` — `403` through a token on a comment somebody
  else wrote, the owner's token and an agent holding `edit.any` included:
  rewriting a comment into nothing is deleting it, which no token does.
  `DELETE` likewise, and somebody else's neither by GitHub nor an import.
  Both answer `404` for a comment on something the asker cannot read.
- `POST /api/projects/:id/tasks`, `PATCH /api/tasks/:id`, `POST
  /api/tasks/:id/steps` — everybody in `assignee_ids` (or `assignee_id`) is
  somebody on the project or the workspace's owner (`400` otherwise).
- `GET /api/tasks/:id/prompt` — the description and comments are quoted in
  fenced blocks under a line that says so; names, titles and facts are one
  line each; addresses are `APP_URL`'s.
- `GET /api/preview`, `/api/preview/image` — an address written as an IP is
  checked without its brackets, and an IPv6 one is public only inside
  2000::/3; a picture is sent as `image/<the type it matched>`, never the
  site's own header.
- `GET /api/activity` — only events about what the reader can see.

## Feedback pages

Phase 1 — asking. A project's public page where
anybody asks for something without an account; what they ask is held until
they confirm their address, then filed as a task in the project's Triage by
the page's own actor, through `POST /api/projects/:id/tasks`. Migration 201.

**The model.** No fifth entity: a request is a task. Beside it,
`feedback_page` (one per project: `slug`, `name`, `intro`, `live`, and
`actor_id`, an actor without an account that is a member of the workspace
and of the project with `{task.create}`), `feedback_person` (an address per
page — no account, no membership), `feedback_pending` (a request waiting
for its link, two days; the application role cannot read it),
`feedback_item` (which task came from which request, with the requester's
own words) and `feedback_follower`. Every table carries `workspace_id`, so
`purge_workspace` takes it; each also goes with its project by cascade, and
a `feedback_item` with its task, so a project deleted for good
(`DELETE /api/projects/:id/forever`, the clear-out) takes its page and its
requesters' addresses, and its page's actor leaves the workspace. The page's
actor is in no list of people (`/api/people`, `/api/projects/:id/members`,
`/api/conversations/:id/members`: `page_actor()`), is nobody a task can be
given to (`400`), takes no seat (`workspace_people`), and `can` answers it
from a closed list
(`ON_A_FEEDBACK_PAGE`: `task.create`, `content.create`), and only on its
own page's project (`onItsPage`) — whatever else it may have been put on.
It acts only through an access token the server signs for itself
(`via: 'feedback'`), which is nobody once its page is gone,
which lands its task in Triage as an agent's or GitHub's does. What it
files is the stranger's words and nothing more: an `@<id>` or a
`/tasks/<id>` written in them mentions nobody and links nothing.

**Who.** `feedback.manage` — in `MANAGING` (the owner, and whoever runs the
project), never through a token, never an agent. Following is anybody's
on the project, for themselves.


| Method | Path | |
| --- | --- | --- |
| GET | `/api/projects/:id/feedback` | anybody on the project (`404` otherwise) → `FeedbackSettings`: `{ page: { id, slug, name, intro, live } \| null, suggested_slug, following, may, paid, triage }` — `may` is `feedback.manage`, `paid` the plan's half of it |
| GET | `/api/projects/:id/feedback/slug/:slug` | `feedback.manage`; `{ free, valid }` — whether that address is free for this page |
| PUT | `/api/projects/:id/feedback` | `feedback.manage`; `{ live?, slug?, name?, intro? }` → `{ page }`; `name` and `intro` are kept to one line, and hold no web or email address — a scheme, `www.`, `@`, or a dot before a domain-like word (`400 invalid`). The first save makes the page, with its actor named "<name> feedback" and the person saving as its first follower; `slug` defaults to `suggested_slug`, `name` to the project's. `400` for a slug outside `^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$`, `409 taken` for one another page has, held for thirty days after it was given up (and a page holding an old slug is not renamed again until its thirty days are up, except back to it: `409 holding`), a reserved word (`workspace_slug_allowed`), or one another page took in the same moment (a lock per name; the second is `409`). Only whoever runs the project may change the row, in the database as well (`fp_run`). Turning it on adds Triage to a project that has none, in the same transaction and as `PUT /api/projects/:id/triage` does (the list at the head, named *Triage*) — `feedback.manage` carries `project.tools`; `409 conflict` while the project is still being imported. Turning it off leaves Triage as it is. Turning it on or off is recorded (`project.feedback.on`, `project.feedback.off`) |
| PUT | `/api/projects/:id/feedback/follow` | anybody on the project, never a token; `{ follow }` → `{ following }` |

**The public's**, under `/api/f/:slug`, with **no session**: answered
`Cache-Control: private, no-store` and `X-Robots-Tag: noindex`, 16 KB
bodies at most, and `503 paused` while `FEEDBACK=off`. Every write needs
`Content-Type: application/json` and this site's `Origin` (`403 from_page`).

| Method | Path | |
| --- | --- | --- |
| GET | `/api/f/:slug` | → `FeedbackPublic`: `{ slug, name, intro, mark: { icon, tint, url }, available, turnstile_site_key, moved_to?, brand }` — `brand` the workspace's where it wears one, else null; otherwise nothing about the workspace, the project or anybody. `available` is false when the page is off, its project archived or deleted, or its workspace on `solo`; `moved_to` is the page's new slug, for one given up in the last thirty days. `404` for a slug no page has |
| GET | `/api/f/:slug/me` | `Authorization: Feedback <key>` → `{ email }`, who that browser's key says it is; `401 unknown_key` otherwise |
| POST | `/api/f/:slug/requests` | `{ title (1–120, kept to one line), body? (≤ 4 000), email?, turnstile? }`, and either `email` or `Authorization: Feedback <key>`. With a key this page handed out → `{ status: 'sent' }`, filed at once. Without → `{ status: 'check_email' }`: held, and a link mailed to the address (`/f/:slug/confirm/:token`, 43 characters, two days). Ten an hour from one machine (IPv4 address or IPv6 /64), thirty from its /56 and a hundred from its /48 (`429 rate_limited`); links mailed at the same rates, three a day to one inbox on one page and ten a day to it across every page (an inbox is the address lower-cased, without a `+tag`, and at Gmail without dots), and two thousand a day across one workspace's pages (past those it is held and not mailed, and answered the same). Two hundred filed a day on one page, and five hundred waiting for their link — two ceilings, so waiting ones never close the page to a key (`429 full`). The mail is from Tuff with the subject "Confirm your request", names the page in its words only, and links to the confirm page; it quotes nothing the asker wrote. `400 turnstile` when Cloudflare says no, `401 unknown_key` for a key this page never handed out. A blocked address is answered as anybody is and dropped |
| GET | `/api/f/:slug/confirm/:token` | `{ title, body, email }` — what the link would confirm; opening it does nothing. `410 link` for a token expired, used or never made. Thirty wrong ones a minute from one machine (`429`) |
| POST | `/api/f/:slug/confirm/:token` | the press: the address confirmed, the request filed, and `{ key }` — 43 characters this browser keeps for this page, kept here only as its hash; each confirmation replaces the address's key. Once: `410 link` after. Past the page's two hundred filed today, `429 full` and the link left as it was |

**Turnstile.** `TURNSTILE_SITE_KEY` is handed to the page; `TURNSTILE_SECRET_KEY`
is the server's, for Cloudflare's siteverify (and its answer's hostname must
be `APP_URL`'s; in production an answer naming no host is refused). With no secret a development server asks nothing and a
production one refuses every request. Pages at `/f/*` are served with
`https://challenges.cloudflare.com` in `script-src` and `frame-src`, and
nothing else is.

**On a task.** `GET /api/tasks/:id` answers `feedback: { email } | null` —
null for a task that did not come from the page; `email` is the requester's
address for whoever may change the task, and null for everybody else and
for every token.

**Notes.** A filed request is a note to each follower still on the project
(`subscribed`, kind `added`, "New request from the feedback page" — never
what the stranger wrote). The worker clears holds nobody confirmed a day
after their link ran out (`feedback_pending_sweep`).

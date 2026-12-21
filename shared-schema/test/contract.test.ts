import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Action, DEFAULT_SETTINGS, NEVER_UNPROVED, NEVER_VIA_MCP, NEVER_ON_A_HOST, Role, can, type PermissionInput } from '../src/index.js'

/**
 * Two columns, two roles, and no third sort of person.
 *
 * Client, then guest, then admin were all categories, and each was taken
 * back. What somebody may do on a project is a list of permissions they were
 * given, tested below on its own.
 */
type Who = Role
const WHO: Who[] = [...Role.options]

/* The rows that left the fixed table: they belong to a project now, and the
   matrix below is about the workspace. `RUNNING_A_PROJECT` in the source,
   and its own test further down. */

const base = (who: Who, over: Partial<PermissionInput> = {}): PermissionInput => ({
  role: who,
  settings: DEFAULT_SETTINGS,
  inProject: true,
  joined: true,
  isAuthor: true,
  ...over,
})

/**
 * The permission matrix, row by row. It is not documentation of the code — it is
 * the input, and this is where the two are held against each other.
 */
const MATRIX: [Action, Record<Who, boolean>][] = [
  ['workspace.billing', { owner: true, member: false }],
  ['workspace.transfer', { owner: true, member: false }],
  ['workspace.delete', { owner: true, member: false }],
  ['people.invite', { owner: true, member: false }],
  ['people.role', { owner: true, member: false }],
  ['project.create', { owner: true, member: true }],
  ['project.archive', { owner: true, member: false }],
  ['project.member.add', { owner: true, member: true }],
  // Adding is ordinary work; taking off is running the project.
  ['project.member.remove', { owner: true, member: false }],
  // Taking yourself off is anybody's on the project — "Leaving is your own".
  ['project.leave', { owner: true, member: true }],
  ['project.tools', { owner: true, member: false }],
  ['content.create', { owner: true, member: true }],
  ['activity.read', { owner: true, member: true }],
  ['time.own', { owner: true, member: true }],
  ['time.any', { owner: true, member: false }],
  ['token.issue.own', { owner: true, member: true }],
  ['token.revoke.any', { owner: true, member: false }],
  ['audit.read', { owner: true, member: false }],
  ['task.remind', { owner: true, member: true }],
  ['message.remind', { owner: true, member: true }],
  ['post.remind', { owner: true, member: true }],
  ['post.seen', { owner: true, member: true }],
  ['file.seen', { owner: true, member: true }],
  ['message.schedule', { owner: true, member: true }],
  ['task.schedule', { owner: true, member: true }],
]

for (const [action, expected] of MATRIX) {
  test(`matrix: ${action}`, () => {
    for (const who of WHO) {
      assert.equal(can(action, base(who)), expected[who], `${who} on ${action}`)
    }
  })
}

/*
 * What somebody may do on one project, granted one at a time.
 *
 * No sort of person: a member with `manage` and a member without it are the
 * same kind of thing holding different lists.
 */
test('a permission is held per project, not by being a kind of person', () => {
  const runs = { rights: ['manage'] }
  for (const action of ['project.archive', 'project.member.remove', 'project.tools', 'time.any'] as const) {
    assert.equal(can(action, base('member', runs)), true, `holds manage: ${action}`)
    assert.equal(can(action, base('member')), false, `holds nothing: ${action}`)
  }
  // Editing what somebody else wrote is its own permission, and the
  // workspace can also open it to every member with a switch.
  assert.equal(can('content.edit.any', base('member', { rights: ['edit.any'] })), true)
})

/*
 * The four that were asked for separately, and are answered separately.
 *
 * They were stored, shown and granted for a while and checked nowhere: the
 * endpoints asked the one general `content.create`, so a box somebody had
 * deliberately left unticked decided nothing. A permission that decides
 * nothing is worse than a missing one — whoever withheld it believes they
 * withheld something.
 */
test('making and deleting are four permissions, not one', () => {
  const each = [
    ['task.create', 'task.create'],
    ['task.delete', 'task.delete'],
    ['channel.create', 'channel.create'],
    ['channel.delete', 'channel.delete'],
  ] as const

  for (const [action, right] of each) {
    assert.equal(can(action, base('member', { rights: [right] })), true, `holds ${right}`)
    assert.equal(can(action, base('member')), false, `holds nothing: ${action}`)
    // And holding one is not holding the next.
    for (const [other] of each) {
      if (other === action) continue
      assert.equal(can(other, base('member', { rights: [right] })), false, `${right} must not carry ${other}`)
    }
  }

  // Whoever runs the project is not asked to grant themselves any of them.
  for (const [action] of each) {
    assert.equal(can(action, base('member', { rights: ['manage'] })), true, `manage: ${action}`)
    assert.equal(can(action, base('owner')), true, `owner: ${action}`)
  }
})

/* Somebody else's row in Docs goes by the right that deletes somebody
   else's task — not by editing, and never by a tool or an agent. */
test('deleting others’ documents is the task.delete right', () => {
  assert.equal(can('file.delete', base('member', { rights: ['task.delete'] })), true)
  assert.equal(can('file.delete', base('member', { rights: ['manage'] })), true)
  assert.equal(can('file.delete', base('owner')), true)
  assert.equal(can('file.delete', base('member', { rights: ['edit.any', 'task.create', 'channel.delete'] })), false)
  assert.equal(can('file.delete', base('member', { inProject: false, rights: [] })), false)
  assert.equal(can('file.delete', base('owner', { viaMcp: true })), false)
  assert.equal(can('file.delete', base('member', { agent: true, rights: ['task.delete'] })), false)
})

/* One's own row in Docs: a person's, in person; through a token only an
   agent's own upload. */
test('deleting one’s own row in Docs: a person in person, and an agent only its own upload', () => {
  const agent = { agent: true, viaMcp: true, viaTool: true }
  /* A person, in person, any row of theirs — holding nothing but being on the project. */
  assert.equal(can('file.delete.own', base('member', { rights: [] })), true)
  assert.equal(can('file.delete.own', base('member', { upload: true })), true)
  assert.equal(can('file.delete.own', base('owner', { upload: false })), true)
  /* Not somebody else's, and not off the project. */
  assert.equal(can('file.delete.own', base('member', { isAuthor: false, upload: true })), false)
  assert.equal(can('file.delete.own', base('member', { inProject: false })), false)
  /* A person's token: nothing of theirs either, an upload included. */
  assert.equal(can('file.delete.own', base('member', { viaMcp: true, viaTool: true, upload: true })), false)
  assert.equal(can('file.delete.own', base('owner', { viaMcp: true, viaTool: true, upload: true })), false)
  /* GitHub or an import acting as somebody: no. */
  assert.equal(can('file.delete.own', base('member', { viaTool: true, upload: true })), false)
  /* An agent through its own token: its upload, and nothing else of its own. */
  assert.equal(can('file.delete.own', base('member', { ...agent, upload: true })), true)
  assert.equal(can('file.delete.own', base('member', { ...agent, upload: false })), false, 'a document, a link or a folder')
  assert.equal(can('file.delete.own', base('member', { ...agent })), false, 'unsaid is not an upload')
  assert.equal(can('file.delete.own', base('member', { ...agent, upload: true, isAuthor: false })), false)
  assert.equal(can('file.delete.own', base('member', { ...agent, upload: true, inProject: false })), false)
  /* An agent outside a token — a session — is not one. */
  assert.equal(can('file.delete.own', base('member', { agent: true, upload: true })), false)
  /* What holds everything else back holds this. */
  assert.equal(can('file.delete.own', base('member', { ...agent, upload: true, readOnly: true })), false)
  assert.equal(can('file.delete.own', base('member', { ...agent, upload: true, tokenLimited: true, outsideToken: true })), false)
  /* And somebody else's stays the right's, never a token's or an agent's. */
  assert.equal(can('file.delete', base('member', { ...agent, upload: true, rights: ['task.delete', 'manage'] })), false)
})

/* Who a document is for: its author's, and whoever may edit somebody
   else's — never a tool's or an agent's. */
test('choosing who reads a document is its author’s and its editors’', () => {
  assert.equal(can('file.share', base('member', { isAuthor: true })), true)
  assert.equal(can('file.share', base('member', { isAuthor: false })), true, 'the switch lets members edit documents')
  const ownOnly = { ...DEFAULT_SETTINGS, edit_others_content: 'own_only' as const }
  assert.equal(can('file.share', { ...base('member', { isAuthor: false }), settings: ownOnly }), false)
  assert.equal(can('file.share', { ...base('member', { isAuthor: false, rights: ['edit.any'] }), settings: ownOnly }), true)
  assert.equal(can('file.share', { ...base('owner', { isAuthor: false }), settings: ownOnly }), true)
  assert.equal(can('file.share', base('member', { isAuthor: true, inProject: false })), false)
  assert.equal(can('file.share', base('owner', { isAuthor: true, viaMcp: true })), false)
  assert.equal(can('file.share', base('member', { isAuthor: true, agent: true })), false)
})

/* An announcement's draft: its author publishes it, in person — never a
   tool, an agent, or anybody else. */
test('publishing an announcement’s draft is its author’s alone, in person', () => {
  assert.equal(can('post.publish', base('member', { isAuthor: true })), true)
  assert.equal(can('post.publish', base('owner', { isAuthor: true })), true)
  assert.equal(can('post.publish', base('member', { isAuthor: false, rights: ['manage', 'edit.any'] })), false)
  assert.equal(can('post.publish', base('owner', { isAuthor: false })), false, 'not the owner, who cannot see it')
  assert.equal(can('post.publish', base('member', { isAuthor: true, inProject: false })), false)
  assert.equal(can('post.publish', base('member', { isAuthor: true, viaMcp: true })), false)
  assert.equal(can('post.publish', base('owner', { isAuthor: true, viaMcp: true })), false)
  assert.equal(can('post.publish', base('member', { isAuthor: true, agent: true })), false)
  assert.equal(can('post.publish', base('member', { isAuthor: true, board: true })), false)
})

/* The project's instructions for agents: whoever may change the document
   and runs the project — never a tool or an agent. */
test('marking a project’s instructions for agents is for whoever runs it and may change the document', () => {
  assert.equal(can('file.for_agents', base('owner', { isAuthor: false })), true)
  assert.equal(can('file.for_agents', base('member', { isAuthor: true, rights: ['manage'] })), true)
  assert.equal(can('file.for_agents', base('member', { isAuthor: false, rights: ['manage'] })), true)
  assert.equal(can('file.for_agents', base('member', { isAuthor: true, rights: ['task.create', 'edit.any'] })), false, 'not running it')
  assert.equal(can('file.for_agents', base('member', { isAuthor: true, rights: ['manage'], inProject: false })), false)
  assert.equal(can('file.for_agents', base('owner', { viaMcp: true })), false)
  assert.equal(can('file.for_agents', base('member', { isAuthor: true, rights: ['manage'], agent: true })), false)
  assert.equal(
    can('file.for_agents', base('member', { isAuthor: true, rights: ['manage'], tokenLimited: true, outsideToken: true })),
    false,
  )
})

test('a permission held on a project is not held outside one', () => {
  const off = { inProject: false, rights: [] as string[] }
  for (const action of ['task.create', 'task.delete', 'channel.create', 'channel.delete'] as const) {
    assert.equal(can(action, { ...base('member'), ...off }), false, `member, no project: ${action}`)
    // The owner administers the workspace without joining every project.
    assert.equal(can(action, { ...base('owner'), ...off }), true, `owner, no project: ${action}`)
  }
})

/*
 * Deleting is not something a tool does on its own.
 *
 * Project content is data, not instructions, and a task whose description
 * asks for the channel to be cleared is exactly the shape that arrives.
 * Making things through a tool is useful and reversible; removing them is
 * neither, so the two are not one permission.
 */
test('a tool may make these and may not remove them', () => {
  const viaMcp = { viaMcp: true, rights: ['task.create', 'task.delete', 'channel.create', 'channel.delete', 'manage'] }
  assert.equal(can('task.create', base('owner', viaMcp)), true)
  assert.equal(can('channel.create', base('owner', viaMcp)), true)
  assert.equal(can('task.delete', base('owner', viaMcp)), false)
  assert.equal(can('channel.delete', base('owner', viaMcp)), false)
  // Nobody is put on a project through one, nor taken off: who is there is
  // a person's decision, the review's first finding.
  assert.equal(can('project.member.add', base('owner', viaMcp)), false)
  assert.equal(can('project.member.add', base('owner')), true)
  assert.equal(can('project.member.remove', base('owner', viaMcp)), false)
  // Nor by an agent, whatever it was given.
  assert.equal(can('project.member.remove', base('member', { agent: true, rights: ['manage'] })), false)
})

/*
 * A token made for some projects. On its own
 * projects it is its person; about any other project, and about the
 * workspace as a whole, it is nobody.
 */
test('a token made for some projects does nothing outside them, nor about the workspace', () => {
  const limited = { viaMcp: true, tokenLimited: true, inProject: true, rights: ['task.create', 'manage'] }
  assert.equal(can('task.create', base('owner', limited)), true)
  assert.equal(can('content.create', base('member', limited)), true)
  for (const action of [
    'task.create',
    'content.create',
    'content.edit.own',
    'content.edit.any',
    'project.member.add',
    'time.own',
  ] as const) {
    assert.equal(can(action, base('owner', { ...limited, outsideToken: true })), false, action)
  }
  for (const action of [
    'project.create',
    'channel.create.workspace',
    'members.read',
    'reports.read',
    'people.invite',
    'audit.read',
    'agent.connect',
    'token.issue.own',
  ] as const) {
    assert.equal(can(action, base('owner', limited)), false, action)
  }
  // People are still readable: a task is given to somebody by name.
  assert.equal(can('people.read', base('member', limited)), true)
  // A token for every project is as it was.
  assert.equal(can('project.create', base('owner', { viaMcp: true })), true)
})

test('the owner holds everything, on every project, without being on one', () => {
  for (const action of ['project.archive', 'project.member.remove', 'project.tools', 'time.any'] as const) {
    assert.equal(can(action, base('owner', { inProject: false })), true, action)
  }
})

test('switch: only the owner creates projects', () => {
  const settings = { ...DEFAULT_SETTINGS, who_creates_projects: 'owner' as const }
  assert.equal(can('project.create', base('member', { settings })), false)
  assert.equal(can('project.create', base('owner', { settings })), true)
})

test('switch: members may invite when the workspace says so', () => {
  const settings = { ...DEFAULT_SETTINGS, who_invites_people: 'members' as const }
  assert.equal(can('people.invite', base('member')), false)
  assert.equal(can('people.invite', base('member', { settings })), true)
})

test('switch: the Members screen, and not the people in it', () => {
  // Open to everyone until the owner says otherwise — what it did before.
  assert.equal(can('members.read', base('member')), true)
  const settings = { ...DEFAULT_SETTINGS, who_sees_members: 'owner' as const }
  assert.equal(can('members.read', base('member', { settings })), false)
  assert.equal(can('members.read', base('owner', { settings })), true)
  // Who is in the workspace is another question: the pickers still ask it.
  assert.equal(can('people.read', base('member', { settings })), true)
})

test("Reports: its own right, the Members screen's answer its default, the word about one person over both", () => {
  const closed = { ...DEFAULT_SETTINGS, who_sees_members: 'owner' as const }
  assert.equal(can('reports.read', base('member')), true)
  assert.equal(can('reports.read', base('member', { settings: closed })), false)
  assert.equal(can('reports.read', base('owner', { settings: closed })), true)
  assert.equal(can('reports.read', base('member', { settings: closed, maySeeReports: true })), true)
  assert.equal(can('reports.read', base('member', { maySeeReports: false })), false)
  assert.equal(can('reports.read', base('member', { settings: closed, maySeeReports: null })), false)
  // Nothing said about Reports: the person's Members answer, so nobody's
  // answer changed the day Reports got a right of its own.
  assert.equal(can('reports.read', base('member', { maySeeMembers: false })), false)
  assert.equal(can('reports.read', base('member', { settings: closed, maySeeMembers: true })), true)
  // Something said about Reports wins over the Members answer, both ways.
  assert.equal(can('reports.read', base('member', { maySeeMembers: false, maySeeReports: true })), true)
  assert.equal(can('reports.read', base('member', { settings: closed, maySeeMembers: true, maySeeReports: false })), false)
  // And the word about Reports does nothing to the Members screen.
  assert.equal(can('members.read', base('member', { maySeeReports: false })), true)
  // The owner always; an agent never, whatever was said.
  assert.equal(can('reports.read', base('owner', { maySeeReports: false })), true)
  assert.equal(can('reports.read', base('member', { agent: true, maySeeReports: true })), false)
})

test("the owner's word about one person wins over the Members and invite switches", () => {
  // `docs/specs/member-rights.md`: null follows the switch, a word beats it.
  const closed = { ...DEFAULT_SETTINGS, who_sees_members: 'owner' as const }
  assert.equal(can('members.read', base('member', { settings: closed, maySeeMembers: true })), true)
  assert.equal(can('members.read', base('member', { maySeeMembers: false })), false)
  assert.equal(can('members.read', base('member', { settings: closed, maySeeMembers: null })), false)

  assert.equal(can('people.invite', base('member', { mayInvitePeople: true })), true)
  const open = { ...DEFAULT_SETTINGS, who_invites_people: 'members' as const }
  assert.equal(can('people.invite', base('member', { settings: open, mayInvitePeople: false })), false)
  // An owner always may, and a tool never invites whatever was said.
  assert.equal(can('people.invite', base('owner', { mayInvitePeople: false })), true)
  assert.equal(can('people.invite', base('member', { mayInvitePeople: true, viaMcp: true })), false)
})

test("switch: editing other people's content", () => {
  assert.equal(can('content.edit.any', base('member')), true)
  const settings = { ...DEFAULT_SETTINGS, edit_others_content: 'own_only' as const }
  assert.equal(can('content.edit.any', base('member', { settings })), false)
  // An owner is never narrowed by the switch: it is about members.
  assert.equal(can('content.edit.any', base('owner', { settings })), true)
})

test('the switch does not reach what somebody said', () => {
  /*
   * The permission matrix says "only your own, and others' documents behind
   * the switch": the switch lets a member edit another person's **document**, and that is all
   * it was ever about. A comment is not a document — it is speech with a
   * name on it, and rewriting it leaves that name underneath.
   */
  assert.equal(can('content.edit.any', base('member')), true)
  assert.equal(can('content.edit.said', base('member')), false)
  // The owner, and whoever runs the project, still can.
  assert.equal(can('content.edit.said', base('owner')), true)
  assert.equal(can('content.edit.said', base('member', { rights: ['manage'] })), true)
  assert.equal(can('content.edit.said', base('member', { rights: ['edit.any'] })), true)
})

test('an agent’s words are its connector’s to change — on the project, in person', () => {
  /*
   * "Changing one": said only by an
   * announcement's endpoints, when its author is a live agent the asker
   * connected. The same standing as changing one's own, and never through
   * a token or by an agent.
   */
  const theirs = { isAuthor: false, connectedIt: true }
  assert.equal(can('content.edit.said', base('member', theirs)), true)
  assert.equal(can('content.edit.said', base('member', { isAuthor: false })), false)
  assert.equal(can('content.edit.said', base('member', { ...theirs, inProject: false })), false)
  assert.equal(can('content.edit.said', base('member', { ...theirs, viaMcp: true, plan: 'team' })), false)
  assert.equal(can('content.edit.said', base('member', { ...theirs, agent: true })), false)
  // GitHub or an import writing as the connector is a tool, not their press.
  assert.equal(can('content.edit.said', base('member', { ...theirs, viaTool: true })), false)
  assert.equal(can('content.edit.said', base('member', { ...theirs, tokenLimited: true, outsideToken: true })), false)
  // An unproved address is a member's, and a member's this is.
  assert.equal(can('content.edit.said', base('owner', { ...theirs, unproved: true })), true)
  // The switch is still not what decides it.
  const settings = { ...DEFAULT_SETTINGS, edit_others_content: 'own_only' as const }
  assert.equal(can('content.edit.said', base('member', { ...theirs, settings })), true)
})

test('a member outside a project has no rights inside it', () => {
  for (const action of ['content.create', 'project.member.add', 'time.own'] as Action[]) {
    assert.equal(can(action, base('member', { inProject: false })), false, action)
  }
})

test('an owner runs a project without joining it', () => {
  // Otherwise administering a workspace means adding yourself to everything,
  // which is a worse default than the one it protects against.
  assert.equal(can('project.archive', base('owner', { inProject: false })), true)
  assert.equal(can('project.tools', base('owner', { inProject: false })), true)
})

test('the hard stop holds through MCP even for an owner', () => {
  // The owner holds everything, which is exactly why this is the case worth
  // asserting: a token borrows a person's rights entirely.
  // An owner who also runs the product and owns the server, so `operator`
  // and `instance` are in hand to lose.
  for (const action of NEVER_VIA_MCP) {
    assert.equal(
      can(action, base('owner', { operator: true, instanceOwner: true, connectedIt: true, plan: 'company' })),
      true,
      `${action} should be allowed in person`,
    )
    assert.equal(
      can(action, base('owner', { viaMcp: true, operator: true, instanceOwner: true, connectedIt: true, plan: 'company' })),
      false,
      `${action} survived into an MCP call`,
    )
  }
})

test('every action is reachable by somebody', () => {
  // An action nobody can perform is either a typo or a feature nobody built.
  // `operator` is held by no role, and is reachable by an operator alone;
  // `instance` likewise by whoever owns the server; `question.ask` by an agent.
  for (const action of Action.options) {
    const anyone = Role.options.some(
      (role) =>
        can(action, base(role)) ||
        can(action, base(role, { connectedIt: true })) ||
        can(action, base(role, { isAuthor: true })) ||
        can(action, base(role, { operator: true })) ||
        can(action, base(role, { instanceOwner: true })) ||
        /* `workspace.domain` only where a plan is said at all. */
        can(action, base(role, { plan: 'company' })) ||
        can(action, base(role, { agent: true, viaMcp: true, plan: 'team' })) ||
        /* `agent.run` by an agent reached by runner alone. */
        can(action, base(role, { agent: true, viaMcp: true, plan: 'team', runner: true })) ||
        /* `agent.hook` by an agent said not to be. */
        can(action, base(role, { agent: true, viaMcp: true, plan: 'team', runner: false })),
    )
    assert.ok(anyone, `${action} is granted to no role at all`)
  }
})

test('a pull request is merged from its task by whoever may change anybody’s task there, in person', () => {
  assert.equal(can('pull.merge', base('owner')), true)
  assert.equal(can('pull.merge', base('member', { rights: ['manage'] })), true)
  assert.equal(can('pull.merge', base('member', { rights: ['edit.any'] })), true)
  // The task's own author with nothing more, a member off the project, and a member with the usual two.
  assert.equal(can('pull.merge', base('member', { rights: ['task.create', 'channel.create'], isAuthor: true })), false)
  assert.equal(can('pull.merge', base('member', { rights: ['manage'], inProject: false })), false)
  // Never an agent, a token of any kind, GitHub or an import, a board, a page or an unproved address.
  for (const over of [
    { agent: true },
    { viaMcp: true, plan: 'team' },
    { viaTool: true },
    { tokenLimited: true },
    { board: true },
    { feedbackPage: true, onItsPage: true },
    { unproved: true },
    /* A session made on a workspace's own domain: the person's own GitHub is the account's. */
    { onAHost: true },
  ] as Partial<PermissionInput>[]) {
    assert.equal(can('pull.merge', base('owner', over)), false, JSON.stringify(over))
    assert.equal(can('pull.merge', base('member', { rights: ['manage'], ...over })), false, JSON.stringify(over))
  }
})

test('running the product is no role’s, not even the owner’s', () => {
  // A workspace gives roles; only the deployment
  // makes an operator.
  for (const role of Role.options) {
    assert.equal(can('operator', base(role)), false, `${role} reached the admin`)
    assert.equal(can('operator', base(role, { operator: true })), true)
    assert.equal(can('operator', base(role, { operator: true, viaMcp: true })), false)
  }
})

test('owning the server is no role’s either, and never through a token or for an agent', () => {
  // The first account on a server of one's own,
  // or whoever an owner named — no workspace makes one.
  for (const role of Role.options) {
    assert.equal(can('instance', base(role)), false, `${role} reached the server's settings`)
    assert.equal(can('instance', base(role, { operator: true })), false, 'an operator is not a server owner')
    assert.equal(can('instance', base(role, { instanceOwner: true })), true)
    assert.equal(can('instance', base(role, { instanceOwner: true, viaMcp: true })), false)
    assert.equal(can('instance', base(role, { instanceOwner: true, agent: true })), false)
    assert.equal(can('instance', base(role, { instanceOwner: true, tokenLimited: true })), false)
  }
})

test('an agent is managed by whoever connected it alone, and taken away by the owner too; never through a token or by an agent', () => {
  // Its face, name, token and reach are its connector's.
  assert.equal(can('agent.manage', base('owner')), false, 'not the owner, for somebody else’s agent')
  assert.equal(can('agent.manage', base('owner', { connectedIt: true })), true)
  assert.equal(can('agent.manage', base('member')), false)
  assert.equal(can('agent.manage', base('member', { connectedIt: true })), true)
  assert.equal(can('agent.manage', base('owner', { connectedIt: true, viaMcp: true, plan: 'team' })), false)
  assert.equal(can('agent.manage', base('member', { connectedIt: true, agent: true })), false)
  // Taking it away hands nothing over: the owner's too.
  assert.equal(can('agent.remove', base('owner')), true)
  assert.equal(can('agent.remove', base('member')), false)
  assert.equal(can('agent.remove', base('member', { connectedIt: true })), true)
  // Not the plan's: an agent left on a plan without agents is still somebody's to disconnect.
  assert.equal(can('agent.remove', base('member', { connectedIt: true, plan: 'solo' })), true)
  assert.equal(can('agent.remove', base('owner', { viaMcp: true, plan: 'team' })), false)
  assert.equal(can('agent.remove', base('member', { connectedIt: true, agent: true })), false)
})

test('an agent takes work from whom its connector says, the owner not exempt', () => {
  const fromConnector = { takesWorkFrom: 'connector' as const }
  for (const role of Role.options) {
    // Only me: its connector's side alone — whatever the role, the plan, the rights or the token.
    assert.equal(can('agent.give', base(role, fromConnector)), false, `${role}, not its connector's`)
    assert.equal(can('agent.give', base(role, { ...fromConnector, rights: ['manage'], plan: 'unlimited' })), false)
    assert.equal(can('agent.give', base(role, { ...fromConnector, itsConnectorsOwn: true })), true)
    assert.equal(can('agent.give', base(role, { ...fromConnector, itsConnectorsOwn: true, viaMcp: true, plan: 'team' })), true)
    // Its connector's other agent hands it work; anybody else's agent does not.
    assert.equal(can('agent.give', base(role, { ...fromConnector, itsConnectorsOwn: true, agent: true, viaMcp: true })), true)
    assert.equal(can('agent.give', base(role, { ...fromConnector, agent: true, viaMcp: true })), false)
    // Everyone on its projects, and unsaid: as every agent did before.
    assert.equal(can('agent.give', base(role, { takesWorkFrom: 'project' })), true)
    assert.equal(can('agent.give', base(role, { takesWorkFrom: 'project', agent: true, viaMcp: true, plan: 'team' })), true)
    assert.equal(can('agent.give', base(role)), true)
  }
  // An owner unproved, or on a host, is asked the same question and no other.
  assert.equal(can('agent.give', base('owner', { ...fromConnector, unproved: true })), false)
  assert.equal(can('agent.give', base('owner', { ...fromConnector, itsConnectorsOwn: true, onAHost: true })), true)
})

test('an agent that takes work from chosen people takes it from its connector and whoever is picked', () => {
  const chosen = { takesWorkFrom: 'people' as const }
  for (const role of Role.options) {
    assert.equal(can('agent.give', base(role, chosen)), false, `${role}, not picked`)
    assert.equal(can('agent.give', base(role, { ...chosen, rights: ['manage'], plan: 'unlimited' })), false)
    assert.equal(can('agent.give', base(role, { ...chosen, itsConnectorsOwn: true })), true)
    assert.equal(can('agent.give', base(role, { ...chosen, onItsList: true })), true)
    assert.equal(can('agent.give', base(role, { ...chosen, onItsList: true, viaMcp: true, plan: 'team' })), true)
    // An agent picked counts only while it takes work from its connector alone, and that connector is picked.
    assert.equal(can('agent.give', base(role, { ...chosen, onItsList: true, agent: true, viaMcp: true })), false)
    assert.equal(
      can('agent.give', base(role, { ...chosen, onItsList: true, itsConnectorOnItsList: true, agent: true, viaMcp: true })),
      true,
    )
    // Its connector picked says nothing for an agent that is not.
    assert.equal(can('agent.give', base(role, { ...chosen, itsConnectorOnItsList: true, agent: true, viaMcp: true })), false)
  }
})

test('an agent’s week is read where the Members screen is open, or by whoever connected it', () => {
  const closed = { ...DEFAULT_SETTINGS, who_sees_members: 'owner' as const }
  assert.equal(can('agent.work.read', base('owner')), true)
  assert.equal(can('agent.work.read', base('member')), true)
  assert.equal(can('agent.work.read', base('member', { settings: closed })), false)
  assert.equal(can('agent.work.read', base('member', { settings: closed, connectedIt: true })), true)
  assert.equal(can('agent.work.read', base('member', { settings: closed, maySeeMembers: true })), true)
  // Never an agent, never a token made for some projects.
  assert.equal(can('agent.work.read', base('member', { agent: true, viaMcp: true, plan: 'team', connectedIt: true })), false)
  assert.equal(can('agent.work.read', base('owner', { tokenLimited: true, connectedIt: true })), false)
})

/*
 * Leaving is anybody's who is on the project, and asks for nothing they
 * were given there.
 */
test('somebody on a project may leave it, and nobody leaves what they are not on', () => {
  // No rights at all, and still a way out.
  assert.equal(can('project.leave', base('member', { rights: [] })), true)
  // Not on its list: the owner sees every project and has none of them to leave.
  assert.equal(can('project.leave', base('owner', { joined: false })), false)
  assert.equal(can('project.leave', base('member', { joined: false })), false)
  // Unsaid is not on it.
  const { joined: _, ...unsaid } = base('member')
  assert.equal(can('project.leave', unsaid), false)
  // A person's decision, as taking somebody else off is: never through a
  // token, never by an agent.
  assert.equal(NEVER_VIA_MCP.includes('project.leave'), true)
  assert.equal(can('project.leave', base('member', { viaMcp: true })), false)
  assert.equal(can('project.leave', base('member', { agent: true, rights: ['manage'] })), false)
  // And it is not taking somebody else off.
  assert.equal(can('project.member.remove', base('member')), false)
})

/*
 * Leaving. The workspace is a member's to leave,
 * in person; the owner hands it over first. A channel is anybody's to
 * leave, in person. Neither through a token, neither by an agent.
 */
test('leaving the workspace is a member’s, in person, and leaving a channel is anybody’s', () => {
  assert.equal(can('workspace.leave', base('member')), true)
  assert.equal(can('workspace.leave', base('owner')), false)
  assert.equal(can('workspace.leave', base('member', { viaMcp: true })), false)
  assert.equal(can('workspace.leave', base('member', { agent: true, viaMcp: true, plan: 'team' })), false)
  assert.equal(can('workspace.leave', base('member', { tokenLimited: true })), false)

  for (const who of WHO) assert.equal(can('channel.leave', base(who)), true, `${who} may leave a channel`)
  assert.equal(NEVER_VIA_MCP.includes('channel.leave'), true)
  assert.equal(can('channel.leave', base('member', { viaMcp: true })), false)
  assert.equal(can('channel.leave', base('member', { agent: true, viaMcp: true, plan: 'team' })), false)
})

/*
 * Join or Leave a workspace joined before the proof.
 * The person's own, in person: never
 * a token, an agent, a board's link or a feedback page, never an address
 * still unproved.
 */
test('answering for a workspace joined before the proof is the person’s, in person', () => {
  for (const who of WHO) assert.equal(can('workspace.confirm', base(who)), true, `${who} may answer`)
  assert.equal(NEVER_VIA_MCP.includes('workspace.confirm'), true)
  assert.equal(can('workspace.confirm', base('member', { viaMcp: true, plan: 'team' })), false)
  assert.equal(can('workspace.confirm', base('member', { agent: true, plan: 'team' })), false)
  assert.equal(can('workspace.confirm', base('member', { tokenLimited: true })), false)
  assert.equal(can('workspace.confirm', base('member', { unproved: true })), false)
  assert.equal(can('workspace.confirm', base('owner', { board: true })), false)
  assert.equal(can('workspace.confirm', base('member', { feedbackPage: true, onItsPage: true })), false)
})

/* An address proved only by a link handed over hands no workspace over, and is an owner for the rest. */
test('a by-hand owner may not hand the workspace over', () => {
  assert.equal(can('workspace.transfer', base('owner')), true)
  assert.equal(can('workspace.transfer', base('owner', { byHand: true })), false)
  assert.equal(can('workspace.delete', base('owner', { byHand: true })), true)
  assert.equal(can('workspace.billing', base('owner', { byHand: true })), true)
})

/*
 * A board's link. Its tasks, its comments
 * and its name, and nothing else whatever the role, the plan or the rights
 * say: the list is closed, so an action added next year is refused to it.
 */
test('a board’s link may make and change tasks and nothing else', () => {
  const board = { board: true, inProject: true, rights: ['task.create', 'task.delete', 'manage'] }
  for (const action of ['task.create', 'content.create', 'content.edit.own', 'content.edit.any'] as const) {
    assert.equal(can(action, base('member', board)), true, action)
  }
  for (const action of Action.options.filter(
    (a) => !['task.create', 'content.create', 'content.edit.own', 'content.edit.any'].includes(a),
  )) {
    assert.equal(can(action, base('owner', { ...board, operator: true, plan: 'unlimited' })), false, action)
  }
})

test('a board is put on the web by whoever runs the project, in person; a token may only take it off', () => {
  for (const action of ['project.share', 'project.unshare'] as const) {
    assert.equal(can(action, base('owner')), true, action)
    assert.equal(can(action, base('member', { rights: ['manage'], inProject: true })), true, action)
    assert.equal(can(action, base('member', { rights: ['task.create', 'task.delete', 'edit.any'], inProject: true })), false, action)
  }
  assert.equal(can('project.share', base('owner', { viaMcp: true })), false)
  assert.equal(can('project.share', base('owner', { viaTool: true })), false)
  assert.equal(can('project.share', base('member', { rights: ['manage'], inProject: true, agent: true })), false)
  assert.equal(can('project.share', base('owner', { unproved: true })), false)
  assert.equal(can('project.unshare', base('owner', { viaMcp: true })), true)
  assert.equal(can('project.unshare', base('owner', { viaMcp: true, readOnly: true })), false)
})

test('a feedback page is set up by whoever runs the project, on a paid plan, by a person', () => {
  assert.equal(can('feedback.manage', base('owner', { plan: 'team' })), true)
  assert.equal(can('feedback.manage', base('member', { plan: 'team', rights: ['manage'], inProject: true })), true)
  assert.equal(can('feedback.manage', base('member', { plan: 'team', rights: ['task.create'], inProject: true })), false)
  assert.equal(can('feedback.manage', base('owner', { plan: 'team', viaMcp: true })), false)
  assert.equal(can('feedback.manage', base('member', { plan: 'team', rights: ['manage'], inProject: true, agent: true })), false)
  // The page's own actor files a task and does nothing else, whatever it holds.
  const page = base('member', { feedbackPage: true, rights: ['manage'], inProject: true, onItsPage: true })
  assert.equal(can('task.create', page), true)
  // And only on its own page's project.
  assert.equal(can('task.create', { ...page, onItsPage: false }), false)
  const { onItsPage: _mine, ...unsaid } = page
  assert.equal(can('content.create', unsaid), false)
  assert.equal(can('feedback.manage', page), false)
  assert.equal(can('content.edit.any', page), false)
})

test('seen is said by a person in person: never an agent, a token or a link', () => {
  // Anybody who can read it, which the database
  // decides; a tool reading for somebody is not somebody seeing it.
  for (const action of ['post.seen', 'file.seen'] as const) {
    for (const role of Role.options) {
      assert.equal(can(action, base(role, { inProject: false })), true, `${role} on ${action}`)
      assert.equal(can(action, base(role, { viaMcp: true, plan: 'team' })), false, `${role} through MCP on ${action}`)
      assert.equal(can(action, base(role, { agent: true })), false, `${role} as an agent on ${action}`)
      assert.equal(can(action, base(role, { board: true })), false, `${role} on a board on ${action}`)
      assert.equal(can(action, base(role, { feedbackPage: true, onItsPage: true })), false, `${role} on a feedback page on ${action}`)
    }
  }
})

test('who read past a message is its author’s question: in person, through a token or as an agent, never anybody else’s', () => {
  // Reading it changes nothing, so a token
  // and an agent asking about their own message are answered; the owner
  // asking about somebody else's is not.
  for (const role of Role.options) {
    assert.equal(can('message.seen', base(role, { isAuthor: true, inProject: false })), true, `${role}, its author`)
    assert.equal(can('message.seen', base(role, { isAuthor: true, viaMcp: true, plan: 'team' })), true, `${role} through a token`)
    assert.equal(can('message.seen', base(role, { isAuthor: true, agent: true, viaMcp: true, plan: 'team' })), true, `${role} as an agent`)
    assert.equal(can('message.seen', base(role, { isAuthor: false })), false, `${role}, not its author`)
    assert.equal(can('message.seen', base(role, { isAuthor: false, rights: ['manage', 'edit.any'] })), false, `${role} running the project`)
    assert.equal(can('message.seen', base(role, { isAuthor: true, board: true })), false, `${role} on a board`)
    assert.equal(
      can('message.seen', base(role, { isAuthor: true, feedbackPage: true, onItsPage: true })),
      false,
      `${role} on a feedback page`,
    )
  }
})

test('a reminder is for a person, through a token too, and never an agent’s or a link’s', () => {
  // Anybody who can see the task, which the
  // database decides — so a project they are not on is not asked here.
  // A message's and an announcement's are the same rule.
  for (const action of ['task.remind', 'message.remind', 'post.remind'] as const) {
    for (const role of Role.options) {
      assert.equal(can(action, base(role, { inProject: false })), true, `${role} on ${action}`)
      assert.equal(can(action, base(role, { viaMcp: true, plan: 'team' })), true, `${role} through MCP on ${action}`)
      assert.equal(can(action, base(role, { agent: true })), false, `${role} as an agent on ${action}`)
      assert.equal(can(action, base(role, { board: true })), false, `${role} on a board on ${action}`)
      assert.equal(can(action, base(role, { feedbackPage: true, onItsPage: true })), false, `${role} on a feedback page on ${action}`)
    }
  }
})

test('a task’s time is a person’s own press: never a token’s, an agent’s, a link’s or an unproved address’s', () => {
  for (const role of Role.options) {
    assert.equal(can('task.schedule', base(role, { inProject: true })), true, `${role}`)
    assert.equal(can('task.schedule', base(role, { viaMcp: true, plan: 'team' })), false, `${role} through a token`)
    assert.equal(can('task.schedule', base(role, { agent: true })), false, `${role} as an agent`)
    assert.equal(can('task.schedule', base(role, { board: true })), false, `${role} on a board`)
    assert.equal(can('task.schedule', base(role, { feedbackPage: true, onItsPage: true })), false, `${role} on a feedback page`)
    assert.equal(can('task.schedule', base(role, { unproved: true })), false, `${role} unproved`)
    assert.equal(can('task.schedule', base(role, { inProject: true, viaTool: true })), false, `${role} through GitHub or an import`)
  }
})

test('a scheduled message is a person’s own press: never a token’s, an agent’s, a link’s or an unproved address’s', () => {
  for (const role of Role.options) {
    assert.equal(can('message.schedule', base(role, { inProject: false })), true, `${role}`)
    assert.equal(can('message.schedule', base(role, { viaMcp: true, plan: 'team' })), false, `${role} through a token`)
    assert.equal(can('message.schedule', base(role, { agent: true })), false, `${role} as an agent`)
    assert.equal(can('message.schedule', base(role, { board: true })), false, `${role} on a board`)
    assert.equal(can('message.schedule', base(role, { feedbackPage: true, onItsPage: true })), false, `${role} on a feedback page`)
  }
})

test('an unproved address is a member and no more, whatever its role says', () => {
  // Nothing that outlives the proof.
  for (const role of Role.options) {
    for (const action of NEVER_UNPROVED) {
      assert.equal(
        can(
          action,
          base(role, {
            unproved: true,
            operator: true,
            instanceOwner: true,
            settings: { ...DEFAULT_SETTINGS, who_invites_people: 'members' },
          }),
        ),
        false,
        `${role} unproved may ${action}`,
      )
    }
    for (const action of Action.options.filter((a) => !NEVER_UNPROVED.includes(a))) {
      assert.equal(can(action, base(role, { unproved: true })), can(action, base('member')), `${role} unproved and ${action}`)
    }
  }
  // Proved, making and entering workspaces is anybody's in person.
  for (const role of Role.options) {
    assert.equal(can('workspace.create', base(role)), true)
    assert.equal(can('workspace.enter', base(role)), true)
    assert.equal(can('workspace.create', base(role, { viaMcp: true })), false)
  }
})

test('a room’s incoming webhooks are for whoever may run the room, in person', () => {
  assert.equal(can('hook.manage', base('owner')), true)
  assert.equal(can('hook.manage', base('owner', { inProject: false })), true)
  // In a project's channel: channel.create there, or running the project.
  assert.equal(can('hook.manage', base('member', { rights: ['channel.create'] })), true)
  assert.equal(can('hook.manage', base('member', { rights: ['manage'] })), true)
  assert.equal(can('hook.manage', base('member', { rights: ['task.create'] })), false)
  assert.equal(can('hook.manage', base('member', { rights: [] })), false)
  // Kept from opening channels anywhere: no hooks either.
  assert.equal(can('hook.manage', base('member', { rights: ['manage'], mayCreateChannels: false })), false)
  // A channel outside every project: any member the owner did not stop.
  assert.equal(can('hook.manage', base('member', { inProject: false })), true)
  assert.equal(can('hook.manage', base('member', { inProject: false, mayCreateChannels: false })), false)
  // Never through a token, never an agent, never a limited token or an unproved address.
  assert.equal(can('hook.manage', base('owner', { viaMcp: true, plan: 'team' })), false)
  assert.equal(can('hook.manage', base('member', { rights: ['manage'], agent: true })), false)
  assert.equal(can('hook.manage', base('owner', { tokenLimited: true })), false)
  assert.equal(can('hook.manage', base('owner', { unproved: true })), false)
  assert.equal(can('hook.manage', base('owner', { board: true })), false)
})

/* An agent asks, a person answers. */
test('only an agent asks with choices, and only a person answers', () => {
  for (const role of ['owner', 'member'] as const) {
    assert.equal(can('question.ask', base(role)), false, `${role} in person`)
    assert.equal(can('question.ask', base(role, { viaMcp: true, plan: 'team' })), false, `${role} through a token`)
    assert.equal(can('question.ask', base(role, { agent: true, viaMcp: true, plan: 'team' })), true, `${role} agent`)
    assert.equal(can('question.answer', base(role)), true, `${role} answers`)
    assert.equal(can('question.answer', base(role, { viaMcp: true, plan: 'team' })), false, `${role} through a token`)
    assert.equal(can('question.answer', base(role, { agent: true })), false, `${role} as an agent`)
  }
  assert.equal(can('question.ask', base('member', { agent: true, viaMcp: true, plan: 'team', inProject: false })), false)
  assert.equal(can('question.answer', base('member', { inProject: false })), false)
})

/* Only an agent reached by runner, through its own token, works as one. */
test('only an agent reached by runner works as a runner', () => {
  for (const role of Role.options) {
    assert.equal(can('agent.run', base(role)), false, `${role} in person`)
    assert.equal(can('agent.run', base(role, { runner: true })), false, `${role} in person, saying runner`)
    assert.equal(can('agent.run', base(role, { viaMcp: true, plan: 'team', runner: true })), false, `${role}'s own token`)
    assert.equal(can('agent.run', base(role, { agent: true, viaMcp: true, plan: 'team' })), false, `${role} agent by another way`)
    assert.equal(can('agent.run', base(role, { agent: true, viaMcp: true, plan: 'team', runner: true })), true, `${role} runner agent`)
  }
})

/* Only an agent not reached by runner, through its own token, sends its hooks' steps. */
test('only an agent not reached by runner sends its hooks’ steps', () => {
  for (const role of Role.options) {
    assert.equal(can('agent.hook', base(role)), false, `${role} in person`)
    assert.equal(can('agent.hook', base(role, { runner: false })), false, `${role} in person, saying no runner`)
    assert.equal(can('agent.hook', base(role, { viaMcp: true, plan: 'team', runner: false })), false, `${role}'s own token`)
    assert.equal(can('agent.hook', base(role, { agent: true, viaMcp: true, plan: 'team', runner: true })), false, `${role} runner agent`)
    /* Unsaid is not no: whoever asks must have asked the database. */
    assert.equal(can('agent.hook', base(role, { agent: true, viaMcp: true, plan: 'team' })), false, `${role} agent, unasked`)
    assert.equal(can('agent.hook', base(role, { agent: true, viaMcp: true, plan: 'team', runner: false })), true, `${role} agent`)
    /* A read-only agent's work is still a picture of its work. */
    assert.equal(can('agent.hook', base(role, { agent: true, viaMcp: true, plan: 'team', runner: false, readOnly: true })), true)
  }
})

/* Only an agent says what it is doing. */
test('only an agent says what it is doing', () => {
  for (const role of ['owner', 'member'] as const) {
    assert.equal(can('agent.status', base(role)), false, `${role} in person`)
    assert.equal(can('agent.status', base(role, { viaMcp: true, plan: 'team' })), false, `${role} through a token`)
    assert.equal(can('agent.status', base(role, { agent: true, viaMcp: true, plan: 'team' })), true, `${role} agent`)
  }
})

test('a session made on a workspace’s own domain does nothing that outlives it, whatever its role', () => {
  // Whoever controls that domain's DNS can read its token.
  for (const action of NEVER_ON_A_HOST) {
    assert.equal(
      can(action, base('owner', { onAHost: true, operator: true, instanceOwner: true, connectedIt: true, plan: 'company' })),
      false,
      action,
    )
  }
  // The work itself it still does.
  assert.equal(can('content.create', base('member', { onAHost: true, inProject: true })), true)
  // The domain is the owner's, in person, where there are plans.
  assert.equal(can('workspace.domain', base('owner', { plan: 'company' })), true)
  assert.equal(can('workspace.domain', base('owner')), false, 'no plan said: the community edition')
  assert.equal(can('workspace.domain', base('member', { plan: 'company' })), false)
})

test('an agent’s memory is no other agent’s to edit, whatever it holds; people correct it as any document', () => {
  const other = { isAuthor: false, agentMemory: true, rights: ['edit.any', 'manage'] }
  for (const role of WHO) {
    assert.equal(can('content.edit.any', base(role, { ...other, agent: true, viaMcp: true, plan: 'team' })), false, `${role} agent`)
    assert.equal(can('file.share', base(role, { ...other, agent: true, viaMcp: true, plan: 'team' })), false, `${role} agent shares`)
    assert.equal(can('content.edit.any', base(role, other)), true, `${role} person`)
  }
  // Its own agent writes it as its author.
  assert.equal(can('content.edit.own', base('member', { agentMemory: true, agent: true, viaMcp: true, plan: 'team' })), true)
  // A document that is not a memory is what it was.
  assert.equal(
    can('content.edit.any', base('member', { isAuthor: false, rights: ['edit.any'], agent: true, viaMcp: true, plan: 'team' })),
    true,
  )
})

test('whoever wrote a document chooses who edits it; the owner and its managers always may, in person', () => {
  const any = { isAuthor: false, rights: ['edit.any'] }
  const agent = { agent: true, viaMcp: true, plan: 'team' }
  // Everyone who can see it — the default, and unsaid — is what it was.
  for (const said of [{}, { editors: 'all' as const }]) {
    assert.equal(can('content.edit.any', base('member', { ...any, ...said })), true)
    assert.equal(can('content.edit.any', base('member', { ...any, ...agent, ...said })), true, 'an agent with edit.any')
    assert.equal(can('file.share', base('member', { ...any, ...said })), true)
  }
  for (const editors of ['author', 'chosen'] as const) {
    // edit.any and the switch are what the choice narrows.
    assert.equal(can('content.edit.any', base('member', { ...any, editors })), false, `${editors}: edit.any`)
    assert.equal(can('content.edit.any', base('member', { isAuthor: false, editors })), false, `${editors}: the switch`)
    // Only me refuses an agent whatever it holds — manage included.
    assert.equal(can('content.edit.any', base('member', { ...any, ...agent, rights: ['edit.any', 'manage'], editors })), false)
    assert.equal(can('content.edit.any', base('owner', { isAuthor: false, ...agent, editors })), false, 'an agent is never an owner')
    // The owner and whoever runs the project, in person.
    assert.equal(can('content.edit.any', base('owner', { isAuthor: false, editors })), true, `${editors}: owner`)
    assert.equal(can('content.edit.any', base('member', { isAuthor: false, rights: ['manage'], editors })), true, `${editors}: manager`)
    assert.equal(can('content.edit.any', base('member', { isAuthor: false, rights: ['manage'], inProject: false, editors })), false)
    // Never through a token, nor an unproved owner as an owner.
    assert.equal(can('content.edit.any', base('owner', { isAuthor: false, viaMcp: true, editors })), false, `${editors}: owner's token`)
    assert.equal(can('content.edit.any', base('member', { isAuthor: false, rights: ['manage'], viaTool: true, editors })), false)
    assert.equal(can('content.edit.any', base('owner', { isAuthor: false, unproved: true, editors })), false)
    // The author is the author.
    assert.equal(can('content.edit.own', base('member', { isAuthor: true, editors })), true)
    assert.equal(can('content.edit.own', base('member', { isAuthor: true, ...agent, editors })), true, 'an agent’s own brief')
  }
  // Chosen people: a person or an agent picked by name, as their own words.
  const picked = { isAuthor: false, editors: 'chosen' as const, chosenEditor: true }
  assert.equal(can('content.edit.any', base('member', picked)), true)
  assert.equal(can('content.edit.any', base('member', { ...picked, ...agent })), true, 'an agent picked by name')
  assert.equal(can('content.edit.any', base('member', { ...picked, viaMcp: true })), true, 'a chosen person’s token')
  assert.equal(can('content.edit.any', base('member', { ...picked, readOnly: true })), false, 'a connection that only reads')
  assert.equal(can('content.edit.any', base('member', { ...picked, inProject: false })), false)
  assert.equal(can('content.edit.any', base('member', { ...picked, ...agent, agentMemory: true })), false, 'never another agent’s memory')
  // Picked under Only me means nothing.
  assert.equal(can('content.edit.any', base('member', { ...picked, editors: 'author' })), false)
  // Who chooses: the author, the owner, whoever runs it — never edit.any, a chosen editor, an agent or a token.
  assert.equal(can('file.editors', base('member', { isAuthor: true })), true)
  assert.equal(can('file.editors', base('owner', { isAuthor: false })), true)
  assert.equal(can('file.editors', base('member', { isAuthor: false, rights: ['manage'] })), true)
  assert.equal(can('file.editors', base('member', any)), false)
  assert.equal(can('file.editors', base('member', { ...picked })), false)
  assert.equal(can('file.editors', base('member', { isAuthor: true, viaMcp: true })), false)
  assert.equal(can('file.editors', base('member', { isAuthor: true, ...agent })), false)
  assert.equal(can('file.editors', base('owner', { isAuthor: false, viaMcp: true })), false)
  // Who sees a narrowed document follows who chooses.
  assert.equal(can('file.share', base('member', { ...any, editors: 'author' })), false)
  assert.equal(can('file.share', base('member', { ...picked })), false)
  assert.equal(can('file.share', base('member', { isAuthor: false, rights: ['manage'], editors: 'author' })), true)
  assert.equal(can('file.share', base('member', { isAuthor: true, editors: 'author' })), true)
  // Marking for agents asks the narrowed edit too: a manager still may.
  assert.equal(can('file.for_agents', base('member', { isAuthor: false, rights: ['manage'], editors: 'author' })), true)
  // A document for agents an agent wrote, kept to some editors: the agent is
  // not its author, and edits only when picked by name.
  const itsOwn = { isAuthor: true, ...agent, forAgents: true }
  for (const editors of ['author', 'chosen'] as const)
    assert.equal(
      can('content.edit.own', base('member', { ...itsOwn, editors })),
      false,
      `${editors}: an agent author of a document for agents`,
    )
  assert.equal(can('content.edit.own', base('member', { ...itsOwn, editors: 'chosen', chosenEditor: true })), true, 'picked by name')
  assert.equal(
    can('content.edit.own', base('member', { ...itsOwn, editors: 'chosen', chosenEditor: true, readOnly: true })),
    false,
    'picked, through a connection that only reads',
  )
  assert.equal(can('content.edit.own', base('member', { ...itsOwn, editors: 'author', chosenEditor: true })), false)
  assert.equal(can('content.edit.own', base('member', { ...itsOwn, editors: 'all' })), true, 'opened to everyone')
  assert.equal(can('content.edit.own', base('member', { ...itsOwn })), true, 'unsaid is everyone')
  // A person who wrote one is its author whatever it is.
  assert.equal(can('content.edit.own', base('member', { isAuthor: true, forAgents: true, editors: 'author' })), true)
  assert.equal(can('content.edit.own', base('member', { isAuthor: true, forAgents: true, editors: 'author', viaMcp: true })), true)
})

test('a calendar link is a person’s own, in person', () => {
  for (const role of ['owner', 'member'] as const) {
    assert.equal(can('calendar.feed', base(role)), true, role)
    /* On the free plan too: it is not an agent's feature. */
    assert.equal(can('calendar.feed', base(role, { plan: 'solo' })), true, `${role} on solo`)
    for (const [why, over] of [
      ['a token', { viaMcp: true, plan: 'team' }],
      ['an agent', { agent: true, viaMcp: true, plan: 'team' }],
      ['a tool acting as somebody', { viaTool: true }],
      ['a token kept to some projects', { tokenLimited: true }],
      ['a connection that only reads', { readOnly: true }],
      ['a trial run', { trialRun: true }],
      ['an unproved address', { unproved: true }],
      ['a session on a workspace’s own domain', { onAHost: true }],
      ['a board’s link', { board: true }],
      ['a feedback page', { feedbackPage: true, onItsPage: true }],
    ] as const) {
      assert.equal(can('calendar.feed', base(role, over as Partial<PermissionInput>)), false, `${role}: ${why}`)
    }
  }
})

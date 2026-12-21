/*
 * An agent's switch to push, merge and delete branches without asking
 * (issue #33, a decision of 16
 * December 2026).
 *
 * - `agent.git_without_asking` — the switch, off by default, so every
 *   agent connected before this asks for each push, merge and branch
 *   deleted as it did. Read from the agent's own row as its run is taken
 *   and handed to its runner in the claim, which starts the run as one a
 *   person approved all three for.
 * - `agent.git_without_asking_by`, `agent.git_without_asking_at` — who
 *   turned it on last, and when; kept when it is turned off, as what was
 *   last said. Let go only to null, when that actor is deleted.
 * - `agent_git_without_asking(agent, on)` — the one way to change it.
 *   `can()` asked first (`agent.git_without_asking`,
 *   `agent.git_without_asking.off`); this asks again on the row: never an
 *   agent, never a tool's request (`via_tool()`: a token of any kind,
 *   GitHub, an import), and the agent's connector or the workspace's
 *   owner, the agent live in this workspace. Turning it on asks besides
 *   that the agent is reached by a runner, the only one Tuff holds. The
 *   row is locked and its old value read in the statement's own
 *   transaction; answers the agent's name and what the switch was, for the
 *   audit line, or no row when it may not.
 *
 * - `audit_page` — 370's, reading `agent.git_without_asking` too: each
 *   change of the switch, with who and which way, is in the audit log
 *   under Integrations, beside an agent's reach.
 *
 * Rows: none changed. Locks: ACCESS EXCLUSIVE on `agent` for the columns —
 * a default that is a constant and two nullable columns, so no rewrite.
 */

set local lock_timeout = '3s';

alter table agent
  add column git_without_asking boolean not null default false,
  add column git_without_asking_by uuid references actor(id) on delete set null,
  add column git_without_asking_at timestamptz;
comment on column agent.git_without_asking is
  'Its runner pushes, merges pull requests and deletes branches without an approval.';

create function agent_git_without_asking(p_agent uuid, p_on boolean)
returns table (named text, was boolean)
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  before boolean;
begin
  if p_on is null or current_workspace() is null or current_actor() is null or via_tool() then
    return;
  end if;
  if exists (select 1 from agent d where d.actor_id = current_actor()) then
    return;
  end if;
  select g.git_without_asking into before
  from agent g
  where g.actor_id = p_agent and g.workspace_id = current_workspace() and g.deleted_at is null
    and (not p_on or g.reach = 'runner')
    and (g.created_by = current_actor() or exists (
      select 1 from membership m
      where m.workspace_id = current_workspace() and m.actor_id = current_actor()
        and m.role = 'owner' and m.deleted_at is null))
  for update of g;
  if not found then
    return;
  end if;
  update agent
  set git_without_asking = p_on,
      git_without_asking_by = case when p_on then current_actor() else git_without_asking_by end,
      git_without_asking_at = case when p_on then now() else git_without_asking_at end
  where actor_id = p_agent and workspace_id = current_workspace() and deleted_at is null;
  return query select a.name, before from actor a where a.id = p_agent;
end $$;
revoke all on function agent_git_without_asking(uuid, boolean) from public;
grant execute on function agent_git_without_asking(uuid, boolean) to tracker_app;

/* 370's, with `agent.git_without_asking` among the lines of the feed it reads. */
create or replace function audit_page(p_kinds text[], p_who uuid, p_at timestamptz, p_id uuid, p_limit int)
returns table (
  id uuid, kind text, at timestamptz, ip text, user_agent text, meta jsonb, origin text,
  actor_id uuid, actor_name text, subject_id uuid, subject_name text,
  project_id uuid, project_name text
)
language sql stable security definer set search_path = public, pg_temp as $$
  with here as (
    select current_workspace() as ws where role_in(current_workspace()) = 'owner'
  ),
  lines as (
    (select s.id, s.kind, s.at, s.ip, s.user_agent, s.meta, null::text as origin, s.actor_id,
            null::uuid as project_id
     from security_event s, here
     where s.workspace_id = here.ws
       and (p_kinds is null or s.kind = any(p_kinds))
       and (p_who is null or s.actor_id = p_who
            or s.meta->>'actor_id' = p_who::text or s.meta->>'to' = p_who::text)
       and (p_at is null or s.at <= p_at)
       and (p_at is null or (s.at, s.id) < (p_at, p_id))
     order by s.at desc, s.id desc
     limit p_limit)
    union all
    (select a.id, a.action, a.at, null, null, a.meta, a.origin::text, a.actor_id, a.project_id
     from activity_event a, here
     where a.workspace_id = here.ws
       and a.action in (
         'people.remove', 'people.leave', 'people.rights',
         'project.member.add', 'project.member.remove', 'project.member.rights', 'project.leave',
         'workspace.settings',
         'project.delete', 'project.restore',
         'slack.connect', 'slack.disconnect', 'github.install', 'github.remove',
         'agent.connect', 'agent.disconnect', 'webhook.create', 'webhook.remove',
         'webhook.update', 'agent.reach', 'agent.git_without_asking',
         'import.start', 'import.stop', 'import.end'
       )
       and (p_kinds is null or a.action = any(p_kinds))
       and (p_who is null or a.actor_id = p_who or a.meta->>'actor_id' = p_who::text)
       and (p_at is null or a.at <= p_at)
       and (p_at is null or (a.at, a.id) < (p_at, p_id))
     order by a.at desc, a.id desc
     limit p_limit)
  )
  select l.id, l.kind, l.at, l.ip, l.user_agent, l.meta, l.origin,
         l.actor_id, who.name,
         them.id, them.name,
         l.project_id, pr.name
  from (select * from lines order by at desc, id desc limit p_limit) l
  left join actor who on who.id = l.actor_id
  left join actor them on them.id = case
      when coalesce(l.meta->>'actor_id', l.meta->>'to') ~ '^[0-9a-f-]{36}$'
      then coalesce(l.meta->>'actor_id', l.meta->>'to')::uuid end
  left join project pr on pr.id = l.project_id
  order by l.at desc, l.id desc
$$;
revoke all on function audit_page(text[], uuid, timestamptz, uuid, int) from public;
grant execute on function audit_page(text[], uuid, timestamptz, uuid, int) to tracker_app;

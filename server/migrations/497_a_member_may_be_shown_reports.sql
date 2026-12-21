/*
 * One more thing the owner says about one person: whether they may open
 * Reports — `docs/specs/member-rights.md`.
 *
 * Reports followed the Members screen's right until we asked, on
 * 14 December 2026, for a switch of its own on a person's page. Null until
 * the owner says something: then the person's answer about the Members
 * screen decides — `may_see_members`, or else the workspace's
 * `who_sees_members` — which is what everybody had before this column.
 * True or false is the owner's word about this person and wins over it
 * either way, the shape `may_see_members` has. Nothing is written for a
 * person: their rows start null, so nobody's answer changes on the day it
 * ships. An agent's is written false, as its other words are when it is
 * connected (`agent_connect`, migration 498 for the ones after this): an
 * agent never opens Reports, and the roster says so.
 */
/* A column on a table every request reads: wait a moment for its lock, not
   behind a long transaction while every request waits behind this one. */
set local lock_timeout = '3s';

alter table membership add column may_see_reports boolean;
update membership m set may_see_reports = false
where exists (select 1 from agent g where g.actor_id = m.actor_id);

/* Answered with the role, as the words before it are, so `can()` reads it
   on every path — web, MCP and `/api/me` — without a second query. The
   function as migration 202 left it, with the one column added at the end. */
drop function auth_context(uuid, uuid);
create function auth_context(p_actor uuid, p_workspace uuid)
returns table (role text, settings jsonb, rights json,
               may_create_projects boolean, may_create_channels boolean,
               operator boolean, plan text,
               may_see_members boolean, may_invite_people boolean,
               may_connect_agents boolean, agent boolean,
               instance_owner boolean, may_see_reports boolean)
language sql stable security definer set search_path = public as $$
  select m.role::text, w.settings,
         coalesce((
           select json_agg(json_build_object('p', pm.project_id, 'r', pm.rights))
           from project_member pm
           where pm.actor_id = m.actor_id and pm.workspace_id = m.workspace_id
             and pm.deleted_at is null
         ), '[]'),
         m.may_create_projects, m.may_create_channels,
         exists (select 1 from operator o where o.actor_id = p_actor),
         w.plan,
         m.may_see_members, m.may_invite_people,
         m.may_connect_agents,
         exists (select 1 from agent g where g.actor_id = p_actor and g.deleted_at is null),
         exists (select 1 from instance_owner i where i.actor_id = p_actor),
         m.may_see_reports
  from membership m join workspace w on w.id = m.workspace_id
  where m.actor_id = p_actor and m.workspace_id = p_workspace
    and m.deleted_at is null and m.joined_at is not null
    and w.deleted_at is null
$$;
grant execute on function auth_context(uuid, uuid) to tracker_app;

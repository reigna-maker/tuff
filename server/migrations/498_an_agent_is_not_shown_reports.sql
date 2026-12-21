/*
 * An agent is connected with every word about it said no, Reports' too.
 *
 * `can()` never lets an agent open Reports whatever its row says, so this
 * changes no answer an agent gets. It changes what the roster says about
 * it: `sees_reports` is worked out from the row, and a null there fell
 * back to the Members answer and could read true for an agent whose token
 * is refused. Migration 497 wrote false for the agents already connected;
 * this is `agent_connect` as migration 343 left it, with the one column
 * added, for the ones connected after.
 */
create or replace function agent_connect(p_id uuid, p_name text, p_projects uuid[], p_reach text, p_rights text[],
                                         p_url text, p_secret text)
returns boolean
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  ws uuid := current_workspace();
  me record;
  p uuid;
begin
  select m.role, m.may_connect_agents into me from membership m
  where m.workspace_id = ws and m.actor_id = current_actor()
    and m.deleted_at is null and m.joined_at is not null;
  if ws is null or me is null or not (me.role = 'owner' or me.may_connect_agents)
     or cardinality(p_projects) = 0 or p_reach not in ('webhook', 'mcp', 'runner')
     or (p_reach = 'webhook') <> (p_url is not null) then
    return false;
  end if;
  -- The ceiling is written here, not taken on the caller's word.
  p_rights := array['task.create', 'edit.any'];
  -- Twenty a person: each is a membership and a token.
  if (select count(*) from agent g where g.workspace_id = ws and g.created_by = current_actor()
      and g.deleted_at is null) >= 20 then
    return false;
  end if;
  foreach p in array p_projects loop
    if not exists (select 1 from project pr where pr.id = p and pr.workspace_id = ws
                   and pr.deleted_at is null and pr.archived_at is null)
       or (me.role <> 'owner' and not exists (
         select 1 from project_member pm
         where pm.project_id = p and pm.actor_id = current_actor() and pm.deleted_at is null)) then
      return false;
    end if;
  end loop;

  insert into actor (id, name) values (p_id, p_name);
  insert into membership (id, workspace_id, actor_id, role, invited_by, joined_at,
                          may_create_projects, may_create_channels, may_see_members, may_invite_people,
                          may_see_reports)
  values (gen_random_uuid(), ws, p_id, 'member', current_actor(), now(), false, false, false, false, false);
  insert into project_member (id, workspace_id, project_id, actor_id, added_by, rights)
  select gen_random_uuid(), ws, x, p_id, current_actor(),
         case when me.role = 'owner' then p_rights
              else array(select unnest(pm.rights) intersect select unnest(p_rights))::text[] end
  from unnest(p_projects) x
  left join project_member pm
    on pm.project_id = x and pm.actor_id = current_actor() and pm.deleted_at is null;
  insert into agent (actor_id, workspace_id, created_by, reach) values (p_id, ws, current_actor(), p_reach);
  if p_reach = 'webhook' then
    insert into webhook (id, workspace_id, url, events, secret_enc, created_by, agent_id)
    values (gen_random_uuid(), ws, p_url, '{}', p_secret, current_actor(), p_id);
  end if;
  return true;
end $$;

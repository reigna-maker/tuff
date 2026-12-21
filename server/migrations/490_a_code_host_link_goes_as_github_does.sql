/*
 * A GitLab or Gitea link goes the ways a GitHub or Slack link goes,
 * from the independent review of
 * (migration 489).
 *
 * 1. An account's previous holder put out (`before_proof_held`, 317's):
 *    the repositories they linked on GitLab or Gitea stop as their GitHub
 *    ones do, `stopped_why = 'linker_unproved'`.
 * 2. A workspace deleted (`workspace_deletion`, 178's under 202's name):
 *    its links stop and go, so the trigger of 489 forgets their tokens and
 *    secrets; and the functions a delivery passes through
 *    (`forge_hook_secret`, `forge_event_put`, `forge_route`) answer
 *    nothing for a workspace deleted, whatever its links say.
 * 3. A stopped link keeps no token. The worker's stop (`forge_link_stop`)
 *    hands the sealed token back once, as `forge_link_let_go` does, for the
 *    webhook to be taken off the host, and forgets both in the same
 *    statement. A linker removed or leaving (`workspace_member_end`, 273's)
 *    and an account deleted (`account_deletion`, 317's) forget them at
 *    once, in the database: the webhook is left on the host, and what it
 *    sends is refused (`forge_hook_secret` answers only for a live link).
 *
 * Functions only; no row of any table changes here. `forge_link_stop`
 * returns rows now, so it is dropped and made again with the grants it had.
 */

/* ----------------------------------------------- 1. the previous holder */

/* 317's, and the GitLab and Gitea links it chose stop as its GitHub links do. */
create or replace function before_proof_held(p_actor uuid) returns void
language plpgsql volatile security definer set search_path = public, pg_temp as $$
begin
  if p_actor is null then
    return;
  end if;
  /* Nobody walks in later on a link the previous holder handed out —
     first, so nobody walks in between this and the rows below either. */
  update invite set deleted_at = now(), updated_at = now()
  where created_by = p_actor and used_at is null and deleted_at is null;
  /* Nor does a project keep posting to a Slack channel they chose. */
  update slack_link set stopped_at = now(), stopped = 'linker_unproved'
  where linked_by = p_actor and stopped_at is null and deleted_at is null;
  /* Nor a repository keep acting as them (149's stop, with why). */
  update github_link set stopped_at = now(), stopped_why = 'linker_unproved'
  where linked_by = p_actor and stopped_at is null and deleted_at is null;
  /* On GitLab or Gitea either (489's link). */
  update forge_link set stopped_at = now(), stopped_why = 'linker_unproved'
  where linked_by = p_actor and stopped_at is null and deleted_at is null;
  /* Every workspace waits, but the one sign-up made for this account
     (`register_owner` wrote its `register` line there) while nobody else
     has ever had a row in it. */
  update membership m
  set joined_at = null, unconfirmed_at = now(), updated_at = now()
  where m.actor_id = p_actor and m.deleted_at is null and m.joined_at is not null
    and not (
      exists (
        select 1 from security_event e
        where e.workspace_id = m.workspace_id and e.actor_id = p_actor and e.kind = 'register'
      )
      and not exists (
        select 1 from membership o
        where o.workspace_id = m.workspace_id and o.actor_id <> p_actor
      )
    );
  /* And a document they wrote there, shared to the web, stops being: the
     link was theirs to hand out. Sharing it again is a press. */
  update file f set public_token = null
  where f.author_id = p_actor and f.public_token is not null
    and exists (
      select 1 from membership m
      where m.workspace_id = f.workspace_id and m.actor_id = p_actor
        and m.deleted_at is null and m.joined_at is null and m.unconfirmed_at is not null
    );
end $$;
revoke all on function before_proof_held(uuid) from public;

/* ------------------------------------------------- 2. a workspace deleted */

/* 178's, under the name 202 gave it and with the path 297 set on it, and
   its GitLab and Gitea links go as its GitHub ones do. */
create or replace function workspace_deletion(p_dry boolean) returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  ws uuid := current_workspace();
  at timestamptz := now();
  w record;
  people jsonb;
begin
  -- Locked first: an invitation accepted or a hand-over in this moment
  -- waits for this, and finds it done.
  select id, name into w from workspace where id = ws and deleted_at is null for update;
  if w is null or not exists (
    select 1 from membership m
    where m.workspace_id = ws and m.actor_id = current_actor() and m.role = 'owner'
      and m.deleted_at is null and m.joined_at is not null) then
    return jsonb_build_object('ok', false);
  end if;

  if p_dry then
    return jsonb_build_object(
      'ok', true,
      'name', w.name,
      'projects', (select count(*) from project p where p.workspace_id = ws and p.deleted_at is null),
      'people', (select count(*) from membership m where m.workspace_id = ws and m.deleted_at is null
                   and m.joined_at is not null
                   and not exists (select 1 from agent g where g.actor_id = m.actor_id)),
      'agents', (select count(*) from agent g where g.workspace_id = ws and g.deleted_at is null),
      'subscriptions', coalesce((select jsonb_agg(b.id) from billing_subscription b
                                 where b.workspace_id = ws and b.ended_at is null
                                   and b.status in ('active', 'trialing', 'past_due', 'incomplete')), '[]'::jsonb));
  end if;

  -- Who to tell, read before their places go: the people, not the agents.
  select coalesce(jsonb_agg(m.actor_id), '[]'::jsonb) into people
  from membership m join app_user u on u.actor_id = m.actor_id
  where m.workspace_id = ws and m.deleted_at is null and m.joined_at is not null;

  -- One moment for all of it: what an operator puts back is what went now.
  update workspace set deleted_at = at, updated_at = at, plan = 'solo' where id = ws;
  update membership set deleted_at = at, updated_at = at where workspace_id = ws and deleted_at is null;
  update project_member set deleted_at = at, updated_at = at where workspace_id = ws and deleted_at is null;
  update invite set deleted_at = at, updated_at = at where workspace_id = ws and used_at is null and deleted_at is null;

  -- Its paid plan ended here too: Polar's answer to the revoke lands on a
  -- deleted workspace and is set aside, and one put back is not paid for.
  update billing_subscription set status = 'canceled', ended_at = coalesce(ended_at, at), updated_at = at
  where workspace_id = ws and ended_at is null;

  update refresh_session set revoked_at = coalesce(revoked_at, at), ended_at = at
  where workspace_id = ws and ended_at is null;
  update api_token set revoked_at = at, refresh_hash = null, updated_at = at
  where workspace_id = ws and revoked_at is null;
  update push_subscription set deleted_at = at, updated_at = at where workspace_id = ws and deleted_at is null;

  update agent set deleted_at = at where workspace_id = ws and deleted_at is null;
  update webhook set enabled = false, deleted_at = at, updated_at = at where workspace_id = ws and deleted_at is null;

  -- A document shared by link is read by nobody now.
  update file set public_token = null where workspace_id = ws and public_token is not null;

  -- An import still running stops, and the key it read with goes.
  update linear_import set state = 'failed', key_enc = null where workspace_id = ws and state = 'running';

  update github_link set stopped_at = coalesce(stopped_at, at), deleted_at = at where workspace_id = ws and deleted_at is null;
  update github_install set deleted_at = at where workspace_id = ws and deleted_at is null;
  update slack_link set stopped_at = coalesce(stopped_at, at), stopped = coalesce(stopped, 'workspace_deleted'), deleted_at = at
  where workspace_id = ws and deleted_at is null;
  update slack_connection set deleted_at = at where workspace_id = ws and deleted_at is null;
  -- A GitLab or Gitea link: gone, and 489's trigger forgets its token and
  -- secret in the same statement. Its webhook stays on the host, refused.
  update forge_link set stopped_at = coalesce(stopped_at, at), stopped_why = coalesce(stopped_why, 'workspace_deleted'),
                        deleted_at = at
  where workspace_id = ws and deleted_at is null;

  insert into security_event (id, workspace_id, actor_id, kind, meta)
  values (gen_random_uuid(), ws, current_actor(), 'workspace.delete', jsonb_build_object('name', w.name));

  return jsonb_build_object('ok', true, 'name', w.name, 'people', people);
end $$;
revoke all on function workspace_deletion(boolean) from public, tracker_app;

/* 489's three doors a delivery passes, each now also asking that the
   link's workspace is not deleted. */
create or replace function forge_hook_secret(p_link uuid, p_host text) returns text
language sql stable security definer set search_path = public, pg_temp as $$
  select l.secret_enc from forge_link l
  join project p on p.id = l.project_id and p.deleted_at is null
  join workspace w on w.id = l.workspace_id and w.deleted_at is null
  where l.id = p_link and l.host = p_host
    and l.deleted_at is null and l.stopped_at is null and l.secret_enc is not null
$$;
revoke execute on function forge_hook_secret(uuid, text) from public;
grant execute on function forge_hook_secret(uuid, text) to tracker_app;

create or replace function forge_event_put(p_link uuid, p_delivery text, p_event text, p_payload jsonb) returns boolean
language sql volatile security definer set search_path = public, pg_temp as $$
  with put as (
    insert into forge_event (id, link_id, event, payload)
    select p_link::text || ':' || left(p_delivery, 200), l.id, left(p_event, 100), p_payload
    from forge_link l
    join workspace w on w.id = l.workspace_id and w.deleted_at is null
    where l.id = p_link and l.deleted_at is null and l.stopped_at is null
    on conflict (id) do nothing
    returning 1
  )
  select exists (select 1 from put)
$$;
revoke execute on function forge_event_put(uuid, text, text, jsonb) from public;
grant execute on function forge_event_put(uuid, text, text, jsonb) to tracker_app;

create or replace function forge_route(p_link uuid)
returns table (workspace_id uuid, project_id uuid, project_key text, linked_by uuid, host text,
               repo_id bigint, base_url text, default_branch text)
language sql stable security definer set search_path = public, pg_temp as $$
  select l.workspace_id, l.project_id, p.key::text, l.linked_by, l.host, l.repo_id, l.base_url, l.default_branch
  from forge_link l
  join project p on p.id = l.project_id and p.deleted_at is null
  join workspace w on w.id = l.workspace_id and w.deleted_at is null
  where l.id = p_link and l.deleted_at is null and l.stopped_at is null
$$;
revoke execute on function forge_route(uuid) from public, tracker_app;
grant execute on function forge_route(uuid) to tracker_worker;

/* --------------------------------------- 3. a stopped link keeps no token */

/*
 * 489's stop, by the worker when the link's person may no longer act
 * there: stopped, its token and secret forgotten in the same statement,
 * and what it takes to take the webhook off the host handed back once —
 * the token sealed — as `forge_link_let_go` hands it back. Nothing for a
 * link already stopped or gone.
 */
drop function forge_link_stop(uuid, text);
create function forge_link_stop(p_link uuid, p_why text)
returns table (host text, base_url text, repo_id bigint, repo_name text, hook_id bigint, token_enc text)
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  l forge_link;
begin
  select * into l from forge_link f
  where f.id = p_link and f.stopped_at is null and f.deleted_at is null
  for update;
  if not found then
    return;
  end if;
  update forge_link f set stopped_at = now(), stopped_why = left(p_why, 100), token_enc = null, secret_enc = null
  where f.id = l.id;
  return query select l.host, l.base_url, l.repo_id, l.repo_name, l.hook_id, l.token_enc;
end $$;
revoke execute on function forge_link_stop(uuid, text) from public, tracker_app;
grant execute on function forge_link_stop(uuid, text) to tracker_worker;

/* 273's one body for removal and leaving, and a GitLab or Gitea link they
   made stops with its token forgotten, as their Slack channel stops. */
create or replace function workspace_member_end(ws uuid, p_target uuid) returns boolean
language plpgsql volatile security definer set search_path = public, pg_temp as $$
begin
  -- Never the owner's row, whoever called: a workspace is not left with
  -- nobody to run it, by a leave racing a hand-over or by anything else.
  update membership set deleted_at = now()
  where workspace_id = ws and actor_id = p_target and deleted_at is null and role <> 'owner';
  if not found then
    return false;
  end if;
  update project_member set deleted_at = now()
  where workspace_id = ws and actor_id = p_target and deleted_at is null;

  -- What they handed out: nobody walks back in on a link of theirs.
  update invite set deleted_at = now()
  where workspace_id = ws and created_by = p_target and used_at is null and deleted_at is null;

  -- What they hold for this workspace: its sessions on their devices, their
  -- tokens and an agent's OAuth pair, its pushes, what they followed.
  update refresh_session set revoked_at = coalesce(revoked_at, now()), ended_at = now()
  where workspace_id = ws and actor_id = p_target and ended_at is null;
  update subscription set deleted_at = now()
  where workspace_id = ws and actor_id = p_target and deleted_at is null;
  update api_token set revoked_at = now(), refresh_hash = null, updated_at = now()
  where workspace_id = ws and actor_id = p_target and revoked_at is null;
  delete from push_subscription where workspace_id = ws and actor_id = p_target;
  update notification set deleted_at = now()
  where workspace_id = ws and actor_id = p_target and deleted_at is null;

  -- Out of its channels, and out of a group's direct conversation, which
  -- goes on without them. A conversation of two keeps them (`others_gone`).
  update conversation_member cm set joined_at = null, updated_at = now()
  from conversation cv
  where cv.id = cm.conversation_id
    and cm.workspace_id = ws and cm.actor_id = p_target
    and cm.joined_at is not null and cm.deleted_at is null
    and (cv.channel or (
      select count(*) from conversation_member o
      where o.conversation_id = cv.id and o.actor_id <> p_target
        and o.joined_at is not null and o.deleted_at is null) > 1);

  -- Off every open task; a finished one keeps their name.
  update task set assignee_ids = array_remove(assignee_ids, p_target), updated_at = now()
  where workspace_id = ws and assignee_ids @> array[p_target]
    and completed_at is null and deleted_at is null;

  -- The agents they connected act with their rights; those go with them.
  perform agent_end(g.actor_id, ws) from agent g
  where g.workspace_id = ws and g.created_by = p_target and g.deleted_at is null;

  -- A Slack channel they chose stops being posted to.
  update slack_link set stopped_at = now(), stopped = 'linker_removed'
  where workspace_id = ws and linked_by = p_target and stopped_at is null;

  -- A GitLab or Gitea repository they linked stops, and the token they gave
  -- is forgotten now; the webhook stays on the host, and is refused here.
  update forge_link set stopped_at = coalesce(stopped_at, now()), stopped_why = coalesce(stopped_why, 'linker_removed'),
                        token_enc = null, secret_enc = null
  where workspace_id = ws and linked_by = p_target and deleted_at is null
    and (stopped_at is null or token_enc is not null or secret_enc is not null);

  return true;
end $$;
revoke all on function workspace_member_end(uuid, uuid) from public;

/*
 * 317's, and after the rows: every GitLab or Gitea link the account made
 * stops with its token forgotten, in whichever workspace it stays a name
 * in. A workspace it is in as a member is ended by `workspace_member_end`,
 * which already does this, and one it owned alone is gone with its links;
 * this is for the rest — a workspace it had left before migration 490, or
 * by a path that did not call that body — so no token of a deleted
 * account outlives it. A dry run, and a deletion refused, change nothing.
 */
create or replace function account_deletion(p_actor uuid, p_dry boolean) returns json
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  v json;
begin
  if not p_dry then
    perform account_hold(p_actor, true);
  end if;
  v := account_deletion_rows(p_actor, p_dry);
  if not p_dry and (v->>'ok')::boolean then
    update forge_link set stopped_at = coalesce(stopped_at, now()), stopped_why = coalesce(stopped_why, 'linker_removed'),
                          token_enc = null, secret_enc = null
    where linked_by = p_actor and deleted_at is null
      and (stopped_at is null or token_enc is not null or secret_enc is not null);
  end if;
  return v;
end $$;
revoke all on function account_deletion(uuid, boolean) from public;

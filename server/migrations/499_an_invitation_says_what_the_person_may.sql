/*
 * An invitation says what the person may, as their page does —
 * `docs/specs/member-rights.md`, "Said on the invitation".
 *
 * The six words the owner says about one person on their page, carried on
 * the invitation and written onto the membership `accept_invite` makes:
 * somebody arrives as the owner meant, not set right a minute after.
 * Null on every one is "the workspace's default" — null on the membership
 * for the four that follow a switch, and the column's own default for the
 * two that do not (channels on, agents off) — so an invitation that says
 * nothing makes the membership it always made.
 */
set local lock_timeout = '3s';

alter table invite add column if not exists may_create_projects boolean;
alter table invite add column if not exists may_create_channels boolean;
alter table invite add column if not exists may_see_members boolean;
alter table invite add column if not exists may_invite_people boolean;
alter table invite add column if not exists may_see_reports boolean;
alter table invite add column if not exists may_connect_agents boolean;

/* Written and read by the route as its other columns are, one by one
   (migrations 002 and 313). */
grant insert (may_create_projects, may_create_channels, may_see_members, may_invite_people,
              may_see_reports, may_connect_agents) on invite to tracker_app;
grant select (may_create_projects, may_create_channels, may_see_members, may_invite_people,
              may_see_reports, may_connect_agents) on invite to tracker_app;

/*
 * Said only by the owner, as on the person's page (`people.role`). The
 * route asks `can()` and refuses first; this is the database asking again,
 * so a row the route did not mean to write cannot hand a member's
 * invitation the owner's word. `inv_write` lets any member insert; this
 * narrows it for a row that says something about the person.
 */
drop policy if exists invite_words_are_the_owners on invite;
create policy invite_words_are_the_owners on invite as restrictive for insert
  with check (
    role_in(workspace_id) = 'owner'
    or (may_create_projects is null and may_create_channels is null and may_see_members is null
        and may_invite_people is null and may_see_reports is null and may_connect_agents is null)
  );

/* `accept_invite` as migration 331 left it, with the words written onto the
   membership it makes and named in the event it logs. */
create or replace function accept_invite(
  p_token_hash text,
  p_actor_id uuid,
  p_name text,
  p_email citext,
  p_password_hash text,
  p_must_be_new boolean default false,
  p_pressed boolean default false,
  p_domain uuid default null,
  p_browser text default null,
  p_code_hash text default null
) returns table (workspace_id uuid, actor_id uuid, created_account boolean)
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  inv     record;
  v_actor uuid;
  v_new   boolean := false;
  p       uuid;
  v_cap   integer;
  v_coded boolean := false;
begin
  update invite set used_at = now()
  where token_hash = p_token_hash
    and used_at is null
    and deleted_at is null
    and expires_at > now()
  returning * into inv;

  if inv is null then
    return;
  end if;

  /* Taken where it was sent (328): an invitation mailed to a host only through that host. */
  if inv.mailed_domain is not null and p_domain is distinct from inv.mailed_domain then
    raise exception 'invite_on_host' using errcode = 'check_violation';
  end if;

  /* Through a domain: only its own workspace's, while it answers, and never with a password. */
  if p_domain is not null then
    if not exists (select 1 from host_domain(p_domain) h where h.workspace_id = inv.workspace_id) then
      raise exception 'invite_not_here' using errcode = 'check_violation';
    end if;
    if p_password_hash is not null then
      raise exception 'password_not_here' using errcode = 'check_violation';
    end if;
    /* Only an invitation this server mailed to its address (330). */
    if inv.mailed_to is null and inv.mailed_domain is null then
      raise exception 'invite_not_here' using errcode = 'check_violation';
    end if;
  end if;

  /* A link handed over by hand is for its address and nobody else's (210). */
  if inv.by_hand and lower(inv.email::text collate "C") is distinct from lower(p_email::text collate "C") then
    raise exception 'invite_for_another_address' using errcode = 'check_violation';
  end if;

  select u.actor_id into v_actor from app_user u where u.email = p_email;

  /* Asked for a new account, and the address has one by now. */
  if p_must_be_new and v_actor is not null then
    raise exception 'account_exists' using errcode = 'unique_violation';
  end if;

  /* Through a domain, the inbox is proved here by the host's code (328). */
  if p_domain is not null then
    if p_code_hash is not null and p_browser is not null then
      update host_code c set spent_at = now()
      where c.domain_id = p_domain and c.browser = p_browser and c.code_hash = p_code_hash
        and lower(c.email::text collate "C") = lower(p_email::text collate "C")
        and c.invite_hash = p_token_hash and c.spent_at is null and c.expires_at > now();
      v_coded := found;
    end if;
    if not v_coded then
      raise exception 'inbox_unproved' using errcode = 'check_violation';
    end if;
    if v_actor is not null and exists (
      select 1 from app_user u where u.actor_id = v_actor and (u.email_verified_at is null or u.email_by_hand)
    ) then
      raise exception 'email_unverified' using errcode = 'check_violation';
    end if;
  end if;

  /* Waiting for the person's own word since the address was proved (315). */
  if not p_pressed and v_actor is not null and exists (
    select 1 from membership m
    where m.workspace_id = inv.workspace_id and m.actor_id = v_actor
      and m.deleted_at is null and m.unconfirmed_at is not null
  ) then
    raise exception 'membership_waiting' using errcode = 'check_violation';
  end if;

  /* Somebody removed after this invitation was made does not come back on it. */
  if v_actor is not null and exists (
    select 1 from membership m
    where m.workspace_id = inv.workspace_id and m.actor_id = v_actor
      and m.deleted_at is not null and m.deleted_at > inv.created_at
  ) and not exists (
    select 1 from membership m
    where m.workspace_id = inv.workspace_id and m.actor_id = v_actor and m.deleted_at is null
  ) then
    update invite set used_at = null where id = inv.id;
    return;
  end if;

  /* The ceiling, only for somebody who is not already in — 315's. */
  select plan_people(w.plan) into v_cap from workspace w where w.id = inv.workspace_id;
  if v_cap is not null
     and not exists (select 1 from membership m
                     where m.workspace_id = inv.workspace_id
                       and m.actor_id = v_actor and m.deleted_at is null)
     and workspace_people(inv.workspace_id) >= v_cap then
    raise exception 'workspace_full' using errcode = 'check_violation';
  end if;

  if v_actor is null then
    v_actor := p_actor_id;
    v_new := true;
    insert into actor (id, name) values (v_actor, p_name);
    insert into app_user (actor_id, email, password_hash, email_verified_at, email_by_hand)
      values (
        v_actor, p_email, p_password_hash,
        case
          when p_password_hash is null then now()
          when lower(inv.email::text collate "C") = lower(p_email::text collate "C")
               and (lower(inv.mailed_to::text collate "C") = lower(p_email::text collate "C") or inv.by_hand)
            then now()
        end,
        coalesce(p_password_hash is not null
                 and lower(inv.email::text collate "C") = lower(p_email::text collate "C")
                 and inv.by_hand and inv.mailed_to is null, false));
  end if;

  /*
   * What the invitation says about the person, on the membership it makes
   * (499). Somebody already in keeps what was said about them: nothing is
   * inserted, so nothing is changed.
   */
  insert into membership (id, workspace_id, actor_id, role, invited_by, joined_at,
                          may_create_projects, may_create_channels, may_see_members,
                          may_invite_people, may_see_reports, may_connect_agents)
  values (gen_random_uuid(), inv.workspace_id, v_actor, inv.role, inv.created_by, now(),
          inv.may_create_projects, coalesce(inv.may_create_channels, true), inv.may_see_members,
          inv.may_invite_people, inv.may_see_reports, coalesce(inv.may_connect_agents, false))
  on conflict do nothing;

  /* Waiting since the address was proved (315), and the person pressed Join. */
  if p_pressed then
    update membership set joined_at = now(), unconfirmed_at = null, updated_at = now()
    where membership.workspace_id = inv.workspace_id and membership.actor_id = v_actor
      and membership.deleted_at is null and membership.unconfirmed_at is not null;
  end if;

  foreach p in array inv.project_ids
  loop
    insert into project_member (id, workspace_id, project_id, actor_id, added_by, rights)
    values (gen_random_uuid(), inv.workspace_id, p, v_actor, inv.created_by, inv.rights)
    on conflict do nothing;
  end loop;

  update invite set used_by = v_actor where id = inv.id;

  insert into security_event (id, workspace_id, actor_id, kind, meta)
  values (gen_random_uuid(), inv.workspace_id, v_actor, 'invite_accepted',
          jsonb_build_object('role', inv.role, 'rights', inv.rights)
            || jsonb_strip_nulls(jsonb_build_object(
                 'may_create_projects', inv.may_create_projects,
                 'may_create_channels', inv.may_create_channels,
                 'may_see_members', inv.may_see_members,
                 'may_invite_people', inv.may_invite_people,
                 'may_see_reports', inv.may_see_reports,
                 'may_connect_agents', inv.may_connect_agents))
            || case when p_domain is not null then jsonb_build_object('domain_id', p_domain) else '{}'::jsonb end);

  return query select inv.workspace_id, v_actor, v_new;
end $$;

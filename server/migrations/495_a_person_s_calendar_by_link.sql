/*
 * A person's calendar by link.
 *
 * One row per person per workspace: the hash of the secret in the link a
 * calendar app subscribes to, when it was made, and when a calendar last
 * read it. Not an entity and not a token: it reads, as its person, the
 * tasks given to them that have a date and the events they are on, and
 * nothing else — the server asks `can()` and reads under the same policies
 * as a request of theirs, on every read.
 *
 * The secret's hash is never the application's to select: a person reads
 * and deletes their own row through the policies below, without the hash;
 * making or replacing one is `calendar_feed_make`, a definer the sign-in
 * role runs that writes the caller's own row; and the public read finds a
 * row only by the hash, through `calendar_feed_find`, which also asks that
 * the person is still in the workspace, joined before the link was made,
 * and was not put out after it (`password-after-proof.md`).
 *
 * A link no calendar has read for ninety days is dead: `calendar_feed_find`
 * answers nothing for it at once, and the worker's `calendar_feed_sweep`
 * takes the row and says which, so its person is told once that it
 * stopped (a note, reason `calendar_link_stopped`). A link made is told
 * the same way (`calendar_link_made`). Both reasons are added here and not
 * used as literals in this file: a value added to an enum is not usable in
 * the transaction that adds it.
 *
 * Signing out of every other device ends every link of the person's, in
 * the same transaction as the sessions (`auth_calendar_links_end`), and
 * writes the moment it did on the account, `app_user.calendar_links_after`,
 * as a put-out writes `sessions_after`: a link made at or before it is dead
 * to `calendar_feed_find`, so a make already in flight when the press came
 * is dead on arrival rather than left behind by the delete. A make also
 * asks, holding it, that the session it came on has not ended — so one that
 * starts after the press is refused outright. A password changed does not
 * come here: it keeps the link, by decision.
 *
 * Rows: none changed. A new table, a column on `app_user` (no default, so
 * no rewrite), five functions and a trigger on `membership`, which takes
 * SHARE ROW EXCLUSIVE on it until this commits.
 */

set local lock_timeout = '3s';

alter type notify_reason add value if not exists 'calendar_link_made';
alter type notify_reason add value if not exists 'calendar_link_stopped';

alter table app_user add column calendar_links_after timestamptz;
comment on column app_user.calendar_links_after is
  'When this person last signed out of every other device: a calendar link made at or before it is dead.';

create table calendar_feed (
  workspace_id uuid not null references workspace(id),
  actor_id     uuid not null references actor(id),
  /* SHA-256 of the 43-character secret, base64url — `hashToken`. */
  secret_hash  text not null unique check (secret_hash ~ '^[A-Za-z0-9_-]{43}$'),
  created_at   timestamptz not null default now(),
  last_read_at timestamptz,
  /* One link per person per workspace: a new one replaces it. */
  primary key (workspace_id, actor_id)
);
comment on column calendar_feed.secret_hash is
  'The hash of the secret in the link. Not granted to the application: found only through calendar_feed_find.';
/* An account's clear-out finds its rows by the person. */
create index calendar_feed_by_actor on calendar_feed (actor_id);

alter table calendar_feed enable row level security;
/* Yours, in the workspace you are in — and nobody else's, the owner's
   included: whether somebody subscribed their phone is not the company's. */
create policy cf_own on calendar_feed for select
  using (actor_id = current_actor() and is_member(workspace_id));
create policy cf_off on calendar_feed for delete
  using (actor_id = current_actor() and is_member(workspace_id));
/* Never the hash. A delete reads only the key it is asked by. */
grant select (workspace_id, actor_id, created_at, last_read_at) on calendar_feed to tracker_app;
grant delete on calendar_feed to tracker_app;

/*
 * Making or replacing the caller's own link: the person and the workspace
 * are the session's, never arguments, so nothing can make one for anybody
 * else. A person, joined, not an agent — `can()` asked the same before
 * this was called; the row says it again. A replaced link's last read is
 * forgotten with it. The sign-in role's, as making an API token is
 * (migration 308): a credential is not made on the application's
 * connection.
 */
create function calendar_feed_make(p_hash text, p_session uuid) returns table (made_at timestamptz, replaced boolean)
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  v_me uuid := current_actor();
  v_ws uuid := current_workspace();
  v_at timestamptz := now();
  v_had boolean;
begin
  if v_me is null or v_ws is null or not is_member(v_ws) then
    raise exception 'calendar_feed_make: not in this workspace' using errcode = '42501';
  end if;
  if exists (select 1 from agent g where g.actor_id = v_me) then
    raise exception 'calendar_feed_make: an agent has no calendar link' using errcode = '42501';
  end if;
  if p_hash is null or p_hash !~ '^[A-Za-z0-9_-]{43}$' then
    raise exception 'calendar_feed_make: not a hash' using errcode = '22023';
  end if;
  /* The session the request came on, still going — held until this
     commits, so a sign-out of every other device that ended it is waited
     for and then seen, and one that comes after waits for this and then
     deletes what it made. */
  perform 1 from refresh_session s
  where s.id = p_session and s.actor_id = v_me and s.ended_at is null
  for share;
  if not found then
    raise exception 'calendar_feed_make: the session has ended' using errcode = '28000';
  end if;
  select exists (select 1 from calendar_feed f where f.workspace_id = v_ws and f.actor_id = v_me) into v_had;
  insert into calendar_feed as f (workspace_id, actor_id, secret_hash, created_at, last_read_at)
  values (v_ws, v_me, p_hash, v_at, null)
  on conflict (workspace_id, actor_id)
  do update set secret_hash = excluded.secret_hash, created_at = excluded.created_at, last_read_at = null;
  made_at := v_at;
  replaced := v_had;
  return next;
end $$;
revoke all on function calendar_feed_make(text, uuid) from public;
grant execute on function calendar_feed_make(text, uuid) to tracker_auth;

/*
 * Signing out of every other device: every link of the person's, in every
 * workspace, ended in the transaction that ends the sessions, and the
 * moment written so that a make in flight is dead too. Answers where they
 * were, to be logged and told. The sign-in role's, beside
 * `auth_revoke_others`, which a password change calls and this does not.
 */
create function auth_calendar_links_end(p_actor uuid) returns table (feed_workspace uuid)
language plpgsql volatile security definer set search_path = public, pg_temp as $$
begin
  update app_user set calendar_links_after = clock_timestamp() where actor_id = p_actor;
  return query delete from calendar_feed f where f.actor_id = p_actor returning f.workspace_id;
end $$;
revoke all on function auth_calendar_links_end(uuid) from public;
grant execute on function auth_calendar_links_end(uuid) to tracker_auth;

/*
 * Whose link a secret's hash is, for the public read — or nothing, the
 * same for a link turned off, replaced, never made, or whose person:
 *
 * - is no longer in the workspace, or joined it again after the link was
 *   made (a row left behind by anything but the trigger below does not
 *   come back to life);
 * - was put out at or after the link was made (`app_user.sessions_after`),
 *   or signed out of every other device then (`calendar_links_after`),
 *   or has no account at all;
 * - is in a workspace that was deleted;
 * - or when no calendar has read it for ninety days — since its last read,
 *   or since it was made if none ever did.
 *
 * Its last read is written at most every fifteen minutes: the one thing a
 * read changes, so the settings can say whether a calendar still reads it.
 */
create function calendar_feed_find(p_hash text)
returns table (feed_workspace uuid, feed_actor uuid)
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  v_ws uuid;
  v_who uuid;
  v_last timestamptz;
begin
  select f.workspace_id, f.actor_id, f.last_read_at into v_ws, v_who, v_last
  from calendar_feed f
  join app_user u on u.actor_id = f.actor_id
  join workspace w on w.id = f.workspace_id and w.deleted_at is null
  where f.secret_hash = p_hash
    and coalesce(f.last_read_at, f.created_at) > now() - interval '90 days'
    and (u.sessions_after is null or f.created_at > u.sessions_after)
    and (u.calendar_links_after is null or f.created_at > u.calendar_links_after)
    and exists (
      select 1 from membership m
      where m.workspace_id = f.workspace_id and m.actor_id = f.actor_id
        and m.deleted_at is null and m.joined_at is not null and m.joined_at <= f.created_at
    );
  if v_ws is null then
    return;
  end if;
  if v_last is null or v_last < now() - interval '15 minutes' then
    update calendar_feed f set last_read_at = now()
    where f.workspace_id = v_ws and f.actor_id = v_who;
  end if;
  feed_workspace := v_ws;
  feed_actor := v_who;
  return next;
end $$;
revoke all on function calendar_feed_find(text) from public;
grant execute on function calendar_feed_find(text) to tracker_app;

/*
 * The links no calendar has read for ninety days, taken: the worker's,
 * once an hour, which then tells each person once that theirs stopped and
 * how to get a new one. Says whose, where, and the address the letter goes
 * to, as `digest_due` does — never the hash.
 */
create function calendar_feed_sweep() returns table (feed_workspace uuid, feed_actor uuid, feed_email text)
language sql volatile security definer set search_path = public, pg_temp as $$
  with gone as (
    delete from calendar_feed f
    where coalesce(f.last_read_at, f.created_at) <= now() - interval '90 days'
    returning f.workspace_id, f.actor_id
  )
  select g.workspace_id, g.actor_id, u.email::text
  from gone g left join app_user u on u.actor_id = g.actor_id
$$;
revoke all on function calendar_feed_sweep() from public;
grant execute on function calendar_feed_sweep() to tracker_worker;

/*
 * Leaving a workspace, being removed from it or deleting the account ends
 * the membership, and the link goes with it — as a person's reminders do
 * (migration 204).
 */
create function membership_ended_drops_calendar_feed() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  delete from calendar_feed where workspace_id = new.workspace_id and actor_id = new.actor_id;
  return new;
end $$;
revoke execute on function membership_ended_drops_calendar_feed() from public;

create trigger membership_ended_drops_calendar_feed
  after update of deleted_at on membership
  for each row when (old.deleted_at is null and new.deleted_at is not null)
  execute function membership_ended_drops_calendar_feed();

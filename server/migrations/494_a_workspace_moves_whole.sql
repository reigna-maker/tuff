/*
 * A whole workspace, out as one archive and back in on another server
 * (built on's branch).
 *
 * Written so it runs on a database that never had (production)
 * and on one that ran its unmerged `219_a_workspace_leaves_whole.sql`
 * (the shared development database): every table and column is made only
 * if missing, every constraint, policy and trigger is dropped by name and
 * made again, every function replaced.
 *
 * 1. `workspace_export`, one row an export: who pressed, how far the
 *    worker got, where the archive is kept and until when. The application
 *    role reads the row without the archive's key, and only the person who
 *    pressed, while they are still the owner; the link to the bytes is
 *    made by `workspace_export_key`, which asks the same.
 * 2. The import's row takes `tuff` as a source and `waiting` as a state,
 *    and keeps the uploaded archive's key in a column nobody but the
 *    worker reads. Whichever way the import ends, the archive's bytes are
 *    queued for removal.
 * 3. `import_origin`: what a row in an archive became here, so an import
 *    taken up again, or the same archive brought twice, brings only what
 *    is missing.
 * 4. A workspace deleted lets its exports and its waiting archive go.
 */

/* ------------------------------------------------------------ 1. out */

create table if not exists workspace_export (
  id uuid primary key,
  workspace_id uuid not null references workspace(id),
  actor_id uuid not null references actor(id),
  state text not null default 'running' check (state in ('running', 'ready', 'failed', 'expired')),
  storage_key text,
  size_bytes bigint,
  /* What the archive holds, and the files that did not fit — the manifest's. */
  counts jsonb not null default '{}',
  left_out jsonb not null default '[]',
  error text,
  tries integer not null default 0,
  created_at timestamptz not null default now(),
  claimed_at timestamptz,
  finished_at timestamptz,
  expires_at timestamptz
);
create index if not exists workspace_export_running on workspace_export (created_at) where state = 'running';
create index if not exists workspace_export_ready on workspace_export (expires_at) where state = 'ready';
/* One at a time in a workspace, held by the database: two presses at one
   moment both found nothing running. */
create unique index if not exists workspace_export_one_running on workspace_export (workspace_id) where state = 'running';
/* The workspace first, as in every key: the owner's list of their exports. */
create index if not exists workspace_export_by_workspace on workspace_export (workspace_id, created_at desc);

alter table workspace_export enable row level security;
/* The person who pressed, in the session's workspace, while they own it. */
drop policy if exists we_own on workspace_export;
create policy we_own on workspace_export for all to tracker_app
  using (workspace_id = current_workspace() and actor_id = current_actor() and role_in(current_workspace()) = 'owner')
  with check (workspace_id = current_workspace() and actor_id = current_actor() and role_in(current_workspace()) = 'owner');
revoke all on workspace_export from tracker_app;
grant select (id, workspace_id, actor_id, state, size_bytes, counts, left_out, error, created_at, finished_at, expires_at)
  on workspace_export to tracker_app;
grant insert (id, workspace_id, actor_id) on workspace_export to tracker_app;

/* The archive's key, for a link: ready, not expired, the asker's own, and
   the asker still the owner. */
create or replace function workspace_export_key(p_id uuid) returns text
language sql stable security definer set search_path = public, pg_temp as $$
  select e.storage_key from workspace_export e
  where e.id = p_id and e.state = 'ready' and e.expires_at > now()
    and e.workspace_id = current_workspace() and e.actor_id = current_actor()
    and role_in(current_workspace()) = 'owner'
$$;
revoke execute on function workspace_export_key(uuid) from public;
grant execute on function workspace_export_key(uuid) to tracker_app;

/* The worker's: the next export to build. Three tries, then it is said to
   have failed — a build that kills the worker is not given to it all day. */
create or replace function workspace_export_claim() returns table (id uuid, workspace_id uuid, actor_id uuid)
language plpgsql volatile security definer set search_path = public, pg_temp as $$
begin
  update workspace_export set state = 'failed', error = 'The export kept stopping part-way.', finished_at = now()
  where state = 'running' and tries >= 3
    and (claimed_at is null or claimed_at < now() - interval '30 minutes');
  return query
    update workspace_export e set claimed_at = now(), tries = e.tries + 1
    where e.id = (
      select w.id from workspace_export w
      where w.state = 'running'
        and (w.claimed_at is null or w.claimed_at < now() - interval '30 minutes')
      order by w.created_at
      limit 1
      for update skip locked
    )
    returning e.id, e.workspace_id, e.actor_id;
end $$;

/* Still being built: the claim is kept while the worker writes. */
create or replace function workspace_export_alive(p_id uuid) returns void
language sql volatile security definer set search_path = public, pg_temp as $$
  update workspace_export set claimed_at = now() where id = p_id and state = 'running'
$$;

/* Ended, either way. Ready is kept seven days. */
create or replace function workspace_export_finish(
  p_id uuid, p_key text, p_size bigint, p_counts jsonb, p_left_out jsonb, p_error text
) returns void
language sql volatile security definer set search_path = public, pg_temp as $$
  update workspace_export
  set state = case when p_error is null then 'ready' else 'failed' end,
      storage_key = case when p_error is null then p_key end,
      size_bytes = case when p_error is null then p_size end,
      counts = coalesce(p_counts, '{}'), left_out = coalesce(p_left_out, '[]'),
      error = p_error, finished_at = now(),
      expires_at = case when p_error is null then now() + interval '7 days' end
  where id = p_id and state = 'running'
$$;

/* Past its seven days: the bytes queued for removal, the row kept to say so. */
create or replace function workspace_exports_expire() returns integer
language sql volatile security definer set search_path = public, pg_temp as $$
  with gone as (
    update workspace_export set state = 'expired', storage_key = null
    where state = 'ready' and expires_at < now()
    returning 1
  )
  select count(*)::int from gone
$$;

/* The bytes go wherever the row's key goes — expired, or the row deleted. */
create or replace function workspace_export_bytes_go() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if old.storage_key is not null and (tg_op = 'DELETE' or new.storage_key is distinct from old.storage_key) then
    insert into storage_orphan (key) values (old.storage_key) on conflict do nothing;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
drop trigger if exists workspace_export_bytes_go on workspace_export;
create trigger workspace_export_bytes_go after update of storage_key or delete on workspace_export
  for each row execute function workspace_export_bytes_go();

revoke execute on function workspace_export_claim() from public, tracker_app;
revoke execute on function workspace_export_alive(uuid) from public, tracker_app;
revoke execute on function workspace_export_finish(uuid, text, bigint, jsonb, jsonb, text) from public, tracker_app;
revoke execute on function workspace_exports_expire() from public, tracker_app;
revoke execute on function workspace_export_bytes_go() from public, tracker_app;
grant execute on function workspace_export_claim() to tracker_worker;
grant execute on function workspace_export_alive(uuid) to tracker_worker;
grant execute on function workspace_export_finish(uuid, text, bigint, jsonb, jsonb, text) to tracker_worker;
grant execute on function workspace_exports_expire() to tracker_worker;

/* ------------------------------------------------------------- 2. in */

alter table linear_import drop constraint if exists linear_import_source_check;
alter table linear_import add constraint linear_import_source_check
  check (source in ('linear', 'jira', 'asana', 'plane', 'clickup', 'trello', 'notion', 'confluence', 'tuff'));
/*
 * A Tuff archive waits for its press: uploaded and read, it is `waiting`
 * while the screen shows what it will add and to whom, and starts only
 * when the owner says so (`tuff_import_start`). An hour unanswered and it
 * is let go, archive and all.
 */
alter table linear_import drop constraint if exists linear_import_state_check;
alter table linear_import add constraint linear_import_state_check
  check (state in ('waiting', 'running', 'done', 'failed'));
/* The uploaded archive's key — never granted to the application role. */
alter table linear_import add column if not exists archive_key text;
/*
 * Which archive this is: the SHA-256 of the uploaded file's own bytes. A
 * project an import made says it — `tuff:<print>:<ref>` — and so does
 * every row it remembers, so a later import takes up only what an import
 * of the same archive made, never a project another archive names by a
 * guessed or copied id.
 */
alter table linear_import add column if not exists archive_print text;
alter table linear_import drop constraint if exists linear_import_archive_print_check;
alter table linear_import add constraint linear_import_archive_print_check check (archive_print ~ '^[0-9a-f]{64}$');
grant select (archive_print) on linear_import to tracker_app;

create or replace function linear_import_archive_goes() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if tg_op = 'DELETE' then
    if old.archive_key is not null then
      insert into storage_orphan (key) values (old.archive_key) on conflict do nothing;
    end if;
    return old;
  end if;
  if new.state in ('done', 'failed') and old.archive_key is not null then
    insert into storage_orphan (key) values (old.archive_key) on conflict do nothing;
    new.archive_key := null;
  end if;
  return new;
end $$;
revoke execute on function linear_import_archive_goes() from public, tracker_app;
drop trigger if exists linear_import_archive_goes on linear_import;
create trigger linear_import_archive_goes before update or delete on linear_import
  for each row execute function linear_import_archive_goes();

/* A Tuff archive uploaded: waiting for the worker to read what it would
   add, then for its press. Only the owner, in their own workspace, and only
   a key under the workspace's own prefix. Any earlier archive of theirs
   still waiting is let go. */
create or replace function tuff_import_begin(p_id uuid, p_key_enc text, p_archive text, p_teams jsonb, p_print text)
returns boolean
language plpgsql volatile security definer set search_path = public, pg_temp as $$
begin
  if current_actor() is null or role_in(current_workspace()) is distinct from 'owner' then
    raise exception 'not the owner' using errcode = 'insufficient_privilege';
  end if;
  if p_archive !~ ('^' || current_workspace()::text || '/[0-9a-f-]{36}$') then
    raise exception 'not this workspace''s' using errcode = 'insufficient_privilege';
  end if;
  update linear_import set state = 'failed', error = 'Stopped.', key_enc = null, finished_at = now()
  where workspace_id = current_workspace() and actor_id = current_actor() and state = 'waiting';
  insert into linear_import (id, workspace_id, actor_id, key_enc, teams, source, archive_key, archive_print, state)
  values (p_id, current_workspace(), current_actor(), p_key_enc, p_teams, 'tuff', p_archive, p_print, 'waiting');
  return true;
end $$;
revoke execute on function tuff_import_begin(uuid, text, text, jsonb, text) from public;
grant execute on function tuff_import_begin(uuid, text, text, jsonb, text) to tracker_app;

/*
 * The worker's: the next waiting archive whose preview is not read yet —
 * reading every line of an archive is minutes of inflating, and is not to
 * be done in a request on the server every workspace shares. Then the
 * preview kept, for the screen and the press.
 */
create or replace function tuff_import_to_prepare() returns table (id uuid, workspace_id uuid, actor_id uuid, key_enc text)
language sql volatile security definer set search_path = public, pg_temp as $$
  update linear_import i set claimed_at = now()
  where i.id = (
    select w.id from linear_import w
    where w.state = 'waiting' and w.source = 'tuff' and w.key_enc is not null and not (w.progress ? 'preview')
      and (w.claimed_at is null or w.claimed_at < now() - interval '10 minutes')
    order by w.created_at
    limit 1
    for update skip locked
  )
  returning i.id, i.workspace_id, i.actor_id, i.key_enc
$$;
create or replace function tuff_import_prepared(p_id uuid, p_preview jsonb) returns void
language sql volatile security definer set search_path = public, pg_temp as $$
  update linear_import set progress = jsonb_build_object('preview', p_preview), claimed_at = null
  where id = p_id and state = 'waiting'
$$;
/* A waiting archive the worker cannot read for its preview — damaged,
   unreadable, gone — ends there, said in words, rather than waiting for a
   claim to lapse every ten minutes. `linear_import_finish` ends only a
   running one. Its archive goes the way a finished import's does; never
   started, it has no start in the log to end. */
create or replace function tuff_import_unprepared(p_id uuid, p_error text) returns void
language plpgsql volatile security definer set search_path = public, pg_temp as $$
begin
  update linear_import
  set state = 'failed', error = p_error, key_enc = null, finished_at = now(), claimed_at = null
  where id = p_id and state = 'waiting' and source = 'tuff';
end $$;
revoke execute on function tuff_import_unprepared(uuid, text) from public, tracker_app;
grant execute on function tuff_import_unprepared(uuid, text) to tracker_worker;

revoke execute on function tuff_import_to_prepare() from public, tracker_app;
revoke execute on function tuff_import_prepared(uuid, jsonb) from public, tracker_app;
grant execute on function tuff_import_to_prepare() to tracker_worker;
grant execute on function tuff_import_prepared(uuid, jsonb) to tracker_worker;

/* The press: a waiting archive of the asker's own, its preview read and
   shown, starts — unless another import is running in the workspace. The
   import's start goes in the audit log as every import's does. */
create or replace function tuff_import_start(p_id uuid) returns boolean
language plpgsql volatile security definer set search_path = public, pg_temp as $$
begin
  if current_actor() is null or role_in(current_workspace()) is distinct from 'owner' then
    return false;
  end if;
  update linear_import set state = 'running', claimed_at = null
  where id = p_id and state = 'waiting' and source = 'tuff' and progress ? 'preview'
    and actor_id = current_actor() and workspace_id = current_workspace()
    and created_at > now() - interval '1 hour';
  if not found then
    return false;
  end if;
  perform import_logged(p_id, 'import.start');
  return true;
exception when unique_violation then
  return false;
end $$;
revoke execute on function tuff_import_start(uuid) from public;
grant execute on function tuff_import_start(uuid) to tracker_app;

/* Stopped by whoever started it, or by any owner of the workspace (372's
   rule) — and a waiting archive too, which is only ever its starter's. */
create or replace function linear_import_stop(p_id uuid) returns boolean
language plpgsql volatile security definer set search_path = public, pg_temp as $$
begin
  update linear_import
  set state = 'failed', error = 'Stopped.', key_enc = null, finished_at = now()
  where id = p_id and workspace_id = current_workspace()
    and ((state = 'running' and (actor_id = current_actor() or role_in(current_workspace()) = 'owner'))
      or (state = 'waiting' and actor_id = current_actor()));
  if not found then
    return false;
  end if;
  perform import_logged(p_id, 'import.stop');
  return true;
end $$;

/* 372's clear-out, and an archive left waiting an hour let go with it. */
create or replace function linear_imports_clear() returns integer
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  n int := 0;
  r record;
begin
  n := import_lapsed_where(null);
  for r in
    update linear_import
    set state = 'failed', key_enc = null, finished_at = now(), error = coalesce(error, 'stopped')
    where (state = 'running' and not import_from_file(source) and created_at < now() - interval '1 day')
       or (state = 'waiting' and created_at < now() - interval '1 hour')
    returning id
  loop
    perform import_logged(r.id, 'import.end');
    n := n + 1;
  end loop;
  return n;
end $$;

/* Which of these imports are still waiting or running — for the worker's
   sweep of its copies of archives on this machine's disk. */
create or replace function tuff_imports_alive(p_ids uuid[]) returns setof uuid
language sql stable security definer set search_path = public, pg_temp as $$
  select id from linear_import where id = any(p_ids) and state in ('waiting', 'running')
$$;
revoke execute on function tuff_imports_alive(uuid[]) from public, tracker_app;
grant execute on function tuff_imports_alive(uuid[]) to tracker_worker;

/*
 * The press that invites the archive's people who are not here, once an
 * import of the asker's own has finished.
 * Marked before anything is sent, so two presses at once send
 * one set of invitations; the count is written after.
 */
create or replace function tuff_import_invite_once(p_id uuid) returns boolean
language plpgsql volatile security definer set search_path = public, pg_temp as $$
begin
  if current_actor() is null or role_in(current_workspace()) is distinct from 'owner' then
    return false;
  end if;
  update linear_import set progress = progress || jsonb_build_object('invited', 0, 'invited_at', now())
  where id = p_id and source = 'tuff' and state = 'done' and not (progress ? 'invited_at')
    and actor_id = current_actor() and workspace_id = current_workspace();
  return found;
end $$;
revoke execute on function tuff_import_invite_once(uuid) from public;
grant execute on function tuff_import_invite_once(uuid) to tracker_app;

create or replace function tuff_import_invited(p_id uuid, p_n integer) returns void
language sql volatile security definer set search_path = public, pg_temp as $$
  update linear_import set progress = progress || jsonb_build_object('invited', greatest(0, p_n))
  where id = p_id and source = 'tuff' and progress ? 'invited_at'
    and actor_id = current_actor() and workspace_id = current_workspace()
$$;
revoke execute on function tuff_import_invited(uuid, integer) from public;
grant execute on function tuff_import_invited(uuid, integer) to tracker_app;

/*
 * Whether a number is taken in a project the asker's running import made,
 * by an announcement, a file or an event — the three share the project's
 * counter (`project.seq`) and are unique only each in its own table, so an
 * archive's number is asked across all three before it is kept. Read past
 * what the asker may see: a draft of somebody else's holds its number too.
 * It says only yes or no, and only of the import's own projects.
 */
create or replace function tuff_import_number_taken(p_import uuid, p_project uuid, p_number integer) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (
    select 1 from project p join linear_import i on i.id = p.import_id
    where p.id = p_project and p.import_id = p_import and p.workspace_id = current_workspace()
      and i.actor_id = current_actor() and i.state = 'running' and i.source = 'tuff'
      and (exists (select 1 from post where project_id = p_project and number = p_number)
        or exists (select 1 from file where project_id = p_project and number = p_number)
        or exists (select 1 from event where project_id = p_project and number = p_number)))
$$;
revoke execute on function tuff_import_number_taken(uuid, uuid, integer) from public;
grant execute on function tuff_import_number_taken(uuid, uuid, integer) to tracker_app;

/*
 * What a row of an archive became here, by its id there and the archive's
 * print — `tuff:<print>:<ref>`. In the workspace, as every table here; the
 * object is one of the import's own kinds, and a lookup checks it is still
 * there.
 */
create table if not exists import_origin (
  workspace_id uuid not null references workspace(id),
  origin text not null,
  kind text not null,
  object_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (workspace_id, origin)
);
alter table import_origin drop constraint if exists import_origin_kind_check;
alter table import_origin add constraint import_origin_kind_check
  check (kind in ('project', 'list', 'cycle', 'task', 'post', 'file', 'conversation', 'message', 'event'));
alter table import_origin enable row level security;
drop policy if exists io_own on import_origin;
create policy io_own on import_origin for all to tracker_app
  using (workspace_id = current_workspace() and role_in(current_workspace()) = 'owner')
  with check (workspace_id = current_workspace() and role_in(current_workspace()) = 'owner');
revoke all on import_origin from tracker_app;
grant select, insert on import_origin to tracker_app;

/* -------------------------------------------- 4. a workspace that goes */

/* Its exports' bytes and a waiting archive go with it — whichever way it
   is deleted, so `workspace_deletion` need not be written out again. */
create or replace function workspace_moves_go() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if new.deleted_at is not null and old.deleted_at is null then
    update workspace_export set state = 'expired', storage_key = null
    where workspace_id = new.id and state in ('running', 'ready');
    update linear_import set state = 'failed', error = coalesce(error, 'stopped'), key_enc = null, finished_at = now()
    where workspace_id = new.id and state = 'waiting';
  end if;
  return new;
end $$;
revoke execute on function workspace_moves_go() from public, tracker_app;
drop trigger if exists workspace_moves_go on workspace;
create trigger workspace_moves_go after update of deleted_at on workspace
  for each row execute function workspace_moves_go();

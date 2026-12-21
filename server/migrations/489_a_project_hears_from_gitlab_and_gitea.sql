/*
 * GitLab and Gitea, the code half.
 *
 * A project's repository on a code host other than GitHub, linked with a
 * token: the merge requests (GitLab) and pull requests (Gitea) that name a
 * task are facts about it, as GitHub's are (`github_pull`), and move it.
 * "Forge" is the word for a place code is kept; Bitbucket goes in the same
 * rows later.
 *
 * Every row carries its workspace and project, under the policies GitHub's
 * have, and goes with them when they are removed for good (on delete
 * cascade, so `purge_project_rows` needs no new line). The token and the
 * webhook's secret are sealed (`auth/seal.ts`, kind `forge`) and the
 * application role cannot select them: the secret is read through
 * `forge_hook_secret` for a live link only, the token through
 * `forge_link_let_go` as the link goes, and both are cleared whenever
 * `deleted_at` is set. The events arrive before anybody is known, so their
 * queue is read and written only through definer functions, the worker's
 * as `github_event`'s are (migration 153).
 *
 * New tables and functions, two enum values; no row of an existing table
 * changes, and no lock is held beyond the moment `alter type` takes.
 */

alter type origin_kind add value if not exists 'gitlab';
alter type origin_kind add value if not exists 'gitea';

create table forge_link (
  id uuid primary key,
  workspace_id uuid not null references workspace(id) on delete cascade,
  project_id uuid not null references project(id) on delete cascade,
  host text not null check (host in ('gitlab', 'gitea')),
  /* The server's address as typed and checked: scheme and host, no path. */
  base_url text not null check (base_url ~ '^https?://[^/?#@\s]+$' and length(base_url) <= 300),
  /* The host's own id of the repository — GitLab's project id, Gitea's repository id. */
  repo_id bigint not null check (repo_id > 0),
  repo_name text not null check (length(repo_name) between 1 and 255),
  web_url text not null check (web_url ~ '^https?://' and length(web_url) <= 600),
  private boolean not null,
  default_branch text check (default_branch is null or length(default_branch) <= 255),
  /* The webhook Tuff added there, to take it off again. */
  hook_id bigint,
  token_enc text,
  secret_enc text,
  linked_by uuid not null references actor(id),
  created_at timestamptz not null default now(),
  stopped_at timestamptz,
  stopped_why text,
  deleted_at timestamptz
);
comment on column forge_link.token_enc is
  'The access token, sealed (kind forge). Never selectable by the application role; read only by forge_link_let_go.';
comment on column forge_link.secret_enc is
  'The webhook''s secret, sealed (kind forge). Read only by forge_hook_secret.';
create unique index forge_link_per_project on forge_link (project_id) where deleted_at is null;
create unique index forge_link_per_repo on forge_link (workspace_id, host, base_url, repo_id) where deleted_at is null;
alter table forge_link enable row level security;
create policy fl_in_project on forge_link for all to tracker_app
  using (workspace_id in (select staff_workspaces())
         and (current_workspace() is null or workspace_id = current_workspace())
         and project_id in (select visible_projects()))
  with check (workspace_id in (select staff_workspaces())
              and (current_workspace() is null or workspace_id = current_workspace())
              and project_id in (select visible_projects()));
/* Everything but the two sealed columns is read; they are written once, on
   the insert, and never again by the application. */
grant select (id, workspace_id, project_id, host, base_url, repo_id, repo_name, web_url, private, default_branch,
              hook_id, linked_by, created_at, stopped_at, stopped_why, deleted_at)
  on forge_link to tracker_app;
grant insert on forge_link to tracker_app;
grant update (deleted_at) on forge_link to tracker_app;

/* A link gone keeps no secret and no token, by whatever path it went. */
create function forge_link_forgets() returns trigger
language plpgsql as $$
begin
  new.token_enc := null;
  new.secret_enc := null;
  return new;
end $$;
create trigger forge_link_forgets
  before update of deleted_at on forge_link
  for each row when (new.deleted_at is not null)
  execute function forge_link_forgets();

/* A merge request (GitLab) or pull request (Gitea), as the last event said it stands. */
create table forge_change (
  id uuid primary key,
  workspace_id uuid not null references workspace(id) on delete cascade,
  project_id uuid not null references project(id) on delete cascade,
  link_id uuid not null references forge_link(id) on delete cascade,
  number int not null check (number > 0),
  title text not null check (length(title) <= 300),
  url text not null check (url ~ '^https?://' and length(url) <= 600),
  author_login text check (author_login is null or length(author_login) <= 255),
  head_ref text check (head_ref is null or length(head_ref) <= 255),
  head_sha text check (head_sha is null or head_sha ~ '^[0-9a-f]{40}([0-9a-f]{24})?$'),
  state text not null check (state in ('open', 'closed', 'merged')),
  draft boolean not null default false,
  review text check (review in ('requested', 'approved', 'changes')),
  checks text check (checks in ('pending', 'success', 'failure')),
  updated_at timestamptz not null default now()
);
create unique index forge_change_once on forge_change (link_id, number);
create index forge_change_by_sha on forge_change (link_id, head_sha) where head_sha is not null;
alter table forge_change enable row level security;
create policy fc_in_project on forge_change for all to tracker_app
  using (workspace_id in (select staff_workspaces())
         and (current_workspace() is null or workspace_id = current_workspace())
         and project_id in (select visible_projects()))
  with check (workspace_id in (select staff_workspaces())
              and (current_workspace() is null or workspace_id = current_workspace())
              and project_id in (select visible_projects()));
grant select, insert, update on forge_change to tracker_app;

/* Which tasks a change names, and whether it says it closes them. */
create table forge_change_task (
  workspace_id uuid not null references workspace(id) on delete cascade,
  project_id uuid not null references project(id) on delete cascade,
  change_id uuid not null references forge_change(id) on delete cascade,
  task_id uuid not null references task(id) on delete cascade,
  closes boolean not null default false,
  primary key (change_id, task_id)
);
create index forge_change_by_task on forge_change_task (task_id);
alter table forge_change_task enable row level security;
create policy fct_in_project on forge_change_task for all to tracker_app
  using (workspace_id in (select staff_workspaces())
         and (current_workspace() is null or workspace_id = current_workspace())
         and project_id in (select visible_projects()))
  with check (workspace_id in (select staff_workspaces())
              and (current_workspace() is null or workspace_id = current_workspace())
              and project_id in (select visible_projects()));
grant select, insert, update, delete on forge_change_task to tracker_app;

/* ------------------------------------------------------------ the events */

create table forge_event (
  id text primary key,            -- the link and the host's delivery id: the same delivery twice is once
  link_id uuid not null references forge_link(id) on delete cascade,
  event text not null,
  payload jsonb not null,
  received_at timestamptz not null default now(),
  claimed_at timestamptz,
  tries int not null default 0,
  done_at timestamptz,
  error text
);
create index forge_event_waiting on forge_event (received_at) where done_at is null;
alter table forge_event enable row level security;

/*
 * A delivery's secret, for the door to check it with — or nothing, for an
 * unknown link, one of another host, gone, stopped, or of a project in
 * Trash: the same answer, so the door says nothing about which exist.
 * The application role's, since the door runs before anybody is known.
 */
create function forge_hook_secret(p_link uuid, p_host text) returns text
language sql stable security definer set search_path = public, pg_temp as $$
  select l.secret_enc from forge_link l
  join project p on p.id = l.project_id and p.deleted_at is null
  where l.id = p_link and l.host = p_host
    and l.deleted_at is null and l.stopped_at is null and l.secret_enc is not null
$$;
revoke execute on function forge_hook_secret(uuid, text) from public;
grant execute on function forge_hook_secret(uuid, text) to tracker_app;

/* A checked delivery, queued for the worker — only for a live link. */
create function forge_event_put(p_link uuid, p_delivery text, p_event text, p_payload jsonb) returns boolean
language sql volatile security definer set search_path = public, pg_temp as $$
  with put as (
    insert into forge_event (id, link_id, event, payload)
    select p_link::text || ':' || left(p_delivery, 200), l.id, left(p_event, 100), p_payload
    from forge_link l where l.id = p_link and l.deleted_at is null and l.stopped_at is null
    on conflict (id) do nothing
    returning 1
  )
  select exists (select 1 from put)
$$;
revoke execute on function forge_event_put(uuid, text, text, jsonb) from public;
grant execute on function forge_event_put(uuid, text, text, jsonb) to tracker_app;

/* The oldest waiting, claimed as they are returned, in the order they came
   (an update's own rows come back in no order of their own); one claimed
   and never finished is taken again after five minutes, and given up after
   five tries. */
create function forge_events_claim(p_n int, p_wait interval default '3 seconds')
returns table (id text, link_id uuid, event text, payload jsonb)
language sql volatile security definer set search_path = public, pg_temp as $$
  with claimed as (
    update forge_event e set claimed_at = now(), tries = e.tries + 1
    where e.id in (
      select w.id from forge_event w
      where w.done_at is null and w.tries < 5
        and w.received_at <= now() - p_wait
        and (w.claimed_at is null or w.claimed_at < now() - interval '5 minutes')
      order by w.received_at
      limit p_n
      for update skip locked
    )
    returning e.id, e.link_id, e.event, e.payload, e.received_at
  )
  select c.id, c.link_id, c.event, c.payload from claimed c order by c.received_at, c.id
$$;

create function forge_event_done(p_id text, p_error text, p_retry boolean) returns void
language sql volatile security definer set search_path = public, pg_temp as $$
  update forge_event
  set done_at = case when p_retry then null else now() end,
      claimed_at = case when p_retry then null else claimed_at end,
      error = left(p_error, 500)
  where id = p_id
$$;

/* Done ones are kept a week, for whoever has to find out why. */
create function forge_events_clear() returns int
language sql volatile security definer set search_path = public, pg_temp as $$
  with gone as (
    delete from forge_event
    where (done_at is not null and done_at < now() - interval '7 days')
       or received_at < now() - interval '30 days'
    returning 1
  )
  select count(*)::int from gone
$$;

/*
 * Where an event belongs: the link's workspace and project, its key, the
 * person the change is made as, and the repository the payload has to
 * name. Nothing for a link gone or stopped, or a project in Trash.
 */
create function forge_route(p_link uuid)
returns table (workspace_id uuid, project_id uuid, project_key text, linked_by uuid, host text,
               repo_id bigint, base_url text, default_branch text)
language sql stable security definer set search_path = public, pg_temp as $$
  select l.workspace_id, l.project_id, p.key::text, l.linked_by, l.host, l.repo_id, l.base_url, l.default_branch
  from forge_link l
  join project p on p.id = l.project_id and p.deleted_at is null
  where l.id = p_link and l.deleted_at is null and l.stopped_at is null
$$;

/* Its person can no longer act there: it stops, and says so on the project. */
create function forge_link_stop(p_link uuid, p_why text) returns void
language sql volatile security definer set search_path = public, pg_temp as $$
  update forge_link set stopped_at = now(), stopped_why = left(p_why, 100)
  where id = p_link and stopped_at is null
$$;

revoke execute on function forge_events_claim(int, interval) from public, tracker_app;
revoke execute on function forge_event_done(text, text, boolean) from public, tracker_app;
revoke execute on function forge_events_clear() from public, tracker_app;
revoke execute on function forge_route(uuid) from public, tracker_app;
revoke execute on function forge_link_stop(uuid, text) from public, tracker_app;
grant execute on function forge_events_claim(int, interval) to tracker_worker;
grant execute on function forge_event_done(text, text, boolean) to tracker_worker;
grant execute on function forge_events_clear() to tracker_worker;
grant execute on function forge_route(uuid) to tracker_worker;
grant execute on function forge_link_stop(uuid, text) to tracker_worker;

/*
 * A project's link let go, by whoever is asking in a request (`project.tools`
 * is the server's to have checked): marked gone, its token and secret
 * cleared by the trigger in the same statement, and the token handed back
 * once — sealed — to take the webhook off the host. Only a project the
 * asker can see, in the session's workspace.
 */
create function forge_link_let_go(p_project uuid)
returns table (host text, base_url text, repo_id bigint, repo_name text, hook_id bigint, token_enc text)
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  l forge_link;
begin
  if current_actor() is null or current_workspace() is null then
    return;
  end if;
  select * into l from forge_link f
  where f.project_id = p_project and f.deleted_at is null
    and f.workspace_id = current_workspace()
    and f.project_id in (select visible_projects())
  for update;
  if not found then
    return;
  end if;
  update forge_link set deleted_at = now() where id = l.id;
  return query select l.host, l.base_url, l.repo_id, l.repo_name, l.hook_id, l.token_enc;
end $$;
revoke execute on function forge_link_let_go(uuid) from public;
grant execute on function forge_link_let_go(uuid) to tracker_app;

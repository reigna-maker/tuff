/*
 * A project's board put on the web, read-only, with an optional password.
 *
 * One row per shared project. Turning sharing off deletes it, which
 * forgets the token and the password together; the project's and the
 * workspace's keys cascade, so a purge takes it with them.
 *
 * The password's hash is never the application's to read: a column grant,
 * as `app_user.password_hash`. It is written by the application and read
 * back only by `public_board_head`, which finds a row by its token alone.
 *
 * The public reads are definer functions that start from the token and
 * reach nothing but the one project it opens: a shared, standing,
 * unarchived project with its Tasks tool, in a standing workspace that is
 * not a scratch board's. No function here takes a project's or a
 * workspace's id. Lists leave out Triage (`intake`), tasks leave out
 * templates (the one row the policies keep from some members) and steps,
 * which are counted on their card and listed in its window.
 *
 * And `audit_page` — 504's, with the three lines this writes.
 *
 * Rows: none changed. Locks: a new table; `audit_page` replaced.
 */

set local lock_timeout = '3s';

create table public_board (
  project_id uuid primary key references project(id) on delete cascade,
  workspace_id uuid not null references workspace(id) on delete cascade,
  token text not null unique check (token ~ '^[A-Za-z0-9_-]{24}$'),
  password_hash text check (password_hash is null or length(password_hash) <= 300),
  password_at timestamptz,
  created_at timestamptz not null default now(),
  constraint public_board_password_said check ((password_hash is null) = (password_at is null))
);
comment on table public_board is
  'A project''s board shared to the web by its link.';
comment on column public_board.password_hash is
  'scrypt, as an account''s password. Never selectable by the application role; read only by public_board_head.';

alter table public_board enable row level security;
create policy pb_in_project on public_board for all to tracker_app
  using (workspace_id in (select staff_workspaces())
         and (current_workspace() is null or workspace_id = current_workspace())
         and project_id in (select visible_projects()))
  with check (workspace_id in (select staff_workspaces())
              and (current_workspace() is null or workspace_id = current_workspace())
              and project_id in (select visible_projects()));

grant select (project_id, workspace_id, token, password_at, created_at) on public_board to tracker_app;
grant insert (project_id, workspace_id, token) on public_board to tracker_app;
grant update (password_hash, password_at) on public_board to tracker_app;
grant delete on public_board to tracker_app;

/* ------------------------------------------------------------ the reads */

/*
 * The board a token opens, with its password's hash for the server to
 * check against — or no row. Everything else here starts from this.
 */
create function public_board_head(p_token text)
returns table (project_id uuid, workspace_id uuid, name text, password_hash text)
language sql stable security definer set search_path = public, pg_temp as $$
  select p.id, p.workspace_id, p.name, b.password_hash
  from public_board b
  join project p on p.id = b.project_id and p.workspace_id = b.workspace_id
  join workspace w on w.id = p.workspace_id
  where p_token ~ '^[A-Za-z0-9_-]{24}$'
    and b.token = p_token
    and p.deleted_at is null and p.archived_at is null
    and 'tasks'::tool_kind = any(p.tools)
    and w.deleted_at is null and not w.scratch
$$;
revoke all on function public_board_head(text) from public;
grant execute on function public_board_head(text) to tracker_app;

/* Its columns: every standing list but Triage, in the board's order, each
   with how many cards it holds. */
create function public_board_lists(p_token text)
returns table (id uuid, name text, icon text, color text, finishes boolean, total int, sort_key text)
language sql stable security definer set search_path = public, pg_temp as $$
  select l.id, l.name, l.icon, l.color, l.finishes,
         (select count(*)::int from task t
          where t.list_id = l.id and t.project_id = b.project_id
            and t.parent_id is null and t.deleted_at is null and t.template_at is null),
         l.sort_key
  from public_board_head(p_token) b
  join task_list l on l.project_id = b.project_id and l.workspace_id = b.workspace_id
  where l.deleted_at is null and not l.intake
  order by l.sort_key, l.id
$$;
revoke all on function public_board_lists(text) from public;
grant execute on function public_board_lists(text) to tracker_app;

/*
 * Its cards: the first `p_limit` of every column, or — with `p_list` — the
 * next of one column after `(p_key, p_id)`, in the board's own order. A
 * card is its title, its dates, its labels, its people's names and
 * picture keys, and how many of its steps are done.
 */
create function public_board_tasks(p_token text, p_list uuid, p_key text, p_id uuid, p_limit int)
returns table (
  id uuid, number int, title text, list_id uuid, sort_key text, due_on date, starts_on date,
  completed_at timestamptz, labels json, assignees json, steps int, steps_done int
)
language sql stable security definer set search_path = public, pg_temp as $$
  select t.id, t.number, t.title, t.list_id, t.sort_key, t.due_on, t.starts_on, t.completed_at,
         coalesce((select json_agg(json_build_object('id', lb.id, 'name', lb.name, 'color', lb.color) order by lb.name)
                   from task_label tl join label lb on lb.id = tl.label_id
                   where tl.task_id = t.id and lb.deleted_at is null and lb.project_id = t.project_id), '[]'),
         coalesce((select json_agg(json_build_object('id', a.id, 'name', a.name, 'avatar_key', a.avatar_key) order by u.at)
                   from unnest(t.assignee_ids) with ordinality u(actor_id, at)
                   join actor a on a.id = u.actor_id), '[]'),
         (select count(*)::int from task s where s.parent_id = t.id and s.deleted_at is null and s.template_at is null),
         (select count(*)::int from task s
          where s.parent_id = t.id and s.deleted_at is null and s.template_at is null and s.completed_at is not null)
  from public_board_head(p_token) b
  join public_board_lists(p_token) l on p_list is null or l.id = p_list
  cross join lateral (
    select x.* from task x
    where x.list_id = l.id and x.project_id = b.project_id
      and x.parent_id is null and x.deleted_at is null and x.template_at is null
      and (p_key is null or (x.sort_key, x.id) > (p_key, p_id))
    order by x.sort_key, x.id
    limit least(greatest(coalesce(p_limit, 50), 1), 201)
  ) t
  order by l.sort_key, l.id, t.sort_key, t.id
$$;
revoke all on function public_board_tasks(text, uuid, text, uuid, int) from public;
grant execute on function public_board_tasks(text, uuid, text, uuid, int) to tracker_app;

/* One card's window: the card, its description, and its steps in order —
   a card on one of the board's columns, never a step or a template. */
create function public_board_task(p_token text, p_number int)
returns table (
  id uuid, number int, title text, body jsonb, list_id uuid, list_name text, due_on date, starts_on date,
  completed_at timestamptz, labels json, assignees json, steps json
)
language sql stable security definer set search_path = public, pg_temp as $$
  select t.id, t.number, t.title, t.body, t.list_id, l.name, t.due_on, t.starts_on, t.completed_at,
         coalesce((select json_agg(json_build_object('id', lb.id, 'name', lb.name, 'color', lb.color) order by lb.name)
                   from task_label tl join label lb on lb.id = tl.label_id
                   where tl.task_id = t.id and lb.deleted_at is null and lb.project_id = t.project_id), '[]'),
         coalesce((select json_agg(json_build_object('id', a.id, 'name', a.name, 'avatar_key', a.avatar_key) order by u.at)
                   from unnest(t.assignee_ids) with ordinality u(actor_id, at)
                   join actor a on a.id = u.actor_id), '[]'),
         coalesce((select json_agg(json_build_object('title', s.title, 'done', s.completed_at is not null)
                                   order by s.sort_key, s.id)
                   from (select * from task s
                         where s.parent_id = t.id and s.deleted_at is null and s.template_at is null
                         order by s.sort_key, s.id limit 200) s), '[]')
  from public_board_head(p_token) b
  join task t on t.project_id = b.project_id and t.workspace_id = b.workspace_id and t.number = p_number
  join task_list l on l.id = t.list_id and l.project_id = b.project_id
  where t.parent_id is null and t.deleted_at is null and t.template_at is null
    and l.deleted_at is null and not l.intake
$$;
revoke all on function public_board_task(text, int) from public;
grant execute on function public_board_task(text, int) to tracker_app;

/* The pictures that card's description names, as a shared document's are
   found (285's `public_document_files`): the project's own files, standing,
   not sent in a room, the project's, and not held by a document it does
   not have. */
create function public_board_task_files(p_token text, p_number int)
returns table (id uuid, storage_key text, display_key text, content_type text)
language sql stable security definer set search_path = public, pg_temp as $$
  select x.id, x.storage_key, x.display_key, x.content_type
  from public_board_head(p_token) b
  join public_board_task(p_token, p_number) t on true
  join file x on x.workspace_id = b.workspace_id and x.project_id = b.project_id
    and x.deleted_at is null and x.storage_key is not null
    and x.conversation_id is null and x.audience = 'project'
    and (x.held_by is null
         or exists (select 1 from file o where o.id = x.held_by and o.audience = 'project' and o.deleted_at is null))
  where t.body is not null
    and x.id::text in (select jsonb_path_query(t.body, 'strict $.**.fileId') #>> '{}')
$$;
revoke all on function public_board_task_files(text, int) from public;
grant execute on function public_board_task_files(text, int) to tracker_app;

/* The workspace's brand, where its plan wears one — only while the token
   opens a board (`public_document_brand`, 323). */
create function public_board_brand(p_token text)
returns table (id uuid, name text, mark_icon text, mark_tint smallint, icon_key text)
language sql stable security definer set search_path = public, pg_temp as $$
  select br.id, br.name, br.mark_icon, br.mark_tint, br.icon_key
  from public_board_head(p_token) b
  cross join lateral workspace_brand(b.workspace_id) br
$$;
revoke all on function public_board_brand(text) from public;
grant execute on function public_board_brand(text) to tracker_app;

/* ------------------------------------------------------------ the audit log */

/* 504's, with a board shared, unshared and its password among the lines. */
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
         'project.public.on', 'project.public.off', 'project.public.password',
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

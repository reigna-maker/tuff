/*
 * A board shared to the web is drawn by the app's own Tasks screen — its
 * List, Board and Timeline, its View panel's grouping, ordering and
 * filters.
 *
 * That screen reads more of each card than 508 and 510 gave a stranger,
 * and every addition is of the same cards, still bounded to the one
 * project the token opens, still with no task's, person's or label's id:
 *
 * - a column says whether it starts narrowed (`narrow`, Canceled in a new
 *   project), as the app's board draws it;
 * - a card says its place in its column (`sort_key`, already the cursor's
 *   half), its priority, when it was written and when it last moved
 *   (`created_at`, `decided_at`) — what the List orders and groups by;
 * - a card's steps as rows of their own (`public_board_steps`), each with
 *   its parent's number, so the List draws them under their card as it
 *   does inside; the window already listed their titles and which are done;
 * - the project's short name, for a card's handle (`WEB-41`), and its week,
 *   for the Timeline's weekends (`public_board_about`);
 * - everybody on a card or a step of the board, by name and picture, and
 *   every label on one (`public_board_people`, `public_board_labels`), for
 *   the View panel's whose and labels — what the screen's filters choose
 *   from, as a project's members and labels are inside. Nobody on no card
 *   and no label on none: only what the board already shows.
 *
 * `public_board_lists` and `public_board_tasks` change what they return,
 * so they are dropped and made again; `public_board_tasks` reads
 * `public_board_lists` by name in a body the catalogue does not track, and
 * is made after it. Nothing else reads either.
 *
 * Rows: none changed. Locks: functions only.
 */
set local lock_timeout = '3s';

drop function if exists public_board_tasks(text, uuid, text, int, int);
drop function if exists public_board_lists(text);

/* Its columns: every standing list but Triage, in the board's order, each
   with how many cards it holds and whether it starts narrowed. */
create function public_board_lists(p_token text)
returns table (id uuid, name text, icon text, color text, finishes boolean, narrow boolean, total int, sort_key text)
language sql stable security definer set search_path = public, pg_temp as $$
  select l.id, l.name, l.icon, l.color, l.finishes, l.narrow,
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
 * next of one column after the card numbered `p_after` at `p_key`, in the
 * board's own order. As 510 made it, with each card's priority and its two
 * dates. A label's id still leaves only for the server, which works its
 * colour out from it.
 */
create function public_board_tasks(p_token text, p_list uuid, p_key text, p_after int, p_limit int)
returns table (
  number int, title text, list_id uuid, sort_key text, due_on date, starts_on date,
  completed_at timestamptz, priority text, created_at timestamptz, decided_at timestamptz,
  labels json, assignees json, steps int, steps_done int
)
language sql stable security definer set search_path = public, pg_temp as $$
  select t.number, t.title, t.list_id, t.sort_key, t.due_on, t.starts_on, t.completed_at,
         t.priority::text, t.created_at, t.decided_at,
         coalesce((select json_agg(json_build_object('id', lb.id, 'name', lb.name, 'color', lb.color) order by lb.name)
                   from task_label tl join label lb on lb.id = tl.label_id
                   where tl.task_id = t.id and lb.deleted_at is null and lb.project_id = t.project_id), '[]'),
         coalesce((select json_agg(json_build_object('name', a.name, 'avatar_key', a.avatar_key) order by u.at)
                   from unnest(t.assignee_ids) with ordinality u(actor_id, at)
                   join actor a on a.id = u.actor_id), '[]'),
         (select count(*)::int from task s where s.parent_id = t.id and s.deleted_at is null and s.template_at is null),
         (select count(*)::int from task s
          where s.parent_id = t.id and s.deleted_at is null and s.template_at is null and s.completed_at is not null)
  from public_board_head(p_token) b
  join public_board_lists(p_token) l on p_list is null or l.id = p_list
  cross join lateral (
    select coalesce(
      (select c.id from task c where c.project_id = b.project_id and c.number = p_after),
      'ffffffff-ffff-ffff-ffff-ffffffffffff'::uuid
    ) as id
  ) cut
  cross join lateral (
    select x.* from task x
    where x.list_id = l.id and x.project_id = b.project_id
      and x.parent_id is null and x.deleted_at is null and x.template_at is null
      and (p_key is null or (x.sort_key, x.id) > (p_key, cut.id))
    order by x.sort_key, x.id
    limit least(greatest(coalesce(p_limit, 50), 1), 201)
  ) t
  order by l.sort_key, l.id, t.sort_key, t.id
$$;
revoke all on function public_board_tasks(text, uuid, text, int, int) from public;
grant execute on function public_board_tasks(text, uuid, text, int, int) to tracker_app;

/*
 * The steps of the cards numbered `p_numbers` — the cards of one answer,
 * two hundred and one at most — as rows: each its own number, its card's,
 * and what a row draws. Only a card on one of the board's columns has its
 * steps here, two hundred of them at most, as its window lists them.
 */
create function public_board_steps(p_token text, p_numbers int[])
returns table (
  number int, parent int, title text, list_id uuid, sort_key text, due_on date, starts_on date,
  completed_at timestamptz, priority text, created_at timestamptz, decided_at timestamptz,
  labels json, assignees json
)
language sql stable security definer set search_path = public, pg_temp as $$
  select s.number, t.number, s.title, t.list_id, s.sort_key, s.due_on, s.starts_on, s.completed_at,
         s.priority::text, s.created_at, s.decided_at,
         coalesce((select json_agg(json_build_object('id', lb.id, 'name', lb.name, 'color', lb.color) order by lb.name)
                   from task_label tl join label lb on lb.id = tl.label_id
                   where tl.task_id = s.id and lb.deleted_at is null and lb.project_id = s.project_id), '[]'),
         coalesce((select json_agg(json_build_object('name', a.name, 'avatar_key', a.avatar_key) order by u.at)
                   from unnest(s.assignee_ids) with ordinality u(actor_id, at)
                   join actor a on a.id = u.actor_id), '[]')
  from public_board_head(p_token) b
  join task t on t.project_id = b.project_id and t.workspace_id = b.workspace_id
    and t.number = any(p_numbers[1:201])
    and t.parent_id is null and t.deleted_at is null and t.template_at is null
  join public_board_lists(p_token) l on l.id = t.list_id
  cross join lateral (
    select x.* from task x
    where x.parent_id = t.id and x.project_id = b.project_id
      and x.deleted_at is null and x.template_at is null
    order by x.sort_key, x.id
    limit 200
  ) s
  order by t.number, s.sort_key, s.id
$$;
revoke all on function public_board_steps(text, int[]) from public;
grant execute on function public_board_steps(text, int[]) to tracker_app;

/* The project's short name, for a card's handle, and its week, for the
   Timeline's weekends — `week.md`. */
create function public_board_about(p_token text)
returns table (key text, week_starts smallint, weekend smallint[])
language sql stable security definer set search_path = public, pg_temp as $$
  select p.key, p.week_starts, p.weekend
  from public_board_head(p_token) b
  join project p on p.id = b.project_id and p.workspace_id = b.workspace_id
$$;
revoke all on function public_board_about(text) from public;
grant execute on function public_board_about(text) to tracker_app;

/* The board's cards and steps, every one of them: the tasks the people and
   labels below are read from. Not the application's to call. */
create function public_board_all(p_token text)
returns table (task_id uuid, assignee_ids uuid[])
language sql stable security definer set search_path = public, pg_temp as $$
  with cards as (
    select t.id, t.assignee_ids
    from public_board_head(p_token) b
    join public_board_lists(p_token) l on true
    join task t on t.list_id = l.id and t.project_id = b.project_id
    where t.parent_id is null and t.deleted_at is null and t.template_at is null
  )
  select c.id, c.assignee_ids from cards c
  union all
  select s.id, s.assignee_ids
  from cards c
  join task s on s.parent_id = c.id
  where s.deleted_at is null and s.template_at is null
$$;
revoke all on function public_board_all(text) from public;

/* Everybody on a card or a step of the board, by name and picture, five
   hundred at most — whose the View panel offers. */
create function public_board_people(p_token text)
returns table (name text, avatar_key text)
language sql stable security definer set search_path = public, pg_temp as $$
  select a.name, a.avatar_key
  from actor a
  where a.id in (select unnest(x.assignee_ids) from public_board_all(p_token) x)
  order by lower(a.name), a.name, a.id
  limit 500
$$;
revoke all on function public_board_people(text) from public;
grant execute on function public_board_people(text) to tracker_app;

/* Every label on a card or a step of the board, five hundred at most — its
   id for the server alone, which works a colour out from it. */
create function public_board_labels(p_token text)
returns table (id uuid, name text, color text)
language sql stable security definer set search_path = public, pg_temp as $$
  select lb.id, lb.name::text, lb.color
  from public_board_head(p_token) b
  join label lb on lb.project_id = b.project_id and lb.workspace_id = b.workspace_id and lb.deleted_at is null
  where lb.id in (select tl.label_id from task_label tl
                  where tl.task_id in (select x.task_id from public_board_all(p_token) x))
  order by lower(lb.name), lb.name, lb.id
  limit 500
$$;
revoke all on function public_board_labels(text) from public;
grant execute on function public_board_labels(text) to tracker_app;

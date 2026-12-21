/*
 * A board shared to the web hands strangers no task's, person's or
 * label's id, after the review of.
 *
 * A column's next page is asked after a card's number, not its id: the id
 * of the card at the cut is looked up here, inside the one project the
 * token opens, and never leaves. A card's people are their names and
 * pictures. A label's id still comes out of here, to the server alone,
 * which works out from it the colour the app draws a label nobody chose
 * one for, and hands the stranger that colour instead. The lists keep
 * their ids, which are what a column's next page is asked by.
 *
 * Both functions change what they return, so they are dropped and made
 * again; `public_board_task_files` reads `public_board_task` by name in a
 * body the catalogue does not track, and is made again after it.
 */
set local lock_timeout = '3s';

drop function if exists public_board_task_files(text, int);
drop function if exists public_board_task(text, int);
drop function if exists public_board_tasks(text, uuid, text, uuid, int);

/*
 * Its cards: the first `p_limit` of every column, or — with `p_list` — the
 * next of one column after the card numbered `p_after` at `p_key`, in the
 * board's own order. A cut whose card is gone for good skips everything at
 * its key rather than showing a card twice.
 */
create function public_board_tasks(p_token text, p_list uuid, p_key text, p_after int, p_limit int)
returns table (
  number int, title text, list_id uuid, sort_key text, due_on date, starts_on date,
  completed_at timestamptz, labels json, assignees json, steps int, steps_done int
)
language sql stable security definer set search_path = public, pg_temp as $$
  select t.number, t.title, t.list_id, t.sort_key, t.due_on, t.starts_on, t.completed_at,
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

/* One card's window: the card, its description, and its steps in order —
   a card on one of the board's columns, never a step or a template. */
create function public_board_task(p_token text, p_number int)
returns table (
  number int, title text, body jsonb, list_id uuid, list_name text, due_on date, starts_on date,
  completed_at timestamptz, labels json, assignees json, steps json
)
language sql stable security definer set search_path = public, pg_temp as $$
  select t.number, t.title, t.body, t.list_id, l.name, t.due_on, t.starts_on, t.completed_at,
         coalesce((select json_agg(json_build_object('id', lb.id, 'name', lb.name, 'color', lb.color) order by lb.name)
                   from task_label tl join label lb on lb.id = tl.label_id
                   where tl.task_id = t.id and lb.deleted_at is null and lb.project_id = t.project_id), '[]'),
         coalesce((select json_agg(json_build_object('name', a.name, 'avatar_key', a.avatar_key) order by u.at)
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

/* The pictures that card's description names — as 508 made it. */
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

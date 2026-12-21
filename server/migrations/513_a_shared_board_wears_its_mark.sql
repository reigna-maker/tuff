/*
 * A board shared to the web wears its project's mark, and a card's window
 * says its priority, the author's
 * fourth look.
 *
 * - `public_board_about` gives, beside the short name and the week, the
 *   mark the project chose (`mark_icon`, `mark_tint`) and the key of its
 *   uploaded picture (`icon_key`). The key is the server's alone: what a
 *   stranger is handed is the picture's signed link, made as a public
 *   page's brand picture is, and the glyph and colour the project's id
 *   works out when none was chosen, worked out on the server — never the
 *   id, never the key on its own.
 * - `public_board_task` gives the card's `priority`, so the window's facts
 *   read as an open task's do inside: Status, Assigned, Labels, Priority,
 *   Start and Due.
 *
 * Both change what they return, so they are dropped and made again.
 * `public_board_task_files` reads `public_board_task` by name in a body
 * the catalogue does not track; it is unchanged and reads the new one.
 *
 * Rows: none changed. Locks: functions only.
 */
set local lock_timeout = '3s';

drop function if exists public_board_about(text);
drop function if exists public_board_task(text, int);

/* The project's short name, its week and its mark — `week.md`, `project-mark.md`. */
create function public_board_about(p_token text)
returns table (key text, week_starts smallint, weekend smallint[], mark_icon text, mark_tint smallint, icon_key text)
language sql stable security definer set search_path = public, pg_temp as $$
  select p.key, p.week_starts, p.weekend, p.mark_icon, p.mark_tint, p.icon_key
  from public_board_head(p_token) b
  join project p on p.id = b.project_id and p.workspace_id = b.workspace_id
$$;
revoke all on function public_board_about(text) from public;
grant execute on function public_board_about(text) to tracker_app;

/* A card's window: as 510 made it, with its priority. */
create function public_board_task(p_token text, p_number int)
returns table (
  number int, title text, body jsonb, list_id uuid, list_name text, due_on date, starts_on date,
  completed_at timestamptz, priority text, labels json, assignees json, steps json
)
language sql stable security definer set search_path = public, pg_temp as $$
  select t.number, t.title, t.body, t.list_id, l.name, t.due_on, t.starts_on, t.completed_at, t.priority::text,
         coalesce((select json_agg(json_build_object('id', lb.id, 'name', lb.name, 'color', lb.color) order by lb.name)
                   from task_label tl join label lb on lb.id = tl.label_id
                   where tl.task_id = t.id and lb.deleted_at is null and lb.project_id = t.project_id), '[]'),
         coalesce((select json_agg(json_build_object('name', a.name, 'avatar_key', a.avatar_key)
                                   order by array_position(t.assignee_ids, a.id))
                   from actor a where a.id = any(t.assignee_ids)), '[]'),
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

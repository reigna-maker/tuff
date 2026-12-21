/*
 * A board shared to the web costs one pass over it, not five — after the
 * review of's second round.
 *
 * 511 read the board's columns through `public_board_lists`, which counts
 * every column's cards, and called it again inside `public_board_tasks`,
 * `public_board_steps` and `public_board_all`; the people and the labels
 * each walked `public_board_all`, every card and step of the board. One
 * plain read of the board was five counting passes and two full scans.
 * Now:
 *
 * - `public_board_tasks`, `public_board_steps` and `public_board_all`
 *   join the project's standing lists but Triage directly, as
 *   `public_board_lists` chooses them, and count nothing;
 * - the people and the labels on the board come from one walk of it,
 *   `public_board_names`, which replaces `public_board_people` and
 *   `public_board_labels` (nothing has called those outside this
 *   release: 511 goes live with this);
 * - `public_board_all` takes a card's first two hundred steps, the most a
 *   row of the page or the card's window shows, so the filters never name
 *   a person or a label that no row of the board carries, and reads the
 *   steps from the project's own rows at once rather than card by card;
 * - the people on an answer's rows are read once for the answer, not once
 *   a row: six hundred steps were six hundred reads of `actor`;
 * - the project is found once, as a value, so its cards are reached by the
 *   indexes on the project and the number rather than by hashing every
 *   task there is against a function the planner guesses a thousand rows
 *   for;
 * - a column's cursor finds the card it was cut at among that column's own
 *   cards only — not a step, a deleted card or one in Triage that happens
 *   to have the number (510 looked across the whole project).
 *
 * What a stranger is given is unchanged, field for field.
 *
 * Rows: none changed. Locks: functions only.
 */
set local lock_timeout = '3s';

/* Its cards, as 511 gave them: the columns joined as they are, not counted. */
create or replace function public_board_tasks(p_token text, p_list uuid, p_key text, p_after int, p_limit int)
returns table (
  number int, title text, list_id uuid, sort_key text, due_on date, starts_on date,
  completed_at timestamptz, priority text, created_at timestamptz, decided_at timestamptz,
  labels json, assignees json, steps int, steps_done int
)
language sql stable security definer set search_path = public, pg_temp as $$
  with b as materialized (select * from public_board_head(p_token)),
  cards as materialized (
    select t.*, l.sort_key as list_key
    from task_list l
    cross join lateral (
      /* The card the page was cut at, among this column's own cards. */
      select coalesce(
        (select c.id from task c
         where c.project_id = l.project_id and c.number = p_after and c.list_id = l.id
           and c.parent_id is null and c.deleted_at is null and c.template_at is null),
        'ffffffff-ffff-ffff-ffff-ffffffffffff'::uuid
      ) as id
    ) cut
    cross join lateral (
      select x.id, x.project_id, x.number, x.title, x.list_id, x.sort_key, x.due_on, x.starts_on,
             x.completed_at, x.priority, x.created_at, x.decided_at, x.assignee_ids
      from task x
      where x.list_id = l.id and x.project_id = l.project_id
        and x.parent_id is null and x.deleted_at is null and x.template_at is null
        and (p_key is null or (x.sort_key, x.id) > (p_key, cut.id))
      order by x.sort_key, x.id
      limit least(greatest(coalesce(p_limit, 50), 1), 201)
    ) t
    where l.project_id = (select b.project_id from b) and l.workspace_id = (select b.workspace_id from b)
      and l.deleted_at is null and not l.intake
      and (p_list is null or l.id = p_list)
  ),
  /* Everybody on these cards, read once. */
  who as materialized (
    select a.id, a.name, a.avatar_key from actor a
    where a.id = any(array(select distinct unnest(c.assignee_ids) from cards c))
  )
  select t.number, t.title, t.list_id, t.sort_key, t.due_on, t.starts_on, t.completed_at,
         t.priority::text, t.created_at, t.decided_at,
         coalesce((select json_agg(json_build_object('id', lb.id, 'name', lb.name, 'color', lb.color) order by lb.name)
                   from task_label tl join label lb on lb.id = tl.label_id
                   where tl.task_id = t.id and lb.deleted_at is null and lb.project_id = t.project_id), '[]'),
         coalesce((select json_agg(json_build_object('name', w.name, 'avatar_key', w.avatar_key) order by u.at)
                   from unnest(t.assignee_ids) with ordinality u(actor_id, at)
                   join who w on w.id = u.actor_id), '[]'),
         (select count(*)::int from task s where s.parent_id = t.id and s.deleted_at is null and s.template_at is null),
         (select count(*)::int from task s
          where s.parent_id = t.id and s.deleted_at is null and s.template_at is null and s.completed_at is not null)
  from cards t
  order by t.list_key, t.list_id, t.sort_key, t.id
$$;

/* The steps of the cards numbered `p_numbers`, two hundred and one cards
   at most, as 511 gave them: the server asks in parts of two hundred. */
create or replace function public_board_steps(p_token text, p_numbers int[])
returns table (
  number int, parent int, title text, list_id uuid, sort_key text, due_on date, starts_on date,
  completed_at timestamptz, priority text, created_at timestamptz, decided_at timestamptz,
  labels json, assignees json
)
language sql stable security definer set search_path = public, pg_temp as $$
  with b as materialized (select * from public_board_head(p_token)),
  rows as materialized (
    select s.id, s.project_id, s.number, t.number as parent, s.title, t.list_id, s.sort_key, s.due_on,
           s.starts_on, s.completed_at, s.priority, s.created_at, s.decided_at, s.assignee_ids
    from task t
    join task_list l on l.id = t.list_id and l.project_id = t.project_id
      and l.deleted_at is null and not l.intake
    cross join lateral (
      select x.id, x.project_id, x.number, x.title, x.sort_key, x.due_on, x.starts_on, x.completed_at,
             x.priority, x.created_at, x.decided_at, x.assignee_ids
      from task x
      where x.parent_id = t.id and x.project_id = t.project_id
        and x.deleted_at is null and x.template_at is null
      order by x.sort_key, x.id
      limit 200
    ) s
    where t.project_id = (select b.project_id from b) and t.workspace_id = (select b.workspace_id from b)
      and t.number = any(p_numbers[1:201])
      and t.parent_id is null and t.deleted_at is null and t.template_at is null
  ),
  /* Everybody on these steps, read once. */
  who as materialized (
    select a.id, a.name, a.avatar_key from actor a
    where a.id = any(array(select distinct unnest(r.assignee_ids) from rows r))
  )
  select s.number, s.parent, s.title, s.list_id, s.sort_key, s.due_on, s.starts_on, s.completed_at,
         s.priority::text, s.created_at, s.decided_at,
         coalesce((select json_agg(json_build_object('id', lb.id, 'name', lb.name, 'color', lb.color) order by lb.name)
                   from task_label tl join label lb on lb.id = tl.label_id
                   where tl.task_id = s.id and lb.deleted_at is null and lb.project_id = s.project_id), '[]'),
         coalesce((select json_agg(json_build_object('name', w.name, 'avatar_key', w.avatar_key) order by u.at)
                   from unnest(s.assignee_ids) with ordinality u(actor_id, at)
                   join who w on w.id = u.actor_id), '[]')
  from rows s
  order by s.parent, s.sort_key, s.id
$$;

/* The board's cards and each one's first two hundred steps — what its
   rows show, and so what its people and labels are read from. The steps
   from the project's own rows at once, ranked under their card. Not the
   application's to call. */
create or replace function public_board_all(p_token text)
returns table (task_id uuid, assignee_ids uuid[])
language sql stable security definer set search_path = public, pg_temp as $$
  with b as materialized (select * from public_board_head(p_token)),
  cards as materialized (
    select t.id, t.assignee_ids
    from task_list l
    join task t on t.list_id = l.id and t.project_id = l.project_id
    where l.project_id = (select b.project_id from b) and l.workspace_id = (select b.workspace_id from b)
      and l.deleted_at is null and not l.intake
      and t.parent_id is null and t.deleted_at is null and t.template_at is null
  ),
  steps as (
    select x.id, x.assignee_ids,
           row_number() over (partition by x.parent_id order by x.sort_key, x.id) as place
    from task x
    where x.project_id = (select b.project_id from b)
      and x.parent_id is not null and x.deleted_at is null and x.template_at is null
      and x.parent_id in (select c.id from cards c)
  )
  select c.id, c.assignee_ids from cards c
  union all
  select s.id, s.assignee_ids from steps s where s.place <= 200
$$;
revoke all on function public_board_all(text) from public;

drop function if exists public_board_people(text);
drop function if exists public_board_labels(text);
drop function if exists public_board_names(text);

/*
 * Everybody on a card or a step of the board and every label on one, from
 * one walk of it: `kind` says which, `ord` their order. Five hundred of
 * each at most. A person by name and picture; a label by name and colour,
 * with its id for the server alone, which works a colour out from it when
 * none was chosen.
 */
create function public_board_names(p_token text)
returns table (kind text, id uuid, name text, avatar_key text, color text, ord int)
language sql stable security definer set search_path = public, pg_temp as $$
  with b as materialized (select * from public_board_head(p_token)),
  everything as materialized (select * from public_board_all(p_token)),
  people as (
    select 'person'::text, null::uuid, a.name, a.avatar_key, null::text,
           (row_number() over (order by lower(a.name), a.name, a.id))::int
    from actor a
    where a.id = any(array(select distinct unnest(x.assignee_ids) from everything x))
    order by lower(a.name), a.name, a.id
    limit 500
  ),
  labels as (
    select 'label'::text, lb.id, lb.name::text, null::text, lb.color,
           (row_number() over (order by lower(lb.name), lb.name, lb.id))::int
    from label lb
    where lb.project_id = (select b.project_id from b) and lb.workspace_id = (select b.workspace_id from b)
      and lb.deleted_at is null
      and exists (select 1 from task_label tl
                  where tl.label_id = lb.id and tl.task_id in (select x.task_id from everything x))
    order by lower(lb.name), lb.name, lb.id
    limit 500
  )
  select * from people
  union all
  select * from labels
  order by 1, 6
$$;
revoke all on function public_board_names(text) from public;
grant execute on function public_board_names(text) to tracker_app;

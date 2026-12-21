/*
 * A repeating task's next one opens when its date comes, done or not.
 *
 * - `task.repeat_on_date` — the switch, beside the rule as `repeat_at` is.
 *   Kept only beside a rule counted from the due date, on a task (not a
 *   part) with no time on its repeat: anything else turns it off here, so
 *   whatever path writes the row next cannot leave it standing beside a
 *   rule it means nothing to.
 * - `task.repeat_opens_on` — the day the next one opens, at midnight in
 *   the zone of whoever turned the switch on. Written by the application,
 *   which knows the rule's arithmetic (`following`,
 *   `shared-schema/src/repeat.ts`); emptied here when the switch is off or
 *   the task has no due date.
 * - `task.repeat_opens_by` — whoever turned the switch on, as whom the next
 *   ones are made: written by the application from the session that
 *   turned it on, never from the request, and handed on with the rule.
 *   Emptied here with the switch.
 * - `task_openings_due` — the worker's: the open tasks whose day has come
 *   where that person is, at most ten of one workspace a pass. It reads
 *   and holds nothing: the next one is made as them, in their own
 *   transaction, which takes the row `for update` as finishing does — so a
 *   finish and the date never make two for one date.
 * - `task_opening_pause` — the worker's, when that person can no longer
 *   make it: the day emptied, so the series waits for somebody to turn the
 *   switch on again.
 *
 * Rows: none changed. Locks: ACCESS EXCLUSIVE on `task` for the columns
 * (a constant default and a nullable column — no rewrite), the trigger and
 * the index's add.
 */

set local lock_timeout = '3s';

alter table task
  add column repeat_on_date boolean not null default false,
  add column repeat_opens_on date,
  add column repeat_opens_by uuid references actor(id) on delete set null;

/* What the worker asks for: the days the next ones open, of tasks still standing. */
create index task_opens_on on task (repeat_opens_on)
  where repeat_opens_on is not null and deleted_at is null;

/*
 * The switch follows its rule: a rule taken off, counted from done, a time
 * put on it, or the task a part — the switch goes off, and who turned it
 * on with it. And the day goes with the switch, with the due date it is
 * counted from, or with the person it is made as. Named to fire
 * before `task_schedule_by`, which empties a time beside no rule: the time
 * is still there to be seen here.
 */
create function task_opens_on_its_date() returns trigger
language plpgsql as $$
begin
  if new.repeat is null or new.parent_id is not null or new.repeat_at is not null
     or new.repeat->>'from' = 'done' then
    new.repeat_on_date := false;
  end if;
  if not new.repeat_on_date then
    new.repeat_opens_by := null;
  end if;
  if not new.repeat_on_date or new.due_on is null or new.repeat_opens_by is null then
    new.repeat_opens_on := null;
  end if;
  return new;
end $$;
revoke all on function task_opens_on_its_date() from public;
create trigger task_opens_on_its_date
  before insert or update of repeat, repeat_at, repeat_on_date, repeat_opens_on, repeat_opens_by, due_on, parent_id on task
  for each row execute function task_opens_on_its_date();

/*
 * The open tasks whose day has come where whoever turned the switch on is
 * — the zone their account keeps, UTC for an agent: a task, not a
 * part, still standing and not finished, in a project neither deleted nor
 * archived, with the switch on. The first of each workspace before the
 * second of any, ten of one at most, so a workspace with hundreds of
 * series at midnight does not hold the others back.
 */
create function task_openings_due(p_limit int)
returns table (id uuid, workspace_id uuid, project_id uuid, opens_by uuid, opens_on date)
language sql stable security definer set search_path = public, pg_temp as $$
  with due as (
    select t.id, t.workspace_id, t.project_id, t.repeat_opens_by, t.repeat_opens_on,
           row_number() over (partition by t.workspace_id order by t.repeat_opens_on, t.id) as nth
    from task t
    join project p on p.id = t.project_id
    left join app_user u on u.actor_id = t.repeat_opens_by
    /* The index's range first — no zone is more than a day ahead of
       Greenwich — then the day of whoever it is made as. */
    where t.repeat_opens_on <= (now() at time zone 'UTC')::date + 1
      and t.repeat_opens_on <= (now() at time zone coalesce(u.timezone, 'UTC'))::date
      and t.deleted_at is null and t.completed_at is null and t.parent_id is null
      and t.repeat_on_date and t.repeat_opens_by is not null and t.repeat is not null and t.repeat_at is null
      and p.deleted_at is null and p.archived_at is null
  )
  select due.id, due.workspace_id, due.project_id, due.repeat_opens_by, due.repeat_opens_on
  from due
  where due.nth <= 10
  order by due.nth, due.repeat_opens_on, due.id
  limit least(greatest(p_limit, 1), 200)
$$;
revoke all on function task_openings_due(int) from public;
grant execute on function task_openings_due(int) to tracker_worker;

/* The day emptied, only while it is still the one the worker read. */
create function task_opening_pause(p_task uuid, p_on date)
returns boolean
language plpgsql volatile security definer set search_path = public, pg_temp as $$
begin
  update task set repeat_opens_on = null where id = p_task and repeat_opens_on = p_on;
  return found;
end $$;
revoke all on function task_opening_pause(uuid, date) from public;
grant execute on function task_opening_pause(uuid, date) to tracker_worker;

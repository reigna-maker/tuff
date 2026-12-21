/*
 * A 👍 on a task.
 *
 * A field of a task kept in a table of its own, the way labels and blocked
 * by are: one row per person per task, no `deleted_at`, no address, nobody
 * told. Not a sixth entity: nothing is filed under a vote, and it goes with
 * its task when the clear-out deletes the task.
 *
 * A reaction's shape and not the reaction's table: a vote is one thing,
 * once per person, counted in every task list a project reads. The key
 * holds the workspace first, as every key does, and answers both "how
 * many" and "is it mine" for a task from the index.
 */
create table task_vote (
  workspace_id uuid not null references workspace(id),
  task_id uuid not null references task(id) on delete cascade,
  actor_id uuid not null references actor(id),
  created_at timestamptz not null default now(),
  primary key (workspace_id, task_id, actor_id)
);

alter table task_vote enable row level security;

/*
 * Seen exactly when its task is: the task's own policies answer the
 * `exists`, so a project the reader cannot see hides its votes, and the
 * session's workspace bounds the row besides.
 */
create policy task_vote_read on task_vote for select to tracker_app
  using (
    (current_workspace() is null or workspace_id = current_workspace())
    and exists (select 1 from task t
                where t.id = task_vote.task_id and t.workspace_id = task_vote.workspace_id)
  );
/* Your own, on a task you can read that is still there, of its own workspace. */
create policy task_vote_add on task_vote for insert to tracker_app
  with check (
    actor_id = current_actor()
    and (current_workspace() is null or workspace_id = current_workspace())
    and exists (select 1 from task t
                where t.id = task_vote.task_id and t.workspace_id = task_vote.workspace_id
                  and t.deleted_at is null)
  );
/* And only your own taken back. */
create policy task_vote_take_back on task_vote for delete to tracker_app
  using (
    actor_id = current_actor()
    and (current_workspace() is null or workspace_id = current_workspace())
  );

grant select, insert, delete on task_vote to tracker_app;

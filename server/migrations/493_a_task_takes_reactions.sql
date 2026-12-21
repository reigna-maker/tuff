/*
 * An emoji on a task.
 *
 * The chat's reaction and a comment's, on the task itself: the same table,
 * one row per person per emoji, no `deleted_at`, nobody told. A row is on a
 * message, a comment or a task — exactly one of the three. Still not an
 * entity: nothing is filed under a reaction, and it goes with the task it is
 * on when the clear-out finally deletes it.
 *
 * The plain 👍 is not kept here: it is the task's vote, and `task_vote`
 * holds it, so a count every list reads stays one
 * index away. The server writes a 👍 there and every other emoji here; a
 * 👍 with a skin tone is another emoji, and lives here.
 *
 * Nothing already here is rewritten: the column is added empty, and the
 * message's and the comment's rows keep their indexes and their policies.
 * The new policies sit beside the old ones, and Postgres lets a row through
 * when any of them does.
 */
alter table message_reaction add column task_id uuid references task(id) on delete cascade;
alter table message_reaction drop constraint message_reaction_on_one;
/* Added unchecked and checked after, so the rows already here are read
   without holding every reaction in the product still while they are. */
alter table message_reaction add constraint message_reaction_on_one
  check (num_nonnulls(message_id, comment_id, task_id) = 1) not valid;
alter table message_reaction validate constraint message_reaction_on_one;

/* Once per person per emoji, the workspace first as in every key, and the
   index the cascade from a deleted task reads, so the clear-out finds a task's reactions without the whole table. */
create unique index message_reaction_once_on_task on message_reaction (workspace_id, task_id, actor_id, emoji)
  where task_id is not null;

/* Visible exactly when the task is: the task's own policies answer the
   `exists`, so a project the reader cannot see hides its reactions, and
   the session's workspace bounds the row besides. */
create policy mr_read_task on message_reaction for select to tracker_app
  using (
    task_id is not null
    and (current_workspace() is null or workspace_id = current_workspace())
    and exists (select 1 from task t
                where t.id = message_reaction.task_id and t.workspace_id = message_reaction.workspace_id
                  and t.deleted_at is null)
  );
/* Your own, on a task you can read that is still there, of its own
   workspace. Taking it back is `mr_delete`'s, which asks only that it is
   yours. */
create policy mr_write_task on message_reaction for insert to tracker_app
  with check (
    task_id is not null
    and actor_id = current_actor()
    and (current_workspace() is null or workspace_id = current_workspace())
    and exists (select 1 from task t
                where t.id = message_reaction.task_id and t.workspace_id = message_reaction.workspace_id
                  and t.deleted_at is null)
  );

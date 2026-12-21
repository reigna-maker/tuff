/*
 * Indexes `task_vote` lacked —'s security review.
 *
 * The key leads with the workspace, and Postgres has no skip scan: the
 * cascade from a deleted task (`delete from task_vote where task_id = $1`,
 * once per task the clear-out purges) read the whole table each time, so
 * a project of ten thousand tasks leaving the bin scanned every vote in
 * the service ten thousand times. By task for the cascade; by person for
 * account deletion's sweep and the actor key's check.
 */
create index task_vote_by_task on task_vote (task_id);
create index task_vote_by_actor on task_vote (actor_id);

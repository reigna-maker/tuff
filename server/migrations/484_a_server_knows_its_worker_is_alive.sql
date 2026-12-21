/*
 * A server of one's own knows its worker is alive.
 *
 * The worker serves no page anybody can ask, so it could stop with nothing
 * noticing: webhooks, pushes and digests not sent, and nothing deleted ever
 * removed. Once a minute the community edition's worker says it is alive,
 * here, on the one settings row; the owners' Server settings read it.
 *
 * Both editions run this. The service never calls the worker's function
 * and never reads the owner's: its row keeps nulls nobody asks for.
 */

alter table instance_setting
  /* When the worker last said it is alive — only while its loops come round. */
  add column worker_seen_at timestamptz,
  /* When its hourly clear-out last finished a pass. */
  add column worker_cleared_at timestamptz;

/*
 * The worker's beat. The clear-out's time comes as seconds ago, not as a
 * moment, so both times are this database's clock and not the worker's;
 * null leaves the last one, for a worker that has not finished a pass since
 * it started. Nothing on a database that is not a server of one's own.
 */
create function instance_worker_beat(p_cleared_secs_ago integer) returns void
language plpgsql security definer set search_path = public as $$
begin
  update instance_setting
  set worker_seen_at = now(),
      worker_cleared_at = case
        when p_cleared_secs_ago is null or p_cleared_secs_ago < 0 then worker_cleared_at
        else now() - make_interval(secs => p_cleared_secs_ago)
      end
  where id and community;
end $$;
revoke all on function instance_worker_beat(integer) from public;
grant execute on function instance_worker_beat(integer) to tracker_worker;

/*
 * What an owner's health row reads: the two times, and whether each is
 * recent by this database's clock — seen in the last three minutes (it
 * beats every minute), cleared in the last two hours (it clears hourly).
 * Null for anybody who is not an owner.
 */
create function instance_health() returns json
language sql stable security definer set search_path = public as $$
  select case when is_instance_owner() then json_build_object(
    'seen_at', worker_seen_at,
    'cleared_at', worker_cleared_at,
    'alive', coalesce(worker_seen_at > now() - interval '3 minutes', false),
    'clearing', coalesce(worker_cleared_at > now() - interval '2 hours', false))
  end
  from instance_setting where id
$$;
revoke all on function instance_health() from public;
grant execute on function instance_health() to tracker_app;

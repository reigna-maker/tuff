/*
 * A merge or pull request on a GitLab or Gitea link is linked to the page
 * people open: the repository's own page, kept on the link when it is
 * made (`forge_link.web_url`), with the change's number after it. It was
 * the page the delivery named, kept only when it was on the address Tuff
 * asks — and on a server Tuff reaches inside its network (`http://gitea:3000`)
 * while people open it at another (`https://git.example.com`), that was
 * never, and every change linked to the server's root.
 *
 * The worker's route answers the link's page with the rest. A function's
 * columns cannot be changed in place, so it is dropped and made again with
 * the grants it had. Functions only; no row of any table changes here.
 */
drop function forge_route(uuid);
create function forge_route(p_link uuid)
returns table (workspace_id uuid, project_id uuid, project_key text, linked_by uuid, host text,
               repo_id bigint, base_url text, web_url text, default_branch text)
language sql stable security definer set search_path = public, pg_temp as $$
  select l.workspace_id, l.project_id, p.key::text, l.linked_by, l.host, l.repo_id, l.base_url, l.web_url, l.default_branch
  from forge_link l
  join project p on p.id = l.project_id and p.deleted_at is null
  join workspace w on w.id = l.workspace_id and w.deleted_at is null
  where l.id = p_link and l.deleted_at is null and l.stopped_at is null
$$;
revoke execute on function forge_route(uuid) from public, tracker_app;
grant execute on function forge_route(uuid) to tracker_worker;

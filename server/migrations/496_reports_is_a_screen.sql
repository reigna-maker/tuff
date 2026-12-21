/*
 * `reports` is a screen now — Reports, at `/:ws/reports`, the open work of
 * everybody across every project — so it stands
 * where a project's slug would and is refused as one, as the ten before it
 * are. `web/src/data/route.ts` holds the same eleven.
 */

/* A project already called `reports` steps aside to the next free name
   first, so nothing in the table is left holding a word the check now
   refuses. Only its slug moves: its name, its key and everything in it
   stay. */
do $$
declare row record;
begin
  for row in select id, workspace_id from project where slug = 'reports' loop
    update project p set slug = (
      select 'reports-' || n from generate_series(2, 1000) n
      where not exists (
        select 1 from project o
        where o.workspace_id = row.workspace_id and o.slug = ('reports-' || n)::citext
      )
      order by n limit 1
    ) where p.id = row.id;
  end loop;
end $$;

create or replace function is_a_screen(said text) returns boolean
language sql immutable strict as $$
  select said in ('notifications', 'members', 'chat', 'settings', 'search', 'projects', 'more', 'admin', 'account', 'instance', 'reports')
$$;

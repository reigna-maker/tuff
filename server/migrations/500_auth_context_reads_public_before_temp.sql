/* `auth_context` reads public before pg_temp again.

   Migration 297 put pg_temp last on every definer's path, so a temporary
   table nobody may make could never stand in for a table in public. 497
   dropped and made `auth_context` again to add `may_see_reports`, with the
   path 202 gave it, and the path went back to `public` alone. The function
   is what every request asks for who the caller is, so it is the last one
   to leave open. `test/definer-search-path.test.ts` caught it. */
alter function auth_context(uuid, uuid) set search_path = public, pg_temp;

/*
 * The two definers 484 made said `search_path = public`, and every security
 * definer here says `public, pg_temp` — pg_temp last, so a temporary table
 * or function of the caller's can never stand in for one of ours
 * (`definer-search-path.test.ts`, migration 297). Said again here rather
 * than in 484, so a database that already ran it is put right too.
 */
alter function instance_worker_beat(integer) set search_path = public, pg_temp;
alter function instance_health() set search_path = public, pg_temp;

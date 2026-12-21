/*
 * Team holds twenty-five people, up from ten, at the same $25 (by decision of 17 December 2026).
 *
 * Only the ceiling moves. Every workspace on Team, paid, trialling or
 * gifted, can invite fifteen more people from the moment this runs; nothing
 * is charged differently and nothing is rewritten. `plan_people` is read
 * where a membership is written (`accept_invite` and the rest), so the new
 * number holds everywhere at once.
 */
create or replace function plan_people(p text) returns integer
language sql immutable set search_path = public as $$
  select case p
    -- Two, not one. A workspace where nobody can be invited is a wall
    -- somebody meets in their first minutes, before they have seen what
    -- they would be paying for; the second place is for a partner, a
    -- client, or themselves from another address. The name still holds:
    -- solo is one person working, not one row in a table.
    when 'solo'      then 2
    when 'team'      then 25
    when 'company'   then 100
    when 'unlimited' then null
  end
$$;

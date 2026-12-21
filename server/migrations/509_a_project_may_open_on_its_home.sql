/*
 * A project may open on its home — a page of cards, one per tool —
 * instead of its first tool: The project home spec, by decision of 18 December 2026.
 *
 * A flag beside `project.tools` rather than a value in it, for the reason
 * the Calendar's is (migration 362): the apps decode `tools` as the four
 * kinds they know, and a word they do not know would fail every project
 * list on a phone not yet updated.
 *
 * Off for every project, those there already included: nothing opens
 * differently the day it ships. A constant default is written into the
 * catalogue, not into every row.
 */
set local lock_timeout = '3s';

alter table project add column if not exists home boolean not null default false;

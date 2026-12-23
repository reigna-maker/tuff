/*
 * Compound: the view a project opens on, and the names its views go by.
 *
 * `project.views` is one small object, set in the project's Settings by
 * whoever holds them:
 *
 *   { "default": "board", "names": { "list": "Sections", "board": "Pipeline" } }
 *
 * - `default`: list, board or timeline. Absent is the list, as before.
 * - `names`: what each view is called in this project. Absent is the view's
 *   own name.
 *
 * An object and nothing else, and small: the endpoint says what may be in
 * it, and this holds the shape whoever writes. Idempotent.
 */

alter table project add column if not exists views jsonb not null default '{}'::jsonb;

alter table project drop constraint if exists project_views_shape;
alter table project add constraint project_views_shape
  check (jsonb_typeof(views) = 'object' and length(views::text) <= 1000);

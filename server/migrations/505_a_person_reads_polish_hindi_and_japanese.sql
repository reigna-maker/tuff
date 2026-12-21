/*
 * Polish, Hindi and Japanese, three more languages a person can read the
 * product in — `docs/specs/languages.md`: `pl`, `hi` and `ja`.
 *
 * The column takes them before any of them is written, so the three can be
 * written side by side and each offered in the commit that writes its last
 * word, with no migration of its own. Until then nobody can choose one:
 * `PATCH /api/me` takes only the server's `TONGUES`.
 *
 * Nothing is rewritten — every row already says one of the thirteen or null.
 */
alter table app_user drop constraint app_user_language_check;
alter table app_user add constraint app_user_language_check
  check (language in ('en', 'fr', 'pt', 'es', 'it', 'ru', 'uk', 'tr', 'id', 'ko', 'zh-CN', 'zh-TW', 'hy', 'pl', 'hi', 'ja'));

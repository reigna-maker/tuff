/*
 * A name in Turkish, French, Spanish, Portuguese or Italian gets an address
 * in plain letters.
 *
 * `latinise` (migration 052) took Cyrillic to Latin and left every other
 * letter as it was, and `slugify` then kept `[a-z0-9]` and made a dash of the
 * rest. So «Yazılım ve Altyapı» became `yaz-l-m-ve-altyap`, «Café Niño»
 * `caf-ni-o`, and a key lost its letters the same way. A Turkish team
 * renamed their projects to keep Turkish out of them (issue #21 on the
 * public repository).
 *
 * Each letter with a mark becomes the letter under it, as people write
 * these names in a URL when they cannot type them: ı and İ are i, ş is s,
 * ğ is g, ü is u, ö is o, ç is c, é is e, ñ is n, ã is a. ß, æ and œ are two
 * letters, so they go through `replace` before `translate`, as щ and ж do.
 *
 * A mark typed as a character of its own (e and a combining accent, as some
 * keyboards and pastes send é) is joined to its letter first — NFC — so it
 * meets the same é in the list. Both halves are lower case only, as before:
 * every caller lowercases first, and İ lowercases to i under the database's
 * locale.
 */
create or replace function latinise(said text) returns text
language sql immutable strict as $$
  select translate(
    replace(replace(replace(
    replace(replace(replace(replace(replace(replace(replace(replace(
      replace(replace(replace(lower(normalize(said, NFC)),
        'щ', 'shch'), 'ж', 'zh'), 'ц', 'ts'), 'ч', 'ch'), 'ш', 'sh'),
        'ю', 'yu'), 'я', 'ya'), 'ї', 'yi'), 'є', 'ye'), 'ъ', ''), 'ь', ''),
        'ß', 'ss'), 'æ', 'ae'), 'œ', 'oe'),
    'абвгдеёзийклмнопрстуфхыэіґ'
      || 'àáâãäåāăą' || 'çćč' || 'ďđ' || 'èéêëēėęě' || 'ğ' || 'ìíîïīįı'
      || 'ł' || 'ñńň' || 'òóôõöøō' || 'ř' || 'śşšș' || 'ťţț' || 'ùúûüūůű'
      || 'ýÿ' || 'źżž',
    'abvgdeeziyklmnoprstufhyeig'
      || 'aaaaaaaaa' || 'ccc' || 'dd' || 'eeeeeeee' || 'g' || 'iiiiiii'
      || 'l' || 'nnn' || 'ooooooo' || 'r' || 'ssss' || 'ttt' || 'uuuuuuu'
      || 'yy' || 'zzz'
  )
$$;

/*
 * What is already here keeps the address it has, as 052 said: a slug is in
 * links people have sent each other. `yaz-l-m-ve-altyap` stays until its
 * owner changes it in the project's settings.
 */

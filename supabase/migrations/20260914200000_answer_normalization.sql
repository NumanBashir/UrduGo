create or replace function private.normalize_answer(value text) returns text
language sql immutable set search_path='' as $$
  select lower(trim(regexp_replace(
    regexp_replace(translate(normalize(coalesce(value,''), NFKC), 'يك', 'یک'),
    '[[:punct:]ـ،۔؟؛“”‘’ًٌٍَُِّْٰ]', '', 'g'), '[[:space:]‌‍]+', ' ', 'g')));
$$;
revoke all on function private.normalize_answer(text) from public,anon,authenticated;

-- WordLoop: every user word belongs to exactly one set, and the same word text may repeat across sets.
-- Run once in the Neon SQL Editor (runs as the database owner), after 006_word_sets.sql.
-- Safe to run again: every statement is idempotent.
-- Afterwards, open Data API in the Neon Console and click "Refresh schema cache".

-- Built-in words always stay in the built-in set, so drop any link between them and a user set.
delete from public.user_word_set_items
where left(word_id, 2) <> 'u_';

-- A word can be in only one set. If a word was linked to several sets, keep the earliest link.
delete from public.user_word_set_items a
using public.user_word_set_items b
where a.user_id = b.user_id
  and a.word_id = b.word_id
  and (a.added_at > b.added_at or (a.added_at = b.added_at and a.set_id > b.set_id));

create unique index if not exists user_word_set_items_word_key
  on public.user_word_set_items (user_id, word_id);

-- Words added before sets existed go into a set called "My words" (one per user).
insert into public.user_word_sets (user_id, id, name, description)
select distinct w.user_id, 's_' || gen_random_uuid()::text, 'My words', ''
from public.user_words w
where not exists (
  select 1 from public.user_word_set_items i
  where i.user_id = w.user_id and i.word_id = w.id
)
and not exists (
  select 1 from public.user_word_sets s
  where s.user_id = w.user_id and lower(s.name) = 'my words'
);

insert into public.user_word_set_items (user_id, set_id, word_id)
select w.user_id, s.id, w.id
from public.user_words w
join public.user_word_sets s
  on s.user_id = w.user_id and lower(s.name) = 'my words'
where not exists (
  select 1 from public.user_word_set_items i
  where i.user_id = w.user_id and i.word_id = w.id
)
on conflict do nothing;

-- The same word text may now be added again in another set.
drop index if exists public.user_words_user_word_key;

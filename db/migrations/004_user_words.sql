-- WordLoop: words each user adds themselves, one row per user and word.
-- Run once in the Neon SQL Editor (runs as the database owner), after 003_user_settings.sql.
-- Safe to run again: every statement checks whether its object already exists.
-- Afterwards, open Data API in the Neon Console and click "Refresh schema cache",
-- otherwise the Data API may answer "Could not find the table 'public.user_words'".
-- Ids start with "u_" so they never clash with the built-in word ids.

create table if not exists public.user_words (
  user_id        text         not null default auth.user_id(),
  id             text         not null check (left(id, 2) = 'u_'),
  word           text         not null check (char_length(btrim(word)) between 1 and 60),
  part_of_speech text         not null check (
    part_of_speech in ('noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition')
  ),
  meaning        text         not null check (char_length(btrim(meaning)) between 1 and 300),
  examples       text[]       not null default '{}' check (cardinality(examples) <= 3),
  created_at     timestamptz  not null default now(),
  updated_at     timestamptz  not null default now(),
  primary key (user_id, id)
);

-- A user cannot add the same word twice, ignoring case.
create unique index if not exists user_words_user_word_key
  on public.user_words (user_id, lower(word));

-- Each user can only read and change their own rows.
alter table public.user_words enable row level security;

drop policy if exists "Users manage their own words" on public.user_words;
create policy "Users manage their own words"
  on public.user_words
  for all
  to authenticated
  using (user_id = auth.user_id())
  with check (user_id = auth.user_id());

-- Signed-in users (via the Data API) may use the table; RLS above limits them to their rows.
-- Signed-out users get no access.
grant select, insert, update, delete on public.user_words to authenticated;
revoke all on public.user_words from anonymous;

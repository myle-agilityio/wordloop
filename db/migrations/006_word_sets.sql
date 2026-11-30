-- WordLoop: each user's own word sets, their words, and which sets they are studying.
-- Run once in the Neon SQL Editor (runs as the database owner), after 005_user_words_ipa.sql.
-- Safe to run again: every statement checks whether its object already exists.
-- Afterwards, open Data API in the Neon Console and click "Refresh schema cache",
-- otherwise the Data API may not see the new tables and column.
-- Set ids start with "s_". Built-in sets (such as "common-1000") are not stored here.

create table if not exists public.user_word_sets (
  user_id     text         not null default auth.user_id(),
  id          text         not null check (left(id, 2) = 's_'),
  name        text         not null check (char_length(btrim(name)) between 1 and 60),
  description text         not null default '' check (char_length(description) <= 200),
  created_at  timestamptz  not null default now(),
  updated_at  timestamptz  not null default now(),
  primary key (user_id, id)
);

-- A user cannot have two sets with the same name, ignoring case.
create unique index if not exists user_word_sets_user_name_key
  on public.user_word_sets (user_id, lower(name));

-- A word can be in a set once. word_id is a built-in id or a user word id ("u_...").
create table if not exists public.user_word_set_items (
  user_id   text         not null default auth.user_id(),
  set_id    text         not null,
  word_id   text         not null,
  position  integer      not null default 0,
  added_at  timestamptz  not null default now(),
  primary key (user_id, set_id, word_id),
  foreign key (user_id, set_id)
    references public.user_word_sets (user_id, id) on delete cascade
);

-- Each user can only read and change their own rows.
alter table public.user_word_sets enable row level security;
alter table public.user_word_set_items enable row level security;

drop policy if exists "Users manage their own word sets" on public.user_word_sets;
create policy "Users manage their own word sets"
  on public.user_word_sets
  for all
  to authenticated
  using (user_id = auth.user_id())
  with check (user_id = auth.user_id());

drop policy if exists "Users manage their own word set items" on public.user_word_set_items;
create policy "Users manage their own word set items"
  on public.user_word_set_items
  for all
  to authenticated
  using (user_id = auth.user_id())
  with check (user_id = auth.user_id());

-- Signed-in users (via the Data API) may use the tables; RLS above limits them to their rows.
-- Signed-out users get no access.
grant select, insert, update, delete on public.user_word_sets to authenticated;
grant select, insert, update, delete on public.user_word_set_items to authenticated;
revoke all on public.user_word_sets from anonymous;
revoke all on public.user_word_set_items from anonymous;

-- Sets the user is studying. Existing users start with the built-in 1000-word set, so nothing changes for them.
alter table public.user_settings
  add column if not exists active_set_ids text[] not null default array['common-1000']::text[]
  check (cardinality(active_set_ids) <= 20);

-- WordLoop: review settings per word set instead of one set for the whole account.
-- Run once in the Neon SQL Editor (runs as the database owner), after 007_one_set_per_word.sql.
-- Safe to run again: the table and columns are only created when missing, and copied rows are skipped if present.
-- Afterwards, open Data API in the Neon Console and click "Refresh schema cache".
-- Set ids are "common-1000" for the built-in set, or "s_..." for a user's own set.

create table if not exists public.user_set_settings (
  user_id                    text         not null default auth.user_id(),
  set_id                     text         not null
    check (set_id = 'common-1000' or left(set_id, 2) = 's_'),
  new_words_per_day          integer      not null check (new_words_per_day between 0 and 100),
  hard_first_interval_days   integer      not null check (hard_first_interval_days between 1 and 36500),
  medium_first_interval_days integer      not null check (medium_first_interval_days between 1 and 36500),
  easy_first_interval_days   integer      not null check (easy_first_interval_days between 1 and 36500),
  medium_multiplier          numeric(4,2) not null check (medium_multiplier between 1 and 10),
  easy_multiplier            numeric(4,2) not null check (easy_multiplier between 1 and 10),
  max_interval_days          integer      not null check (max_interval_days between 1 and 36500),
  updated_at                 timestamptz  not null default now(),
  primary key (user_id, set_id),
  check (hard_first_interval_days <= medium_first_interval_days),
  check (medium_first_interval_days <= easy_first_interval_days),
  check (medium_multiplier <= easy_multiplier),
  check (easy_first_interval_days <= max_interval_days)
);

alter table public.user_set_settings enable row level security;

drop policy if exists "Users manage their own set settings" on public.user_set_settings;
create policy "Users manage their own set settings"
  on public.user_set_settings
  for all
  to authenticated
  using (user_id = auth.user_id())
  with check (user_id = auth.user_id());

grant select, insert, update, delete on public.user_set_settings to authenticated;
revoke all on public.user_set_settings from anonymous;

-- Copy each user's current settings to the built-in set and to each of their own sets.
-- Users with no saved settings keep the defaults, as before.
insert into public.user_set_settings (
  user_id, set_id, new_words_per_day, hard_first_interval_days, medium_first_interval_days,
  easy_first_interval_days, medium_multiplier, easy_multiplier, max_interval_days
)
select us.user_id, 'common-1000', us.new_words_per_day, us.hard_first_interval_days,
  us.medium_first_interval_days, us.easy_first_interval_days, us.medium_multiplier,
  us.easy_multiplier, us.max_interval_days
from public.user_settings us
on conflict do nothing;

insert into public.user_set_settings (
  user_id, set_id, new_words_per_day, hard_first_interval_days, medium_first_interval_days,
  easy_first_interval_days, medium_multiplier, easy_multiplier, max_interval_days
)
select s.user_id, s.id, us.new_words_per_day, us.hard_first_interval_days,
  us.medium_first_interval_days, us.easy_first_interval_days, us.medium_multiplier,
  us.easy_multiplier, us.max_interval_days
from public.user_word_sets s
join public.user_settings us on us.user_id = s.user_id
on conflict do nothing;

-- The old table public.user_settings is kept as a backup. The app no longer reads it, and
-- it can be dropped later. It is kept here so this file can run again without errors.

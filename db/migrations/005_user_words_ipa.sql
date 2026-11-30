-- WordLoop: optional IPA pronunciation for each user's own word.
-- Run once in the Neon SQL Editor (runs as the database owner), after 004_user_words.sql.
-- Safe to run again: the column is only added if it is missing.
-- Afterwards, open Data API in the Neon Console and click "Refresh schema cache",
-- otherwise the Data API may not see the new column.

alter table public.user_words
  add column if not exists ipa text not null default ''
  check (char_length(ipa) <= 40);

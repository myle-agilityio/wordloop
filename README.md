# WordLoop

WordLoop is a vocabulary learning app for the 1,000 most common English words. Each day you learn a few new words with flashcards. Words you've already learned come back for review at the right time, so they stay in your memory.

WordLoop follows the **spaced repetition** method, like the [Anki](https://apps.ankiweb.net/) app.

**Live app:** https://myle-wordloop.vercel.app/

**Overview page:** https://claude.ai/artifact/6YzmAi7DjrFC2gXKigYBVN

## How it works

### Flashcards

Each word has one flashcard with two sides:

| Side  | Content                             |
| ----- | ----------------------------------- |
| Front | The word                            |
| Back  | The meaning, with example sentences |

Look at the front, try to remember the meaning, then flip the card to check.

### Rating your memory

After flipping a card, rate how well you remembered the word:

- **Easy**: you knew it right away.
- **Medium**: you got it, but had to think.
- **Hard**: you struggled or didn't remember.

### Daily learning

- You learn **5 new words per day** by default; change it on the Settings page.
- Words you've learned come back for review. Your rating decides when (spaced repetition):
  - **Hard** words come back soon.
  - **Medium** words come back after a while.
  - **Easy** words come back much later.
- Each time you remember a word again, the gap before its next review grows.

## Word list

WordLoop includes **1,000 common English words**. Each word has a meaning, a US IPA transcription and example sentences.

The words and their order come from the [New General Service List (NGSL) 1.2](https://www.newgeneralservicelist.com) by Browne, C., Culligan, B., and Phillips, J., licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). WordLoop keeps the NGSL frequency order, leaves out words whose part of speech the app does not use (articles, determiners, conjunctions, modal verbs, numbers, interjections) and `accord`, which is almost only used in "according to", and adds its own meanings, examples and IPA. The first 60 words were picked before the NGSL was adopted and keep their place.

Because of this, the word list (`src/data/words.json`) is shared under the same **CC BY-SA 4.0** license. This license covers the word list only, not the app's code.

## Status

First working version: a web app you can use today. Done so far:

- **Accounts**: sign up and sign in with email and password. Progress is saved per account.
- **Study**: new words for the day (5 by default) plus the reviews that are due, rated Easy, Medium or Hard. **Again** sends a card to the end of the session without scheduling it. Each rating button shows when the word will come back. Keyboard shortcuts 1–4.
- **Home**: today's plan, stats, a study streak and a 7-day review forecast.
- **Words**: the full word list with each word's status, and a **Due today** filter.

Still to do:

- Decide whether to add translations next to the English definitions.

The choices made for this version are listed under [Choices made for this first version](#choices-made-for-this-first-version).

## Project structure

All WordLoop code lives in this `wordloop/` folder. The first version is a web app built with React, TypeScript, Vite, Tailwind CSS and lucide-react icons.

```
src/
├── api/         # Word list, sign-in and progress requests
├── app/         # App root
├── components/  # UI, grouped by feature (ui, layout, auth, flashcard, study, home, words, settings)
├── constants/   # Routes, ratings, default review settings and their limits
├── data/        # Word list (words.json), loaded as a hashed URL
├── hooks/       # React hooks (auth, words, daily plan, study session, shortcuts)
├── lib/         # Neon client and pure logic: review scheduler, daily plan, word status, settings validation
├── pages/       # One component per route
├── router/      # Route config
├── stores/      # Progress and settings state (zustand), saved to the database
├── types/       # Shared TypeScript types
└── utils/       # Date helpers
db/migrations/          # SQL to run once in the Neon SQL Editor
```

## Development

### First-time setup

1. Copy `.env.example` to `.env` and fill in the Neon Auth URL and Data API URL from the Neon console.
2. In the Neon console, open the SQL Editor and run [`db/migrations/001_user_progress.sql`](db/migrations/001_user_progress.sql). It creates the `user_progress` table and the rule that each user can only see their own rows. Then run [`db/migrations/002_study_days.sql`](db/migrations/002_study_days.sql), which adds the `study_days` table used for the streak, and [`db/migrations/003_user_settings.sql`](db/migrations/003_user_settings.sql), which adds the `user_settings` table for each user's review settings. Then run [`db/migrations/004_user_words.sql`](db/migrations/004_user_words.sql), which adds the `user_words` table for the words each user adds. Then run [`db/migrations/005_user_words_ipa.sql`](db/migrations/005_user_words_ipa.sql), which adds the optional IPA column to that table. Then run [`db/migrations/006_word_sets.sql`](db/migrations/006_word_sets.sql), which adds the tables for each user's word sets and the sets they are studying. Then run [`db/migrations/007_one_set_per_word.sql`](db/migrations/007_one_set_per_word.sql), which makes each word belong to one set and moves words without a set into "My words". Then run [`db/migrations/008_set_settings.sql`](db/migrations/008_set_settings.sql), which gives every set its own study settings, copied from the old account-wide settings.
3. In the Neon console, open **Data API** and click **Refresh schema cache**. Do this after every change to the database tables.

### Scripts

```sh
npm install
npm run dev          # start the app at http://localhost:5173
npm test             # unit tests
npm run lint         # ESLint
npm run format       # Prettier
npm run typecheck
npm run build
```

### Choices made for this first version

These answer the early open questions for now and are easy to change:

- **Platform**: web.
- **Review gaps**: each user sets them on the Settings page, like Anki's deck options. The defaults (`src/constants/srs.ts`): 5 new words a day; the first review comes after 1 day (Hard), 3 days (Medium) or 7 days (Easy); after that, Medium multiplies the gap by 1.5 and Easy by 2.5, up to 365 days. Hard resets it to its first interval. New settings apply from the next rating; words already scheduled keep their dates.
- **Meanings**: English definitions.
- **Accounts**: sign up and sign in with email and password through Neon Auth.
- **Progress and settings**: saved per account in the `user_progress`, `study_days` and `user_settings` tables, through the Neon Data API. Row-level security limits each user to their own rows. Progress saved on a device by the earlier version moves into the account at the first sign-in.
- **Word list**: all 1,000 words are in `src/data/words.json`; `src/data/words.test.ts` checks every entry.

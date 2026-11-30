import type { PartOfSpeech } from '@/types'

/** Parts of speech offered in the word form, in the order they are listed. */
export const PART_OF_SPEECH_OPTIONS: PartOfSpeech[] = [
  'noun',
  'verb',
  'adjective',
  'adverb',
  'pronoun',
  'preposition',
]

/** Limits for a user's own word. The database checks the same bounds. */
export const USER_WORD_LIMITS = {
  wordLength: 60,
  ipaLength: 40,
  meaningLength: 300,
  examples: 3,
  exampleLength: 300,
} as const

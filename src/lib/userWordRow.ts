import type { PartOfSpeech, UserWordInput, Word } from '@/types'

/** A row of the `user_words` table, as the Data API returns it. */
export interface UserWordRow {
  user_id: string
  id: string
  word: string
  ipa: string
  part_of_speech: PartOfSpeech
  meaning: string
  examples: string[]
}

export function rowToUserWord(row: UserWordRow): Word {
  return {
    id: row.id,
    source: 'user',
    word: row.word,
    ipa: row.ipa,
    partOfSpeech: row.part_of_speech,
    meaning: row.meaning,
    examples: row.examples,
  }
}

export function userWordToRow(userId: string, id: string, input: UserWordInput): UserWordRow {
  return {
    user_id: userId,
    id,
    word: input.word,
    ipa: input.ipa,
    part_of_speech: input.partOfSpeech,
    meaning: input.meaning,
    examples: input.examples,
  }
}

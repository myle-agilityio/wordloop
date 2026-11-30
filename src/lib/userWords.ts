import type { UserWordInput, Word } from '@/types'

const USER_WORD_ID_PREFIX = 'u_'

/** Makes an id for a user's own word. The prefix keeps it apart from built-in word ids. */
export function createUserWordId(): string {
  return `${USER_WORD_ID_PREFIX}${crypto.randomUUID()}`
}

/** Lists the built-in words first, then the user's own words. */
export function mergeWords(builtInWords: Word[], userWords: Word[]): Word[] {
  return [...builtInWords, ...userWords]
}

/** Trims the input and drops empty examples, ready to validate and save. */
export function normalizeUserWordInput(input: UserWordInput): UserWordInput {
  return {
    word: input.word.trim(),
    ipa: input.ipa.trim(),
    partOfSpeech: input.partOfSpeech,
    meaning: input.meaning.trim(),
    examples: input.examples.map((example) => example.trim()).filter(Boolean),
  }
}

import { USER_WORD_LIMITS } from '@/constants'
import type { UserWordInput, Word } from '@/types'

/** A form field on the word form, named after its field in UserWordInput. */
export type UserWordField = 'word' | 'ipa' | 'meaning' | 'examples'

export type UserWordErrors = Partial<Record<UserWordField, string>>

/**
 * Checks a normalized word. Empty when it can be saved.
 * `userWords` are the user's other words; `editingId` is the word being edited, if any.
 */
export function validateUserWord(
  input: UserWordInput,
  userWords: Word[],
  editingId?: string,
): UserWordErrors {
  const { wordLength, ipaLength, meaningLength, examples, exampleLength } = USER_WORD_LIMITS
  const errors: UserWordErrors = {}

  if (!input.word) errors.word = 'Enter the word.'
  else if (input.word.length > wordLength) errors.word = `Use at most ${wordLength} characters.`
  else if (
    userWords.some(
      (word) => word.id !== editingId && word.word.toLowerCase() === input.word.toLowerCase(),
    )
  ) {
    errors.word = 'You already added this word.'
  }

  if (input.ipa.length > ipaLength) errors.ipa = `Use at most ${ipaLength} characters.`
  else if (input.ipa && !/^\/.+\/$/.test(input.ipa)) {
    errors.ipa = 'Wrap the pronunciation in slashes, e.g. /taɪm/.'
  }

  if (!input.meaning) errors.meaning = 'Enter the meaning.'
  else if (input.meaning.length > meaningLength) {
    errors.meaning = `Use at most ${meaningLength} characters.`
  }

  if (input.examples.length > examples) errors.examples = `Use at most ${examples} examples.`
  else if (input.examples.some((example) => example.length > exampleLength)) {
    errors.examples = `Each example can be at most ${exampleLength} characters.`
  }

  return errors
}

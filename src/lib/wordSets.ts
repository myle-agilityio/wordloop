import { BUILT_IN_SETS, USER_SET_LIMITS } from '@/constants'
import type { UserWordSet, UserWordSetInput, Word } from '@/types'

const USER_SET_ID_PREFIX = 's_'

/** A field on the set form, named after its field in UserWordSetInput. */
export type UserWordSetField = 'name' | 'description'

export type UserWordSetErrors = Partial<Record<UserWordSetField, string>>

/** Makes an id for a user's own set. The prefix keeps it apart from built-in set ids. */
export function createUserWordSetId(): string {
  return `${USER_SET_ID_PREFIX}${crypto.randomUUID()}`
}

/** Word ids in a set: every built-in word for the built-in set, or the user's own list. */
export function wordIdsOfSet(setId: string, words: Word[], userSets: UserWordSet[]): string[] {
  if (BUILT_IN_SETS.some((set) => set.id === setId)) {
    return words.filter((word) => word.source !== 'user').map((word) => word.id)
  }
  return userSets.find((set) => set.id === setId)?.wordIds ?? []
}

/** Every word id the user can study right now: the words of each active set. */
export function activeWordIds(
  words: Word[],
  userSets: UserWordSet[],
  activeSetIds: string[],
): Set<string> {
  return new Set(activeSetIds.flatMap((setId) => wordIdsOfSet(setId, words, userSets)))
}

/** Trims the name and description before validating and saving. */
export function normalizeUserWordSetInput(input: UserWordSetInput): UserWordSetInput {
  return { name: input.name.trim(), description: input.description.trim() }
}

/** Checks a normalized set. Empty when it can be saved. `editingId` is the set being renamed, if any. */
export function validateUserWordSet(
  input: UserWordSetInput,
  userSets: UserWordSet[],
  editingId?: string,
): UserWordSetErrors {
  const { nameLength, descriptionLength } = USER_SET_LIMITS
  const errors: UserWordSetErrors = {}

  if (!input.name) errors.name = 'Enter a name for the set.'
  else if (input.name.length > nameLength) errors.name = `Use at most ${nameLength} characters.`
  else if (
    userSets.some(
      (set) => set.id !== editingId && set.name.toLowerCase() === input.name.toLowerCase(),
    )
  ) {
    errors.name = 'You already have a set with this name.'
  }

  if (input.description.length > descriptionLength) {
    errors.description = `Use at most ${descriptionLength} characters.`
  }

  return errors
}

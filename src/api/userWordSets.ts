import {
  createUserWordSetId,
  neon,
  rowsToUserWordSets,
  type UserWordSetItemRow,
  type UserWordSetRow,
  userWordSetToRow,
} from '@/lib'
import type { UserWordSet, UserWordSetInput } from '@/types'

const SETS_TABLE = 'user_word_sets'
const ITEMS_TABLE = 'user_word_set_items'
const WORDS_TABLE = 'user_words'
const PROGRESS_TABLE = 'user_progress'
const DUPLICATE_KEY = '23505'

/** Loads the signed-in user's own sets and the words in them. Row-level security returns only their rows. */
export async function fetchUserWordSets(): Promise<UserWordSet[]> {
  const [sets, items] = await Promise.all([
    neon.from(SETS_TABLE).select('*').order('created_at', { ascending: true }),
    neon.from(ITEMS_TABLE).select('*'),
  ])
  if (sets.error) throw new Error(`Could not load your sets: ${sets.error.message}`)
  if (items.error) throw new Error(`Could not load your sets: ${items.error.message}`)
  return rowsToUserWordSets(
    (sets.data ?? []) as UserWordSetRow[],
    (items.data ?? []) as UserWordSetItemRow[],
  )
}

/** Creates one of the user's sets and returns it, with no words yet. */
export async function createUserWordSet(
  userId: string,
  input: UserWordSetInput,
): Promise<UserWordSet> {
  const id = createUserWordSetId()
  const { error } = await neon.from(SETS_TABLE).insert(userWordSetToRow(userId, id, input))
  if (error) throw userWordSetSaveError(error)
  return { id, ...input, wordIds: [] }
}

/** Saves a new name and description for one of the user's sets. */
export async function updateUserWordSet(
  userId: string,
  id: string,
  input: UserWordSetInput,
): Promise<void> {
  const row = {
    ...userWordSetToRow(userId, id, input),
    updated_at: new Date().toISOString(),
  }
  const { error } = await neon.from(SETS_TABLE).update(row).eq('id', id)
  if (error) throw userWordSetSaveError(error)
}

/**
 * Deletes one of the user's sets together with its words, since a word can only live in a set.
 * Progress and set entries go first, so a retry still finds the words.
 */
export async function deleteUserWordSet(
  userId: string,
  id: string,
  wordIds: string[],
): Promise<void> {
  if (wordIds.length > 0) {
    const progress = await neon
      .from(PROGRESS_TABLE)
      .delete()
      .eq('user_id', userId)
      .in('word_id', wordIds)
    if (progress.error) throw new Error(`Could not delete the set: ${progress.error.message}`)

    const items = await neon.from(ITEMS_TABLE).delete().eq('user_id', userId).in('word_id', wordIds)
    if (items.error) throw new Error(`Could not delete the set: ${items.error.message}`)

    const words = await neon.from(WORDS_TABLE).delete().in('id', wordIds)
    if (words.error) throw new Error(`Could not delete the set: ${words.error.message}`)
  }

  const { error } = await neon.from(SETS_TABLE).delete().eq('id', id)
  if (error) throw new Error(`Could not delete the set: ${error.message}`)
}

function userWordSetSaveError(error: { code?: string; message: string }): Error {
  if (error.code === DUPLICATE_KEY) return new Error('You already have a set with this name.')
  return new Error(`Could not save the set: ${error.message}`)
}

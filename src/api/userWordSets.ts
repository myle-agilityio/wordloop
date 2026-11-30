import {
  createUserWordSetId,
  neon,
  rowsToUserWordSets,
  type UserWordSetItemRow,
  type UserWordSetRow,
  userWordSetItemToRow,
  userWordSetToRow,
} from '@/lib'
import type { UserWordSet, UserWordSetInput } from '@/types'

const SETS_TABLE = 'user_word_sets'
const ITEMS_TABLE = 'user_word_set_items'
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

/** Deletes one of the user's sets. Its word entries are removed with it. */
export async function deleteUserWordSet(id: string): Promise<void> {
  const { error } = await neon.from(SETS_TABLE).delete().eq('id', id)
  if (error) throw new Error(`Could not delete the set: ${error.message}`)
}

export async function addWordToSet(userId: string, setId: string, wordId: string): Promise<void> {
  const row = userWordSetItemToRow(userId, setId, wordId)
  const { error } = await neon.from(ITEMS_TABLE).insert(row)
  if (error) {
    if (error.code === DUPLICATE_KEY) throw new Error('That word is already in this set.')
    throw new Error(`Could not add the word: ${error.message}`)
  }
}

export async function removeWordFromSet(
  userId: string,
  setId: string,
  wordId: string,
): Promise<void> {
  const { error } = await neon
    .from(ITEMS_TABLE)
    .delete()
    .eq('user_id', userId)
    .eq('set_id', setId)
    .eq('word_id', wordId)
  if (error) throw new Error(`Could not remove the word: ${error.message}`)
}

function userWordSetSaveError(error: { code?: string; message: string }): Error {
  if (error.code === DUPLICATE_KEY) return new Error('You already have a set with this name.')
  return new Error(`Could not save the set: ${error.message}`)
}

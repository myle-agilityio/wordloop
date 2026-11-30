import {
  createUserWordId,
  neon,
  rowToUserWord,
  type UserWordRow,
  userWordSetItemToRow,
  userWordToRow,
} from '@/lib'
import type { UserWordInput, Word } from '@/types'

const TABLE = 'user_words'
const PROGRESS_TABLE = 'user_progress'
const SET_ITEMS_TABLE = 'user_word_set_items'

/** Loads the signed-in user's own words, oldest first. Row-level security returns only their rows. */
export async function fetchUserWords(): Promise<Word[]> {
  const { data, error } = await neon
    .from(TABLE)
    .select('*')
    .order('created_at', { ascending: true })
  if (error) throw new Error(`Could not load your words: ${error.message}`)
  return ((data ?? []) as UserWordRow[]).map(rowToUserWord)
}

/** Saves a new word in one of the user's sets and returns it with its new id. */
export async function createUserWord(
  userId: string,
  setId: string,
  input: UserWordInput,
): Promise<Word> {
  const id = createUserWordId()
  const { data, error } = await neon
    .from(TABLE)
    .insert(userWordToRow(userId, id, input))
    .select()
    .single()
  if (error) throw new Error(`Could not save the word: ${error.message}`)

  const link = await neon.from(SET_ITEMS_TABLE).insert(userWordSetItemToRow(userId, setId, id))
  if (link.error) {
    // A word must always be in a set, so remove the word again.
    await neon.from(TABLE).delete().eq('id', id)
    throw new Error(`Could not add the word to the set: ${link.error.message}`)
  }
  return rowToUserWord(data as UserWordRow)
}

/** Saves changes to one of the user's words. */
export async function updateUserWord(
  userId: string,
  id: string,
  input: UserWordInput,
): Promise<Word> {
  const row = { ...userWordToRow(userId, id, input), updated_at: new Date().toISOString() }
  const { data, error } = await neon.from(TABLE).update(row).eq('id', id).select().single()
  if (error) throw new Error(`Could not save the word: ${error.message}`)
  return rowToUserWord(data as UserWordRow)
}

/** Deletes one of the user's words, with its progress and set entry. Those go first, so a retry still finds the word. */
export async function deleteUserWord(userId: string, id: string): Promise<void> {
  const progress = await neon.from(PROGRESS_TABLE).delete().eq('user_id', userId).eq('word_id', id)
  if (progress.error) throw new Error(`Could not delete the word: ${progress.error.message}`)

  const setItems = await neon.from(SET_ITEMS_TABLE).delete().eq('user_id', userId).eq('word_id', id)
  if (setItems.error) throw new Error(`Could not delete the word: ${setItems.error.message}`)

  const { error } = await neon.from(TABLE).delete().eq('id', id)
  if (error) throw new Error(`Could not delete the word: ${error.message}`)
}

import { createUserWordId, neon, rowToUserWord, type UserWordRow, userWordToRow } from '@/lib'
import type { UserWordInput, Word } from '@/types'

const TABLE = 'user_words'
const PROGRESS_TABLE = 'user_progress'
const SET_ITEMS_TABLE = 'user_word_set_items'
const DUPLICATE_KEY = '23505'

/** Loads the signed-in user's own words, oldest first. Row-level security returns only their rows. */
export async function fetchUserWords(): Promise<Word[]> {
  const { data, error } = await neon
    .from(TABLE)
    .select('*')
    .order('created_at', { ascending: true })
  if (error) throw new Error(`Could not load your words: ${error.message}`)
  return ((data ?? []) as UserWordRow[]).map(rowToUserWord)
}

/** Saves a new word for the user and returns it with its new id. */
export async function createUserWord(userId: string, input: UserWordInput): Promise<Word> {
  const row = userWordToRow(userId, createUserWordId(), input)
  const { data, error } = await neon.from(TABLE).insert(row).select().single()
  if (error) throw userWordSaveError(error)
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
  if (error) throw userWordSaveError(error)
  return rowToUserWord(data as UserWordRow)
}

/** Deletes one of the user's words, with its progress and set entries. Those go first, so a retry still finds the word. */
export async function deleteUserWord(userId: string, id: string): Promise<void> {
  const progress = await neon.from(PROGRESS_TABLE).delete().eq('user_id', userId).eq('word_id', id)
  if (progress.error) throw new Error(`Could not delete the word: ${progress.error.message}`)

  const setItems = await neon.from(SET_ITEMS_TABLE).delete().eq('user_id', userId).eq('word_id', id)
  if (setItems.error) throw new Error(`Could not delete the word: ${setItems.error.message}`)

  const { error } = await neon.from(TABLE).delete().eq('id', id)
  if (error) throw new Error(`Could not delete the word: ${error.message}`)
}

function userWordSaveError(error: { code?: string; message: string }): Error {
  if (error.code === DUPLICATE_KEY) return new Error('You already added this word.')
  return new Error(`Could not save the word: ${error.message}`)
}

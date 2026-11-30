import type { UserWordSet, UserWordSetInput } from '@/types'

/** A row of the `user_word_sets` table, as the Data API returns it. */
export interface UserWordSetRow {
  user_id: string
  id: string
  name: string
  description: string
}

/** A row of the `user_word_set_items` table, as the Data API returns it. */
export interface UserWordSetItemRow {
  user_id: string
  set_id: string
  word_id: string
  added_at: string
}

/** Builds the user's sets from their set rows and item rows. Items keep the order they were added. */
export function rowsToUserWordSets(
  setRows: UserWordSetRow[],
  itemRows: UserWordSetItemRow[],
): UserWordSet[] {
  const wordIdsBySet = new Map<string, string[]>()
  const byAddedAt = [...itemRows].sort((a, b) => a.added_at.localeCompare(b.added_at))
  for (const item of byAddedAt) {
    const list = wordIdsBySet.get(item.set_id) ?? []
    list.push(item.word_id)
    wordIdsBySet.set(item.set_id, list)
  }

  return setRows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    wordIds: wordIdsBySet.get(row.id) ?? [],
  }))
}

export function userWordSetToRow(
  userId: string,
  id: string,
  input: UserWordSetInput,
): UserWordSetRow {
  return { user_id: userId, id, name: input.name, description: input.description }
}

export function userWordSetItemToRow(
  userId: string,
  setId: string,
  wordId: string,
): UserWordSetItemRow {
  return { user_id: userId, set_id: setId, word_id: wordId, added_at: new Date().toISOString() }
}

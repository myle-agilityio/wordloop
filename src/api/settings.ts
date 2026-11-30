import { neon, rowToSettings, settingsToRow, type UserSetSettingsRow } from '@/lib'
import type { StudySettings } from '@/types'

const TABLE = 'user_set_settings'

/** Loads the signed-in user's settings for every set they have saved, keyed by set id. */
export async function fetchSetSettings(): Promise<Record<string, StudySettings>> {
  const { data, error } = await neon.from(TABLE).select('*')
  if (error) throw new Error(`Could not load your settings: ${error.message}`)
  // Row-level security returns only the user's own rows.
  const rows = (data ?? []) as UserSetSettingsRow[]
  return Object.fromEntries(rows.map((row) => [row.set_id, rowToSettings(row)]))
}

/** Saves the settings for one set. */
export async function saveSetSettings(
  userId: string,
  setId: string,
  settings: StudySettings,
): Promise<void> {
  const row = { ...settingsToRow(userId, setId, settings), updated_at: new Date().toISOString() }
  const { error } = await neon.from(TABLE).upsert(row, { onConflict: 'user_id,set_id' })
  if (error) throw new Error(`Could not save your settings: ${error.message}`)
}

/** Removes the settings of a set that was deleted. */
export async function deleteSetSettings(userId: string, setId: string): Promise<void> {
  const { error } = await neon.from(TABLE).delete().eq('user_id', userId).eq('set_id', setId)
  if (error) throw new Error(`Could not remove the set settings: ${error.message}`)
}

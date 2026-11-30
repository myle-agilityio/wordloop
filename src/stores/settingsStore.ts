import { create } from 'zustand'

import { fetchSetSettings, saveSetSettings } from '@/api'
import { DEFAULT_SETTINGS } from '@/constants'
import type { StudySettings } from '@/types'

import type { LoadStatus } from './progressStore'

interface SettingsState {
  /** The user whose settings are loaded. */
  userId: string | null
  /** Each set's settings, keyed by set id. A set missing here uses the defaults. */
  bySet: Record<string, StudySettings>
  status: LoadStatus
  loadError: string | null

  loadForUser: (userId: string) => Promise<void>
  /** Saves one set's settings, then uses them. Throws if the save fails. */
  save: (setId: string, settings: StudySettings) => Promise<void>
  /** Drops a deleted set's settings, locally. */
  forgetSet: (setId: string) => void
  clear: () => void
}

const initialState = {
  userId: null,
  bySet: {} as Record<string, StudySettings>,
  status: 'idle' as LoadStatus,
  loadError: null,
}

const errorMessage = (error: unknown) => (error instanceof Error ? error.message : String(error))

/** The settings a set is studied with: its own, or the defaults if it has none yet. */
export const getSetSettings = (setId: string): StudySettings =>
  useSettingsStore.getState().bySet[setId] ?? DEFAULT_SETTINGS

/** The signed-in user's review settings, one set of settings per word set, saved in the database. */
export const useSettingsStore = create<SettingsState>()((set, get) => ({
  ...initialState,

  loadForUser: async (userId) => {
    const { userId: loadedUserId, status } = get()
    if (loadedUserId === userId && (status === 'loading' || status === 'ready')) return

    set({ ...initialState, userId, status: 'loading' })
    try {
      const bySet = await fetchSetSettings()
      if (get().userId === userId) set({ bySet, status: 'ready' })
    } catch (error) {
      if (get().userId === userId) set({ status: 'error', loadError: errorMessage(error) })
    }
  },

  save: async (setId, settings) => {
    const { userId } = get()
    if (!userId) return

    await saveSetSettings(userId, setId, settings)
    if (get().userId === userId) set({ bySet: { ...get().bySet, [setId]: settings } })
  },

  forgetSet: (setId) => {
    const remaining = { ...get().bySet }
    delete remaining[setId]
    set({ bySet: remaining })
  },

  clear: () => set(initialState),
}))

import { create } from 'zustand'

import {
  addWordToSet,
  createUserWordSet,
  deleteUserWordSet,
  fetchUserWordSets,
  removeWordFromSet,
  updateUserWordSet,
} from '@/api'
import type { UserWordSet, UserWordSetInput } from '@/types'

import type { LoadStatus } from './progressStore'
import { useSettingsStore } from './settingsStore'

interface UserSetsState {
  /** The user whose sets are loaded. */
  userId: string | null
  /** The user's own sets, oldest first. */
  sets: UserWordSet[]
  status: LoadStatus
  loadError: string | null

  loadForUser: (userId: string) => Promise<void>
  /** Creates a set. Throws if the save fails. */
  create: (input: UserWordSetInput) => Promise<void>
  /** Renames a set or changes its description. Throws if the save fails. */
  update: (id: string, input: UserWordSetInput) => Promise<void>
  /** Deletes a set and stops studying it. Throws if the delete fails. */
  remove: (id: string) => Promise<void>
  addWord: (setId: string, wordId: string) => Promise<void>
  removeWord: (setId: string, wordId: string) => Promise<void>
  /** Drops a deleted word from every set, locally. */
  forgetWord: (wordId: string) => void
  clear: () => void
}

const initialState = {
  userId: null,
  sets: [] as UserWordSet[],
  status: 'idle' as LoadStatus,
  loadError: null,
}

const errorMessage = (error: unknown) => (error instanceof Error ? error.message : String(error))

/** Maps one set in the list, leaving the others as they are. */
const updateSet = (sets: UserWordSet[], id: string, change: (set: UserWordSet) => UserWordSet) =>
  sets.map((set) => (set.id === id ? change(set) : set))

/** The user's own word sets, saved in the database. */
export const useUserSetsStore = create<UserSetsState>()((set, get) => ({
  ...initialState,

  loadForUser: async (userId) => {
    const { userId: loadedUserId, status } = get()
    if (loadedUserId === userId && (status === 'loading' || status === 'ready')) return

    set({ ...initialState, userId, status: 'loading' })
    try {
      const sets = await fetchUserWordSets()
      if (get().userId === userId) set({ sets, status: 'ready' })
    } catch (error) {
      if (get().userId === userId) set({ status: 'error', loadError: errorMessage(error) })
    }
  },

  create: async (input) => {
    const { userId } = get()
    if (!userId) return

    const created = await createUserWordSet(userId, input)
    if (get().userId === userId) set({ sets: [...get().sets, created] })
  },

  update: async (id, input) => {
    const { userId } = get()
    if (!userId) return

    await updateUserWordSet(userId, id, input)
    if (get().userId === userId) {
      set({ sets: updateSet(get().sets, id, (existing) => ({ ...existing, ...input })) })
    }
  },

  remove: async (id) => {
    const { userId } = get()
    if (!userId) return

    await deleteUserWordSet(id)
    if (get().userId !== userId) return
    set({ sets: get().sets.filter((existing) => existing.id !== id) })

    // A deleted set can't be studied, so stop studying it too.
    const settings = useSettingsStore.getState()
    if (settings.settings.activeSetIds.includes(id)) {
      await settings.save({
        ...settings.settings,
        activeSetIds: settings.settings.activeSetIds.filter((setId) => setId !== id),
      })
    }
  },

  addWord: async (setId, wordId) => {
    const { userId } = get()
    if (!userId) return

    await addWordToSet(userId, setId, wordId)
    if (get().userId === userId) {
      set({
        sets: updateSet(get().sets, setId, (existing) => ({
          ...existing,
          wordIds: [...existing.wordIds, wordId],
        })),
      })
    }
  },

  removeWord: async (setId, wordId) => {
    const { userId } = get()
    if (!userId) return

    await removeWordFromSet(userId, setId, wordId)
    if (get().userId === userId) {
      set({
        sets: updateSet(get().sets, setId, (existing) => ({
          ...existing,
          wordIds: existing.wordIds.filter((id) => id !== wordId),
        })),
      })
    }
  },

  forgetWord: (wordId) => {
    set({
      sets: get().sets.map((existing) => ({
        ...existing,
        wordIds: existing.wordIds.filter((id) => id !== wordId),
      })),
    })
  },

  clear: () => set(initialState),
}))

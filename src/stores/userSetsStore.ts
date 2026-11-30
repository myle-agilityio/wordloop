import { create } from 'zustand'

import { createUserWordSet, deleteUserWordSet, fetchUserWordSets, updateUserWordSet } from '@/api'
import type { UserWordSet, UserWordSetInput } from '@/types'

import { useProgressStore, type LoadStatus } from './progressStore'
import { useSettingsStore } from './settingsStore'
import { useUserWordsStore } from './userWordsStore'

interface UserSetsState {
  /** The user whose sets are loaded. */
  userId: string | null
  /** The user's own sets, oldest first. Each word is in exactly one set. */
  sets: UserWordSet[]
  status: LoadStatus
  loadError: string | null

  loadForUser: (userId: string) => Promise<void>
  /** Creates a set. Throws if the save fails. */
  create: (input: UserWordSetInput) => Promise<void>
  /** Renames a set or changes its description. Throws if the save fails. */
  update: (id: string, input: UserWordSetInput) => Promise<void>
  /** Deletes a set, its words and their progress, and stops studying it. Throws if the delete fails. */
  remove: (id: string) => Promise<void>
  /** Records a word that was just saved in a set. Used after the word is created. */
  attachWord: (setId: string, wordId: string) => void
  /** Drops a deleted word from its set, locally. */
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
    const { userId, sets } = get()
    if (!userId) return

    const wordIds = sets.find((existing) => existing.id === id)?.wordIds ?? []
    await deleteUserWordSet(userId, id, wordIds)
    if (get().userId !== userId) return

    set({ sets: get().sets.filter((existing) => existing.id !== id) })
    useUserWordsStore.setState((state) => ({
      words: state.words.filter((word) => !wordIds.includes(word.id)),
    }))
    for (const wordId of wordIds) useProgressStore.getState().forgetWord(wordId)

    // A deleted set can't be studied, so stop studying it too.
    const settings = useSettingsStore.getState()
    if (settings.settings.activeSetIds.includes(id)) {
      await settings.save({
        ...settings.settings,
        activeSetIds: settings.settings.activeSetIds.filter((setId) => setId !== id),
      })
    }
  },

  attachWord: (setId, wordId) => {
    set({
      sets: updateSet(get().sets, setId, (existing) => ({
        ...existing,
        wordIds: [...existing.wordIds, wordId],
      })),
    })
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

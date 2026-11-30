import { create } from 'zustand'

import { createUserWord, deleteUserWord, fetchUserWords, updateUserWord } from '@/api'
import type { UserWordInput, Word } from '@/types'

import { useProgressStore, type LoadStatus } from './progressStore'
import { useUserSetsStore } from './userSetsStore'

interface UserWordsState {
  /** The user whose words are loaded. */
  userId: string | null
  /** The user's own words, oldest first. */
  words: Word[]
  status: LoadStatus
  loadError: string | null

  loadForUser: (userId: string) => Promise<void>
  /** Saves a new word in a set, then adds it to the list. Throws if the save fails. */
  add: (setId: string, input: UserWordInput) => Promise<void>
  /** Saves changes to a word, then updates the list. Throws if the save fails. */
  update: (id: string, input: UserWordInput) => Promise<void>
  /** Deletes a word, its progress and its set entry. Throws if the delete fails. */
  remove: (id: string) => Promise<void>
  clear: () => void
}

const initialState = {
  userId: null,
  words: [] as Word[],
  status: 'idle' as LoadStatus,
  loadError: null,
}

const errorMessage = (error: unknown) => (error instanceof Error ? error.message : String(error))

/** The signed-in user's own words, saved in the database. */
export const useUserWordsStore = create<UserWordsState>()((set, get) => ({
  ...initialState,

  loadForUser: async (userId) => {
    const { userId: loadedUserId, status } = get()
    if (loadedUserId === userId && (status === 'loading' || status === 'ready')) return

    set({ ...initialState, userId, status: 'loading' })
    try {
      const words = await fetchUserWords()
      if (get().userId === userId) set({ words, status: 'ready' })
    } catch (error) {
      if (get().userId === userId) set({ status: 'error', loadError: errorMessage(error) })
    }
  },

  add: async (setId, input) => {
    const { userId } = get()
    if (!userId) return

    const word = await createUserWord(userId, setId, input)
    if (get().userId === userId) {
      set({ words: [...get().words, word] })
      useUserSetsStore.getState().attachWord(setId, word.id)
    }
  },

  update: async (id, input) => {
    const { userId } = get()
    if (!userId) return

    const word = await updateUserWord(userId, id, input)
    if (get().userId === userId) {
      set({ words: get().words.map((existing) => (existing.id === id ? word : existing)) })
    }
  },

  remove: async (id) => {
    const { userId } = get()
    if (!userId) return

    await deleteUserWord(userId, id)
    if (get().userId === userId) set({ words: get().words.filter((word) => word.id !== id) })
    useProgressStore.getState().forgetWord(id)
    useUserSetsStore.getState().forgetWord(id)
  },

  clear: () => set(initialState),
}))

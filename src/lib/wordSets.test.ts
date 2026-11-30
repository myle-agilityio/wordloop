import { describe, expect, it } from 'vitest'

import { COMMON_SET_ID } from '@/constants'
import type { UserWordSet, Word } from '@/types'

import {
  activeWordIds,
  createUserWordSetId,
  normalizeUserWordSetInput,
  validateUserWordSet,
  wordIdsOfSet,
} from './wordSets'

const builtIn = (id: string): Word => ({
  id,
  rank: 1,
  word: id,
  ipa: '',
  partOfSpeech: 'noun',
  meaning: '',
  examples: [],
})

const own = (id: string): Word => ({ ...builtIn(id), source: 'user' })

const words = [builtIn('time'), builtIn('person'), own('u_1'), own('u_2')]

const userSets: UserWordSet[] = [
  { id: 's_1', name: 'Work', description: '', wordIds: ['u_1', 'time'] },
  { id: 's_2', name: 'Travel', description: '', wordIds: ['u_2'] },
]

describe('createUserWordSetId', () => {
  it('starts with the set prefix and is unique', () => {
    expect(createUserWordSetId()).toMatch(/^s_[0-9a-f-]{36}$/)
    expect(createUserWordSetId()).not.toBe(createUserWordSetId())
  })
})

describe('wordIdsOfSet', () => {
  it('is every built-in word for the built-in set', () => {
    expect(wordIdsOfSet(COMMON_SET_ID, words, userSets)).toEqual(['time', 'person'])
  })

  it("is the user's own list for a user set", () => {
    expect(wordIdsOfSet('s_1', words, userSets)).toEqual(['u_1', 'time'])
  })

  it('is empty for an unknown set', () => {
    expect(wordIdsOfSet('s_missing', words, userSets)).toEqual([])
  })
})

describe('activeWordIds', () => {
  it('combines the words of every active set, without repeats', () => {
    const active = activeWordIds(words, userSets, [COMMON_SET_ID, 's_1'])

    expect([...active].sort()).toEqual(['person', 'time', 'u_1'])
  })

  it('is empty when no set is active', () => {
    expect(activeWordIds(words, userSets, []).size).toBe(0)
  })
})

describe('validateUserWordSet', () => {
  it('accepts a new name', () => {
    expect(validateUserWordSet({ name: 'Exam', description: '' }, userSets)).toEqual({})
  })

  it('rejects a name the user already uses, ignoring case', () => {
    expect(validateUserWordSet({ name: 'work', description: '' }, userSets).name).toBe(
      'You already have a set with this name.',
    )
  })

  it('does not treat the set being renamed as a duplicate of itself', () => {
    expect(validateUserWordSet({ name: 'Work', description: '' }, userSets, 's_1')).toEqual({})
  })

  it('requires a name and limits its length', () => {
    expect(validateUserWordSet({ name: '', description: '' }, []).name).toBeDefined()
    expect(validateUserWordSet({ name: 'x'.repeat(61), description: '' }, []).name).toBeDefined()
  })
})

describe('normalizeUserWordSetInput', () => {
  it('trims the name and description', () => {
    expect(normalizeUserWordSetInput({ name: ' Exam ', description: ' For June ' })).toEqual({
      name: 'Exam',
      description: 'For June',
    })
  })
})

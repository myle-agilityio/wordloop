import { describe, expect, it } from 'vitest'

import type { Word } from '@/types'

import { createUserWordId, mergeWords, normalizeUserWordInput } from './userWords'

const builtIn: Word = {
  id: 'time',
  rank: 1,
  word: 'time',
  ipa: '/taɪm/',
  partOfSpeech: 'noun',
  meaning: 'A moment.',
  examples: [],
}

const own: Word = {
  id: 'u_1',
  source: 'user',
  word: 'resilient',
  ipa: '',
  partOfSpeech: 'adjective',
  meaning: 'Able to recover quickly.',
  examples: [],
}

describe('createUserWordId', () => {
  it('starts with the user word prefix so it never matches a built-in id', () => {
    expect(createUserWordId()).toMatch(/^u_[0-9a-f-]{36}$/)
  })

  it('gives every new word a different id', () => {
    expect(createUserWordId()).not.toBe(createUserWordId())
  })
})

describe('mergeWords', () => {
  it('lists built-in words first, then the user words', () => {
    expect(mergeWords([builtIn], [own]).map((word) => word.id)).toEqual(['time', 'u_1'])
  })

  it('keeps both lists as they are', () => {
    expect(mergeWords([], [own])).toEqual([own])
    expect(mergeWords([builtIn], [])).toEqual([builtIn])
  })
})

describe('normalizeUserWordInput', () => {
  it('trims the text and drops empty examples', () => {
    expect(
      normalizeUserWordInput({
        word: '  resilient ',
        ipa: ' /rɪˈzɪliənt/ ',
        partOfSpeech: 'adjective',
        meaning: ' Able to recover. ',
        examples: ['  She is resilient. ', '', '   '],
      }),
    ).toEqual({
      word: 'resilient',
      ipa: '/rɪˈzɪliənt/',
      partOfSpeech: 'adjective',
      meaning: 'Able to recover.',
      examples: ['She is resilient.'],
    })
  })
})

import { describe, expect, it } from 'vitest'

import type { UserWordInput } from '@/types'

import { validateUserWord } from './userWordValidation'

const valid: UserWordInput = {
  word: 'resilient',
  ipa: '',
  partOfSpeech: 'adjective',
  meaning: 'Able to recover quickly.',
  examples: ['She is resilient.'],
}

describe('validateUserWord', () => {
  it('accepts a complete word', () => {
    expect(validateUserWord(valid)).toEqual({})
  })

  it('requires a word and a meaning', () => {
    const errors = validateUserWord({ ...valid, word: '', meaning: '' })

    expect(errors.word).toBeDefined()
    expect(errors.meaning).toBeDefined()
  })

  it('allows the same word text again, since it can sit in another set', () => {
    expect(validateUserWord({ ...valid, word: 'gather' })).toEqual({})
  })

  it('allows at most 3 examples', () => {
    expect(validateUserWord({ ...valid, examples: ['a', 'b', 'c', 'd'] }).examples).toBeDefined()
  })

  it('accepts an IPA in slashes, or no IPA at all', () => {
    expect(validateUserWord({ ...valid, ipa: '/taɪm/' }).ipa).toBeUndefined()
    expect(validateUserWord({ ...valid, ipa: '' }).ipa).toBeUndefined()
  })

  it('requires the IPA to be wrapped in slashes', () => {
    expect(validateUserWord({ ...valid, ipa: 'taɪm' }).ipa).toBeDefined()
  })

  it('limits the length of the word, meaning and examples', () => {
    expect(validateUserWord({ ...valid, word: 'x'.repeat(61) }).word).toBeDefined()
    expect(validateUserWord({ ...valid, meaning: 'x'.repeat(301) }).meaning).toBeDefined()
    expect(validateUserWord({ ...valid, examples: ['x'.repeat(301)] }).examples).toBeDefined()
  })
})

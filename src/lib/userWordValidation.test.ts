import { describe, expect, it } from 'vitest'

import type { UserWordInput, Word } from '@/types'

import { validateUserWord } from './userWordValidation'

const valid: UserWordInput = {
  word: 'resilient',
  ipa: '',
  partOfSpeech: 'adjective',
  meaning: 'Able to recover quickly.',
  examples: ['She is resilient.'],
}

const existing: Word = {
  id: 'u_1',
  source: 'user',
  word: 'Gather',
  ipa: '',
  partOfSpeech: 'verb',
  meaning: 'To collect.',
  examples: [],
}

describe('validateUserWord', () => {
  it('accepts a complete word', () => {
    expect(validateUserWord(valid, [existing])).toEqual({})
  })

  it('requires a word and a meaning', () => {
    const errors = validateUserWord({ ...valid, word: '', meaning: '' }, [])

    expect(errors.word).toBeDefined()
    expect(errors.meaning).toBeDefined()
  })

  it('rejects a word the user already added, ignoring case', () => {
    expect(validateUserWord({ ...valid, word: 'gather' }, [existing]).word).toBe(
      'You already added this word.',
    )
  })

  it('does not treat the word being edited as a duplicate of itself', () => {
    expect(validateUserWord({ ...valid, word: 'gather' }, [existing], 'u_1')).toEqual({})
  })

  it('allows at most 3 examples', () => {
    const errors = validateUserWord({ ...valid, examples: ['a', 'b', 'c', 'd'] }, [])

    expect(errors.examples).toBeDefined()
  })

  it('accepts an IPA in slashes, or no IPA at all', () => {
    expect(validateUserWord({ ...valid, ipa: '/taɪm/' }, []).ipa).toBeUndefined()
    expect(validateUserWord({ ...valid, ipa: '' }, []).ipa).toBeUndefined()
  })

  it('requires the IPA to be wrapped in slashes', () => {
    expect(validateUserWord({ ...valid, ipa: 'taɪm' }, []).ipa).toBeDefined()
  })

  it('limits the length of the word, meaning and examples', () => {
    expect(validateUserWord({ ...valid, word: 'x'.repeat(61) }, []).word).toBeDefined()
    expect(validateUserWord({ ...valid, meaning: 'x'.repeat(301) }, []).meaning).toBeDefined()
    expect(validateUserWord({ ...valid, examples: ['x'.repeat(301)] }, []).examples).toBeDefined()
  })
})

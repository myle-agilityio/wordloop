import { describe, expect, it } from 'vitest'

import type { UserWordInput } from '@/types'

import { rowToUserWord, userWordToRow } from './userWordRow'

const input: UserWordInput = {
  word: 'resilient',
  ipa: '/rɪˈzɪliənt/',
  partOfSpeech: 'adjective',
  meaning: 'Able to recover quickly.',
  examples: ['She is resilient.'],
}

describe('user word rows', () => {
  it('round-trips a word through a database row', () => {
    const row = userWordToRow('user-1', 'u_1', input)

    expect(row).toEqual({
      user_id: 'user-1',
      id: 'u_1',
      word: 'resilient',
      ipa: '/rɪˈzɪliənt/',
      part_of_speech: 'adjective',
      meaning: 'Able to recover quickly.',
      examples: ['She is resilient.'],
    })
    expect(rowToUserWord(row)).toEqual({
      id: 'u_1',
      source: 'user',
      word: 'resilient',
      ipa: '/rɪˈzɪliənt/',
      partOfSpeech: 'adjective',
      meaning: 'Able to recover quickly.',
      examples: ['She is resilient.'],
    })
  })
})

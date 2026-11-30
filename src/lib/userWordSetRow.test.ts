import { describe, expect, it } from 'vitest'

import { rowsToUserWordSets, userWordSetItemToRow, userWordSetToRow } from './userWordSetRow'

describe('user word set rows', () => {
  it('round-trips a set through a database row', () => {
    const row = userWordSetToRow('user-1', 's_1', { name: 'Work', description: 'Office words' })

    expect(row).toEqual({
      user_id: 'user-1',
      id: 's_1',
      name: 'Work',
      description: 'Office words',
    })
  })

  it('builds each set with its words in the order they were added', () => {
    const sets = rowsToUserWordSets(
      [
        { user_id: 'user-1', id: 's_1', name: 'Work', description: '' },
        { user_id: 'user-1', id: 's_2', name: 'Travel', description: '' },
      ],
      [
        { user_id: 'user-1', set_id: 's_1', word_id: 'time', added_at: '2026-11-02T10:00:00Z' },
        { user_id: 'user-1', set_id: 's_1', word_id: 'u_1', added_at: '2026-11-01T10:00:00Z' },
        { user_id: 'user-1', set_id: 's_2', word_id: 'person', added_at: '2026-11-03T10:00:00Z' },
      ],
    )

    expect(sets).toEqual([
      { id: 's_1', name: 'Work', description: '', wordIds: ['u_1', 'time'] },
      { id: 's_2', name: 'Travel', description: '', wordIds: ['person'] },
    ])
  })

  it('gives a set with no words an empty list', () => {
    const [set] = rowsToUserWordSets(
      [{ user_id: 'user-1', id: 's_1', name: 'Empty', description: '' }],
      [],
    )

    expect(set.wordIds).toEqual([])
  })

  it('builds an item row for a word in a set', () => {
    const row = userWordSetItemToRow('user-1', 's_1', 'time')

    expect(row).toMatchObject({ user_id: 'user-1', set_id: 's_1', word_id: 'time' })
  })
})

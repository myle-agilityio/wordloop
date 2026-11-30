/** Id of the built-in set of the 1,000 most common words. */
export const COMMON_SET_ID = 'common-1000'

/** A set of words that ships with WordLoop. Its words are the built-in word list. */
export interface BuiltInSet {
  id: string
  name: string
  description: string
}

export const BUILT_IN_SETS: BuiltInSet[] = [
  {
    id: COMMON_SET_ID,
    name: 'Most common 1,000 words',
    description: 'The 1,000 most common English words, from the NGSL.',
  },
]

/** Limits for a user's own set. The database checks the same bounds. */
export const USER_SET_LIMITS = {
  nameLength: 60,
  descriptionLength: 200,
} as const

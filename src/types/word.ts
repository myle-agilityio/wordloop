export type PartOfSpeech = 'noun' | 'verb' | 'adjective' | 'adverb' | 'pronoun' | 'preposition'

export type WordSource = 'builtin' | 'user'

export interface Word {
  id: string
  /** Frequency rank: 1 is the most common word. Built-in words only. */
  rank?: number
  /** Where the word comes from. Missing means built-in. */
  source?: WordSource
  word: string
  /** US (General American) IPA transcription with stress marks, wrapped in slashes, e.g. `/ˈwɔtɚ/`. Empty when the user left it out. */
  ipa: string
  partOfSpeech: PartOfSpeech
  meaning: string
  examples: string[]
}

/** What the user types when adding or editing their own word. */
export interface UserWordInput {
  word: string
  /** Optional US IPA, wrapped in slashes. Empty when left out. */
  ipa: string
  partOfSpeech: PartOfSpeech
  meaning: string
  examples: string[]
}

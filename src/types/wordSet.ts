/** A set of words the user made. Its words are built-in ids or the user's own word ids. */
export interface UserWordSet {
  id: string
  name: string
  description: string
  /** Word ids in the order they were added. */
  wordIds: string[]
}

/** What the user types when creating or renaming a set. */
export interface UserWordSetInput {
  name: string
  description: string
}

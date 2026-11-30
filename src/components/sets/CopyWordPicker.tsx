import { useMemo, useState } from 'react'

import { Button, TextField } from '@/components/ui'
import type { Word } from '@/types'

const MAX_RESULTS = 20

interface CopyWordPickerProps {
  /** Every word the user can see: built-in words and the user's own words in any set. */
  words: Word[]
  /** Called with the chosen word, so its details can fill in a new word. */
  onPick: (word: Word) => void
}

/** Finds an existing word to copy into a new word in this set. */
export function CopyWordPicker({ words, onPick }: CopyWordPickerProps) {
  const [query, setQuery] = useState('')

  const results = useMemo(() => {
    const search = query.trim().toLowerCase()
    if (!search) return []
    return words
      .filter(
        (word) =>
          word.word.toLowerCase().includes(search) || word.meaning.toLowerCase().includes(search),
      )
      .slice(0, MAX_RESULTS)
  }, [words, query])

  return (
    <div className="flex flex-col gap-3 sm:col-span-2">
      <TextField
        label="Copy from an existing word (optional)"
        hint="Pick a word to fill in the form, then change anything you like."
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Type a word or meaning"
        autoComplete="off"
      />
      {results.length > 0 && (
        <ul className="divide-y divide-slate-100 rounded-xl ring-1 ring-slate-200 dark:divide-slate-800 dark:ring-slate-700">
          {results.map((word) => (
            <li key={word.id} className="flex items-center gap-3 px-3 py-2">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {word.word}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {word.meaning}
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  onPick(word)
                  setQuery('')
                }}
                aria-label={`Copy ${word.word}`}
              >
                Use
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

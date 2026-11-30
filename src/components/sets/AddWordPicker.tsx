import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'

import { Button, TextField } from '@/components/ui'
import type { Word } from '@/types'

const MAX_RESULTS = 20

interface AddWordPickerProps {
  /** Every word the user can see, built-in and their own. */
  words: Word[]
  /** Ids already in the set, which are not offered again. */
  existingIds: ReadonlySet<string>
  onAdd: (wordId: string) => Promise<void>
}

/** Searches the words not yet in a set and adds the ones picked. */
export function AddWordPicker({ words, existingIds, onAdd }: AddWordPickerProps) {
  const [query, setQuery] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pendingId, setPendingId] = useState<string | null>(null)

  const results = useMemo(() => {
    const search = query.trim().toLowerCase()
    if (!search) return []
    return words
      .filter(
        (word) =>
          !existingIds.has(word.id) &&
          (word.word.toLowerCase().includes(search) || word.meaning.toLowerCase().includes(search)),
      )
      .slice(0, MAX_RESULTS)
  }, [words, existingIds, query])

  const handleAdd = async (wordId: string) => {
    setPendingId(wordId)
    setError(null)
    try {
      await onAdd(wordId)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : String(caught))
    } finally {
      setPendingId(null)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <TextField
        label="Find a word to add"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Type a word or meaning"
        autoComplete="off"
        error={error ?? undefined}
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
                disabled={pendingId !== null}
                onClick={() => handleAdd(word.id)}
                aria-label={`Add ${word.word}`}
              >
                <Plus className="size-4" aria-hidden />
                Add
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

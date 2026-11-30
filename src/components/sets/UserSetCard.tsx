import { Pencil, Trash2, X } from 'lucide-react'
import { useMemo, useState } from 'react'

import { Badge, Button, Card } from '@/components/ui'
import { useUserSetsStore } from '@/stores'
import type { ProgressMap, UserWordSet, Word } from '@/types'

import { ActiveSetToggle } from './ActiveSetToggle'
import { AddWordPicker } from './AddWordPicker'
import { SetForm } from './SetForm'

interface UserSetCardProps {
  set: UserWordSet
  /** Every word the user can see, to show the words in the set. */
  words: Word[]
  progress: ProgressMap
  isActive: boolean
  disabled: boolean
  onToggle: () => void
}

/** One of the user's own sets: its words, its study switch, and buttons to change it. */
export function UserSetCard({
  set,
  words,
  progress,
  isActive,
  disabled,
  onToggle,
}: UserSetCardProps) {
  const addWord = useUserSetsStore((state) => state.addWord)
  const removeWord = useUserSetsStore((state) => state.removeWord)
  const removeSet = useUserSetsStore((state) => state.remove)
  const [isRenaming, setIsRenaming] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const wordsById = useMemo(() => new Map(words.map((word) => [word.id, word])), [words])
  const setWords = useMemo(
    () => set.wordIds.map((id) => wordsById.get(id)).filter((word): word is Word => !!word),
    [set.wordIds, wordsById],
  )
  const existingIds = useMemo(() => new Set(set.wordIds), [set.wordIds])
  const learnedCount = set.wordIds.filter((id) => progress[id]).length

  // Runs a store action and shows its error inside this card.
  const run = async (action: () => Promise<void>) => {
    setActionError(null)
    try {
      await action()
    } catch (error) {
      setActionError(error instanceof Error ? error.message : String(error))
    }
  }

  const handleDelete = () => {
    if (!window.confirm(`Delete the set "${set.name}"? Its words stay in your list.`)) return
    void run(() => removeSet(set.id))
  }

  return (
    <Card className="flex flex-col gap-4">
      {isRenaming ? (
        <div>
          <h2 className="mb-4 text-lg font-semibold">Rename set</h2>
          <SetForm
            set={set}
            onDone={() => setIsRenaming(false)}
            onCancel={() => setIsRenaming(false)}
          />
        </div>
      ) : (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{set.name}</h2>
            {set.description && (
              <p className="text-sm text-slate-500 dark:text-slate-400">{set.description}</p>
            )}
            <p className="mt-1 text-xs text-slate-400 tabular-nums">
              {learnedCount} of {set.wordIds.length} learned
            </p>
          </div>
          <div className="flex items-center gap-1">
            <ActiveSetToggle
              active={isActive}
              disabled={disabled}
              setName={set.name}
              onToggle={onToggle}
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsRenaming(true)}
              aria-label={`Rename ${set.name}`}
            >
              <Pencil className="size-4" aria-hidden />
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={handleDelete}
              aria-label={`Delete ${set.name}`}
            >
              <Trash2 className="size-4" aria-hidden />
            </Button>
          </div>
        </div>
      )}

      {actionError && (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
          {actionError}
        </p>
      )}

      {setWords.length > 0 && (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {setWords.map((word) => (
            <li key={word.id} className="flex items-center gap-3 py-2">
              <span className="min-w-0 flex-1 truncate text-sm">
                <span className="font-medium text-slate-900 dark:text-slate-100">{word.word}</span>{' '}
                <span className="text-slate-500 dark:text-slate-400">{word.meaning}</span>
              </span>
              {progress[word.id] && <Badge tone="emerald">Learned</Badge>}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => run(() => removeWord(set.id, word.id))}
                aria-label={`Remove ${word.word} from ${set.name}`}
              >
                <X className="size-4" aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <AddWordPicker
        words={words}
        existingIds={existingIds}
        onAdd={(wordId) => addWord(set.id, wordId)}
      />
    </Card>
  )
}

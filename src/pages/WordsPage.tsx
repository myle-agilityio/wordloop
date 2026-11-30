import { Plus } from 'lucide-react'
import { useDeferredValue, useMemo, useState } from 'react'

import { Button, Card } from '@/components/ui'
import { WordFilters, type WordFilter } from '@/components/words/WordFilters'
import { WordForm } from '@/components/words/WordForm'
import { WordList } from '@/components/words/WordList'
import { useWords } from '@/hooks'
import { getWordStatus } from '@/lib'
import { useProgressStore, useUserWordsStore } from '@/stores'
import type { Word } from '@/types'
import { todayKey } from '@/utils'

/** The word form is open for a new word, or for one of the user's words being edited. */
type Editor = { mode: 'add' } | { mode: 'edit'; word: Word }

export function WordsPage() {
  const words = useWords()
  const progress = useProgressStore((state) => state.progress)
  const removeWord = useUserWordsStore((state) => state.remove)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<WordFilter>('all')
  const [editor, setEditor] = useState<Editor | null>(null)
  const deferredQuery = useDeferredValue(query)
  const today = todayKey()

  const rows = useMemo(() => {
    const search = deferredQuery.trim().toLowerCase()

    return words
      .map((word) => ({ word, status: getWordStatus(progress[word.id], today) }))
      .filter(({ status }) => {
        if (filter === 'learning') return status.kind !== 'not-started'
        if (filter === 'due') return status.kind === 'due'
        if (filter === 'not-started') return status.kind === 'not-started'
        return true
      })
      .filter(
        ({ word }) =>
          !search ||
          word.word.toLowerCase().includes(search) ||
          word.meaning.toLowerCase().includes(search),
      )
  }, [words, progress, today, filter, deferredQuery])

  const handleDelete = async (word: Word) => {
    const confirmed = window.confirm(`Delete "${word.word}"? Its progress will be lost too.`)
    if (!confirmed) return
    try {
      await removeWord(word.id)
    } catch (error) {
      window.alert(error instanceof Error ? error.message : String(error))
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Word list</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            {words.length} words. Your own words are studied first, then the common words from most
            to least common.
          </p>
        </div>
        {!editor && (
          <Button onClick={() => setEditor({ mode: 'add' })}>
            <Plus className="size-4" aria-hidden />
            Add word
          </Button>
        )}
      </header>

      {editor && (
        <WordForm
          key={editor.mode === 'edit' ? editor.word.id : 'new'}
          word={editor.mode === 'edit' ? editor.word : undefined}
          onDone={() => setEditor(null)}
          onCancel={() => setEditor(null)}
        />
      )}

      <WordFilters
        query={query}
        onQueryChange={setQuery}
        filter={filter}
        onFilterChange={setFilter}
      />

      <Card className="overflow-hidden p-0">
        {rows.length > 0 ? (
          <WordList
            rows={rows}
            onEdit={(word) => setEditor({ mode: 'edit', word })}
            onDelete={handleDelete}
          />
        ) : (
          <p className="px-5 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            {filter === 'due' ? 'Nothing due today.' : 'No words match.'}
          </p>
        )}
      </Card>
    </div>
  )
}

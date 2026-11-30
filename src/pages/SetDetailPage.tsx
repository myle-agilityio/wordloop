import { ArrowLeft, Pencil, Plus, Trash2 } from 'lucide-react'
import { useDeferredValue, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'

import { ActiveSetToggle } from '@/components/sets/ActiveSetToggle'
import { SetForm } from '@/components/sets/SetForm'
import { Button, Card } from '@/components/ui'
import { WordFilters, type WordFilter } from '@/components/words/WordFilters'
import { WordForm } from '@/components/words/WordForm'
import { WordList } from '@/components/words/WordList'
import { BUILT_IN_SETS, ROUTES } from '@/constants'
import { useWords } from '@/hooks'
import { getWordStatus, wordIdsOfSet } from '@/lib'
import { useProgressStore, useSettingsStore, useUserSetsStore, useUserWordsStore } from '@/stores'
import type { Word } from '@/types'
import { todayKey } from '@/utils'

/** The word form is open for a new word in this set, or for one of its words being edited. */
type Editor = { mode: 'add' } | { mode: 'edit'; word: Word }

export function SetDetailPage() {
  const { setId = '' } = useParams()
  const navigate = useNavigate()
  const words = useWords()
  const progress = useProgressStore((state) => state.progress)
  const userSets = useUserSetsStore((state) => state.sets)
  const removeSet = useUserSetsStore((state) => state.remove)
  const removeWord = useUserWordsStore((state) => state.remove)
  const activeSetIds = useSettingsStore((state) => state.settings.activeSetIds)
  const saveSettings = useSettingsStore((state) => state.save)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<WordFilter>('all')
  const [editor, setEditor] = useState<Editor | null>(null)
  const [isRenaming, setIsRenaming] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [isToggling, setIsToggling] = useState(false)
  const deferredQuery = useDeferredValue(query)
  const today = todayKey()

  const builtIn = BUILT_IN_SETS.find((set) => set.id === setId)
  const userSet = userSets.find((set) => set.id === setId)

  const setWords = useMemo(() => {
    const byId = new Map(words.map((word) => [word.id, word]))
    return wordIdsOfSet(setId, words, userSets)
      .map((id) => byId.get(id))
      .filter((word): word is Word => !!word)
  }, [setId, words, userSets])

  const rows = useMemo(() => {
    const search = deferredQuery.trim().toLowerCase()
    return setWords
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
  }, [setWords, progress, today, filter, deferredQuery])

  if (!builtIn && !userSet) {
    return (
      <Card className="text-center">
        <h1 className="text-lg font-semibold">This set could not be found</h1>
        <Link to={ROUTES.sets} className="mt-4 inline-block text-indigo-600 dark:text-indigo-400">
          Back to word sets
        </Link>
      </Card>
    )
  }

  const name = builtIn?.name ?? userSet?.name ?? ''
  const description = builtIn?.description ?? userSet?.description ?? ''
  const isActive = activeSetIds.includes(setId)
  const learnedCount = setWords.filter((word) => progress[word.id]).length

  const toggleStudying = async () => {
    const { settings } = useSettingsStore.getState()
    const next = settings.activeSetIds.includes(setId)
      ? settings.activeSetIds.filter((id) => id !== setId)
      : [...settings.activeSetIds, setId]

    setIsToggling(true)
    setActionError(null)
    try {
      await saveSettings({ ...settings, activeSetIds: next })
    } catch (error) {
      setActionError(error instanceof Error ? error.message : String(error))
    } finally {
      setIsToggling(false)
    }
  }

  // Deleting a set deletes its words too, so the user is told how many.
  const handleDeleteSet = async () => {
    const count = setWords.length
    const message = `Delete "${name}" and its ${count} ${count === 1 ? 'word' : 'words'}? Their progress will be lost too.`
    if (!window.confirm(message)) return
    try {
      await removeSet(setId)
      navigate(ROUTES.sets, { replace: true })
    } catch (error) {
      setActionError(error instanceof Error ? error.message : String(error))
    }
  }

  const handleDeleteWord = async (word: Word) => {
    if (!window.confirm(`Delete "${word.word}"? Its progress will be lost too.`)) return
    try {
      await removeWord(word.id)
    } catch (error) {
      setActionError(error instanceof Error ? error.message : String(error))
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Link
        to={ROUTES.sets}
        className="inline-flex w-fit items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
      >
        <ArrowLeft className="size-4" aria-hidden />
        All word sets
      </Link>

      {isRenaming && userSet ? (
        <Card>
          <h2 className="mb-4 text-lg font-semibold">Rename set</h2>
          <SetForm
            set={userSet}
            onDone={() => setIsRenaming(false)}
            onCancel={() => setIsRenaming(false)}
          />
        </Card>
      ) : (
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-3xl font-bold tracking-tight">{name}</h1>
            {description && (
              <p className="mt-1 text-slate-600 dark:text-slate-400">{description}</p>
            )}
            <p className="mt-2 text-sm text-slate-500 tabular-nums dark:text-slate-400">
              {setWords.length} {setWords.length === 1 ? 'word' : 'words'}, {learnedCount} learned
            </p>
          </div>
          <div className="flex items-center gap-1">
            <ActiveSetToggle
              active={isActive}
              disabled={isToggling}
              setName={name}
              onToggle={toggleStudying}
            />
            {userSet && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsRenaming(true)}
                  aria-label={`Rename ${name}`}
                >
                  <Pencil className="size-4" aria-hidden />
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={handleDeleteSet}
                  aria-label={`Delete ${name}`}
                >
                  <Trash2 className="size-4" aria-hidden />
                </Button>
              </>
            )}
          </div>
        </header>
      )}

      {actionError && (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
          {actionError}
        </p>
      )}

      {userSet && !editor && (
        <div>
          <Button onClick={() => setEditor({ mode: 'add' })}>
            <Plus className="size-4" aria-hidden />
            Add word
          </Button>
        </div>
      )}

      {editor && userSet && (
        <WordForm
          key={editor.mode === 'edit' ? editor.word.id : 'new'}
          setId={userSet.id}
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
            onDelete={handleDeleteWord}
          />
        ) : (
          <p className="px-5 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            {setWords.length === 0 ? 'This set has no words yet.' : 'No words match.'}
          </p>
        )}
      </Card>
    </div>
  )
}

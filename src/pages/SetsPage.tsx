import { Plus } from 'lucide-react'
import { useState } from 'react'

import { SetForm } from '@/components/sets/SetForm'
import { SetRow } from '@/components/sets/SetRow'
import { Button, Card } from '@/components/ui'
import { BUILT_IN_SETS, ROUTES } from '@/constants'
import { useWords } from '@/hooks'
import { wordIdsOfSet } from '@/lib'
import { useProgressStore, useUserSetsStore } from '@/stores'

export function SetsPage() {
  const words = useWords()
  const progress = useProgressStore((state) => state.progress)
  const userSets = useUserSetsStore((state) => state.sets)
  const [isCreating, setIsCreating] = useState(false)

  // Counts for one set: how many words it has and how many the user has learned.
  const countsFor = (setId: string) => {
    const ids = wordIdsOfSet(setId, words, userSets)
    return { wordCount: ids.length, learnedCount: ids.filter((id) => progress[id]).length }
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Word sets</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Each set has its own study settings. Open a set to study it, change its settings, or
          manage its words.
        </p>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
          Built-in sets
        </h2>
        <Card className="overflow-hidden p-0">
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {BUILT_IN_SETS.map((set) => (
              <SetRow
                key={set.id}
                to={`${ROUTES.sets}/${set.id}`}
                name={set.name}
                description={set.description}
                {...countsFor(set.id)}
              />
            ))}
          </ul>
        </Card>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            Your sets
          </h2>
          {!isCreating && (
            <Button size="sm" onClick={() => setIsCreating(true)}>
              <Plus className="size-4" aria-hidden />
              New set
            </Button>
          )}
        </div>

        {isCreating && (
          <Card>
            <h3 className="mb-4 text-lg font-semibold">New set</h3>
            <SetForm onDone={() => setIsCreating(false)} onCancel={() => setIsCreating(false)} />
          </Card>
        )}

        {userSets.length === 0 && !isCreating && (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            You have no sets yet. Create one to group words by topic, such as a book or an exam.
          </p>
        )}

        {userSets.length > 0 && (
          <Card className="overflow-hidden p-0">
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {userSets.map((set) => (
                <SetRow
                  key={set.id}
                  to={`${ROUTES.sets}/${set.id}`}
                  name={set.name}
                  description={set.description}
                  {...countsFor(set.id)}
                />
              ))}
            </ul>
          </Card>
        )}
      </section>
    </div>
  )
}

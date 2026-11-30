import { BookOpenCheck, CalendarCheck, Flame, Sparkles } from 'lucide-react'
import { useMemo } from 'react'

import { ReviewForecastCard } from '@/components/home/ReviewForecastCard'
import { SetTodayRow } from '@/components/home/SetTodayRow'
import { StatCard } from '@/components/home/StatCard'
import { Button, ProgressBar } from '@/components/ui'
import { BUILT_IN_SETS, DEFAULT_SETTINGS, ROUTES } from '@/constants'
import { useStudyStreak, useWords } from '@/hooks'
import { getDailyPlan, reviewForecast, wordIdsOfSet } from '@/lib'
import { useProgressStore, useSettingsStore, useUserSetsStore } from '@/stores'
import type { Word } from '@/types'
import { todayKey } from '@/utils'

interface SetSummary {
  id: string
  name: string
  reviewCount: number
  newCount: number
  newLearnedToday: number
}

export function HomePage() {
  const words = useWords()
  const streak = useStudyStreak()
  const progress = useProgressStore((state) => state.progress)
  const resetProgress = useProgressStore((state) => state.resetProgress)
  const userSets = useUserSetsStore((state) => state.sets)
  const settingsBySet = useSettingsStore((state) => state.bySet)

  const today = todayKey()
  const forecast = useMemo(() => reviewForecast(progress, today), [progress, today])

  // Today's work for each set, using that set's own daily limit.
  const summaries = useMemo<SetSummary[]>(() => {
    const sets = [
      ...BUILT_IN_SETS.map((set) => ({ id: set.id, name: set.name })),
      ...userSets.map((set) => ({ id: set.id, name: set.name })),
    ]
    const byId = new Map(words.map((word) => [word.id, word]))
    return sets.map((set) => {
      const setWords = wordIdsOfSet(set.id, words, userSets)
        .map((id) => byId.get(id))
        .filter((word): word is Word => !!word)
      const settings = settingsBySet[set.id] ?? DEFAULT_SETTINGS
      const plan = getDailyPlan(setWords, progress, today, settings.newWordsPerDay)
      return {
        ...set,
        reviewCount: plan.reviews.length,
        newCount: plan.newWords.length,
        newLearnedToday: plan.newLearnedToday,
      }
    })
  }, [words, userSets, progress, settingsBySet, today])

  const dueTotal = summaries.reduce((sum, set) => sum + set.reviewCount, 0)
  const newTodayTotal = summaries.reduce((sum, set) => sum + set.newLearnedToday, 0)
  const learnedCount = Object.keys(progress).length

  const handleReset = async () => {
    if (!window.confirm('Reset all progress? This removes every word you have studied.')) return
    try {
      await resetProgress()
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Could not reset your progress.')
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Today</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Each set has its own daily limit. Study a set to learn its new words and review its words.
        </p>
      </header>

      <section aria-label="Your sets" className="flex flex-col gap-3">
        {summaries.map((set) => (
          <SetTodayRow
            key={set.id}
            name={set.name}
            studyTo={`${ROUTES.sets}/${set.id}/study`}
            reviewCount={set.reviewCount}
            newCount={set.newCount}
          />
        ))}
      </section>

      <section aria-label="Your progress" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Flame}
          label="Study streak"
          value={`${streak.days} ${streak.days === 1 ? 'day' : 'days'}`}
          hint={
            streak.studiedToday
              ? 'You studied today'
              : streak.days > 0
                ? 'Study today to keep your streak'
                : 'Study today to start a streak'
          }
        />
        <StatCard
          icon={BookOpenCheck}
          label="Words learned"
          value={learnedCount}
          hint={
            <>
              <ProgressBar value={learnedCount} max={words.length} label="Words learned" />
              <span className="mt-2 block">of {words.length} words</span>
            </>
          }
        />
        <StatCard
          icon={Sparkles}
          label="New today"
          value={newTodayTotal}
          hint="New words learned today, in all sets"
        />
        <StatCard
          icon={CalendarCheck}
          label="Due for review"
          value={dueTotal}
          hint="Words to review today, in all sets"
        />
      </section>

      {learnedCount > 0 && <ReviewForecastCard forecast={forecast} />}

      {learnedCount > 0 && (
        <div className="flex justify-end">
          <Button variant="danger" size="sm" onClick={handleReset}>
            Reset progress
          </Button>
        </div>
      )}
    </div>
  )
}

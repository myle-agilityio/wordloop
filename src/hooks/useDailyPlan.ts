import { useMemo } from 'react'

import { activeWordIds, getDailyPlan } from '@/lib'
import { useProgressStore, useSettingsStore, useUserSetsStore } from '@/stores'
import type { Word } from '@/types'
import { todayKey } from '@/utils'

/** Today's reviews and new words, recalculated whenever progress, the daily limit or the active sets change. */
export function useDailyPlan(words: Word[]) {
  const progress = useProgressStore((state) => state.progress)
  const newWordsPerDay = useSettingsStore((state) => state.settings.newWordsPerDay)
  const activeSetIds = useSettingsStore((state) => state.settings.activeSetIds)
  const userSets = useUserSetsStore((state) => state.sets)
  const today = todayKey()

  return useMemo(
    () =>
      getDailyPlan(
        words,
        progress,
        today,
        newWordsPerDay,
        activeWordIds(words, userSets, activeSetIds),
      ),
    [words, progress, today, newWordsPerDay, userSets, activeSetIds],
  )
}

import { DEFAULT_SETTINGS } from '@/constants'
import { useSettingsStore } from '@/stores'
import type { StudySettings } from '@/types'

/** The review settings of one set, re-rendering when they change. */
export function useSetSettings(setId: string): StudySettings {
  return useSettingsStore((state) => state.bySet[setId] ?? DEFAULT_SETTINGS)
}

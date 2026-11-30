import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/api', () => ({
  fetchSetSettings: vi.fn(),
  saveSetSettings: vi.fn(async () => undefined),
}))

import { fetchSetSettings, saveSetSettings } from '@/api'
import { DEFAULT_SETTINGS } from '@/constants'
import type { StudySettings } from '@/types'

import { getSetSettings, useSettingsStore } from './settingsStore'

const custom: StudySettings = { ...DEFAULT_SETTINGS, newWordsPerDay: 10, maxIntervalDays: 90 }

describe('settingsStore', () => {
  beforeEach(() => {
    useSettingsStore.getState().clear()
    vi.mocked(fetchSetSettings).mockReset()
    vi.mocked(saveSetSettings).mockReset()
  })

  it('loads each set’s saved settings', async () => {
    vi.mocked(fetchSetSettings).mockResolvedValue({ 'common-1000': custom })
    await useSettingsStore.getState().loadForUser('user-1')

    expect(useSettingsStore.getState()).toMatchObject({
      status: 'ready',
      bySet: { 'common-1000': custom },
    })
    expect(getSetSettings('common-1000')).toEqual(custom)
  })

  it('uses the defaults for a set with no saved settings', async () => {
    vi.mocked(fetchSetSettings).mockResolvedValue({})
    await useSettingsStore.getState().loadForUser('user-1')

    expect(getSetSettings('s_new')).toEqual(DEFAULT_SETTINGS)
  })

  it('keeps the defaults and reports the error when loading fails', async () => {
    vi.mocked(fetchSetSettings).mockRejectedValue(
      new Error('Could not load your settings: offline'),
    )
    await useSettingsStore.getState().loadForUser('user-1')

    const state = useSettingsStore.getState()
    expect(state.status).toBe('error')
    expect(state.loadError).toBe('Could not load your settings: offline')
    expect(getSetSettings('common-1000')).toEqual(DEFAULT_SETTINGS)
  })

  it('uses a set’s new settings only after they are saved', async () => {
    vi.mocked(fetchSetSettings).mockResolvedValue({})
    await useSettingsStore.getState().loadForUser('user-1')

    vi.mocked(saveSetSettings).mockRejectedValueOnce(new Error('Failed to fetch'))
    await expect(useSettingsStore.getState().save('s_1', custom)).rejects.toThrow('Failed to fetch')
    expect(getSetSettings('s_1')).toEqual(DEFAULT_SETTINGS)

    await useSettingsStore.getState().save('s_1', custom)
    expect(saveSetSettings).toHaveBeenLastCalledWith('user-1', 's_1', custom)
    expect(getSetSettings('s_1')).toEqual(custom)
  })

  it('changing one set does not change another', async () => {
    vi.mocked(fetchSetSettings).mockResolvedValue({})
    await useSettingsStore.getState().loadForUser('user-1')

    await useSettingsStore.getState().save('s_1', custom)

    expect(getSetSettings('s_2')).toEqual(DEFAULT_SETTINGS)
  })
})

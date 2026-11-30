import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { SettingsForm } from '@/components/settings/SettingsForm'
import { Card } from '@/components/ui'
import { BUILT_IN_SETS, ROUTES } from '@/constants'
import { useSetSettings } from '@/hooks'
import { useSettingsStore, useUserSetsStore } from '@/stores'

/** Review settings for one set: its daily limit, first gaps and how they grow. */
export function SetSettingsPage() {
  const { setId = '' } = useParams()
  const builtIn = BUILT_IN_SETS.find((set) => set.id === setId)
  const userSet = useUserSetsStore((state) => state.sets.find((set) => set.id === setId))
  const settings = useSetSettings(setId)
  const saveSettings = useSettingsStore((state) => state.save)

  const name = builtIn?.name ?? userSet?.name

  if (!name) {
    return (
      <Card className="text-center">
        <h1 className="text-lg font-semibold">This set could not be found</h1>
        <Link to={ROUTES.sets} className="mt-4 inline-block text-indigo-600 dark:text-indigo-400">
          Back to word sets
        </Link>
      </Card>
    )
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <Link
        to={`${ROUTES.sets}/${setId}`}
        className="inline-flex w-fit items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to {name}
      </Link>

      <header>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">{name}</p>
      </header>

      <SettingsForm key={setId} settings={settings} onSave={(next) => saveSettings(setId, next)} />
    </div>
  )
}

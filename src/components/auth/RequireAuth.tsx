import { TriangleAlert } from 'lucide-react'
import { useCallback, useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'

import { PageLoader } from '@/components/layout/PageLoader'
import { Button, Card } from '@/components/ui'
import { ROUTES } from '@/constants'
import { useAuth } from '@/hooks'
import { useProgressStore, useSettingsStore, useUserSetsStore, useUserWordsStore } from '@/stores'

/** Shows its child routes only to signed-in users, after their progress, settings, words and sets have loaded. */
export function RequireAuth() {
  const { user, isPending } = useAuth()
  const location = useLocation()
  const userId = user?.id
  const loadedUserId = useProgressStore((state) => state.userId)
  const status = useProgressStore((state) => state.status)
  const loadError = useProgressStore((state) => state.loadError)
  const loadForUser = useProgressStore((state) => state.loadForUser)
  const settingsUserId = useSettingsStore((state) => state.userId)
  const settingsStatus = useSettingsStore((state) => state.status)
  const settingsLoadError = useSettingsStore((state) => state.loadError)
  const loadSettingsForUser = useSettingsStore((state) => state.loadForUser)
  const wordsUserId = useUserWordsStore((state) => state.userId)
  const wordsStatus = useUserWordsStore((state) => state.status)
  const wordsLoadError = useUserWordsStore((state) => state.loadError)
  const loadWordsForUser = useUserWordsStore((state) => state.loadForUser)
  const setsUserId = useUserSetsStore((state) => state.userId)
  const setsStatus = useUserSetsStore((state) => state.status)
  const setsLoadError = useUserSetsStore((state) => state.loadError)
  const loadSetsForUser = useUserSetsStore((state) => state.loadForUser)

  // Each skips the request when that user's data is already loaded or loading.
  const load = useCallback(
    (id: string) => {
      void loadForUser(id)
      void loadSettingsForUser(id)
      void loadWordsForUser(id)
      void loadSetsForUser(id)
    },
    [loadForUser, loadSettingsForUser, loadWordsForUser, loadSetsForUser],
  )

  useEffect(() => {
    if (userId) load(userId)
  }, [userId, load])

  if (isPending) return <PageLoader />
  if (!userId) return <Navigate to={ROUTES.login} replace state={{ from: location.pathname }} />

  const failure = [
    { label: 'progress', status, error: loadError },
    { label: 'settings', status: settingsStatus, error: settingsLoadError },
    { label: 'words', status: wordsStatus, error: wordsLoadError },
    { label: 'sets', status: setsStatus, error: setsLoadError },
  ].find((item) => item.status === 'error')

  if (failure) {
    return (
      <Card className="text-center">
        <TriangleAlert className="mx-auto size-10 text-amber-500" aria-hidden />
        <h1 className="mt-4 text-lg font-semibold">Couldn&apos;t load your {failure.label}</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{failure.error}</p>
        <Button className="mt-6" onClick={() => load(userId)}>
          Try again
        </Button>
      </Card>
    )
  }

  const isLoaded =
    status === 'ready' &&
    loadedUserId === userId &&
    settingsStatus === 'ready' &&
    settingsUserId === userId &&
    wordsStatus === 'ready' &&
    wordsUserId === userId &&
    setsStatus === 'ready' &&
    setsUserId === userId
  if (!isLoaded) return <PageLoader />

  return <Outlet />
}

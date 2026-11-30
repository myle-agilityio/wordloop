import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router'

import { signOut } from '@/api'
import { ROUTES } from '@/constants'
import { useProgressStore, useSettingsStore, useUserSetsStore, useUserWordsStore } from '@/stores'

interface UserMenuProps {
  name: string
  email: string
}

export function UserMenu({ name, email }: UserMenuProps) {
  const navigate = useNavigate()
  const clearProgress = useProgressStore((state) => state.clear)
  const clearSettings = useSettingsStore((state) => state.clear)
  const clearUserWords = useUserWordsStore((state) => state.clear)
  const clearUserSets = useUserSetsStore((state) => state.clear)

  const handleSignOut = async () => {
    await signOut()
    clearProgress()
    clearSettings()
    clearUserWords()
    clearUserSets()
    navigate(ROUTES.login, { replace: true })
  }

  return (
    <div className="flex items-center gap-2 border-l border-slate-200 pl-3 dark:border-slate-800">
      <span
        className="hidden max-w-36 truncate text-sm text-slate-600 md:block dark:text-slate-400"
        title={email}
      >
        {name || email}
      </span>
      <button
        type="button"
        onClick={handleSignOut}
        aria-label="Sign out"
        title="Sign out"
        className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
      >
        <LogOut className="size-4" aria-hidden />
      </button>
    </div>
  )
}

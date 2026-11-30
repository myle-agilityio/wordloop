import { cn } from '@/lib'

interface ActiveSetToggleProps {
  active: boolean
  disabled?: boolean
  /** Name of the set, used for the accessible label. */
  setName: string
  onToggle: () => void
}

/** Switches a set between studying and not studying. */
export function ActiveSetToggle({ active, disabled, setName, onToggle }: ActiveSetToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      aria-label={`Study ${setName}`}
      disabled={disabled}
      onClick={onToggle}
      className={cn(
        'shrink-0 rounded-full px-3 py-1 text-xs font-medium ring-1 transition-colors disabled:opacity-50',
        active
          ? 'bg-indigo-600 text-white ring-indigo-600 hover:bg-indigo-700'
          : 'bg-white text-slate-600 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800',
      )}
    >
      {active ? 'Studying' : 'Not studying'}
    </button>
  )
}

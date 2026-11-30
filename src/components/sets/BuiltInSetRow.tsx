import { ActiveSetToggle } from './ActiveSetToggle'

interface BuiltInSetRowProps {
  name: string
  description: string
  wordCount: number
  learnedCount: number
  isActive: boolean
  disabled: boolean
  onToggle: () => void
}

/** A set that ships with WordLoop, with its size, progress and study switch. */
export function BuiltInSetRow({
  name,
  description,
  wordCount,
  learnedCount,
  isActive,
  disabled,
  onToggle,
}: BuiltInSetRowProps) {
  return (
    <li className="flex items-center gap-4 px-5 py-4">
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-slate-900 dark:text-slate-100">{name}</p>
        <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>
        <p className="mt-1 text-xs text-slate-400 tabular-nums">
          {learnedCount} of {wordCount} learned
        </p>
      </div>
      <ActiveSetToggle active={isActive} disabled={disabled} setName={name} onToggle={onToggle} />
    </li>
  )
}

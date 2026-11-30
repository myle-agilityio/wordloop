import { Link } from 'react-router'

import { ActiveSetToggle } from './ActiveSetToggle'

interface SetRowProps {
  /** Where the set's name links to. */
  to: string
  name: string
  description: string
  wordCount: number
  learnedCount: number
  isActive: boolean
  disabled: boolean
  onToggle: () => void
}

/** One set in the list: its name, size and progress, with a switch to study it. */
export function SetRow({
  to,
  name,
  description,
  wordCount,
  learnedCount,
  isActive,
  disabled,
  onToggle,
}: SetRowProps) {
  return (
    <li className="flex items-center gap-4 px-5 py-4">
      <Link to={to} className="min-w-0 flex-1 rounded-lg hover:opacity-80">
        <p className="font-semibold text-slate-900 dark:text-slate-100">{name}</p>
        {description && <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>}
        <p className="mt-1 text-xs text-slate-400 tabular-nums">
          {learnedCount} of {wordCount} learned
        </p>
      </Link>
      <ActiveSetToggle active={isActive} disabled={disabled} setName={name} onToggle={onToggle} />
    </li>
  )
}

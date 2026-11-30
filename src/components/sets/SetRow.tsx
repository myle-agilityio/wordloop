import { Link } from 'react-router'

interface SetRowProps {
  /** Where the set's name links to. */
  to: string
  name: string
  description: string
  wordCount: number
  learnedCount: number
}

/** One set in the list: its name, size and progress. Opens the set. */
export function SetRow({ to, name, description, wordCount, learnedCount }: SetRowProps) {
  return (
    <li>
      <Link
        to={to}
        className="flex flex-col gap-1 px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50"
      >
        <p className="font-semibold text-slate-900 dark:text-slate-100">{name}</p>
        {description && <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>}
        <p className="text-xs text-slate-400 tabular-nums">
          {learnedCount} of {wordCount} learned
        </p>
      </Link>
    </li>
  )
}

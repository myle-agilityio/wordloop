import { ArrowRight, CircleCheck } from 'lucide-react'
import { Link } from 'react-router'

import { buttonClasses, Card } from '@/components/ui'
import { cn } from '@/lib'

interface SetTodayRowProps {
  name: string
  /** Where the Study button goes. */
  studyTo: string
  reviewCount: number
  newCount: number
}

const plural = (count: number, word: string) => `${count} ${count === 1 ? word : `${word}s`}`

/** One set on the Today page: what is due in it, and a button to study it. */
export function SetTodayRow({ name, studyTo, reviewCount, newCount }: SetTodayRowProps) {
  const hasWork = reviewCount + newCount > 0
  const summary = [
    reviewCount > 0 && plural(reviewCount, 'review'),
    newCount > 0 && plural(newCount, 'new word'),
  ]
    .filter(Boolean)
    .join(' + ')

  return (
    <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
      <div className="min-w-0">
        <h2 className="font-semibold text-slate-900 dark:text-slate-100">{name}</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {hasWork ? summary : 'Nothing to study today'}
        </p>
      </div>
      {hasWork ? (
        <Link to={studyTo} className={cn(buttonClasses('primary', 'md'), 'shrink-0')}>
          Study
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      ) : (
        <span className="inline-flex shrink-0 items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400">
          <CircleCheck className="size-4" aria-hidden />
          Done for today
        </span>
      )}
    </Card>
  )
}

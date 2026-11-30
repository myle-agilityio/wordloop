import { Pencil, Trash2 } from 'lucide-react'
import type { ComponentProps } from 'react'

import { Badge, Button } from '@/components/ui'
import { cn, type WordStatus } from '@/lib'
import type { Word } from '@/types'

interface WordRowProps extends ComponentProps<'li'> {
  word: Word
  status: WordStatus
  hasDivider?: boolean
  /** Set for the user's own words: shows edit and delete buttons. */
  onEdit?: () => void
  onDelete?: () => void
}

export function WordRow({
  word,
  status,
  hasDivider,
  onEdit,
  onDelete,
  className,
  ...props
}: WordRowProps) {
  const isOwn = word.source === 'user'

  return (
    <li
      className={cn(
        'flex items-center gap-4 px-5 py-4',
        hasDivider && 'border-t border-slate-100 dark:border-slate-800',
        className,
      )}
      {...props}
    >
      <span className="w-8 shrink-0 text-right text-xs text-slate-400 tabular-nums">
        {word.rank}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-slate-900 dark:text-slate-100">
          {word.word}{' '}
          <span className="text-sm font-normal text-slate-400">
            {word.ipa && <>{word.ipa} · </>}
            <span className="italic">{word.partOfSpeech}</span>
          </span>
        </p>
        <p className="truncate text-sm text-slate-500 dark:text-slate-400">{word.meaning}</p>
      </div>
      {isOwn && (
        <Badge tone="indigo" className="shrink-0">
          My word
        </Badge>
      )}
      <Badge tone={status.tone} className="shrink-0">
        {status.label}
      </Badge>
      {isOwn && (
        <div className="flex shrink-0 gap-1">
          <Button variant="ghost" size="sm" onClick={onEdit} aria-label={`Edit ${word.word}`}>
            <Pencil className="size-4" aria-hidden />
          </Button>
          <Button variant="danger" size="sm" onClick={onDelete} aria-label={`Delete ${word.word}`}>
            <Trash2 className="size-4" aria-hidden />
          </Button>
        </div>
      )}
    </li>
  )
}

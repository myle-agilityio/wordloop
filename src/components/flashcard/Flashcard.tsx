import { RotateCcw } from 'lucide-react'

import { Badge, Kbd } from '@/components/ui'
import { useCanSpeak } from '@/hooks'
import { cn, type SessionCardKind } from '@/lib'
import type { Word } from '@/types'

import { SpeakButton } from './SpeakButton'

interface FlashcardProps {
  word: Word
  kind: SessionCardKind
  isRepeat?: boolean
  isFlipped: boolean
  onFlip: () => void
}

const faceClasses =
  'col-start-1 row-start-1 flex flex-col rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200/70 backface-hidden dark:bg-slate-900 dark:ring-slate-800'

/**
 * A two-sided card: the word on the front, the meaning and examples on the back.
 * Render it with a key per queue position so a new card starts face up without animating.
 */
export function Flashcard({ word, kind, isRepeat, isFlipped, onFlip }: FlashcardProps) {
  const canSpeak = useCanSpeak()

  return (
    <div className="relative w-full text-left perspective-distant">
      {/* The flip button covers the whole card; the faces sit on top but let clicks through, except the speakers */}
      <button
        type="button"
        onClick={onFlip}
        aria-label={isFlipped ? `Hide meaning of ${word.word}` : `Show meaning of ${word.word}`}
        className="absolute inset-0 rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600"
      />
      <div
        className={cn(
          'pointer-events-none relative grid min-h-80 transition-transform duration-500 transform-3d motion-reduce:transition-none',
          isFlipped && 'rotate-y-180',
        )}
      >
        {/* Front */}
        <span className={faceClasses} aria-hidden={isFlipped} inert={isFlipped}>
          <span className="flex gap-2 self-start">
            <Badge tone={kind === 'new' ? 'indigo' : 'amber'}>
              {kind === 'new' ? 'New word' : 'Review'}
            </Badge>
            {isRepeat && <Badge tone="rose">Again</Badge>}
          </span>
          <span className="flex flex-1 flex-col items-center justify-center gap-2 py-8">
            <span className="flex items-center gap-2">
              <span className="text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {word.word}
              </span>
              <SpeakButton text={word.word} label={`Play pronunciation of ${word.word}`} />
            </span>
            <span className="text-sm text-slate-500 dark:text-slate-400">
              {word.ipa && <>{word.ipa} · </>}
              <span className="italic">{word.partOfSpeech}</span>
            </span>
          </span>
          <span className="flex items-center justify-center gap-2 text-xs text-slate-400">
            <span className="pointer-fine:hidden">Tap the card to see the meaning</span>
            <span className="hidden pointer-fine:contents">
              Tap the card or press <Kbd>Space</Kbd> to see the meaning
              {canSpeak && (
                <>
                  · <Kbd>P</Kbd> to hear it
                </>
              )}
            </span>
          </span>
        </span>

        {/* Back */}
        <span
          className={cn(faceClasses, 'rotate-y-180')}
          aria-hidden={!isFlipped}
          inert={!isFlipped}
        >
          <span className="flex items-baseline justify-between gap-4">
            <span>
              <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                {word.word}
              </span>{' '}
              <span className="text-sm text-slate-500 italic dark:text-slate-400">
                {word.partOfSpeech}
              </span>
            </span>
            <RotateCcw className="size-4 shrink-0 text-slate-300 dark:text-slate-600" aria-hidden />
          </span>
          <span className="mt-4 block text-lg text-slate-800 dark:text-slate-200">
            {word.meaning}
          </span>
          {word.examples.length > 0 && (
            <>
              <span className="mt-6 block text-xs font-semibold tracking-wide text-slate-400 uppercase">
                Examples
              </span>
              <span className="mt-2 flex flex-col gap-2">
                {word.examples.map((example) => (
                  <span key={example} className="flex items-center gap-2">
                    <span className="flex-1 border-l-2 border-indigo-200 pl-3 text-slate-600 italic dark:border-indigo-500/50 dark:text-slate-300">
                      {example}
                    </span>
                    <SpeakButton text={example} label={`Play example: ${example}`} />
                  </span>
                ))}
              </span>
            </>
          )}
        </span>
      </div>
    </div>
  )
}

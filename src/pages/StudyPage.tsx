import { ArrowLeft } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useParams } from 'react-router'

import { Flashcard } from '@/components/flashcard/Flashcard'
import { RatingButtons } from '@/components/flashcard/RatingButtons'
import { AllCaughtUp } from '@/components/study/AllCaughtUp'
import { SessionProgress } from '@/components/study/SessionProgress'
import { SessionSummary } from '@/components/study/SessionSummary'
import { Button, Kbd } from '@/components/ui'
import { ROUTES } from '@/constants'
import { useCanSpeak, useKeyboardShortcuts, useStudySession, useWords } from '@/hooks'
import { speak, wordIdsOfSet } from '@/lib'
import { useUserSetsStore } from '@/stores'
import type { Word } from '@/types'

/** Study session for one set. Only the words of that set are studied. */
export function StudyPage() {
  const { setId = '' } = useParams()
  const words = useWords()
  const userSets = useUserSetsStore((state) => state.sets)
  const setWords = useMemo(() => {
    const byId = new Map(words.map((word) => [word.id, word]))
    return wordIdsOfSet(setId, words, userSets)
      .map((id) => byId.get(id))
      .filter((word): word is Word => !!word)
  }, [setId, words, userSets])

  const {
    current,
    index,
    total,
    wordCount,
    isFlipped,
    isComplete,
    tally,
    againCount,
    nextDue,
    flip,
    rate,
    again,
  } = useStudySession(setId, setWords)
  const canSpeak = useCanSpeak()

  const playWord = () => {
    if (current) speak(current.word.word)
  }

  useKeyboardShortcuts({
    ' ': flip,
    '1': () => rate('hard'),
    '2': () => rate('medium'),
    '3': () => rate('easy'),
    '4': again,
    // event.key is "P" with Shift or Caps Lock; leave P unbound when there is no voice
    ...(canSpeak ? { p: playWord, P: playWord } : {}),
  })

  const backToSet = (
    <Link
      to={`${ROUTES.sets}/${setId}`}
      className="inline-flex w-fit items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
    >
      <ArrowLeft className="size-4" aria-hidden />
      Back to the set
    </Link>
  )

  if (total === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col gap-6">
        {backToSet}
        <AllCaughtUp />
      </div>
    )
  }
  if (isComplete || !current) {
    return (
      <div className="mx-auto flex max-w-xl flex-col gap-6">
        {backToSet}
        <SessionSummary wordCount={wordCount} tally={tally} againCount={againCount} />
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      {backToSet}
      <SessionProgress done={index} total={total} />

      {/* Keyed by position: the same word can come back right away after Again. */}
      <Flashcard key={index} {...current} isFlipped={isFlipped} onFlip={flip} />

      <div aria-live="polite">
        {isFlipped ? (
          <div className="flex flex-col gap-3">
            <p className="text-center text-sm font-medium text-slate-600 dark:text-slate-400">
              How well did you remember it?
            </p>
            <RatingButtons nextDue={nextDue} onRate={rate} onAgain={again} />
          </div>
        ) : (
          <Button size="lg" className="w-full" onClick={flip}>
            Show meaning
            <Kbd>Space</Kbd>
          </Button>
        )}
      </div>
    </div>
  )
}

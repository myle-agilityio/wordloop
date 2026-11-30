import { use, useMemo } from 'react'

import { getWords } from '@/api'
import { mergeWords } from '@/lib'
import { useUserWordsStore } from '@/stores'
import type { Word } from '@/types'

/** Built-in words, then the user's own. Suspends until the built-in list loads; render inside <Suspense>. */
export function useWords(): Word[] {
  const builtInWords = use(getWords())
  const userWords = useUserWordsStore((state) => state.words)
  return useMemo(() => mergeWords(builtInWords, userWords), [builtInWords, userWords])
}

import { useState, type SyntheticEvent } from 'react'

import { CopyWordPicker } from '@/components/sets/CopyWordPicker'
import { Button, Card, SelectField, TextField } from '@/components/ui'
import { PART_OF_SPEECH_OPTIONS, USER_WORD_LIMITS } from '@/constants'
import { useWords } from '@/hooks'
import { normalizeUserWordInput, validateUserWord, type UserWordErrors } from '@/lib'
import { useUserWordsStore } from '@/stores'
import type { UserWordInput, Word } from '@/types'

interface WordFormProps {
  /** The set a new word goes into. Not needed when editing. */
  setId?: string
  /** The user's word being edited. Leave out to add a new word. */
  word?: Word
  onDone: () => void
  onCancel: () => void
}

const toFormInput = (word?: Word): UserWordInput => {
  const examples = Array.from(
    { length: USER_WORD_LIMITS.examples },
    (_, i) => word?.examples[i] ?? '',
  )
  return {
    word: word?.word ?? '',
    ipa: word?.ipa ?? '',
    partOfSpeech: word?.partOfSpeech ?? 'noun',
    meaning: word?.meaning ?? '',
    examples,
  }
}

/** Form to add a word to a set, or edit one of the user's own words. */
export function WordForm({ setId, word, onDone, onCancel }: WordFormProps) {
  const allWords = useWords()
  const addWord = useUserWordsStore((state) => state.add)
  const updateWord = useUserWordsStore((state) => state.update)
  const [input, setInput] = useState<UserWordInput>(() => toFormInput(word))
  const [errors, setErrors] = useState<UserWordErrors>({})
  const [saveError, setSaveError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const setField = <K extends keyof Omit<UserWordInput, 'examples'>>(
    field: K,
    value: UserWordInput[K],
  ) => setInput((current) => ({ ...current, [field]: value }))

  const setExample = (index: number, value: string) =>
    setInput((current) => ({
      ...current,
      examples: current.examples.map((example, i) => (i === index ? value : example)),
    }))

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    const normalized = normalizeUserWordInput(input)
    const found = validateUserWord(normalized)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setIsSaving(true)
    setSaveError(null)
    try {
      if (word) await updateWord(word.id, normalized)
      else if (setId) await addWord(setId, normalized)
      onDone()
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : String(error))
      setIsSaving(false)
    }
  }

  return (
    <Card>
      <h2 className="text-lg font-semibold">{word ? 'Edit word' : 'Add a word'}</h2>
      <form onSubmit={handleSubmit} noValidate className="mt-4 grid gap-4 sm:grid-cols-2">
        {!word && (
          <CopyWordPicker words={allWords} onPick={(picked) => setInput(toFormInput(picked))} />
        )}
        <TextField
          label="Word"
          value={input.word}
          onChange={(event) => setField('word', event.target.value)}
          maxLength={USER_WORD_LIMITS.wordLength}
          error={errors.word}
          autoFocus
          autoComplete="off"
        />
        <TextField
          label="IPA (optional)"
          hint="US pronunciation in slashes, e.g. /taɪm/"
          value={input.ipa}
          onChange={(event) => setField('ipa', event.target.value)}
          maxLength={USER_WORD_LIMITS.ipaLength}
          error={errors.ipa}
          autoComplete="off"
        />
        <SelectField
          label="Part of speech"
          value={input.partOfSpeech}
          onChange={(event) =>
            setField('partOfSpeech', event.target.value as UserWordInput['partOfSpeech'])
          }
          options={PART_OF_SPEECH_OPTIONS.map((value) => ({ value, label: value }))}
        />
        <div className="sm:col-span-2">
          <TextField
            label="Meaning"
            value={input.meaning}
            onChange={(event) => setField('meaning', event.target.value)}
            maxLength={USER_WORD_LIMITS.meaningLength}
            error={errors.meaning}
          />
        </div>
        {input.examples.map((example, index) => (
          <div key={index} className="sm:col-span-2">
            <TextField
              label={`Example ${index + 1} (optional)`}
              value={example}
              onChange={(event) => setExample(index, event.target.value)}
              maxLength={USER_WORD_LIMITS.exampleLength}
            />
          </div>
        ))}
        {errors.examples && (
          <p className="text-xs text-rose-600 sm:col-span-2 dark:text-rose-400">
            {errors.examples}
          </p>
        )}
        {saveError && (
          <p role="alert" className="text-sm text-rose-600 sm:col-span-2 dark:text-rose-400">
            {saveError}
          </p>
        )}
        <div className="flex justify-end gap-2 sm:col-span-2">
          <Button variant="ghost" onClick={onCancel} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? 'Saving…' : 'Save word'}
          </Button>
        </div>
      </form>
    </Card>
  )
}

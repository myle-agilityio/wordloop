import { useState, type SyntheticEvent } from 'react'

import { Button, TextField } from '@/components/ui'
import { USER_SET_LIMITS } from '@/constants'
import { normalizeUserWordSetInput, validateUserWordSet, type UserWordSetErrors } from '@/lib'
import { useUserSetsStore } from '@/stores'
import type { UserWordSet, UserWordSetInput } from '@/types'

interface SetFormProps {
  /** The set being renamed. Leave out to create a new set. */
  set?: UserWordSet
  onDone: () => void
  onCancel: () => void
}

/** Form to create a set, or rename one of the user's own sets. */
export function SetForm({ set, onDone, onCancel }: SetFormProps) {
  const sets = useUserSetsStore((state) => state.sets)
  const createSet = useUserSetsStore((state) => state.create)
  const updateSet = useUserSetsStore((state) => state.update)
  const [input, setInput] = useState<UserWordSetInput>({
    name: set?.name ?? '',
    description: set?.description ?? '',
  })
  const [errors, setErrors] = useState<UserWordSetErrors>({})
  const [saveError, setSaveError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    const normalized = normalizeUserWordSetInput(input)
    const found = validateUserWordSet(normalized, sets, set?.id)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setIsSaving(true)
    setSaveError(null)
    try {
      if (set) await updateSet(set.id, normalized)
      else await createSet(normalized)
      onDone()
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : String(error))
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
      <TextField
        label="Set name"
        value={input.name}
        onChange={(event) => setInput({ ...input, name: event.target.value })}
        maxLength={USER_SET_LIMITS.nameLength}
        error={errors.name}
        autoFocus
        autoComplete="off"
      />
      <TextField
        label="Description (optional)"
        value={input.description}
        onChange={(event) => setInput({ ...input, description: event.target.value })}
        maxLength={USER_SET_LIMITS.descriptionLength}
        error={errors.description}
      />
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
          {isSaving ? 'Saving…' : set ? 'Save name' : 'Create set'}
        </Button>
      </div>
    </form>
  )
}

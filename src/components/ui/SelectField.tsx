import { useId, type SelectHTMLAttributes } from 'react'

import { cn } from '@/lib'

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  /** Shown under the select in place of the hint, and marks the select invalid. */
  error?: string
  options: { value: string; label: string }[]
}

/** A native select styled like TextField. */
export function SelectField({ label, error, options, className, id, ...props }: SelectFieldProps) {
  const generatedId = useId()
  const selectId = id ?? generatedId
  const errorId = error ? `${selectId}-error` : undefined

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={selectId} className="text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
      </label>
      <select
        id={selectId}
        aria-describedby={errorId}
        aria-invalid={error ? true : undefined}
        className={cn(
          'h-11 w-full rounded-xl bg-white px-3 text-sm shadow-sm ring-1 ring-slate-200',
          'dark:bg-slate-950 dark:ring-slate-700',
          'focus:ring-2 focus:ring-indigo-600 focus:outline-none',
          error &&
            'ring-rose-300 focus:ring-rose-600 dark:ring-rose-500/60 dark:focus:ring-rose-500',
          className,
        )}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={errorId} className="text-xs text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  )
}

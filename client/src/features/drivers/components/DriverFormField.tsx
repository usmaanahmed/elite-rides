import type { ReactNode } from 'react'
import { FieldError } from '../../booking/components/FieldError'

type DriverFormFieldProps = {
  label: string
  // Matches the id of the input inside, so clicking the label focuses it
  inputId: string
  isRequired?: boolean
  // Small grey text after the label, e.g. "(Optional)"
  labelHint?: string
  error?: string
  children: ReactNode
}

// A label, the input (children) and the red error message under it
export function DriverFormField({ label, inputId, isRequired = false, labelHint = '', error, children }: DriverFormFieldProps) {
  return (
    <div>
      <label htmlFor={inputId} className="mb-2 block text-sm font-semibold text-white">
        {label}
        {isRequired && <span className="text-accent"> *</span>}
        {labelHint && <span className="font-normal text-white/60"> {labelHint}</span>}
      </label>
      {children}
      <FieldError id={inputId + '-error'} message={error} />
    </div>
  )
}

// Tailwind classes shared by every text box and drop-down of the form
export const DRIVER_INPUT_CLASSES =
  'h-12 w-full rounded-xl border border-white/15 bg-white/5 px-4 text-sm text-white placeholder:text-white/50 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30'

import { ArrowLeft, ArrowRight, type LucideIcon } from 'lucide-react'
import type { FormEvent, ReactNode } from 'react'

type DriverStepCardProps = {
  icon: LucideIcon
  title: string
  subtitle: string
  // Number of this step (1 to 4)
  stepNumber: number
  // Called when the form is submitted (Next Step / Submit button)
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  // Called by the Back button. Leave out on the first step (no Back button).
  onBack?: () => void
  // Text of the main button, e.g. "Next Step"
  submitLabel: string
  isSubmitting?: boolean
  // Red message above the buttons (e.g. a server error). '' = none.
  errorMessage?: string
  children: ReactNode
}

// The dark card every step sits in: icon + title + "Step N of 4" on top, the fields (children), then Back / Next buttons
export function DriverStepCard({
  icon: Icon,
  title,
  subtitle,
  stepNumber,
  onSubmit,
  onBack,
  submitLabel,
  isSubmitting = false,
  errorMessage = '',
  children,
}: DriverStepCardProps) {
  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-3xl border border-white/15 bg-night-raised/80 p-5 shadow-2xl backdrop-blur sm:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-accent text-white">
            <Icon className="size-7" />
          </span>
          <div>
            <h2 className="text-2xl font-semibold text-white">{title}</h2>
            <p className="mt-1 text-xs text-white/70">{subtitle}</p>
          </div>
        </div>
        <span className="shrink-0 rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-white">Step {stepNumber} of 4</span>
      </div>

      <div className="mt-8">{children}</div>

      {errorMessage !== '' && (
        <p role="alert" className="mt-5 rounded-xl border border-danger/50 bg-danger/10 px-4 py-3 text-sm text-white">
          {errorMessage}
        </p>
      )}

      <div className="mt-8 flex items-center justify-between gap-3">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="flex h-12 items-center gap-2 rounded-xl border border-white/20 px-6 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            <ArrowLeft className="size-4" />
            Back
          </button>
        ) : (
          <span />
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex h-12 items-center gap-2 rounded-xl bg-accent px-8 text-sm font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Sending…' : submitLabel}
          <ArrowRight className="size-4" />
        </button>
      </div>
    </form>
  )
}

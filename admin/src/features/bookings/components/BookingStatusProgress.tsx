import { Ban, Check } from 'lucide-react'
import type { BookingStatus } from '../types/booking'

type BookingStatusProgressProps = {
  status: BookingStatus
}

// Which step the booking has reached: 0 = received, 1 = confirmed, 2 = completed
function getReachedStep(status: BookingStatus): number {
  if (status === 'completed') {
    return 2
  }
  if (status === 'confirmed') {
    return 1
  }
  return 0
}

// Three steps in a row showing how far the booking has got:
//   (✓) Received ──── ( 2 ) Confirmed ──── ( 3 ) Completed
// A cancelled booking shows a red note instead.
export function BookingStatusProgress({ status }: BookingStatusProgressProps) {
  if (status === 'cancelled') {
    return (
      <p className="flex items-center gap-2 rounded-xl bg-rose-500/10 px-3 py-2.5 text-sm font-medium text-rose-700 dark:text-rose-300">
        <Ban className="size-4 shrink-0" strokeWidth={2} />
        This booking was cancelled
      </p>
    )
  }

  let firstStepLabel = 'Received'
  if (status === 'quote_requested') {
    firstStepLabel = 'Pending (quotation)'
  }
  const stepLabels = [firstStepLabel, 'Confirmed', 'Completed']
  const reachedStep = getReachedStep(status)

  return (
    <ol aria-label="Booking progress" className="grid grid-cols-3">
      {stepLabels.map((label, index) => {
        const isReached = index <= reachedStep
        const isLast = index === stepLabels.length - 1

        let circleClasses = 'bg-surface text-muted ring-1 ring-inset ring-line'
        if (isReached) {
          circleClasses = 'bg-accent text-white shadow-[0_4px_10px_-4px_rgba(252,98,3,0.6)]'
        }

        // The line to the next step is orange once the next step is reached too
        let lineClasses = 'bg-line'
        if (index < reachedStep) {
          lineClasses = 'bg-accent'
        }

        return (
          <li key={label} className="relative" aria-current={index === reachedStep ? 'step' : undefined}>
            {!isLast && <span aria-hidden="true" className={`absolute left-8 right-2 top-3 h-0.5 rounded-full ${lineClasses}`} />}
            <span className={`relative grid size-6 place-items-center rounded-full text-[11px] font-semibold ${circleClasses}`}>
              {isReached ? <Check className="size-3.5" strokeWidth={3} /> : index + 1}
            </span>
            <p className={`mt-2 pr-2 text-xs font-semibold ${isReached ? 'text-ink' : 'text-muted'}`}>{label}</p>
          </li>
        )
      })}
    </ol>
  )
}

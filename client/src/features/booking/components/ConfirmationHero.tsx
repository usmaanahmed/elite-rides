import { Check, Clock3, LoaderCircle, X } from 'lucide-react'
import type { ReactNode } from 'react'
import type { BookingStatusIcon, BookingStatusText } from '../utils/getBookingStatusText'
import { BookingNumberChip } from './BookingNumberChip'

type ConfirmationHeroProps = {
  statusText: BookingStatusText
  bookingNumber: string
  customerName: string
  // Extra content under the booking number, e.g. the "Pay now" button
  children?: ReactNode
}

// Big round badge with the status icon.
// Confirmed = glowing orange tick, cancelled = red cross, waiting/checking = soft glass clock or spinner.
function StatusBadge({ icon }: { icon: BookingStatusIcon }) {
  if (icon === 'confirmed') {
    return (
      <div className="relative mx-auto size-20">
        <span aria-hidden="true" className="absolute inset-0 rounded-full bg-accent/40 blur-2xl" />
        <span className="relative grid size-20 place-items-center rounded-full bg-linear-to-br from-accent-bright to-accent shadow-[0_18px_40px_-12px_rgba(252,98,3,0.8)] ring-8 ring-accent/15">
          <Check className="size-9 text-white" strokeWidth={2.75} />
        </span>
      </div>
    )
  }

  if (icon === 'cancelled') {
    return (
      <span className="mx-auto grid size-20 place-items-center rounded-full bg-red-500/15 ring-8 ring-red-500/10">
        <X className="size-9 text-red-400" strokeWidth={2.5} />
      </span>
    )
  }

  if (icon === 'checking') {
    return (
      <span className="mx-auto grid size-20 place-items-center rounded-full border border-white/15 bg-white/5 ring-8 ring-white/[0.03]">
        <LoaderCircle className="size-9 text-accent-bright motion-safe:animate-spin" strokeWidth={2} />
      </span>
    )
  }

  return (
    <span className="mx-auto grid size-20 place-items-center rounded-full border border-white/15 bg-white/5 ring-8 ring-white/[0.03]">
      <Clock3 className="size-9 text-accent-bright" strokeWidth={2} />
    </span>
  )
}

// Top of the thank-you page: status badge, "Thank you, Name", status message and the booking number
export function ConfirmationHero({ statusText, bookingNumber, customerName, children }: ConfirmationHeroProps) {
  // Only the first name, e.g. "Usman Ahmed" -> "Usman"
  const firstName = customerName.trim().split(' ')[0]

  let greeting = 'Thank you'
  if (statusText.icon === 'cancelled') {
    greeting = 'Hello'
  }

  return (
    <section className="mx-auto max-w-2xl text-center motion-safe:animate-rise-in" aria-live="polite">
      <StatusBadge icon={statusText.icon} />

      <h1 className="mt-8 text-4xl font-semibold tracking-[-0.035em] text-white sm:text-5xl">
        {greeting},{' '}
        <span className="bg-linear-to-r from-accent-bright to-accent bg-clip-text pr-1 font-display text-[1.12em] font-normal italic tracking-normal text-transparent">
          {firstName}
        </span>
      </h1>

      <p className="mt-4 text-lg font-medium text-white/90">{statusText.title}</p>
      <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-white/55">{statusText.message}</p>

      <div className="mt-8">
        <BookingNumberChip bookingNumber={bookingNumber} />
      </div>

      {children}
    </section>
  )
}

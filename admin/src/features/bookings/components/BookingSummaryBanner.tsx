import { CalendarClock, CircleCheck } from 'lucide-react'
import { TRIP_TYPE_LABELS } from '../constants/tripTypes'
import type { Booking } from '../types/booking'
import { formatFare, formatLongDate } from '../utils/formatBookingValues'
import { BookingStatusBadge } from './BookingStatusBadge'
import { BookingStatusProgress } from './BookingStatusProgress'
import { PaymentStatusBadge } from './PaymentStatusBadge'

type BookingSummaryBannerProps = {
  booking: Booking
}

type BalanceLineProps = {
  booking: Booking
}

// "£120.00 still to pay" or "Fully paid" under the total.
// Quotes and cancelled bookings have nothing to pay, so nothing shows.
function BalanceLine({ booking }: BalanceLineProps) {
  if (booking.status === 'quote_requested' || booking.status === 'cancelled') {
    return null
  }

  if (booking.balanceDue > 0) {
    return <p className="mt-1 text-sm font-medium text-accent-ink">{formatFare(booking.balanceDue)} still to pay</p>
  }

  return (
    <p className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-success">
      <CircleCheck className="size-4" strokeWidth={2} />
      Fully paid
    </p>
  )
}

// "1 passenger" or "3 passengers"
function getPassengersText(passengers: number): string {
  if (passengers === 1) {
    return '1 passenger'
  }
  return `${passengers} passengers`
}

// The banner at the top of the booking modal: status, pickup time, total, and progress steps
export function BookingSummaryBanner({ booking }: BookingSummaryBannerProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-accent/15 bg-linear-to-br from-accent-soft via-surface to-surface p-4 sm:p-5">
      {/* Decoration only: a soft orange glow in the corner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 size-40 rounded-full bg-accent/10 blur-3xl"
      />

      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <BookingStatusBadge status={booking.status} />
            <PaymentStatusBadge status={booking.paymentStatus} />
            <span className="rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-muted ring-1 ring-inset ring-line">
              {TRIP_TYPE_LABELS[booking.tripType]}
            </span>
          </div>
          <p className="mt-3 flex items-center gap-2 text-base font-semibold tabular-nums text-ink sm:text-lg">
            <CalendarClock className="size-5 shrink-0 text-accent" strokeWidth={2} />
            {formatLongDate(booking.pickupDate)} · {booking.pickupTime}
          </p>
          <p className="mt-1 text-sm text-muted">
            {booking.vehicleName} · {getPassengersText(booking.passengers)}
          </p>
        </div>

        <div className="shrink-0 sm:text-right">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Total fare</p>
          <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums text-ink">{formatFare(booking.total)}</p>
          <BalanceLine booking={booking} />
        </div>
      </div>

      <div className="relative mt-5 border-t border-line pt-4">
        <BookingStatusProgress status={booking.status} />
      </div>
    </div>
  )
}

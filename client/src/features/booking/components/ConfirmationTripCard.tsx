import { Car, Hourglass, Luggage, Plane, Repeat, UserRound, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import type { ConfirmedBooking } from '../types/publicApi'
import { formatDisplayDate } from '../utils/formatDisplayDate'
import { JourneyRouteList } from './JourneyRouteList'

type ConfirmationTripCardProps = {
  booking: ConfirmedBooking
}

// The kind of trip in words, e.g. "One way" or "Return journey"
function getTripLabel(booking: ConfirmedBooking): string {
  if (booking.tripType === 'tour') {
    return 'Tour'
  }
  if (booking.tripType === 'return') {
    return 'Return journey'
  }
  if (booking.tripType === 'hourly') {
    return 'By the hour'
  }
  return 'One way'
}

// A white "boarding pass" card: pickup time and date, the route, a tear line, then the ride details
export function ConfirmationTripCard({ booking }: ConfirmationTripCardProps) {
  let tripLabel = getTripLabel(booking)
  if (booking.distanceMiles > 0) {
    tripLabel = `${tripLabel} · ${booking.distanceMiles} mi`
  }

  return (
    <article className="overflow-hidden rounded-[28px] bg-surface text-ink shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)] ring-1 ring-black/5">
      {/* Thin brand-colour strip along the top */}
      <div aria-hidden="true" className="h-1 bg-linear-to-r from-accent-bright via-accent to-accent-bright" />

      <div className="p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent-ink">Pick-up</p>
            <p className="mt-2 text-5xl font-semibold leading-none tracking-[-0.04em] tabular-nums">
              {booking.pickupTime}
            </p>
            <p className="mt-2 text-sm font-medium text-muted">{formatDisplayDate(booking.pickupDate)}</p>
          </div>
          <span className="rounded-full bg-surface-muted px-3 py-1.5 text-xs font-semibold text-ink ring-1 ring-line">
            {tripLabel}
          </span>
        </div>

        {booking.tripType === 'tour' && <p className="mt-6 text-lg font-semibold">{booking.tourName}</p>}

        <div className="mt-8">
          <JourneyRouteList pickup={booking.pickup} via={booking.via} dropoff={booking.dropoff} />
        </div>
      </div>

      <TearLine />

      <ul className="grid grid-cols-2 gap-x-6 gap-y-6 p-6 sm:grid-cols-3 sm:p-8">
        <TripDetail label="Passenger" icon={<UserRound className="size-4" strokeWidth={2} />}>
          {booking.customerName}
        </TripDetail>
        <TripDetail label="Vehicle" icon={<Car className="size-4" strokeWidth={2} />}>
          {booking.vehicleName}
        </TripDetail>
        <TripDetail label="Passengers" icon={<Users className="size-4" strokeWidth={2} />}>
          {booking.passengers}
        </TripDetail>
        <TripDetail label="Luggage" icon={<Luggage className="size-4" strokeWidth={2} />}>
          {booking.luggage}
        </TripDetail>
        {booking.flightNo && (
          <TripDetail label="Flight" icon={<Plane className="size-4" strokeWidth={2} />}>
            {booking.flightNo}
          </TripDetail>
        )}
        {booking.tripType === 'hourly' && (
          <TripDetail label="Duration" icon={<Hourglass className="size-4" strokeWidth={2} />}>
            {booking.hourlyDuration} hours
          </TripDetail>
        )}
        {booking.tripType === 'return' && (
          <TripDetail label="Return" icon={<Repeat className="size-4" strokeWidth={2} />}>
            {formatDisplayDate(booking.returnDate)} at {booking.returnTime}
          </TripDetail>
        )}
      </ul>
    </article>
  )
}

// Dashed "tear here" line with a half-circle cut-out on each side, like a ticket
function TearLine() {
  return (
    <div aria-hidden="true" className="relative">
      <span className="absolute -left-3 top-1/2 size-6 -translate-y-1/2 rounded-full bg-night" />
      <span className="absolute -right-3 top-1/2 size-6 -translate-y-1/2 rounded-full bg-night" />
      <div className="mx-6 border-t-2 border-dashed border-line sm:mx-8" />
    </div>
  )
}

type TripDetailProps = {
  label: string
  icon: ReactNode
  children: ReactNode
}

// One item under the tear line, e.g. an icon with "Vehicle / Green Class"
function TripDetail({ label, icon, children }: TripDetailProps) {
  return (
    <li className="flex min-w-0 items-start gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-ink">{icon}</span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
        <p className="mt-0.5 break-words text-sm font-semibold tabular-nums">{children}</p>
      </div>
    </li>
  )
}

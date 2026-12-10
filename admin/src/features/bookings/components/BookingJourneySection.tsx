import { MapPin } from 'lucide-react'
import { TRIP_TYPE_LABELS } from '../constants/tripTypes'
import type { Booking } from '../types/booking'
import { formatLongDate } from '../utils/formatBookingValues'
import { BookingInfoItem } from './BookingInfoItem'
import { BookingSection } from './BookingSection'

type BookingJourneySectionProps = {
  booking: Booking
}

// One point on the route, e.g. the pick-up
type RouteStop = {
  label: string
  address: string
  // Tailwind classes for the marker on the line (shape and colour)
  markerClasses: string
}

// One "label: value" pair in the details grid
type JourneyDetail = {
  label: string
  value: string
}

// Pick-up, any stops on the way, then the drop-off (hourly hires and tours may have none)
function getRouteStops(booking: Booking): RouteStop[] {
  const stops: RouteStop[] = [
    { label: 'Pick-up', address: booking.pickup, markerClasses: 'rounded-full bg-emerald-500 ring-4 ring-emerald-500/15' },
  ]

  let stopNumber = 1
  for (const address of booking.via) {
    stops.push({ label: `Stop ${stopNumber}`, address, markerClasses: 'rounded-full bg-surface ring-2 ring-inset ring-muted/50' })
    stopNumber = stopNumber + 1
  }

  if (booking.dropoff) {
    stops.push({ label: 'Drop-off', address: booking.dropoff, markerClasses: 'rounded-[3px] bg-accent ring-4 ring-accent/15' })
  }
  return stops
}

// The date, return, length of the trip and trip type
function getJourneyDetails(booking: Booking): JourneyDetail[] {
  const details: JourneyDetail[] = [
    { label: 'Pickup', value: `${formatLongDate(booking.pickupDate)} · ${booking.pickupTime}` },
  ]

  if (booking.tripType === 'return') {
    details.push({ label: 'Return', value: `${formatLongDate(booking.returnDate)} · ${booking.returnTime}` })
  }

  if (booking.tripType === 'tour') {
    details.push({ label: 'Tour', value: booking.tourName })
  } else if (booking.tripType === 'hourly') {
    details.push({ label: 'Duration', value: `${booking.hourlyDuration} hours` })
  } else if (booking.distanceMiles > 0) {
    details.push({ label: 'Distance', value: `${booking.distanceMiles} miles` })
  } else {
    // Older fixed price bookings were saved without a distance
    details.push({ label: 'Distance', value: 'Not available' })
  }

  details.push({ label: 'Trip type', value: TRIP_TYPE_LABELS[booking.tripType] })
  return details
}

// The route as a vertical line of stops, with the trip's date and length underneath
export function BookingJourneySection({ booking }: BookingJourneySectionProps) {
  const stops = getRouteStops(booking)
  const details = getJourneyDetails(booking)

  return (
    <BookingSection title="Journey" icon={MapPin}>
      <ol>
        {stops.map((stop, index) => {
          const isLast = index === stops.length - 1
          return (
            <li key={index} className="relative flex gap-3 pb-5 last:pb-0">
              {/* Dashed line down to the next stop */}
              {!isLast && (
                <span aria-hidden="true" className="absolute -bottom-1 left-[5px] top-4 border-l border-dashed border-muted/40" />
              )}
              <span aria-hidden="true" className={`relative mt-1 size-3 shrink-0 ${stop.markerClasses}`} />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{stop.label}</p>
                <p className="mt-0.5 break-words text-sm font-medium text-ink">{stop.address}</p>
              </div>
            </li>
          )
        })}
      </ol>

      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4">
        {details.map((detail) => (
          <BookingInfoItem key={detail.label} label={detail.label} value={detail.value} />
        ))}
      </dl>
    </BookingSection>
  )
}

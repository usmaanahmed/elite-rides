import { CarFront } from 'lucide-react'
import type { Booking } from '../types/booking'
import { BookingInfoItem } from './BookingInfoItem'
import { BookingSection } from './BookingSection'

type BookingRideSectionProps = {
  booking: Booking
}

// Names of the extras the customer chose, e.g. ["Baby seat × 1", "Meet & greet"]
function getExtraNames(booking: Booking): string[] {
  const extras = booking.extras
  const names: string[] = []
  if (extras.babySeats > 0) names.push(`Baby seat × ${extras.babySeats}`)
  if (extras.boosterSeats > 0) names.push(`Booster seat × ${extras.boosterSeats}`)
  if (extras.meetAndGreet) names.push('Meet & greet')
  if (extras.extraLuggage > 0) names.push(`Extra luggage × ${extras.extraLuggage}`)
  if (extras.specialLuggage > 0) names.push(`Special luggage × ${extras.specialLuggage}`)
  if (extras.wheelchair) names.push('Wheelchair')
  if (extras.pet) names.push('Pet')
  return names
}

// Vehicle, passengers, luggage, flight, extras and the customer's notes
export function BookingRideSection({ booking }: BookingRideSectionProps) {
  const extraNames = getExtraNames(booking)

  return (
    <BookingSection title="Ride details" icon={CarFront}>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
        <BookingInfoItem label="Vehicle" value={booking.vehicleName} />
        <BookingInfoItem label="Passengers" value={String(booking.passengers)} />
        <BookingInfoItem label="Luggage" value={`${booking.luggage} bags`} />
        {booking.flightNo && <BookingInfoItem label="Flight no." value={booking.flightNo} />}
        {booking.arrivalFrom && <BookingInfoItem label="Arriving from" value={booking.arrivalFrom} />}
        {booking.waitingMinutes > 0 && <BookingInfoItem label="Waiting time" value={`${booking.waitingMinutes} minutes`} />}
        {booking.couponCode && <BookingInfoItem label="Coupon" value={booking.couponCode} />}
      </dl>

      <div className="mt-4 border-t border-line pt-4">
        <p className="text-xs text-muted">Extras</p>
        {extraNames.length === 0 && <p className="mt-1 text-sm font-medium text-ink">None</p>}
        {extraNames.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {extraNames.map((name) => (
              <li
                key={name}
                className="rounded-full bg-surface-muted px-2.5 py-1 text-xs font-medium text-ink ring-1 ring-inset ring-line"
              >
                {name}
              </li>
            ))}
          </ul>
        )}
      </div>

      {booking.notes && (
        <div className="mt-4 border-t border-line pt-4">
          <p className="text-xs text-muted">Notes from the customer</p>
          <p className="mt-2 whitespace-pre-line break-words rounded-xl bg-surface-muted p-3 text-sm text-ink">{booking.notes}</p>
        </div>
      )}
    </BookingSection>
  )
}

import type { Booking } from '../types/booking'

type BookingRouteCellProps = {
  booking: Booking
}

// What the second line shows. Hourly hires and tours may have no drop-off address.
function getEndText(booking: Booking): string {
  if (booking.dropoff) {
    return booking.dropoff
  }
  if (booking.tripType === 'tour' && booking.tourName) {
    return booking.tourName
  }
  if (booking.tripType === 'hourly') {
    return `Hourly hire · ${booking.hourlyDuration} hrs`
  }
  return 'No drop-off'
}

// "+1 stop" or "+2 stops"
function getViaText(viaCount: number): string {
  if (viaCount === 1) {
    return '+1 stop'
  }
  return `+${viaCount} stops`
}

// Pick-up and drop-off in the table, joined by a small dashed line:
//   ● Heathrow Terminal 5
//   ┊
//   ■ The Savoy, Strand
// Long addresses are cut short; hovering shows the full text.
export function BookingRouteCell({ booking }: BookingRouteCellProps) {
  const endText = getEndText(booking)

  return (
    <div className="w-60 text-[13px]">
      <div className="flex items-center gap-2.5">
        <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-emerald-500" />
        <span className="truncate text-ink" title={booking.pickup}>
          <span className="sr-only">From </span>
          {booking.pickup}
        </span>
      </div>

      {/* The dashed line sits under the middle of the dots */}
      <div className="ml-[3px] flex h-2.5 items-center border-l border-dashed border-muted/40 pl-3.5">
        {booking.via.length > 0 && (
          <span className="text-[10px] font-medium leading-none text-muted">{getViaText(booking.via.length)}</span>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        <span aria-hidden="true" className="size-2 shrink-0 rounded-[3px] bg-accent" />
        <span className="truncate text-ink" title={endText}>
          <span className="sr-only">To </span>
          {endText}
        </span>
      </div>
    </div>
  )
}

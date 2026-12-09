import { Button } from '../../../shared/components/buttons/Button'
import { Alert } from '../../../shared/components/feedback/Alert'
import { useChangeBookingStatus } from '../hooks/useBookings'
import type { Booking } from '../types/booking'

type BookingStatusActionsProps = {
  booking: Booking
}

// Button that moves a booking forward (approve / confirm / complete).
// There is no delete or cancel option here on purpose.
export function BookingStatusActions({ booking }: BookingStatusActionsProps) {
  const statusMutation = useChangeBookingStatus()

  // Finished bookings cannot change any more
  if (booking.status === 'completed' || booking.status === 'cancelled') {
    return null
  }

  // The one "forward" step that is possible from the current status
  let forwardLabel = 'Mark as completed'
  let forwardStatus: 'confirmed' | 'completed' = 'completed'
  if (booking.status === 'quote_requested') {
    forwardLabel = 'Approve quote'
    forwardStatus = 'confirmed'
  } else if (booking.status === 'pending') {
    forwardLabel = 'Confirm booking'
    forwardStatus = 'confirmed'
  }

  function moveForward() {
    statusMutation.mutate({ bookingId: booking.id, status: forwardStatus })
  }

  return (
    <div className="space-y-3">
      {statusMutation.isError && <Alert variant="error" title={statusMutation.error.message} />}

      <div className="flex flex-wrap gap-2.5">
        <Button onClick={moveForward} isLoading={statusMutation.isPending}>
          {forwardLabel}
        </Button>
      </div>
    </div>
  )
}

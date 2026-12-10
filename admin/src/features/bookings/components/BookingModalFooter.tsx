import { CheckCheck, CircleCheck, type LucideIcon } from 'lucide-react'
import { Button } from '../../../shared/components/buttons/Button'
import { Alert } from '../../../shared/components/feedback/Alert'
import { useChangeBookingStatus } from '../hooks/useBookings'
import type { Booking, BookingStatus } from '../types/booking'

type BookingModalFooterProps = {
  booking: Booking
  onClose: () => void
}

// The one "forward" step that is possible from a status
type NextStep = {
  label: string
  status: 'confirmed' | 'completed'
  icon: LucideIcon
}

// Works out the next step for a booking. null = finished (completed or cancelled).
function getNextStep(status: BookingStatus): NextStep | null {
  if (status === 'quote_requested') {
    return { label: 'Approve quote', status: 'confirmed', icon: CircleCheck }
  }
  if (status === 'pending') {
    return { label: 'Confirm booking', status: 'confirmed', icon: CircleCheck }
  }
  if (status === 'confirmed') {
    return { label: 'Mark as completed', status: 'completed', icon: CheckCheck }
  }
  return null
}

// The bottom bar of the booking modal: a Close button, plus the button that moves the
// booking forward (approve / confirm / complete).
// There is no delete or cancel option here on purpose.
export function BookingModalFooter({ booking, onClose }: BookingModalFooterProps) {
  const statusMutation = useChangeBookingStatus()
  const nextStep = getNextStep(booking.status)

  function moveForward() {
    if (nextStep === null) return
    statusMutation.mutate({ bookingId: booking.id, status: nextStep.status })
  }

  return (
    <div className="space-y-3">
      {statusMutation.isError && <Alert variant="error" title={statusMutation.error.message} />}

      <div className="flex items-center justify-between gap-3">
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
        {nextStep && (
          <Button icon={nextStep.icon} onClick={moveForward} isLoading={statusMutation.isPending}>
            {nextStep.label}
          </Button>
        )}
        {!nextStep && <p className="text-right text-sm text-muted">No further steps for this booking</p>}
      </div>
    </div>
  )
}

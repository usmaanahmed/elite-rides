import { Timer } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../shared/components/buttons/Button'
import { Alert } from '../../../shared/components/feedback/Alert'
import { TextInput } from '../../../shared/components/inputs/TextInput'
import { useSetWaitingTime } from '../hooks/useBookings'
import type { Booking } from '../types/booking'
import { formatFare } from '../utils/formatBookingValues'
import { BookingSection } from './BookingSection'

type BookingWaitingFormProps = {
  booking: Booking
}

// Lets the admin add the waiting time after a job. The charge is added to the total.
export function BookingWaitingForm({ booking }: BookingWaitingFormProps) {
  const waitingMutation = useSetWaitingTime()
  const [minutesText, setMinutesText] = useState(String(booking.waitingMinutes))
  const [fieldError, setFieldError] = useState('')

  // Only jobs that are confirmed or finished can have waiting time
  if (booking.status !== 'confirmed' && booking.status !== 'completed') {
    return null
  }

  function saveWaitingTime() {
    setFieldError('')
    if (!/^\d+$/.test(minutesText.trim())) {
      setFieldError('Enter the minutes as a whole number')
      return
    }
    waitingMutation.mutate({ bookingId: booking.id, minutes: Number(minutesText) })
  }

  return (
    <BookingSection title="Waiting time" icon={Timer}>
      <p className="mb-3 text-xs text-muted">How long the driver waited. The charge is added to the total.</p>

      <div className="space-y-2.5">
        {fieldError && <Alert variant="error" title={fieldError} />}
        {waitingMutation.isError && <Alert variant="error" title={waitingMutation.error.message} />}

        <TextInput
          id="waitingMinutes"
          aria-label="Waiting time in minutes"
          inputMode="numeric"
          suffix="min"
          value={minutesText}
          onChange={(event) => setMinutesText(event.target.value)}
        />
        <Button variant="secondary" onClick={saveWaitingTime} isLoading={waitingMutation.isPending} className="w-full">
          Save waiting time
        </Button>
      </div>

      {booking.waitingCharge > 0 && (
        <p className="mt-3 text-xs text-muted">
          Current charge: <span className="font-semibold tabular-nums text-ink">{formatFare(booking.waitingCharge)}</span>
        </p>
      )}
    </BookingSection>
  )
}

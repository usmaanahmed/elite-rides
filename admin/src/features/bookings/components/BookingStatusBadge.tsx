import { BOOKING_STATUS_COLOURS } from '../constants/bookingColours'
import { BOOKING_STATUS_LABELS } from '../constants/paymentMethods'
import type { BookingStatus } from '../types/booking'
import { DotBadge } from './DotBadge'

type BookingStatusBadgeProps = {
  status: BookingStatus
}

// A coloured pill showing a booking's status, e.g. "● Confirmed"
export function BookingStatusBadge({ status }: BookingStatusBadgeProps) {
  return <DotBadge label={BOOKING_STATUS_LABELS[status]} colours={BOOKING_STATUS_COLOURS[status]} />
}

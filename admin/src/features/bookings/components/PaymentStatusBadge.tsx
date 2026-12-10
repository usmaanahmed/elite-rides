import { PAYMENT_STATUS_COLOURS } from '../constants/bookingColours'
import { PAYMENT_STATUS_LABELS } from '../constants/paymentMethods'
import type { PaymentStatus } from '../types/booking'
import { DotBadge } from './DotBadge'

type PaymentStatusBadgeProps = {
  status: PaymentStatus
}

// A coloured pill showing how much of a booking is paid, e.g. "● Part paid"
export function PaymentStatusBadge({ status }: PaymentStatusBadgeProps) {
  return <DotBadge label={PAYMENT_STATUS_LABELS[status]} colours={PAYMENT_STATUS_COLOURS[status]} />
}

import { formatMoney } from '../../../shared/utils/formatMoney'
import type { ConfirmedBooking } from '../types/publicApi'

// Short label and longer sentence about how the booking is being paid, for the thank-you page
export type PaymentText = {
  // e.g. "Paid", "Pay in the car"
  label: string
  // e.g. "Pay £110.67 to your driver"
  detail: string
  // true = nothing left to pay
  isPaid: boolean
}

// How the booking is being paid, in words
export function getPaymentText(booking: ConfirmedBooking): PaymentText {
  if (booking.paymentStatus === 'paid') {
    return {
      label: 'Paid',
      detail: 'Paid in full by card',
      isPaid: true,
    }
  }

  if (booking.paymentMethod === 'pay_cash') {
    return {
      label: 'Pay in the car',
      detail: `Pay ${formatMoney(booking.balanceDue)} to your driver`,
      isPaid: false,
    }
  }

  return {
    label: 'Payment due',
    detail: `Card payment of ${formatMoney(booking.balanceDue)} due`,
    isPaid: false,
  }
}

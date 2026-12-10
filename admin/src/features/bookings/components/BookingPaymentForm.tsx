import { Wallet } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../shared/components/buttons/Button'
import { Alert } from '../../../shared/components/feedback/Alert'
import { SelectInput, type SelectOption } from '../../../shared/components/inputs/SelectInput'
import { TextInput } from '../../../shared/components/inputs/TextInput'
import { PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS } from '../constants/paymentMethods'
import { useUpdatePayment } from '../hooks/useBookings'
import type { Booking, PaymentStatus } from '../types/booking'
import { BookingSection } from './BookingSection'

type BookingPaymentFormProps = {
  booking: Booking
}

const PAYMENT_STATUS_OPTIONS: SelectOption[] = [
  { value: 'pending', label: PAYMENT_STATUS_LABELS.pending },
  { value: 'partially_paid', label: PAYMENT_STATUS_LABELS.partially_paid },
  { value: 'paid', label: PAYMENT_STATUS_LABELS.paid },
]

// Lets the admin record a payment, e.g. cash taken in the car
export function BookingPaymentForm({ booking }: BookingPaymentFormProps) {
  const paymentMutation = useUpdatePayment()
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(booking.paymentStatus)
  const [amountText, setAmountText] = useState(String(booking.amountPaid))
  const [fieldError, setFieldError] = useState('')

  // Cancelled bookings take no more payments
  if (booking.status === 'cancelled') {
    return null
  }

  function savePayment() {
    setFieldError('')
    let amountPaid = 0
    if (paymentStatus === 'partially_paid') {
      if (!/^\d+(\.\d{1,2})?$/.test(amountText.trim())) {
        setFieldError('Enter the amount like 20 or 12.50')
        return
      }
      amountPaid = Number(amountText)
    }
    paymentMutation.mutate({ bookingId: booking.id, paymentStatus, amountPaid })
  }

  return (
    <BookingSection title="Record payment" icon={Wallet}>
      <p className="mb-3 text-xs text-muted">
        Paying by <span className="font-semibold text-ink">{PAYMENT_METHOD_LABELS[booking.paymentMethod]}</span>
      </p>

      <div className="space-y-2.5">
        {fieldError && <Alert variant="error" title={fieldError} />}
        {paymentMutation.isError && <Alert variant="error" title={paymentMutation.error.message} />}

        <SelectInput
          id="paymentStatus"
          aria-label="Payment status"
          options={PAYMENT_STATUS_OPTIONS}
          value={paymentStatus}
          onChange={(event) => setPaymentStatus(event.target.value as PaymentStatus)}
        />
        {paymentStatus === 'partially_paid' && (
          <TextInput
            id="amountPaid"
            aria-label="Amount paid so far"
            placeholder="Amount paid so far"
            inputMode="decimal"
            prefix="£"
            value={amountText}
            onChange={(event) => setAmountText(event.target.value)}
          />
        )}
        <Button variant="secondary" onClick={savePayment} isLoading={paymentMutation.isPending} className="w-full">
          Save payment
        </Button>
      </div>
    </BookingSection>
  )
}

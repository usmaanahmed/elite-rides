import { Modal } from '../../../shared/components/modals/Modal'
import type { Booking } from '../types/booking'
import { formatCreatedAt } from '../utils/formatBookingValues'
import { BookingJourneySection } from './BookingJourneySection'
import { BookingModalFooter } from './BookingModalFooter'
import { BookingPassengerSection } from './BookingPassengerSection'
import { BookingPaymentForm } from './BookingPaymentForm'
import { BookingPriceSection } from './BookingPriceSection'
import { BookingRideSection } from './BookingRideSection'
import { BookingSummaryBanner } from './BookingSummaryBanner'
import { BookingWaitingForm } from './BookingWaitingForm'

type BookingDetailsModalProps = {
  // The booking to show. null = the modal is closed.
  booking: Booking | null
  onClose: () => void
}

// Everything about one booking: a summary banner on top, then the journey and ride on the
// left, and the passenger, price and payment tools on the right (one column on phones).
export function BookingDetailsModal({ booking, onClose }: BookingDetailsModalProps) {
  let title = 'Booking'
  let description = ''
  if (booking) {
    title = `Booking ${booking.bookingNumber}`
    const createdAt = formatCreatedAt(booking.createdAt)
    if (createdAt) {
      description = `Booked on ${createdAt}`
    }
  }

  return (
    <Modal
      isOpen={booking !== null}
      onClose={onClose}
      title={title}
      description={description}
      size="extraLarge"
      // key gives each booking a fresh footer, so an old error message doesn't carry over
      footer={booking && <BookingModalFooter key={booking.id} booking={booking} onClose={onClose} />}
    >
      {booking && (
        <div className="space-y-5">
          <BookingSummaryBanner booking={booking} />

          <div className="grid gap-5 lg:grid-cols-5">
            <div className="space-y-5 lg:col-span-3">
              <BookingJourneySection booking={booking} />
              <BookingRideSection booking={booking} />
            </div>

            <div className="space-y-5 lg:col-span-2">
              <BookingPassengerSection booking={booking} />
              <BookingPriceSection booking={booking} />
              {/* key makes the forms start fresh with the values of whichever booking is open */}
              <BookingPaymentForm
                key={`payment-${booking.id}-${booking.paymentStatus}-${booking.amountPaid}`}
                booking={booking}
              />
              <BookingWaitingForm key={`waiting-${booking.id}-${booking.waitingMinutes}`} booking={booking} />
            </div>
          </div>
        </div>
      )}
    </Modal>
  )
}

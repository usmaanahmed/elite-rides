import { getTodayDateString } from '../../../shared/utils/getTodayDateString'
import type { Booking, BookingStats } from '../types/booking'

// True for bookings that still have to happen (not finished and not cancelled)
function isOpenBooking(booking: Booking): boolean {
  return booking.status === 'quote_requested' || booking.status === 'pending' || booking.status === 'confirmed'
}

// True for bookings that count towards the money totals.
// A quote is not a booking yet, and a cancelled booking earns nothing.
function isBilledBooking(booking: Booking): boolean {
  return booking.status !== 'quote_requested' && booking.status !== 'cancelled'
}

// Works out the numbers for the stat cards from a list of bookings
export function getBookingStats(bookings: Booking[]): BookingStats {
  const today = getTodayDateString()

  let upcomingBookings = 0
  let billedBookings = 0
  let revenue = 0
  let amountCollected = 0
  let balanceDue = 0
  let quoteRequests = 0
  let awaitingConfirmation = 0

  for (const booking of bookings) {
    if (booking.status === 'quote_requested') {
      quoteRequests = quoteRequests + 1
    }
    if (booking.status === 'pending') {
      awaitingConfirmation = awaitingConfirmation + 1
    }

    // "YYYY-MM-DD" dates can be compared as text
    if (isOpenBooking(booking) && booking.pickupDate >= today) {
      upcomingBookings = upcomingBookings + 1
    }

    if (isBilledBooking(booking)) {
      billedBookings = billedBookings + 1
      revenue = revenue + booking.total
      amountCollected = amountCollected + booking.amountPaid
      balanceDue = balanceDue + booking.balanceDue
    }
  }

  let averageFare = 0
  if (billedBookings > 0) {
    averageFare = revenue / billedBookings
  }

  return {
    totalBookings: bookings.length,
    upcomingBookings,
    revenue,
    averageFare,
    amountCollected,
    balanceDue,
    quoteRequests,
    awaitingConfirmation,
  }
}

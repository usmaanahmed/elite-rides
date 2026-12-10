import type { Booking, BookingFilters, BookingStatus, BookingStatusCounts } from '../types/booking'

// True when the booking matches every filter in the panel (payment, trip type, vehicle).
// The status tab is checked separately, and the date range is already applied by the server.
function matchesFilters(booking: Booking, filters: BookingFilters): boolean {
  if (filters.paymentStatus !== '' && booking.paymentStatus !== filters.paymentStatus) {
    return false
  }
  if (filters.paymentMethod !== '' && booking.paymentMethod !== filters.paymentMethod) {
    return false
  }
  if (filters.tripType !== '' && booking.tripType !== filters.tripType) {
    return false
  }
  if (filters.vehicleId !== '' && booking.vehicleId !== filters.vehicleId) {
    return false
  }
  return true
}

// Keeps the bookings that match the filter panel (not the status tab)
export function filterBookings(bookings: Booking[], filters: BookingFilters): Booking[] {
  return bookings.filter((booking) => matchesFilters(booking, filters))
}

// Keeps the bookings with the chosen status. An empty status keeps them all.
export function filterBookingsByStatus(bookings: Booking[], status: BookingStatus | ''): Booking[] {
  if (status === '') {
    return bookings
  }
  return bookings.filter((booking) => booking.status === status)
}

// Counts the bookings of each status, for the numbers on the status tabs
export function countBookingsByStatus(bookings: Booking[]): BookingStatusCounts {
  const counts: BookingStatusCounts = {
    all: bookings.length,
    quote_requested: 0,
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
  }
  for (const booking of bookings) {
    counts[booking.status] = counts[booking.status] + 1
  }
  return counts
}

// How many filters in the panel are switched on (the status tab is not counted)
export function countActiveFilters(filters: BookingFilters): number {
  let count = 0
  if (filters.datePreset !== 'all') count = count + 1
  if (filters.paymentStatus !== '') count = count + 1
  if (filters.paymentMethod !== '') count = count + 1
  if (filters.tripType !== '') count = count + 1
  if (filters.vehicleId !== '') count = count + 1
  return count
}

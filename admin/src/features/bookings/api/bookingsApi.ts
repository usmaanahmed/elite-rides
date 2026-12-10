import { apiFetch } from '../../../shared/api/apiFetch'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { Booking, BookingDateRange, BookingList, BookingStatus, NewBooking, PaymentStatus } from '../types/booking'

// The newest bookings are loaded in one go and searched/sorted in the table.
// Use the pickup date filter to look further back.
const BOOKINGS_LIMIT = 1000

// Loads the bookings with a pickup date inside the range.
// The other filters (status, payment, vehicle…) are applied in the browser, so the
// status tabs can show a count for every status from this one list.
export async function getBookings(dateRange: BookingDateRange): Promise<BookingList> {
  const params = new URLSearchParams({ limit: String(BOOKINGS_LIMIT) })
  if (dateRange.dateFrom) params.set('dateFrom', dateRange.dateFrom)
  if (dateRange.dateTo) params.set('dateTo', dateRange.dateTo)

  const response = await apiFetch(`/bookings?${params.toString()}`)
  return (await readJsonResponse(response)) as BookingList
}

// Creates a booking. The server works out the price again, so none is sent.
export async function addBooking(booking: NewBooking): Promise<Booking> {
  const response = await apiFetch('/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(booking),
  })
  return (await readJsonResponse(response)) as Booking
}

// Moves a booking to a new status, e.g. pending -> confirmed
export async function changeBookingStatus(bookingId: string, status: Exclude<BookingStatus, 'quote_requested'>): Promise<Booking> {
  const response = await apiFetch(`/bookings/${bookingId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  })
  return (await readJsonResponse(response)) as Booking
}

// Deletes many bookings at once. Returns how many were deleted.
export async function deleteBookings(bookingIds: string[]): Promise<number> {
  const response = await apiFetch('/bookings/delete-many', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids: bookingIds }),
  })
  const result = (await readJsonResponse(response)) as { deletedCount: number }
  return result.deletedCount
}

// Sets how long the driver waited. The server adds the charge to the total.
export async function setWaitingTime(bookingId: string, minutes: number): Promise<Booking> {
  const response = await apiFetch(`/bookings/${bookingId}/waiting`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ minutes }),
  })
  return (await readJsonResponse(response)) as Booking
}

// Updates how much of the booking has been paid
export async function updatePayment(bookingId: string, paymentStatus: PaymentStatus, amountPaid: number): Promise<Booking> {
  const response = await apiFetch(`/bookings/${bookingId}/payment`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ paymentStatus, amountPaid }),
  })
  return (await readJsonResponse(response)) as Booking
}

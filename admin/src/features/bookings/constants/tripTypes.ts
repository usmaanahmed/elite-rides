import type { BookingTripType } from '../types/booking'

// What each trip type is called on screen
export const TRIP_TYPE_LABELS: Record<BookingTripType, string> = {
  one_way: 'One way',
  return: 'Return',
  hourly: 'Hourly hire',
  tour: 'Tour',
}

import type { BookingStatus } from '../../bookings/types/booking'
import type { ExtraKey, LeadTimeBucket } from '../types/dashboard'

// Short names for the lead time columns, e.g. "2–3 days"
export const LEAD_TIME_LABELS: Record<LeadTimeBucket, string> = {
  same_day: 'Same day',
  next_day: '1 day',
  '2_3_days': '2–3 days',
  '4_7_days': '4–7 days',
  '8_14_days': '8–14 days',
  '15_30_days': '15–30 days',
  over_30_days: '30+ days',
}

// Shorter names for the lead time chart's axis, which has little room.
// The axis title says these are days.
export const LEAD_TIME_AXIS_LABELS: Record<LeadTimeBucket, string> = {
  same_day: '0',
  next_day: '1',
  '2_3_days': '2–3',
  '4_7_days': '4–7',
  '8_14_days': '8–14',
  '15_30_days': '15–30',
  over_30_days: '30+',
}

// What each extra is called on screen
export const EXTRA_LABELS: Record<ExtraKey, string> = {
  meetAndGreet: 'Meet & greet',
  babySeats: 'Baby seat',
  boosterSeats: 'Booster seat',
  extraLuggage: 'Extra luggage',
  specialLuggage: 'Special luggage',
  wheelchair: 'Wheelchair access',
  pet: 'Pet on board',
}

// Rows of the demand heatmap, Monday first (same order as the server sends them)
export const WEEKDAY_SHORT_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const WEEKDAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

// Colour of each booking status in the pipeline bar. The same hues as the status badges in
// the bookings table, so a status looks the same everywhere. Amber and emerald use a deeper
// shade in dark mode (checked with the colour-blind palette validator in both modes).
export const STATUS_BAR_COLOURS: Record<BookingStatus, string> = {
  quote_requested: 'bg-violet-500',
  pending: 'bg-amber-500 dark:bg-amber-600',
  confirmed: 'bg-sky-500',
  completed: 'bg-emerald-500 dark:bg-emerald-600',
  cancelled: 'bg-rose-500',
}

// Shorter status names for the pipeline card
export const STATUS_SHORT_LABELS: Record<BookingStatus, string> = {
  quote_requested: 'Quote requested',
  pending: 'Awaiting payment',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

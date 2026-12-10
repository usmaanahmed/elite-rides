import type { BookingFilters, DatePreset } from '../types/booking'

// No status tab picked and no filters set: every booking shows
export const EMPTY_BOOKING_FILTERS: BookingFilters = {
  status: '',
  datePreset: 'all',
  dateFrom: '',
  dateTo: '',
  paymentStatus: '',
  paymentMethod: '',
  tripType: '',
  vehicleId: '',
}

// What each pickup date choice is called on screen
export const DATE_PRESET_LABELS: Record<DatePreset, string> = {
  all: 'Any date',
  today: 'Today',
  tomorrow: 'Tomorrow',
  next7Days: 'Next 7 days',
  thisMonth: 'This month',
  last30Days: 'Last 30 days',
  custom: 'Custom range',
}

import { getDateString, getDateStringInDays, getTodayDateString } from '../../../shared/utils/getTodayDateString'
import type { BookingDateRange, DatePreset } from '../types/booking'

// Turns a quick date choice (e.g. "Next 7 days") into a real "YYYY-MM-DD" date range.
// "all" and "custom" give an empty range: no limit, or the admin types the dates.
export function getDatePresetRange(preset: DatePreset): BookingDateRange {
  const today = getTodayDateString()

  if (preset === 'today') {
    return { dateFrom: today, dateTo: today }
  }

  if (preset === 'tomorrow') {
    const tomorrow = getDateStringInDays(1)
    return { dateFrom: tomorrow, dateTo: tomorrow }
  }

  if (preset === 'next7Days') {
    // Today plus the next 6 days = 7 days
    return { dateFrom: today, dateTo: getDateStringInDays(6) }
  }

  if (preset === 'last30Days') {
    return { dateFrom: getDateStringInDays(-29), dateTo: today }
  }

  if (preset === 'thisMonth') {
    const now = new Date()
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
    // Day 0 of next month is the last day of this month
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    return { dateFrom: getDateString(firstDay), dateTo: getDateString(lastDay) }
  }

  return { dateFrom: '', dateTo: '' }
}

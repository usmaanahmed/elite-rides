import type { DayWindow, TrendUnit } from '../types/dashboard'

// Date text for the dashboard. The server sends plain days ("2026-12-14") and months ("2026-12")
// in the company's time zone. Each one is read as midday UTC and shown in UTC, so the day
// never moves because of the admin's own time zone.

const shortDayFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const dayWithYearFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})
const weekdayDayFormatter = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})
const shortMonthFormatter = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' })
const monthWithYearFormatter = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const weekdayFormatter = new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'UTC' })

// "2026-12-14" → a Date at midday UTC
function toDate(day: string): Date {
  return new Date(`${day}T12:00:00Z`)
}

// "2026-12-14" → "14 Dec"
export function formatShortDay(day: string): string {
  return shortDayFormatter.format(toDate(day))
}

// "2026-12-14" → "14 Dec 2026"
export function formatDayWithYear(day: string): string {
  return dayWithYearFormatter.format(toDate(day))
}

// "2026-12-14" → "Mon 14 Dec"
export function formatWeekdayDay(day: string): string {
  return weekdayDayFormatter.format(toDate(day))
}

// "2026-12-14" → "Mon"
export function formatWeekday(day: string): string {
  return weekdayFormatter.format(toDate(day))
}

// The x-axis label of a trend point: "14 Dec" for a day, "Dec" for a month
export function formatTrendLabel(key: string, unit: TrendUnit): string {
  if (unit === 'month') {
    return shortMonthFormatter.format(toDate(`${key}-01`))
  }
  return formatShortDay(key)
}

// The tooltip heading of a trend point: "Mon 14 Dec" for a day, "December 2026" for a month
export function formatTrendHeading(key: string, unit: TrendUnit): string {
  if (unit === 'month') {
    return monthWithYearFormatter.format(toDate(`${key}-01`))
  }
  return formatWeekdayDay(key)
}

// A period as text: "15 Nov – 14 Dec 2026", or "1 Dec 2025 – 14 Jan 2026" across two years
export function formatPeriod(period: DayWindow): string {
  const firstYear = period.firstDay.slice(0, 4)
  const lastYear = period.lastDay.slice(0, 4)
  if (firstYear === lastYear) {
    return `${formatShortDay(period.firstDay)} – ${formatDayWithYear(period.lastDay)}`
  }
  return `${formatDayWithYear(period.firstDay)} – ${formatDayWithYear(period.lastDay)}`
}

// "Today", "Tomorrow" or e.g. "Wed 16 Dec"
export function formatRelativeDay(day: string, today: string, tomorrow: string): string {
  if (day === today) {
    return 'Today'
  }
  if (day === tomorrow) {
    return 'Tomorrow'
  }
  return formatWeekdayDay(day)
}

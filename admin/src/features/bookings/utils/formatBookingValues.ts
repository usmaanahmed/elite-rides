import { getDateStringInDays, getTodayDateString } from '../../../shared/utils/getTodayDateString'

// "2026-03-05T22:00" → { date: '05-03-2026', time: '22:00' }
export function formatPickupDateTime(pickupAt: string) {
  const [datePart, timePart = ''] = pickupAt.split('T')
  const [year, month, day] = datePart.split('-')
  return { date: `${day}-${month}-${year}`, time: timePart.slice(0, 5) }
}

// 749.11 → "£749.11"
export function formatFare(fare: number) {
  return `£${fare.toFixed(2)}`
}

const longDateFormatter = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

const createdAtFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

// "2026-03-05" → "Thu, 05 Mar 2026". Empty text gives empty text.
export function formatLongDate(dateText: string): string {
  if (dateText === '') {
    return ''
  }
  // Built from the parts so the date stays in local time
  // (new Date("2026-03-05") reads it as UTC, which can be a day out)
  const [year, month, day] = dateText.split('-')
  const date = new Date(Number(year), Number(month) - 1, Number(day))
  return longDateFormatter.format(date)
}

// The time a booking was saved (ISO text from the server) → "05 Mar 2026, 14:32"
export function formatCreatedAt(createdAt: string): string {
  const date = new Date(createdAt)
  if (Number.isNaN(date.getTime())) {
    return ''
  }
  return createdAtFormatter.format(date)
}

// "Today" or "Tomorrow" for pickups that are coming up very soon, otherwise ""
export function getPickupDayLabel(pickupDate: string): string {
  if (pickupDate === getTodayDateString()) {
    return 'Today'
  }
  if (pickupDate === getDateStringInDays(1)) {
    return 'Tomorrow'
  }
  return ''
}

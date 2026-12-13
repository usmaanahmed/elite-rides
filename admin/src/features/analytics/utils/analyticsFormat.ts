import { WEBSITE_PAGE_NAMES, WEBSITE_SECTION_NAMES, WEBSITE_URL } from '../constants/analytics'

// A readable name for a website page.
// "/" → "Home", "/airports/6af…" with title "Heathrow Airport transfers | Elite Rides" → "Heathrow Airport transfers"
export function getPageLabel(path: string, title: string): string {
  const fixedName = WEBSITE_PAGE_NAMES[path]
  if (fixedName) {
    return fixedName
  }

  // The page's own title, without the " | Elite Rides" ending
  if (title !== '') {
    return title.split(' | ')[0].trim()
  }

  // "/airports/6af…" → "airports" → "Airport page"
  const section = path.split('/')[1]
  const sectionName = WEBSITE_SECTION_NAMES[section]
  if (sectionName) {
    return `${sectionName} page`
  }

  return path
}

// Full link to a page on the public website
export function getWebsitePageUrl(path: string): string {
  return WEBSITE_URL + path
}

// 75 → "1m 15s", 3700 → "1h 1m", 8 → "8s"
export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const restSeconds = seconds % 60

  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  if (minutes > 0) {
    return `${minutes}m ${restSeconds}s`
  }
  return `${restSeconds}s`
}

// Seconds between two ISO dates (or an ISO date and a time in ms)
export function getSecondsBetween(fromIso: string, toTime: number): number {
  return (toTime - new Date(fromIso).getTime()) / 1000
}

// "2026-12-14" → "14 Dec"
export function formatShortDay(day: string): string {
  const date = new Date(`${day}T12:00:00Z`)
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
}

// "2026-12-14" → "Mon, 14 Dec 2026"
export function formatLongDay(day: string): string {
  const date = new Date(`${day}T12:00:00Z`)
  return date.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

// 9 → "09:00"
export function formatHour(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`
}

// ISO date → "14:05" in the admin's own time
export function formatClockTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

// Share of a total as a fraction, safe when the total is 0
export function getShare(part: number, total: number): number {
  if (total === 0) return 0
  return part / total
}

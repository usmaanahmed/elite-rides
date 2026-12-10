// A date as "YYYY-MM-DD" in the user's own time zone, the format <input type="date"> uses.
// (toISOString() isn't used because it gives the UTC date, which can be a day out.)
export function getDateString(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

// Today's date as "YYYY-MM-DD"
export function getTodayDateString(): string {
  return getDateString(new Date())
}

// The date a number of days away from today as "YYYY-MM-DD", e.g. 1 = tomorrow, -1 = yesterday
export function getDateStringInDays(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return getDateString(date)
}

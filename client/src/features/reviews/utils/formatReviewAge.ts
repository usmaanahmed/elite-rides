// Turns a review date into short text like "3 days ago", "2 weeks ago" or "5 months ago"
export function formatReviewAge(reviewDate: string): string {
  const reviewTime = new Date(reviewDate).getTime()
  if (Number.isNaN(reviewTime)) {
    return ''
  }

  const millisecondsPerDay = 24 * 60 * 60 * 1000
  const days = Math.floor((Date.now() - reviewTime) / millisecondsPerDay)

  if (days < 1) {
    return 'Today'
  }
  if (days < 7) {
    return days === 1 ? '1 day ago' : `${days} days ago`
  }
  if (days < 30) {
    const weeks = Math.floor(days / 7)
    return weeks === 1 ? '1 week ago' : `${weeks} weeks ago`
  }
  if (days < 365) {
    const months = Math.floor(days / 30)
    return months === 1 ? '1 month ago' : `${months} months ago`
  }
  const years = Math.floor(days / 365)
  return years === 1 ? '1 year ago' : `${years} years ago`
}

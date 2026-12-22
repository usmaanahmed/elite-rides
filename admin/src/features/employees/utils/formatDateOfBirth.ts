// Turns "1995-03-27" into "27 Mar 1995". An empty text gives "—".
export function formatDateOfBirth(dateOfBirth: string): string {
  if (!dateOfBirth) return '—'

  const [year, month, day] = dateOfBirth.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

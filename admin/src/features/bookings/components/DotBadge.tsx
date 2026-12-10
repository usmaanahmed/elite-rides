import type { BadgeColours } from '../constants/bookingColours'

type DotBadgeProps = {
  label: string
  colours: BadgeColours
}

// A small coloured pill with a dot in front of the text, e.g. "● Confirmed"
export function DotBadge({ label, colours }: DotBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${colours.badge}`}
    >
      <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${colours.dot}`} />
      {label}
    </span>
  )
}

import { formatCount } from '../../../shared/utils/formatNumbers'
import { BOOKING_STATUS_COLOURS } from '../constants/bookingColours'
import { BOOKING_STATUS_LABELS } from '../constants/paymentMethods'
import type { BookingStatus, BookingStatusCounts } from '../types/booking'

type BookingStatusTabsProps = {
  counts: BookingStatusCounts
  // The status of the selected tab ("" = All bookings)
  activeStatus: BookingStatus | ''
  onChange: (status: BookingStatus | '') => void
}

type StatusTab = {
  status: BookingStatus | ''
  label: string
}

const STATUS_TABS: StatusTab[] = [
  { status: '', label: 'All bookings' },
  { status: 'quote_requested', label: BOOKING_STATUS_LABELS.quote_requested },
  { status: 'pending', label: BOOKING_STATUS_LABELS.pending },
  { status: 'confirmed', label: BOOKING_STATUS_LABELS.confirmed },
  { status: 'completed', label: BOOKING_STATUS_LABELS.completed },
  { status: 'cancelled', label: BOOKING_STATUS_LABELS.cancelled },
]

// The number shown on a tab
function getTabCount(counts: BookingStatusCounts, status: BookingStatus | ''): number {
  if (status === '') {
    return counts.all
  }
  return counts[status]
}

// A row of buttons, one per status, each with how many bookings it has.
// Scrolls sideways on phones.
export function BookingStatusTabs({ counts, activeStatus, onChange }: BookingStatusTabsProps) {
  return (
    <div role="group" aria-label="Filter by status" className="scrollbar-thin -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
      {STATUS_TABS.map((tab) => {
        const isActive = tab.status === activeStatus

        let buttonClasses = 'text-muted hover:bg-nav-hover hover:text-ink'
        let countClasses = 'bg-surface-muted text-muted ring-1 ring-inset ring-line'
        if (isActive) {
          buttonClasses = 'bg-accent-soft text-accent-ink ring-1 ring-inset ring-accent/25'
          countClasses = 'bg-accent-strong text-white'
        }

        return (
          <button
            key={tab.label}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(tab.status)}
            className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors ${buttonClasses}`}
          >
            {tab.status !== '' && (
              <span aria-hidden="true" className={`size-2 rounded-full ${BOOKING_STATUS_COLOURS[tab.status].dot}`} />
            )}
            {tab.label}
            <span className={`min-w-6 rounded-full px-1.5 py-0.5 text-center text-[11px] tabular-nums ${countClasses}`}>
              {formatCount(getTabCount(counts, tab.status))}
            </span>
          </button>
        )
      })}
    </div>
  )
}

import { ArrowUpRight, CalendarClock } from 'lucide-react'
import { Link } from 'react-router'
import { ChartCard } from '../../../shared/components/charts/ChartCard'
import { ChartLegend } from '../../../shared/components/charts/ChartLegend'
import { CHART_COLORS } from '../../../shared/components/charts/chartStyles'
import { ROUTES } from '../../../shared/constants/routes'
import { formatCount, formatPounds } from '../../../shared/utils/formatNumbers'
import { BookingStatusBadge } from '../../bookings/components/BookingStatusBadge'
import { TRIP_TYPE_LABELS } from '../../bookings/constants/tripTypes'
import { formatFare } from '../../bookings/utils/formatBookingValues'
import type { UpcomingBooking, UpcomingDay, UpcomingSummary } from '../types/dashboard'
import { getShare } from '../utils/dashboardMath'
import { formatRelativeDay, formatWeekday, formatWeekdayDay } from '../utils/formatDashboardDates'
import { CardEmptyState } from './CardEmptyState'
import { DashboardTable, type DashboardTableColumn } from './DashboardTable'

type UpcomingRidesCardProps = {
  upcoming: UpcomingSummary
  // Today in the company's time zone, e.g. "2026-12-14"
  today: string
  className?: string
}

type DayColumnProps = {
  day: UpcomingDay
  // The busiest day's rides, so its column is the tallest
  mostRides: number
  // Where the hover box sits, so it doesn't stick out of the card at the edges
  tooltipPosition: 'left' | 'center' | 'right'
}

// "Heathrow Airport (LHR), Hounslow TW6 2GA, UK" → "Heathrow Airport (LHR)"
function getShortAddress(address: string): string {
  return address.split(',')[0]
}

// Where the ride goes, e.g. "Heathrow → Canary Wharf", or the tour's name
function getJourneyText(booking: UpcomingBooking): string {
  if (booking.tripType === 'tour' && booking.tourName !== '') {
    return booking.tourName
  }
  if (booking.dropoff === '') {
    return `${getShortAddress(booking.pickup)} · ${TRIP_TYPE_LABELS[booking.tripType]}`
  }
  return `${getShortAddress(booking.pickup)} → ${getShortAddress(booking.dropoff)}`
}

// One day of the 7-day chart: confirmed rides in solid orange, rides still waiting
// for a quote reply or payment in pale orange, stacked from the bottom
function DayColumn({ day, mostRides, tooltipPosition }: DayColumnProps) {
  const rides = day.confirmed + day.awaiting

  let tooltipClassName = 'left-1/2 -translate-x-1/2'
  if (tooltipPosition === 'left') {
    tooltipClassName = 'left-0'
  } else if (tooltipPosition === 'right') {
    tooltipClassName = 'right-0'
  }

  return (
    <li
      tabIndex={0}
      aria-label={`${formatWeekdayDay(day.day)}: ${day.confirmed} confirmed, ${day.awaiting} waiting, ${formatPounds(day.value)} booked`}
      className="group relative flex flex-1 flex-col items-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
    >
      {/* The bar area. Columns are sized against the busiest day. */}
      <div className="flex h-24 w-full items-end justify-center rounded-lg transition-colors group-hover:bg-nav-hover">
        {rides === 0 ? (
          <div className="mb-px h-1 w-6 rounded-full bg-ink/8" />
        ) : (
          <div
            className="flex w-6 flex-col gap-0.5 overflow-hidden rounded-t-sm"
            style={{ height: `${getShare(rides, mostRides) * 100}%` }}
          >
            {day.awaiting > 0 && <div className="bg-chart-1/35" style={{ flexGrow: day.awaiting, flexBasis: 0 }} />}
            {day.confirmed > 0 && <div className="bg-chart-1" style={{ flexGrow: day.confirmed, flexBasis: 0 }} />}
          </div>
        )}
      </div>

      <p className="mt-2 text-[11px] font-semibold text-ink">{formatWeekday(day.day)}</p>
      <p className="text-[11px] tabular-nums text-muted">{Number(day.day.slice(8, 10))}</p>

      {/* Hover / keyboard focus box with the exact numbers */}
      <div
        className={`pointer-events-none absolute bottom-full z-10 mb-1 w-40 rounded-xl border border-line bg-surface/95 px-3 py-2.5 opacity-0 shadow-[0_12px_32px_-12px_rgba(16,24,40,0.28)] backdrop-blur-md transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 ${tooltipClassName}`}
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">{formatWeekdayDay(day.day)}</p>
        <div className="mt-1.5 space-y-1 text-xs">
          <p className="flex items-center justify-between gap-2">
            <span className="text-muted">Confirmed</span>
            <span className="font-semibold tabular-nums text-ink">{formatCount(day.confirmed)}</span>
          </p>
          <p className="flex items-center justify-between gap-2">
            <span className="text-muted">Waiting</span>
            <span className="font-semibold tabular-nums text-ink">{formatCount(day.awaiting)}</span>
          </p>
          <p className="flex items-center justify-between gap-2">
            <span className="text-muted">Booked</span>
            <span className="font-semibold tabular-nums text-ink">{formatPounds(day.value)}</span>
          </p>
        </div>
      </div>
    </li>
  )
}

// The week ahead: a small chart of rides per day, and a table of the next pickups
export function UpcomingRidesCard({ upcoming, today, className = '' }: UpcomingRidesCardProps) {
  // The days list starts with today, so the second day is tomorrow
  let tomorrow = ''
  if (upcoming.days.length > 1) {
    tomorrow = upcoming.days[1].day
  }

  let mostRides = 0
  for (const day of upcoming.days) {
    const rides = day.confirmed + day.awaiting
    if (rides > mostRides) {
      mostRides = rides
    }
  }

  const columns: DashboardTableColumn<UpcomingBooking>[] = [
    {
      key: 'pickup',
      header: 'Pickup',
      // Sorting by "2026-12-14 08:30" puts the rides in time order
      getValue: (booking) => `${booking.pickupDate} ${booking.pickupTime}`,
      render: (booking) => (
        <div className="whitespace-nowrap">
          <p className="text-sm font-semibold text-ink">{formatRelativeDay(booking.pickupDate, today, tomorrow)}</p>
          <p className="text-xs tabular-nums text-muted">{booking.pickupTime}</p>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      getValue: (booking) => booking.customerName,
      render: (booking) => (
        <div className="min-w-0 max-w-40">
          <p className="truncate text-sm font-medium text-ink">{booking.customerName}</p>
          <p className="text-xs tabular-nums text-muted">{booking.bookingNumber}</p>
        </div>
      ),
    },
    {
      key: 'journey',
      header: 'Journey',
      render: (booking) => (
        <div className="max-w-48 2xl:max-w-64">
          <p className="truncate text-sm text-ink" title={getJourneyText(booking)}>
            {getJourneyText(booking)}
          </p>
          <p className="truncate text-xs text-muted">{booking.vehicleName}</p>
        </div>
      ),
      className: 'hidden md:table-cell',
    },
    {
      key: 'status',
      header: 'Status',
      getValue: (booking) => booking.status,
      render: (booking) => <BookingStatusBadge status={booking.status} />,
      // Hidden on phones so the fare stays in view
      className: 'hidden sm:table-cell',
    },
    {
      key: 'fare',
      header: 'Fare',
      getValue: (booking) => booking.total,
      render: (booking) => <span className="font-semibold tabular-nums">{formatFare(booking.total)}</span>,
      align: 'right',
    },
  ]

  return (
    <ChartCard
      title="Coming up"
      description="Pickups in the next 7 days"
      className={className}
      action={
        <Link
          to={ROUTES.bookings}
          className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-soft"
        >
          All bookings
          <ArrowUpRight className="size-3.5" strokeWidth={2} />
        </Link>
      }
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
        <div className="shrink-0 sm:w-40">
          <p className="text-3xl font-semibold tracking-tight tabular-nums text-ink">{formatCount(upcoming.next7DaysRides)}</p>
          <p className="mt-0.5 text-xs text-muted">
            rides worth <span className="font-semibold text-ink">{formatPounds(upcoming.next7DaysValue)}</span>
          </p>
          <ChartLegend
            className="mt-4"
            items={[
              { label: 'Confirmed', color: CHART_COLORS.primary, shape: 'square' },
              { label: 'Waiting', color: CHART_COLORS.primary, shape: 'square', isFaded: true },
            ]}
          />
        </div>

        <ol className="flex flex-1 gap-1 sm:gap-2" aria-label="Rides per day for the next 7 days">
          {upcoming.days.map((day, index) => {
            let tooltipPosition: 'left' | 'center' | 'right' = 'center'
            if (index === 0) {
              tooltipPosition = 'left'
            } else if (index === upcoming.days.length - 1) {
              tooltipPosition = 'right'
            }
            return <DayColumn key={day.day} day={day} mostRides={mostRides} tooltipPosition={tooltipPosition} />
          })}
        </ol>
      </div>

      <div className="mt-6 flex flex-1 flex-col border-t border-line pt-4">
        {upcoming.bookings.length === 0 ? (
          <CardEmptyState
            icon={CalendarClock}
            title="No pickups this week"
            description="New bookings for the next 7 days will show here."
          />
        ) : (
          <DashboardTable
            label="Next pickups"
            rows={upcoming.bookings}
            columns={columns}
            getRowKey={(booking) => booking.id}
            initialSort={{ columnKey: 'pickup', direction: 'asc' }}
          />
        )}
      </div>
    </ChartCard>
  )
}

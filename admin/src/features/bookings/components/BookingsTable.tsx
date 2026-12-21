import { Clock3, Eye, Luggage, Users } from 'lucide-react'
import { DataTable, type DataTableColumn } from '../../../shared/components/tables/DataTable'
import { PAYMENT_STATUS_COLOURS } from '../constants/bookingColours'
import { BOOKING_STATUS_LABELS, PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS } from '../constants/paymentMethods'
import { TRIP_TYPE_LABELS } from '../constants/tripTypes'
import type { Booking } from '../types/booking'
import { formatCreatedAt, formatFare, formatLongDate, getPickupDayLabel } from '../utils/formatBookingValues'
import { BookingRouteCell } from './BookingRouteCell'
import { BookingStatusBadge } from './BookingStatusBadge'

type BookingsTableProps = {
  bookings: Booking[]
  onView: (booking: Booking) => void
  // Ids of the ticked bookings, and what to do when the ticks change
  selectedIds: string[]
  onSelectionChange: (ids: string[]) => void
  className?: string
}

type BookingCellProps = {
  booking: Booking
}

// Initials, name and phone number of the passenger
function PassengerCell({ booking }: BookingCellProps) {
  return (
    <div className="w-44 min-w-0">
      <p className="truncate font-medium text-ink" title={booking.customer.name}>
        {booking.customer.name}
      </p>
      <p className="truncate text-xs tabular-nums text-muted" title={booking.customer.email}>
        {booking.customer.phone}
      </p>
    </div>
  )
}

// Pickup date and time, with a "Today" / "Tomorrow" tag for rides coming up soon
function PickupCell({ booking }: BookingCellProps) {
  const dayLabel = getPickupDayLabel(booking.pickupDate)

  return (
    <div className="whitespace-nowrap">
      <p className="font-medium tabular-nums text-ink">{formatLongDate(booking.pickupDate)}</p>
      <p className="mt-0.5 flex items-center gap-1.5 text-xs tabular-nums text-muted">
        <Clock3 className="size-3" strokeWidth={2} />
        {booking.pickupTime}
        {dayLabel && (
          <span className="rounded-md bg-accent-soft px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-accent-ink">
            {dayLabel}
          </span>
        )}
      </p>
    </div>
  )
}

// Date and time the booking was received (created), e.g. "05 Mar 2026" and "14:32"
function ReceivedAtCell({ booking }: BookingCellProps) {
  const receivedText = formatCreatedAt(booking.createdAt)
  // formatCreatedAt gives "05 Mar 2026, 14:32" so split it into date and time
  const [dateText, timeText] = receivedText.split(', ')

  return (
    <div className="whitespace-nowrap">
      <p className="font-medium tabular-nums text-ink">{dateText}</p>
      <p className="mt-0.5 flex items-center gap-1.5 text-xs tabular-nums text-muted">
        <Clock3 className="size-3" strokeWidth={2} />
        {timeText}
      </p>
    </div>
  )
}

// Vehicle name, with the number of passengers and bags underneath
function VehicleCell({ booking }: BookingCellProps) {
  return (
    <div className="whitespace-nowrap">
      <p className="font-medium text-ink">{booking.vehicleName}</p>
      <p className="mt-0.5 flex items-center gap-3 text-xs tabular-nums text-muted">
        <span className="inline-flex items-center gap-1">
          <Users className="size-3" strokeWidth={2} />
          {booking.passengers}
          <span className="sr-only">passengers</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <Luggage className="size-3" strokeWidth={2} />
          {booking.luggage}
          <span className="sr-only">bags</span>
        </span>
      </p>
    </div>
  )
}

// The fare, with how much is paid and how underneath, e.g. "● Paid · Card"
function AmountCell({ booking }: BookingCellProps) {
  const paymentColours = PAYMENT_STATUS_COLOURS[booking.paymentStatus]

  return (
    <div className="whitespace-nowrap text-right">
      <p className="font-semibold tabular-nums text-ink">{formatFare(booking.total)}</p>
      <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-muted">
        <span aria-hidden="true" className={`size-1.5 rounded-full ${paymentColours.dot}`} />
        {PAYMENT_STATUS_LABELS[booking.paymentStatus]} · {PAYMENT_METHOD_LABELS[booking.paymentMethod]}
      </p>
    </div>
  )
}

export function BookingsTable({ bookings, onView, selectedIds, onSelectionChange, className = '' }: BookingsTableProps) {
  const columns: DataTableColumn<Booking>[] = [
    {
      key: 'bookingNumber',
      header: 'Booking',
      getValue: (row) => row.bookingNumber,
      render: (row) => (
        <div className="whitespace-nowrap">
          <p className="font-semibold tabular-nums text-ink">{row.bookingNumber}</p>
          <p className="mt-0.5 text-xs text-muted">{TRIP_TYPE_LABELS[row.tripType]}</p>
        </div>
      ),
    },
    {
      key: 'passenger',
      header: 'Passenger',
      // Name first so it sorts by name; email and phone are included so the search finds them
      getValue: (row) => `${row.customer.name} ${row.customer.email} ${row.customer.phone}`,
      render: (row) => <PassengerCell booking={row} />,
    },
    {
      key: 'pickupAt',
      header: 'Pickup',
      // Sorted by "date time" text so dates sort in time order, not by day of the month
      getValue: (row) => `${row.pickupDate} ${row.pickupTime}`,
      render: (row) => <PickupCell booking={row} />,
    },
    {
      key: 'receivedAt',
      header: 'Received at',
      // ISO text sorts in time order
      getValue: (row) => row.createdAt,
      render: (row) => <ReceivedAtCell booking={row} />,
    },
    {
      key: 'route',
      header: 'Route',
      getValue: (row) => `${row.pickup} ${row.dropoff}`,
      render: (row) => <BookingRouteCell booking={row} />,
    },
    {
      key: 'vehicle',
      header: 'Vehicle',
      getValue: (row) => row.vehicleName,
      render: (row) => <VehicleCell booking={row} />,
    },
    {
      key: 'status',
      header: 'Status',
      getValue: (row) => BOOKING_STATUS_LABELS[row.status],
      render: (row) => <BookingStatusBadge status={row.status} />,
    },
    {
      key: 'amount',
      header: 'Amount',
      getValue: (row) => row.total,
      render: (row) => <AmountCell booking={row} />,
      className: 'text-right',
    },
    {
      key: 'action',
      header: 'Actions',
      render: (row) => (
        <button
          type="button"
          onClick={() => onView(row)}
          aria-label={`View booking ${row.bookingNumber}`}
          className="inline-flex h-7 items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 text-xs font-semibold text-ink shadow-sm transition-colors hover:border-accent/40 hover:bg-accent-soft hover:text-accent-ink"
        >
          <Eye className="size-3.5" strokeWidth={2} />
          View
        </button>
      ),
      className: 'w-24 text-right',
    },
  ]

  return (
    <DataTable
      rows={bookings}
      columns={columns}
      getRowKey={(row) => row.id}
      initialSort={{ columnKey: 'pickupAt', direction: 'desc' }}
      searchPlaceholder="Search name, phone, booking no…"
      compact
      selectedKeys={selectedIds}
      onSelectionChange={onSelectionChange}
      className={className}
    />
  )
}

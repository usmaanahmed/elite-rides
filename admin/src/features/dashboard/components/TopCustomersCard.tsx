import { Crown } from 'lucide-react'
import { ChartCard } from '../../../shared/components/charts/ChartCard'
import { formatCount, formatPounds } from '../../../shared/utils/formatNumbers'
import { getInitials } from '../../../shared/utils/getInitials'
import type { CustomerStat } from '../types/dashboard'
import { formatDayWithYear } from '../utils/formatDashboardDates'
import { CardEmptyState } from './CardEmptyState'
import { DashboardTable, type DashboardTableColumn } from './DashboardTable'

type TopCustomersCardProps = {
  // The best customers of the period, by revenue
  customers: CustomerStat[]
  className?: string
}

// Two letters for the avatar, or "?" when the booking has no name
function getAvatarText(name: string): string {
  const initials = getInitials(name)
  if (initials === '') {
    return '?'
  }
  return initials
}

// The customers who spent the most in the period, in a sortable table
export function TopCustomersCard({ customers, className = '' }: TopCustomersCardProps) {
  if (customers.length === 0) {
    return (
      <ChartCard title="Top customers" description="Who spent the most in this period" className={className}>
        <CardEmptyState icon={Crown} title="No customers yet" description="Your best customers will show here." />
      </ChartCard>
    )
  }

  const columns: DashboardTableColumn<CustomerStat>[] = [
    {
      key: 'customer',
      header: 'Customer',
      getValue: (customer) => customer.name,
      render: (customer) => (
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft text-xs font-semibold text-accent-ink">
            {getAvatarText(customer.name)}
          </span>
          <div className="min-w-0 max-w-56">
            <p className="truncate font-medium text-ink">{customer.name}</p>
            <p className="truncate text-xs text-muted">{customer.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'rides',
      header: 'Rides',
      getValue: (customer) => customer.bookings,
      render: (customer) => <span className="tabular-nums">{formatCount(customer.bookings)}</span>,
      align: 'right',
    },
    {
      key: 'lastRide',
      header: 'Last ride',
      getValue: (customer) => customer.lastPickupDate,
      render: (customer) => (
        <span className="whitespace-nowrap tabular-nums text-muted">{formatDayWithYear(customer.lastPickupDate)}</span>
      ),
      align: 'right',
      className: 'hidden sm:table-cell',
    },
    {
      key: 'revenue',
      header: 'Spent',
      getValue: (customer) => customer.revenue,
      render: (customer) => <span className="font-semibold tabular-nums">{formatPounds(customer.revenue)}</span>,
      align: 'right',
    },
  ]

  return (
    <ChartCard title="Top customers" description="Who spent the most in this period" className={className}>
      <DashboardTable
        label="Top customers"
        rows={customers}
        columns={columns}
        getRowKey={(customer) => customer.email}
        initialSort={{ columnKey: 'revenue', direction: 'desc' }}
      />
    </ChartCard>
  )
}

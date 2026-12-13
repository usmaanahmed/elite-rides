import { Users } from 'lucide-react'
import { ChartCard } from '../../../shared/components/charts/ChartCard'
import { TrendBadge } from '../../../shared/components/feedback/TrendBadge'
import { formatCount, formatPercent, formatPounds } from '../../../shared/utils/formatNumbers'
import type { CustomerSummary, DashboardKpis } from '../types/dashboard'
import { getBillableBookings, getChange, getShare } from '../utils/dashboardMath'
import { CardEmptyState } from './CardEmptyState'

type CustomerLoyaltyCardProps = {
  customers: CustomerSummary
  current: DashboardKpis
  previous: DashboardKpis
  className?: string
}

type LoyaltyRowProps = {
  label: string
  value: string
  detail?: string
}

// One line in the bottom list: what it is on the left, the number on the right
function LoyaltyRow({ label, value, detail }: LoyaltyRowProps) {
  return (
    <li className="flex items-center justify-between gap-3 py-2.5 text-sm">
      <span className="min-w-0 truncate text-muted">{label}</span>
      <span className="shrink-0 font-semibold tabular-nums text-ink">
        {value}
        {detail && <span className="ml-1.5 text-xs font-medium text-muted">{detail}</span>}
      </span>
    </li>
  )
}

// How many customers rode with us, how many were new and how many came back
export function CustomerLoyaltyCard({ customers, current, previous, className = '' }: CustomerLoyaltyCardProps) {
  const total = customers.totalCustomers

  if (total === 0) {
    return (
      <ChartCard title="Customers" description="New and returning customers" className={className}>
        <CardEmptyState icon={Users} title="No customers yet" description="New and returning customers will show here." />
      </ChartCard>
    )
  }

  const change = getChange(current.customers, previous.customers)
  const newShare = getShare(customers.newCustomers, total)
  const returningShare = getShare(customers.returningCustomers, total)
  // Rides per customer with one decimal, e.g. 1.4
  const ridesPerCustomer = Math.round(getShare(getBillableBookings(current), total) * 10) / 10

  return (
    <ChartCard title="Customers" description="New and returning customers" className={className}>
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-3xl font-semibold tracking-tight tabular-nums text-ink">{formatCount(total)}</p>
        {change !== undefined && <TrendBadge change={change} />}
      </div>
      <p className="mt-0.5 text-xs text-muted">customers with a ride in this period</p>

      {/* New vs returning split bar, with a 2px gap between the parts */}
      <div className="mt-4 flex h-2.5 gap-0.5" role="img" aria-label="New and returning customers">
        {customers.newCustomers > 0 && (
          <div className="h-full min-w-1 rounded-[3px] bg-chart-1" style={{ flexGrow: customers.newCustomers, flexBasis: 0 }} />
        )}
        {customers.returningCustomers > 0 && (
          <div
            className="h-full min-w-1 rounded-[3px] bg-chart-2"
            style={{ flexGrow: customers.returningCustomers, flexBasis: 0 }}
          />
        )}
      </div>

      <ul className="mt-4 space-y-2.5">
        <li className="flex items-center gap-3">
          <span aria-hidden="true" className="size-2.5 shrink-0 rounded-[3px] bg-chart-1" />
          <p className="min-w-0 flex-1 text-sm text-ink">New customers</p>
          <p className="text-sm font-semibold tabular-nums text-ink">
            {formatCount(customers.newCustomers)}
            <span className="ml-1.5 text-xs font-medium text-muted">{formatPercent(newShare)}</span>
          </p>
        </li>
        <li className="flex items-center gap-3">
          <span aria-hidden="true" className="size-2.5 shrink-0 rounded-[3px] bg-chart-2" />
          <p className="min-w-0 flex-1 text-sm text-ink">Booked before</p>
          <p className="text-sm font-semibold tabular-nums text-ink">
            {formatCount(customers.returningCustomers)}
            <span className="ml-1.5 text-xs font-medium text-muted">{formatPercent(returningShare)}</span>
          </p>
        </li>
      </ul>

      {/* mt-auto keeps the numbers at the bottom of the card */}
      <div className="mt-auto pt-5">
        <ul className="-mb-2.5 divide-y divide-line border-t border-line">
          <LoyaltyRow label="Spend per customer" value={formatPounds(customers.revenuePerCustomer)} />
          <LoyaltyRow label="Rides per customer" value={String(ridesPerCustomer)} />
          <LoyaltyRow
            label="Customers with 2+ rides"
            value={formatCount(customers.repeatCustomers)}
            detail={formatPercent(getShare(customers.repeatCustomers, total))}
          />
          <LoyaltyRow label="Passengers carried" value={formatCount(current.passengers)} />
        </ul>
      </div>
    </ChartCard>
  )
}

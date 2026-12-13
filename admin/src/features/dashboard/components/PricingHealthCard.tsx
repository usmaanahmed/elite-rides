import { ChartCard } from '../../../shared/components/charts/ChartCard'
import { TrendBadge } from '../../../shared/components/feedback/TrendBadge'
import { formatPounds } from '../../../shared/utils/formatNumbers'
import { formatFare } from '../../bookings/utils/formatBookingValues'
import type { DashboardKpis } from '../types/dashboard'
import { getBillableBookings, getChange, getShare } from '../utils/dashboardMath'

type PricingHealthCardProps = {
  current: DashboardKpis
  previous: DashboardKpis
  className?: string
}

type PriceRowProps = {
  label: string
  caption: string
  value: string
  // Change against the previous period, e.g. 0.05 means +5%
  change?: number
  // Set to false when going down is good, e.g. discounts
  isUpGood?: boolean
}

// Passengers per ride with one decimal, e.g. 2.3
function getPassengersPerRide(kpis: DashboardKpis): number {
  return Math.round(getShare(kpis.passengers, getBillableBookings(kpis)) * 10) / 10
}

// One line: what it is on the left, the number and its change on the right
function PriceRow({ label, caption, value, change, isUpGood = true }: PriceRowProps) {
  return (
    <li className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink">{label}</p>
        <p className="truncate text-xs text-muted">{caption}</p>
      </div>
      <p className="shrink-0 text-sm font-semibold tabular-nums text-ink">{value}</p>
      {/* Fixed width so the values line up whether or not there is a badge */}
      <div className="flex w-20 shrink-0 justify-end">
        {change !== undefined && <TrendBadge change={change} isUpGood={isUpGood} />}
      </div>
    </li>
  )
}

// The numbers behind the prices: average fare, money per mile, trip length,
// passengers per ride, waiting charges and discounts
export function PricingHealthCard({ current, previous, className = '' }: PricingHealthCardProps) {
  const passengersPerRide = getPassengersPerRide(current)
  const previousPassengersPerRide = getPassengersPerRide(previous)

  return (
    <ChartCard title="Pricing" description="What each ride earns, against the period before" className={className}>
      <ul className="divide-y divide-line">
        <PriceRow
          label="Average fare"
          caption="Per paid ride"
          value={formatFare(current.averageFare)}
          change={getChange(current.averageFare, previous.averageFare)}
        />
        <PriceRow
          label="Revenue per mile"
          caption="One-way rides only"
          value={`${formatFare(current.revenuePerMile)}/mi`}
          change={getChange(current.revenuePerMile, previous.revenuePerMile)}
        />
        <PriceRow
          label="Average trip"
          caption="One-way rides only"
          value={`${current.averageTripMiles} mi`}
          change={getChange(current.averageTripMiles, previous.averageTripMiles)}
        />
        <PriceRow
          label="Passengers per ride"
          caption="Seats filled on each ride"
          value={String(passengersPerRide)}
          change={getChange(passengersPerRide, previousPassengersPerRide)}
        />
        <PriceRow
          label="Waiting charges"
          caption="Extra time added to rides"
          value={formatPounds(current.waitingCharges)}
          change={getChange(current.waitingCharges, previous.waitingCharges)}
        />
        <PriceRow
          label="Discounts given"
          caption="Coupon money taken off fares"
          value={formatPounds(current.discountGiven)}
          change={getChange(current.discountGiven, previous.discountGiven)}
          isUpGood={false}
        />
      </ul>
    </ChartCard>
  )
}

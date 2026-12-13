import { Ban, CalendarCheck, CircleCheckBig, Receipt, Users, Wallet } from 'lucide-react'
import { StatCard } from '../../../shared/components/cards/StatCard'
import { formatCount, formatPercent, formatPounds } from '../../../shared/utils/formatNumbers'
import { formatFare } from '../../bookings/utils/formatBookingValues'
import type { DashboardKpis, TrendPoint } from '../types/dashboard'
import { getChange, getShare } from '../utils/dashboardMath'

type KpiTilesProps = {
  current: DashboardKpis
  previous: DashboardKpis
  trend: TrendPoint[]
  // e.g. "vs previous 30 days"
  comparisonLabel: string
}

// The difference between two rates, e.g. 6% now vs 5% before → 0.01 (shown as "+1.0%").
// For a rate this reads better than "+20%". Undefined when the previous period had no bookings.
function getRateDifference(current: number, previous: number, previousBookings: number): number | undefined {
  if (previousBookings === 0) {
    return undefined
  }
  return current - previous
}

// The row of headline numbers for the selected period, each compared with the period before
export function KpiTiles({ current, previous, trend, comparisonLabel }: KpiTilesProps) {
  // One list of values per tile for its small trend line
  const bookingsTrend: number[] = []
  const averageFareTrend: number[] = []
  const completedTrend: number[] = []
  const collectedTrend: number[] = []
  const customersTrend: number[] = []
  const cancellationTrend: number[] = []

  for (const point of trend) {
    bookingsTrend.push(point.bookings)
    averageFareTrend.push(getShare(point.revenue, point.billableBookings))
    completedTrend.push(point.completedRides)
    collectedTrend.push(point.collected)
    customersTrend.push(point.customers)
    cancellationTrend.push(getShare(point.cancelledBookings, point.bookings))
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 2xl:grid-cols-6">
      <StatCard
        label="Bookings"
        value={formatCount(current.bookings)}
        icon={CalendarCheck}
        change={getChange(current.bookings, previous.bookings)}
        caption={comparisonLabel}
        trend={bookingsTrend}
      />
      <StatCard
        label="Average fare"
        value={formatFare(current.averageFare)}
        icon={Receipt}
        change={getChange(current.averageFare, previous.averageFare)}
        caption={comparisonLabel}
        trend={averageFareTrend}
      />
      <StatCard
        label="Completed rides"
        value={formatCount(current.completedRides)}
        icon={CircleCheckBig}
        change={getChange(current.completedRides, previous.completedRides)}
        caption={comparisonLabel}
        trend={completedTrend}
      />
      <StatCard
        label="Collected"
        value={formatPounds(current.collected)}
        icon={Wallet}
        change={getChange(current.collected, previous.collected)}
        caption={comparisonLabel}
        trend={collectedTrend}
      />
      <StatCard
        label="Customers"
        value={formatCount(current.customers)}
        icon={Users}
        change={getChange(current.customers, previous.customers)}
        caption={comparisonLabel}
        trend={customersTrend}
      />
      <StatCard
        label="Cancellation rate"
        value={formatPercent(current.cancellationRate)}
        icon={Ban}
        change={getRateDifference(current.cancellationRate, previous.cancellationRate, previous.bookings)}
        // Fewer cancellations is good, so a drop shows in green
        isUpGood={false}
        caption={comparisonLabel}
        trend={cancellationTrend}
      />
    </div>
  )
}

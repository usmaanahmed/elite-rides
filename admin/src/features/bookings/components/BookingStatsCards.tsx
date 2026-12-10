import { BellRing, CalendarCheck, PoundSterling, Wallet } from 'lucide-react'
import { StatCard } from '../../../shared/components/cards/StatCard'
import { formatCount, formatPounds } from '../../../shared/utils/formatNumbers'
import type { BookingStats } from '../types/booking'

type BookingStatsCardsProps = {
  stats: BookingStats
}

// "1 upcoming pickup" or "3 upcoming pickups"
function getUpcomingText(upcomingBookings: number): string {
  if (upcomingBookings === 1) {
    return '1 upcoming pickup'
  }
  return `${formatCount(upcomingBookings)} upcoming pickups`
}

// e.g. "2 quotes · 3 to confirm", or "All caught up" when nothing is waiting
function getNeedsActionText(stats: BookingStats): string {
  if (stats.quoteRequests === 0 && stats.awaitingConfirmation === 0) {
    return 'All caught up'
  }
  return `${formatCount(stats.quoteRequests)} quotes · ${formatCount(stats.awaitingConfirmation)} to confirm`
}

// Four tiles above the bookings table that sum up the bookings in the current filters
export function BookingStatsCards({ stats }: BookingStatsCardsProps) {
  const needsAction = stats.quoteRequests + stats.awaitingConfirmation

  return (
    // Two tiles per row on phones, four in one row on wide screens
    <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
      <StatCard
        label="Total bookings"
        value={formatCount(stats.totalBookings)}
        icon={CalendarCheck}
        caption={getUpcomingText(stats.upcomingBookings)}
      />
      <StatCard
        label="Revenue"
        value={formatPounds(stats.revenue)}
        icon={PoundSterling}
        caption={`Avg ${formatPounds(stats.averageFare)} per booking`}
      />
      <StatCard
        label="Balance to collect"
        value={formatPounds(stats.balanceDue)}
        icon={Wallet}
        caption={`${formatPounds(stats.amountCollected)} collected so far`}
      />
      <StatCard label="Needs action" value={formatCount(needsAction)} icon={BellRing} caption={getNeedsActionText(stats)} />
    </div>
  )
}

import { Plane, Shuffle } from 'lucide-react'
import { ChartCard } from '../../../shared/components/charts/ChartCard'
import { formatCount, formatPercent, formatPounds } from '../../../shared/utils/formatNumbers'
import { TRIP_TYPE_LABELS } from '../../bookings/constants/tripTypes'
import type { TripTypeStat } from '../types/dashboard'
import { getShare } from '../utils/dashboardMath'
import { CardEmptyState } from './CardEmptyState'
import { MeterRow } from './MeterRow'

type TripMixCardProps = {
  // Sorted by rides, most first
  tripTypes: TripTypeStat[]
  airportTrips: number
  className?: string
}

// What kind of rides customers book: one way, return, hourly hire or tours,
// plus how many of them are airport transfers
export function TripMixCard({ tripTypes, airportTrips, className = '' }: TripMixCardProps) {
  let totalRides = 0
  for (const stat of tripTypes) {
    totalRides = totalRides + stat.bookings
  }

  if (totalRides === 0) {
    return (
      <ChartCard title="Trip types" description="What kind of rides customers book" className={className}>
        <CardEmptyState icon={Shuffle} title="No rides yet" description="One way, return, hourly and tour rides will show here." />
      </ChartCard>
    )
  }

  return (
    <ChartCard title="Trip types" description="What kind of rides customers book" className={className}>
      <ul className="space-y-4">
        {tripTypes.map((stat) => (
          <MeterRow
            key={stat.tripType}
            label={TRIP_TYPE_LABELS[stat.tripType]}
            caption={`${formatPounds(stat.revenue)} revenue`}
            value={formatCount(stat.bookings)}
            detail={formatPercent(getShare(stat.bookings, totalRides))}
            fill={getShare(stat.bookings, totalRides)}
          />
        ))}
      </ul>

      {/* mt-auto keeps the airport box at the bottom of the card */}
      <div className="mt-auto pt-5">
        <div className="flex items-center gap-3 rounded-xl border border-line bg-surface-muted p-3.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
            <Plane className="size-4" strokeWidth={2} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-ink">Airport transfers</p>
            <p className="text-xs text-muted">To or from an airport, or with a flight number</p>
          </div>
          <p className="shrink-0 text-right text-sm font-semibold tabular-nums text-ink">
            {formatCount(airportTrips)}
            <span className="block text-xs font-medium text-muted">{formatPercent(getShare(airportTrips, totalRides))}</span>
          </p>
        </div>
      </div>
    </ChartCard>
  )
}

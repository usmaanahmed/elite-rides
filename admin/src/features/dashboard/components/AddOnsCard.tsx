import { Luggage } from 'lucide-react'
import { ChartCard } from '../../../shared/components/charts/ChartCard'
import { formatCount, formatPercent } from '../../../shared/utils/formatNumbers'
import { EXTRA_LABELS } from '../constants/dashboardLabels'
import type { ExtraStat } from '../types/dashboard'
import { getShare } from '../utils/dashboardMath'
import { CardEmptyState } from './CardEmptyState'
import { MeterRow } from './MeterRow'

type AddOnsCardProps = {
  // Sorted by how often they were asked for, most first
  extras: ExtraStat[]
  // Paid rides in the period, to show what share of rides asked for each extra
  totalRides: number
  className?: string
}

// Which extras customers add to their rides: meet & greet, child seats, luggage and so on
export function AddOnsCard({ extras, totalRides, className = '' }: AddOnsCardProps) {
  const usedExtras = extras.filter((stat) => stat.bookings > 0)

  if (usedExtras.length === 0) {
    return (
      <ChartCard title="Extras" description="What customers add to their ride" className={className}>
        <CardEmptyState icon={Luggage} title="No extras booked" description="Meet & greet, child seats and luggage requests will show here." />
      </ChartCard>
    )
  }

  // Bars are sized against the most requested extra
  const mostRequests = usedExtras[0].bookings

  return (
    <ChartCard title="Extras" description="What customers add to their ride" className={className}>
      <ul className="space-y-4">
        {usedExtras.map((stat) => (
          <MeterRow
            key={stat.extra}
            label={EXTRA_LABELS[stat.extra]}
            value={formatCount(stat.bookings)}
            detail={`${formatPercent(getShare(stat.bookings, totalRides))} of rides`}
            fill={getShare(stat.bookings, mostRequests)}
          />
        ))}
      </ul>
    </ChartCard>
  )
}

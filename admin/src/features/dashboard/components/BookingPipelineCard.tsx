import { ListChecks } from 'lucide-react'
import { ChartCard } from '../../../shared/components/charts/ChartCard'
import { formatCount, formatPercent, formatPounds } from '../../../shared/utils/formatNumbers'
import { STATUS_BAR_COLOURS, STATUS_SHORT_LABELS } from '../constants/dashboardLabels'
import type { DashboardKpis, StatusStat } from '../types/dashboard'
import { getShare } from '../utils/dashboardMath'
import { CardEmptyState } from './CardEmptyState'

type BookingPipelineCardProps = {
  // One entry per status, in the order a booking moves through them
  statuses: StatusStat[]
  kpis: DashboardKpis
  className?: string
}

// Where the period's bookings are now: quote, awaiting payment, confirmed, completed or cancelled.
// One bar split by status, then a row per status with its count and value.
export function BookingPipelineCard({ statuses, kpis, className = '' }: BookingPipelineCardProps) {
  let total = 0
  for (const stat of statuses) {
    total = total + stat.bookings
  }

  if (total === 0) {
    return (
      <ChartCard title="Booking pipeline" description="Every booking by its status" className={className}>
        <CardEmptyState icon={ListChecks} title="No bookings yet" description="Quotes and bookings will show here." />
      </ChartCard>
    )
  }

  return (
    <ChartCard title="Booking pipeline" description="Every booking by its status" className={className}>
      <div className="flex items-baseline gap-2">
        <p className="text-3xl font-semibold tracking-tight tabular-nums text-ink">{formatCount(total)}</p>
        <p className="text-xs text-muted">bookings and quotes</p>
      </div>

      {/* The split bar. Each part grows with its count; the 2px gap keeps the parts apart. */}
      <div className="mt-4 flex h-2.5 gap-0.5" role="img" aria-label="Bookings by status">
        {statuses.map((stat) => {
          if (stat.bookings === 0) {
            return null
          }
          return (
            <div
              key={stat.status}
              className={`h-full min-w-1 rounded-[3px] ${STATUS_BAR_COLOURS[stat.status]}`}
              style={{ flexGrow: stat.bookings, flexBasis: 0 }}
            />
          )
        })}
      </div>

      <ul className="mt-5 space-y-3">
        {statuses.map((stat) => (
          <li key={stat.status} className="flex items-center gap-2.5">
            <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-[3px] ${STATUS_BAR_COLOURS[stat.status]}`} />
            <p className="min-w-0 flex-1 truncate text-sm text-ink">{STATUS_SHORT_LABELS[stat.status]}</p>
            <p className="w-18 shrink-0 text-right text-sm font-semibold tabular-nums text-ink">
              {formatCount(stat.bookings)}
              <span className="ml-1.5 text-xs font-medium text-muted">{formatPercent(getShare(stat.bookings, total))}</span>
            </p>
            <p className="hidden w-16 shrink-0 text-right text-xs tabular-nums text-muted sm:block">{formatPounds(stat.value)}</p>
          </li>
        ))}
      </ul>

      {/* mt-auto keeps the rates at the bottom of the card */}
      <div className="mt-auto pt-5">
        <div className="grid grid-cols-2 gap-4 border-t border-line pt-4">
          <div>
            <p className="text-[11px] font-medium text-muted">Completion rate</p>
            <p className="mt-0.5 text-sm font-semibold tabular-nums text-ink">{formatPercent(kpis.completionRate)}</p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-muted">Cancellation rate</p>
            <p className="mt-0.5 text-sm font-semibold tabular-nums text-ink">{formatPercent(kpis.cancellationRate)}</p>
          </div>
        </div>
      </div>
    </ChartCard>
  )
}

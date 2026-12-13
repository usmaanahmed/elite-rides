import type { TrendPoint, TrendUnit } from '../types/dashboard'
import { formatTrendHeading } from '../utils/formatDashboardDates'

type TrendTooltipProps = {
  // `active` and `payload` are filled in by Recharts automatically
  active?: boolean
  payload?: { payload?: TrendPoint }[]
  unit: TrendUnit
  // Which numbers to show: revenue or bookings
  metric: 'revenue' | 'bookings'
  formatValue: (value: number) => string
}

// Tooltip for the revenue chart. Unlike the shared ChartTooltip it shows the date of
// each period, e.g. "Mon 14 Dec £420" and under it "Fri 14 Nov £380".
export function TrendTooltip({ active, payload, unit, metric, formatValue }: TrendTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null
  }
  const point = payload[0].payload
  if (!point) {
    return null
  }

  let currentValue = point.revenue
  let previousValue = point.previousRevenue
  if (metric === 'bookings') {
    currentValue = point.bookings
    previousValue = point.previousBookings
  }

  return (
    <div className="min-w-48 rounded-xl border border-line bg-surface/95 px-3.5 py-3 shadow-[0_12px_32px_-12px_rgba(16,24,40,0.28)] backdrop-blur-md">
      <div className="flex items-center gap-2.5">
        <span className="h-[3px] w-3 shrink-0 rounded-full bg-chart-1" />
        <span className="text-xs text-muted">{formatTrendHeading(point.key, unit)}</span>
        <span className="ml-auto pl-3 text-sm font-semibold tabular-nums text-ink">{formatValue(currentValue)}</span>
      </div>
      <div className="mt-1.5 flex items-center gap-2.5">
        <span className="h-[3px] w-3 shrink-0 rounded-full bg-muted/45" />
        <span className="text-xs text-muted">{formatTrendHeading(point.previousKey, unit)}</span>
        <span className="ml-auto pl-3 text-sm font-semibold tabular-nums text-muted">{formatValue(previousValue)}</span>
      </div>
    </div>
  )
}

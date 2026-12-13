import { Hourglass } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartCard } from '../../../shared/components/charts/ChartCard'
import { AXIS_TICK_STYLE, CHART_COLORS } from '../../../shared/components/charts/chartStyles'
import { ChartTooltip } from '../../../shared/components/charts/ChartTooltip'
import { formatCompactCount, formatCount, formatPercent } from '../../../shared/utils/formatNumbers'
import { LEAD_TIME_AXIS_LABELS, LEAD_TIME_LABELS } from '../constants/dashboardLabels'
import type { LeadTimeBucket, LeadTimeSummary } from '../types/dashboard'
import { getShare } from '../utils/dashboardMath'
import { CardEmptyState } from './CardEmptyState'

type LeadTimeCardProps = {
  leadTimes: LeadTimeSummary
  className?: string
}

// One column of the chart, as Recharts reads it
type LeadTimeColumn = {
  bucket: LeadTimeBucket
  bookings: number
}

// The tooltip heading, e.g. "2–3 days before pickup"
function formatBucketHeading(bucket: string): string {
  return `${LEAD_TIME_LABELS[bucket as LeadTimeBucket]} before pickup`
}

// How far ahead customers book: columns from "same day" to "30+ days".
// The most common column is drawn in full colour, the rest paler.
export function LeadTimeCard({ leadTimes, className = '' }: LeadTimeCardProps) {
  const columns: LeadTimeColumn[] = []
  let totalBookings = 0
  let lastMinuteBookings = 0
  for (const stat of leadTimes.buckets) {
    columns.push({ bucket: stat.bucket, bookings: stat.bookings })
    totalBookings = totalBookings + stat.bookings
    if (stat.bucket === 'same_day' || stat.bucket === 'next_day') {
      lastMinuteBookings = lastMinuteBookings + stat.bookings
    }
  }

  if (totalBookings === 0) {
    return (
      <ChartCard title="Booking lead time" description="How far ahead customers book" className={className}>
        <CardEmptyState icon={Hourglass} title="No bookings yet" description="How early customers book will show here." />
      </ChartCard>
    )
  }

  // The most common column
  let topColumn = columns[0]
  for (const column of columns) {
    if (column.bookings > topColumn.bookings) {
      topColumn = column
    }
  }

  let medianText = `${formatCount(leadTimes.medianDays)} days`
  if (leadTimes.medianDays === 1) {
    medianText = '1 day'
  }

  return (
    <ChartCard title="Booking lead time" description="How far ahead customers book" className={className}>
      <div className="flex items-baseline gap-2">
        <p className="text-3xl font-semibold tracking-tight tabular-nums text-ink">{medianText}</p>
        <p className="text-xs text-muted">typical gap before pickup</p>
      </div>
      <p className="mt-1 text-xs text-muted">
        Most common: <span className="font-semibold text-ink">{LEAD_TIME_LABELS[topColumn.bucket]}</span>
      </p>

      <div className="-mx-1 mt-4 h-44">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={columns} margin={{ top: 4, right: 4, bottom: 0, left: 0 }} barCategoryGap="18%">
            <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
            <XAxis
              dataKey="bucket"
              tickFormatter={(bucket) => LEAD_TIME_AXIS_LABELS[bucket as LeadTimeBucket]}
              tickLine={false}
              axisLine={false}
              tick={AXIS_TICK_STYLE}
              tickMargin={8}
              interval={0}
            />
            <YAxis
              tickFormatter={(value) => formatCompactCount(Number(value))}
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              tick={AXIS_TICK_STYLE}
              width={32}
            />
            <Tooltip
              cursor={{ fill: CHART_COLORS.hoverBand }}
              content={<ChartTooltip formatValue={formatCount} formatLabel={formatBucketHeading} />}
              animationDuration={150}
            />
            <Bar dataKey="bookings" name="Bookings" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} maxBarSize={24}>
              {/* A <Cell> per column lets each column have its own strength */}
              {columns.map((column) => (
                <Cell key={column.bucket} fillOpacity={column.bucket === topColumn.bucket ? 1 : 0.35} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-1 text-center text-[11px] font-medium text-muted">Days booked before pickup</p>

      {/* mt-auto keeps the summary at the bottom of the card */}
      <div className="mt-auto pt-4">
        <p className="border-t border-line pt-4 text-xs text-muted">
          <span className="font-semibold text-ink">{formatPercent(getShare(lastMinuteBookings, totalBookings))}</span> of
          bookings come in on the day or the day before pickup.
        </p>
      </div>
    </ChartCard>
  )
}

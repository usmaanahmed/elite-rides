import { ChartLine, ChartNoAxesColumn, Table2 } from 'lucide-react'
import { useId, useState } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card } from '../../../shared/components/cards/Card'
import { ChartLegend } from '../../../shared/components/charts/ChartLegend'
import { ACTIVE_DOT, AXIS_TICK_STYLE, CHART_COLORS, CROSSHAIR_CURSOR } from '../../../shared/components/charts/chartStyles'
import { TrendBadge } from '../../../shared/components/feedback/TrendBadge'
import { SegmentedControl } from '../../../shared/components/inputs/SegmentedControl'
import {
  formatCompactCount,
  formatCompactPounds,
  formatCount,
  formatPounds,
} from '../../../shared/utils/formatNumbers'
import type { DashboardKpis, TrendPoint, TrendUnit } from '../types/dashboard'
import { getChange } from '../utils/dashboardMath'
import { formatTrendHeading, formatTrendLabel } from '../utils/formatDashboardDates'
import { CardEmptyState } from './CardEmptyState'
import { DashboardTable, type DashboardTableColumn } from './DashboardTable'
import { TrendTooltip } from './TrendTooltip'

type RevenueTrendCardProps = {
  trend: TrendPoint[]
  unit: TrendUnit
  current: DashboardKpis
  previous: DashboardKpis
  // e.g. "vs previous 30 days"
  comparisonLabel: string
  className?: string
}

type TrendMetric = 'revenue' | 'bookings'

type MiniStatProps = {
  label: string
  value: string
  detail?: string
}

const METRIC_OPTIONS = [
  { value: 'revenue', label: 'Revenue' },
  { value: 'bookings', label: 'Bookings' },
]

// The value of one point for the chosen metric
function getPointValue(point: TrendPoint, metric: TrendMetric): number {
  if (metric === 'bookings') {
    return point.bookings
  }
  return point.revenue
}

// One small number under the chart, e.g. "Best day: Fri 4 Dec"
function MiniStat({ label, value, detail }: MiniStatProps) {
  return (
    <div className="min-w-0">
      <p className="truncate text-[11px] font-medium text-muted">{label}</p>
      <p className="mt-0.5 truncate text-sm font-semibold tabular-nums text-ink">
        {value}
        {detail && <span className="ml-1.5 text-xs font-medium text-muted">{detail}</span>}
      </p>
    </div>
  )
}

// The dashboard's main chart: revenue (or bookings) per day or month, against the period before.
// Can switch to a table with the exact numbers.
export function RevenueTrendCard({ trend, unit, current, previous, comparisonLabel, className = '' }: RevenueTrendCardProps) {
  const [metric, setMetric] = useState<TrendMetric>('revenue')
  const [showTable, setShowTable] = useState(false)
  // SVG gradient ids must be unique on the page and contain only letters and numbers
  const gradientId = `trend-${useId().replace(/[^a-zA-Z0-9]/g, '')}`

  // Everything that changes with the metric: the headline numbers and how values are written
  let label = 'Revenue'
  let total = current.revenue
  let previousTotal = previous.revenue
  let formatValue = formatPounds
  let formatAxisValue = formatCompactPounds
  let currentKey = 'revenue'
  let previousKey = 'previousRevenue'
  if (metric === 'bookings') {
    label = 'Bookings'
    total = current.bookings
    previousTotal = previous.bookings
    formatValue = formatCount
    formatAxisValue = formatCompactCount
    currentKey = 'bookings'
    previousKey = 'previousBookings'
  }
  const change = getChange(total, previousTotal)

  // The best point, the average per point and how many points had any bookings
  let bestPoint: TrendPoint | undefined = undefined
  let pointsWithBookings = 0
  for (const point of trend) {
    if (bestPoint === undefined || getPointValue(point, metric) > getPointValue(bestPoint, metric)) {
      bestPoint = point
    }
    if (point.bookings > 0) {
      pointsWithBookings = pointsWithBookings + 1
    }
  }
  let averagePerPoint = 0
  if (trend.length > 0) {
    averagePerPoint = total / trend.length
  }
  // Bookings per day are shown with one decimal, e.g. 4.3
  if (metric === 'bookings') {
    averagePerPoint = Math.round(averagePerPoint * 10) / 10
  }

  let unitWord = 'day'
  if (unit === 'month') {
    unitWord = 'month'
  }

  const hasData = current.bookings > 0 || previous.bookings > 0
  const lastPoint: TrendPoint | undefined = trend[trend.length - 1]

  const tableColumns: DashboardTableColumn<TrendPoint>[] = [
    {
      key: 'date',
      header: unit === 'month' ? 'Month' : 'Day',
      getValue: (point) => point.key,
      render: (point) => <span className="whitespace-nowrap font-medium">{formatTrendHeading(point.key, unit)}</span>,
    },
    {
      key: 'bookings',
      header: 'Bookings',
      getValue: (point) => point.bookings,
      render: (point) => <span className="tabular-nums">{formatCount(point.bookings)}</span>,
      align: 'right',
    },
    {
      key: 'completed',
      header: 'Completed',
      getValue: (point) => point.completedRides,
      render: (point) => <span className="tabular-nums">{formatCount(point.completedRides)}</span>,
      align: 'right',
      className: 'hidden sm:table-cell',
    },
    {
      key: 'cancelled',
      header: 'Cancelled',
      getValue: (point) => point.cancelledBookings,
      render: (point) => <span className="tabular-nums">{formatCount(point.cancelledBookings)}</span>,
      align: 'right',
      className: 'hidden sm:table-cell',
    },
    {
      key: 'revenue',
      header: 'Revenue',
      getValue: (point) => point.revenue,
      render: (point) => <span className="font-semibold tabular-nums">{formatPounds(point.revenue)}</span>,
      align: 'right',
    },
    {
      key: 'previousRevenue',
      header: 'Before',
      getValue: (point) => point.previousRevenue,
      render: (point) => <span className="tabular-nums text-muted">{formatPounds(point.previousRevenue)}</span>,
      align: 'right',
    },
  ]

  return (
    <Card className={`relative flex flex-col overflow-hidden ${className}`}>
      {/* Soft brand-colour glow in the corner, purely decorative */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-32 size-80 rounded-full bg-accent/10 blur-3xl"
      />

      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-muted">{label}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-3">
            <p className="text-4xl font-semibold tracking-tight tabular-nums text-ink sm:text-5xl">{formatValue(total)}</p>
            {change !== undefined && <TrendBadge change={change} />}
          </div>
          <p className="mt-2 text-xs text-muted">
            <span className="font-medium text-ink/80">{formatValue(previousTotal)}</span> {comparisonLabel}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <SegmentedControl
            label="Chart value"
            options={METRIC_OPTIONS}
            value={metric}
            onChange={(value) => setMetric(value as TrendMetric)}
          />
          {/* Switch between the chart and a table of the same numbers */}
          <button
            type="button"
            onClick={() => setShowTable(!showTable)}
            aria-pressed={showTable}
            aria-label={showTable ? 'Show chart' : 'Show table'}
            title={showTable ? 'Show chart' : 'Show table'}
            className="grid size-10 place-items-center rounded-xl border border-line bg-surface text-muted transition-colors hover:bg-nav-hover hover:text-ink"
          >
            {showTable ? <ChartLine className="size-4" strokeWidth={2} /> : <Table2 className="size-4" strokeWidth={2} />}
          </button>
        </div>
      </div>

      {!hasData && (
        <CardEmptyState
          className="relative mt-6"
          icon={ChartNoAxesColumn}
          title="No bookings in this period yet"
          description="The chart fills in as bookings come in. Try a longer date range."
        />
      )}

      {hasData && showTable && (
        <DashboardTable
          label={`${label} per ${unitWord}`}
          rows={trend}
          columns={tableColumns}
          getRowKey={(point) => point.key}
          initialSort={{ columnKey: 'date', direction: 'desc' }}
          className="relative mt-6 max-h-80 overflow-y-auto"
        />
      )}

      {hasData && !showTable && (
        <>
          <div className="relative mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <ChartLegend
              items={[
                { label: 'This period', color: CHART_COLORS.primary, shape: 'line' },
                { label: 'Previous period', color: CHART_COLORS.muted, shape: 'line', isFaded: true },
              ]}
            />
            {/* In the 12 month view the last month isn't over yet, so its point is lower */}
            {unit === 'month' && lastPoint && (
              <p className="text-[11px] text-muted">{formatTrendHeading(lastPoint.key, unit)} is up to today</p>
            )}
          </div>
          <div className="relative -mx-1 mt-3 h-64 sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={CHART_COLORS.primary} stopOpacity={0.2} />
                    <stop offset="100%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
                <XAxis
                  dataKey="key"
                  tickFormatter={(key) => formatTrendLabel(String(key), unit)}
                  tickLine={false}
                  axisLine={false}
                  tick={AXIS_TICK_STYLE}
                  tickMargin={12}
                  minTickGap={28}
                />
                <YAxis
                  tickFormatter={(value) => formatAxisValue(Number(value))}
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={AXIS_TICK_STYLE}
                  width={52}
                />
                <Tooltip
                  cursor={CROSSHAIR_CURSOR}
                  content={<TrendTooltip unit={unit} metric={metric} formatValue={formatValue} />}
                  animationDuration={150}
                />

                {/* Drawn first so it sits underneath this period's line */}
                <Area
                  type="monotone"
                  dataKey={previousKey}
                  name="Previous period"
                  stroke={CHART_COLORS.muted}
                  strokeOpacity={0.45}
                  strokeWidth={2}
                  fill="none"
                  dot={false}
                  activeDot={{ ...ACTIVE_DOT, fill: CHART_COLORS.muted }}
                />
                <Area
                  type="monotone"
                  dataKey={currentKey}
                  name="This period"
                  stroke={CHART_COLORS.primary}
                  strokeWidth={2}
                  fill={`url(#${gradientId})`}
                  dot={false}
                  activeDot={{ ...ACTIVE_DOT, fill: CHART_COLORS.primary }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </>
      )}

      {hasData && bestPoint && (
        // mt-auto keeps these numbers at the bottom of the card; pt-5 keeps a gap above them
        <div className="relative mt-auto pt-5">
          <div className="grid grid-cols-2 gap-4 border-t border-line pt-4 sm:grid-cols-3">
            <MiniStat
              label={`Best ${unitWord}`}
              value={formatTrendHeading(bestPoint.key, unit)}
              detail={formatValue(getPointValue(bestPoint, metric))}
            />
            <MiniStat label={`Average per ${unitWord}`} value={formatValue(averagePerPoint)} />
            <MiniStat
              label={`${unit === 'month' ? 'Months' : 'Days'} with bookings`}
              value={formatCount(pointsWithBookings)}
              detail={`of ${formatCount(trend.length)}`}
            />
          </div>
        </div>
      )}
    </Card>
  )
}

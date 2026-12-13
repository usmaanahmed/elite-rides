import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartCard } from '../../../shared/components/charts/ChartCard'
import { ChartLegend } from '../../../shared/components/charts/ChartLegend'
import { ACTIVE_DOT, AXIS_TICK_STYLE, CHART_COLORS, CROSSHAIR_CURSOR } from '../../../shared/components/charts/chartStyles'
import { ChartTooltip } from '../../../shared/components/charts/ChartTooltip'
import { formatCompactCount, formatCount } from '../../../shared/utils/formatNumbers'
import type { DailyTraffic } from '../types/analytics'
import { formatLongDay, formatShortDay } from '../utils/analyticsFormat'

type DailyTrafficCardProps = {
  days: DailyTraffic[]
  className?: string
}

// Page views and unique visitors for each of the last 30 days
export function DailyTrafficCard({ days, className = '' }: DailyTrafficCardProps) {
  let totalViews = 0
  for (const day of days) {
    totalViews = totalViews + day.views
  }

  return (
    <ChartCard
      title="Traffic over 30 days"
      description="Page views and unique visitors per day"
      className={className}
      action={
        <div className="rounded-xl border border-line bg-surface-muted px-3 py-2 text-right">
          <p className="text-[11px] font-medium text-muted">30-day views</p>
          <p className="text-sm font-semibold tabular-nums text-ink">{formatCount(totalViews)}</p>
        </div>
      }
    >
      <div className="-mx-1 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={days} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="dailyViewsFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART_COLORS.primary} stopOpacity={0.22} />
                <stop offset="100%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
            <XAxis
              dataKey="day"
              tickFormatter={formatShortDay}
              tickLine={false}
              axisLine={false}
              tick={AXIS_TICK_STYLE}
              tickMargin={12}
              minTickGap={28}
            />
            <YAxis
              tickFormatter={formatCompactCount}
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              tick={AXIS_TICK_STYLE}
              width={40}
            />
            <Tooltip
              cursor={CROSSHAIR_CURSOR}
              content={<ChartTooltip formatValue={formatCount} formatLabel={formatLongDay} />}
              animationDuration={150}
            />
            <Area
              type="monotone"
              dataKey="views"
              name="Page views"
              stroke={CHART_COLORS.primary}
              strokeWidth={2}
              fill="url(#dailyViewsFill)"
              activeDot={ACTIVE_DOT}
            />
            {/* Visitors as a plain line on top, so the two series are easy to tell apart */}
            <Area
              type="monotone"
              dataKey="visitors"
              name="Unique visitors"
              stroke={CHART_COLORS.secondary}
              strokeWidth={2}
              fill="none"
              activeDot={ACTIVE_DOT}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <ChartLegend
        className="mt-4"
        items={[
          { label: 'Page views', color: CHART_COLORS.primary, shape: 'line' },
          { label: 'Unique visitors', color: CHART_COLORS.secondary, shape: 'line' },
        ]}
      />
    </ChartCard>
  )
}

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartCard } from '../../../shared/components/charts/ChartCard'
import { ACTIVE_DOT, AXIS_TICK_STYLE, CHART_COLORS, CROSSHAIR_CURSOR } from '../../../shared/components/charts/chartStyles'
import { ChartTooltip } from '../../../shared/components/charts/ChartTooltip'
import { formatCount } from '../../../shared/utils/formatNumbers'
import type { LiveHistoryPoint } from '../types/analytics'
import { formatClockTime } from '../utils/analyticsFormat'

type LiveHistoryCardProps = {
  history: LiveHistoryPoint[]
  className?: string
}

// Area chart of how many people were online, one point a minute for the last hour
export function LiveHistoryCard({ history, className = '' }: LiveHistoryCardProps) {
  // Recharts needs a short x-axis label for each point
  const chartData = history.map((point) => ({
    time: formatClockTime(point.time),
    visitors: point.visitors,
  }))

  let peakVisitors = 0
  for (const point of history) {
    if (point.visitors > peakVisitors) {
      peakVisitors = point.visitors
    }
  }

  return (
    <ChartCard
      title="Visitors online"
      description="People on the website, minute by minute (last 60 minutes)"
      className={className}
      action={
        <div className="rounded-xl border border-line bg-surface-muted px-3 py-2 text-right">
          <p className="text-[11px] font-medium text-muted">Peak this hour</p>
          <p className="text-sm font-semibold tabular-nums text-ink">{formatCount(peakVisitors)}</p>
        </div>
      }
    >
      {/* min-h keeps the chart visible on phones; flex-1 lets it grow beside the taller hero card on wide screens */}
      <div className="-mx-1 min-h-64 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="liveHistoryFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART_COLORS.primary} stopOpacity={0.28} />
                <stop offset="100%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
            <XAxis
              dataKey="time"
              tickLine={false}
              axisLine={false}
              tick={AXIS_TICK_STYLE}
              tickMargin={12}
              minTickGap={40}
            />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={AXIS_TICK_STYLE} width={32} />
            <Tooltip
              cursor={CROSSHAIR_CURSOR}
              content={<ChartTooltip formatValue={formatCount} />}
              animationDuration={150}
            />
            <Area
              type="monotone"
              dataKey="visitors"
              name="Online"
              stroke={CHART_COLORS.primary}
              strokeWidth={2}
              fill="url(#liveHistoryFill)"
              activeDot={ACTIVE_DOT}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}

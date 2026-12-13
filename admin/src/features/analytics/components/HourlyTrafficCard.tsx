import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartCard } from '../../../shared/components/charts/ChartCard'
import { ChartLegend } from '../../../shared/components/charts/ChartLegend'
import { AXIS_TICK_STYLE, CHART_COLORS } from '../../../shared/components/charts/chartStyles'
import { ChartTooltip } from '../../../shared/components/charts/ChartTooltip'
import { formatCompactCount, formatCount } from '../../../shared/utils/formatNumbers'
import type { HourlyViews } from '../types/analytics'
import { formatHour } from '../utils/analyticsFormat'

type HourlyTrafficCardProps = {
  hours: HourlyViews[]
  className?: string
}

// Only a few hours are labelled on the x-axis so the labels never overlap
const X_AXIS_TICKS = ['00:00', '06:00', '12:00', '18:00', '23:00']

// "06:00" → "06:00 – 07:00"
function formatHourRange(hourLabel: string): string {
  const nextHour = (Number(hourLabel.slice(0, 2)) + 1) % 24
  return `${hourLabel} – ${formatHour(nextHour)}`
}

// Column chart of today's page views per hour, with the busiest hour highlighted
export function HourlyTrafficCard({ hours, className = '' }: HourlyTrafficCardProps) {
  const chartData = hours.map((item) => ({ hour: formatHour(item.hour), views: item.views }))

  // The busiest hour (only when there has been at least one view)
  let busiestHour = ''
  let busiestViews = 0
  for (const item of chartData) {
    if (item.views > busiestViews) {
      busiestViews = item.views
      busiestHour = item.hour
    }
  }

  return (
    <ChartCard
      title="Today by hour"
      description="Page views in each hour of today"
      className={className}
      action={
        busiestHour !== '' && (
          <div className="rounded-xl border border-line bg-surface-muted px-3 py-2 text-right">
            <p className="text-[11px] font-medium text-muted">Busiest hour</p>
            <p className="text-sm font-semibold tabular-nums text-ink">{formatHourRange(busiestHour)}</p>
          </div>
        )
      }
    >
      <div className="-mx-1 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 8, right: 4, bottom: 0, left: 0 }} barCategoryGap="22%">
            <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
            <XAxis
              dataKey="hour"
              ticks={X_AXIS_TICKS}
              tickLine={false}
              axisLine={false}
              tick={AXIS_TICK_STYLE}
              tickMargin={12}
            />
            <YAxis
              tickFormatter={formatCompactCount}
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              tick={AXIS_TICK_STYLE}
              width={36}
            />
            <Tooltip
              cursor={{ fill: CHART_COLORS.hoverBand }}
              content={<ChartTooltip formatValue={formatCount} formatLabel={formatHourRange} />}
              animationDuration={150}
            />
            <Bar dataKey="views" name="Page views" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} maxBarSize={18}>
              {/* A <Cell> per bar lets the busiest hour stand out */}
              {chartData.map((item) => (
                <Cell key={item.hour} fillOpacity={item.hour === busiestHour ? 1 : 0.35} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <ChartLegend
        className="mt-4"
        items={[
          { label: 'Busiest hour', color: CHART_COLORS.primary, shape: 'square' },
          { label: 'Other hours', color: CHART_COLORS.primary, shape: 'square', isFaded: true },
        ]}
      />
    </ChartCard>
  )
}

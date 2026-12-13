import { Grid3x3 } from 'lucide-react'
import { Fragment, useState } from 'react'
import { ChartCard } from '../../../shared/components/charts/ChartCard'
import { formatCount } from '../../../shared/utils/formatNumbers'
import { WEEKDAY_NAMES, WEEKDAY_SHORT_NAMES } from '../constants/dashboardLabels'
import { CardEmptyState } from './CardEmptyState'

type DemandHeatmapCardProps = {
  // 7 rows (Monday to Sunday) × 24 columns (00:00 to 23:00): pickups in each slot
  heatmap: number[][]
  className?: string
}

type HeatmapSlot = {
  day: number
  hour: number
  pickups: number
}

// How strong the orange is in each of the 5 steps, from fewest to most pickups
const HEAT_STEPS = [22, 40, 58, 78, 100]
// Squares with no pickups
const EMPTY_CELL_COLOUR = 'color-mix(in oklab, var(--ink) 5%, var(--surface))'
// The hours that get a label under the grid
const LABELLED_HOURS = [0, 3, 6, 9, 12, 15, 18, 21]

const HOURS: number[] = []
for (let hour = 0; hour < 24; hour++) {
  HOURS.push(hour)
}

// 17 → "17:00"
function formatHour(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`
}

// The colour of one square: one orange, stronger for more pickups
function getCellColour(pickups: number, mostPickups: number): string {
  if (pickups === 0 || mostPickups === 0) {
    return EMPTY_CELL_COLOUR
  }
  let step = Math.ceil((pickups / mostPickups) * HEAT_STEPS.length) - 1
  if (step < 0) {
    step = 0
  }
  return `color-mix(in oklab, var(--chart-1) ${HEAT_STEPS[step]}%, var(--surface))`
}

// The index of the biggest number in a list
function getBiggestIndex(numbers: number[]): number {
  let biggestIndex = 0
  for (let index = 1; index < numbers.length; index++) {
    if (numbers[index] > numbers[biggestIndex]) {
      biggestIndex = index
    }
  }
  return biggestIndex
}

// When customers want to be picked up: a grid of weekdays × hours, darker = more pickups.
// Helps plan when drivers should be on the road.
export function DemandHeatmapCard({ heatmap, className = '' }: DemandHeatmapCardProps) {
  const [hoveredSlot, setHoveredSlot] = useState<HeatmapSlot | null>(null)

  // Totals per weekday and per hour, and the single busiest slot
  const dayTotals: number[] = [0, 0, 0, 0, 0, 0, 0]
  const hourTotals: number[] = []
  for (let hour = 0; hour < 24; hour++) {
    hourTotals.push(0)
  }
  let busiestSlot: HeatmapSlot = { day: 0, hour: 0, pickups: 0 }
  let totalPickups = 0

  for (let day = 0; day < heatmap.length; day++) {
    for (let hour = 0; hour < heatmap[day].length; hour++) {
      const pickups = heatmap[day][hour]
      dayTotals[day] = dayTotals[day] + pickups
      hourTotals[hour] = hourTotals[hour] + pickups
      totalPickups = totalPickups + pickups
      if (pickups > busiestSlot.pickups) {
        busiestSlot = { day: day, hour: hour, pickups: pickups }
      }
    }
  }

  if (totalPickups === 0) {
    return (
      <ChartCard title="Demand by day and hour" description="When customers want to be picked up" className={className}>
        <CardEmptyState
          icon={Grid3x3}
          title="No pickups in this period"
          description="Busy days and hours will light up here."
        />
      </ChartCard>
    )
  }

  const busiestDay = getBiggestIndex(dayTotals)
  const busiestHour = getBiggestIndex(hourTotals)

  // The line above the grid: the square under the pointer, or the busiest slot
  let readoutLabel = 'Busiest slot'
  let readoutSlot = busiestSlot
  if (hoveredSlot) {
    readoutLabel = 'Selected'
    readoutSlot = hoveredSlot
  }

  return (
    <ChartCard title="Demand by day and hour" description="When customers want to be picked up" className={className}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          <span className="font-medium">{readoutLabel}:</span>{' '}
          <span className="font-semibold text-ink">
            {WEEKDAY_NAMES[readoutSlot.day]} {formatHour(readoutSlot.hour)}–{formatHour((readoutSlot.hour + 1) % 24)}
          </span>{' '}
          · <span className="font-semibold tabular-nums text-ink">{formatCount(readoutSlot.pickups)}</span>{' '}
          {readoutSlot.pickups === 1 ? 'pickup' : 'pickups'}
        </p>

        {/* Legend: the five steps of the scale, plus the colour for no pickups */}
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
          <span className="mr-1 inline-flex items-center gap-1.5">
            <span className="size-3 rounded-[3px]" style={{ backgroundColor: EMPTY_CELL_COLOUR }} />
            None
          </span>
          Fewer
          {HEAT_STEPS.map((step) => (
            <span
              key={step}
              className="size-3 rounded-[3px]"
              style={{ backgroundColor: `color-mix(in oklab, var(--chart-1) ${step}%, var(--surface))` }}
            />
          ))}
          More
        </div>
      </div>

      {/* Scrolls sideways on phones so the squares stay big enough to point at */}
      <div className="-mx-1 mt-4 overflow-x-auto px-1 pb-1">
        <div
          role="img"
          aria-label={`Pickups by weekday and hour. Busiest slot: ${WEEKDAY_NAMES[busiestSlot.day]} at ${formatHour(busiestSlot.hour)}.`}
          className="grid min-w-140 grid-cols-[2.25rem_repeat(24,minmax(0,1fr))] gap-0.75"
          onMouseLeave={() => setHoveredSlot(null)}
        >
          {heatmap.map((hours, day) => (
            <Fragment key={WEEKDAY_SHORT_NAMES[day]}>
              <div className="flex items-center text-[11px] font-medium text-muted">{WEEKDAY_SHORT_NAMES[day]}</div>
              {hours.map((pickups, hour) => {
                const isHovered = hoveredSlot !== null && hoveredSlot.day === day && hoveredSlot.hour === hour
                return (
                  <div
                    key={hour}
                    onMouseEnter={() => setHoveredSlot({ day: day, hour: hour, pickups: pickups })}
                    className={`aspect-square rounded-[3px] transition-shadow ${isHovered ? 'ring-2 ring-ink/70' : ''}`}
                    style={{ backgroundColor: getCellColour(pickups, busiestSlot.pickups) }}
                  />
                )
              })}
            </Fragment>
          ))}

          {/* Hour labels under the grid. The empty first cell sits under the weekday names. */}
          <div />
          {HOURS.map((hour) => (
            <div key={hour} className="pt-1 text-[11px] font-medium tabular-nums text-muted">
              {LABELLED_HOURS.includes(hour) ? String(hour).padStart(2, '0') : ''}
            </div>
          ))}
        </div>
      </div>

      {/* mt-auto keeps the summary at the bottom of the card */}
      <div className="mt-auto pt-5">
        <div className="grid grid-cols-3 gap-4 border-t border-line pt-4">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted">Busiest day</p>
            <p className="mt-0.5 truncate text-sm font-semibold text-ink">
              {WEEKDAY_NAMES[busiestDay]}
              <span className="ml-1.5 text-xs font-medium tabular-nums text-muted">{formatCount(dayTotals[busiestDay])}</span>
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted">Busiest hour</p>
            <p className="mt-0.5 truncate text-sm font-semibold tabular-nums text-ink">
              {formatHour(busiestHour)}
              <span className="ml-1.5 text-xs font-medium text-muted">{formatCount(hourTotals[busiestHour])}</span>
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted">Pickups</p>
            <p className="mt-0.5 truncate text-sm font-semibold tabular-nums text-ink">{formatCount(totalPickups)}</p>
          </div>
        </div>
      </div>
    </ChartCard>
  )
}

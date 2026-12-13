import { ChartCard } from '../../../shared/components/charts/ChartCard'
import { formatCount, formatPercent } from '../../../shared/utils/formatNumbers'
import { DEVICE_ICONS, getDeviceLabel } from '../constants/analytics'
import type { DeviceCount } from '../types/analytics'
import { getShare } from '../utils/analyticsFormat'

type DeviceSplitCardProps = {
  title: string
  description: string
  devices: DeviceCount[]
  // Ends the footer sentence, e.g. "today" → "42 unique visitors today."
  periodText: string
  className?: string
}

// Desktop / mobile / tablet visitors, each with a bar showing its share of all visitors
export function DeviceSplitCard({ title, description, devices, periodText, className = '' }: DeviceSplitCardProps) {
  let totalVisitors = 0
  for (const deviceCount of devices) {
    totalVisitors = totalVisitors + deviceCount.visitors
  }

  return (
    <ChartCard title={title} description={description} className={className}>
      <ul className="space-y-5">
        {devices.map((deviceCount) => {
          const Icon = DEVICE_ICONS[deviceCount.device]
          const share = getShare(deviceCount.visitors, totalVisitors)

          return (
            <li key={deviceCount.device}>
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2.5 text-sm font-medium text-ink">
                  <span className="grid size-8 place-items-center rounded-lg bg-surface-muted text-muted ring-1 ring-line">
                    <Icon className="size-4" strokeWidth={2} />
                  </span>
                  {getDeviceLabel(deviceCount.device)}
                </span>
                <span className="text-right">
                  <span className="text-sm font-semibold tabular-nums text-ink">{formatCount(deviceCount.visitors)}</span>
                  <span className="ml-2 text-xs tabular-nums text-muted">{formatPercent(share)}</span>
                </span>
              </div>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-chart-1/12">
                <div
                  className="h-full rounded-full bg-chart-1 transition-[width] duration-500 ease-out"
                  style={{ width: `${share * 100}%` }}
                />
              </div>
            </li>
          )
        })}
      </ul>

      <p className="mt-auto border-t border-line pt-4 text-xs text-muted">
        <span className="font-semibold text-ink">{formatCount(totalVisitors)}</span> unique visitors {periodText}.
      </p>
    </ChartCard>
  )
}

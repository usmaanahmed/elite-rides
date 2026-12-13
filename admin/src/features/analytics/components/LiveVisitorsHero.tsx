import { Radio } from 'lucide-react'
import { formatCount } from '../../../shared/utils/formatNumbers'
import { DEVICE_ICONS, getDeviceLabel } from '../constants/analytics'
import type { LiveStats } from '../types/analytics'

type LiveVisitorsHeroProps = {
  live: LiveStats
  className?: string
}

// The big "people on the website right now" card at the top of the page
export function LiveVisitorsHero({ live, className = '' }: LiveVisitorsHeroProps) {
  const idleVisitors = live.onlineVisitors - live.activeVisitors

  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-2xl border border-accent/20 bg-linear-to-br from-accent-soft via-surface to-surface p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-6 ${className}`}
    >
      {/* Decoration only: soft orange glow in the corner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-accent/20 blur-3xl"
      />

      <div className="relative flex items-center justify-between gap-3">
        <p className="inline-flex items-center gap-2 text-[13px] font-semibold text-ink">
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
            <span className="relative inline-flex size-2.5 rounded-full bg-success" />
          </span>
          On the website right now
        </p>
        <span className="grid size-9 place-items-center rounded-xl bg-accent text-white shadow-[0_8px_20px_-8px_var(--accent)]">
          <Radio className="size-4" strokeWidth={2.25} />
        </span>
      </div>

      <div className="relative mt-5 flex items-end gap-3">
        <p className="text-6xl font-bold leading-none tracking-tight text-ink tabular-nums">
          {formatCount(live.onlineVisitors)}
        </p>
        <p className="pb-1.5 text-sm font-medium text-muted">{live.onlineVisitors === 1 ? 'visitor' : 'visitors'}</p>
      </div>

      {/* Active = tab in front, idle = tab open in the background */}
      <div className="relative mt-4 flex flex-wrap gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1 font-semibold text-success">
          <span className="size-1.5 rounded-full bg-success" />
          {formatCount(live.activeVisitors)} active
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-2.5 py-1 font-semibold text-muted ring-1 ring-line">
          <span className="size-1.5 rounded-full bg-muted" />
          {formatCount(idleVisitors)} idle
        </span>
        <span className="inline-flex items-center rounded-full bg-surface-muted px-2.5 py-1 font-semibold text-muted ring-1 ring-line">
          {formatCount(live.openTabs)} open {live.openTabs === 1 ? 'tab' : 'tabs'}
        </span>
      </div>

      {/* mt-auto keeps the device tiles at the bottom of the card */}
      <div className="relative mt-auto grid grid-cols-3 gap-2 pt-6">
        {live.devices.map((deviceCount) => {
          const Icon = DEVICE_ICONS[deviceCount.device]
          return (
            <div key={deviceCount.device} className="rounded-xl border border-line bg-surface/80 px-3 py-2.5 backdrop-blur">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
                <Icon className="size-3.5" strokeWidth={2} />
                {getDeviceLabel(deviceCount.device)}
              </div>
              <p className="mt-1 text-lg font-semibold tabular-nums text-ink">{formatCount(deviceCount.visitors)}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

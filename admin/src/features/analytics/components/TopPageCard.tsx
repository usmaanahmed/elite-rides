import type { LucideIcon } from 'lucide-react'
import { formatCount, formatPercent } from '../../../shared/utils/formatNumbers'
import type { PageStat } from '../types/analytics'
import { getShare } from '../utils/analyticsFormat'
import { PageNameCell } from './PageNameCell'

type TopPageCardProps = {
  // e.g. "Most visited today"
  label: string
  icon: LucideIcon
  // The most visited page of the period, or undefined when nobody visited yet
  topPage: PageStat | undefined
  // All page views in the same period, to show the top page's share
  totalViews: number
  // Shown when there are no visits yet, e.g. "No visits yet today"
  emptyText: string
}

// Highlight card for the single most visited page of a period (today / this month / all time)
export function TopPageCard({ label, icon: Icon, topPage, totalViews, emptyText }: TopPageCardProps) {
  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-[0_16px_32px_-20px_rgba(16,24,40,0.25)] sm:p-5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-8 size-24 rounded-full bg-accent/15 opacity-50 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
      />

      <div className="relative flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.06em] text-muted">{label}</p>
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent ring-1 ring-inset ring-accent/15">
          <Icon className="size-4" strokeWidth={2} />
        </span>
      </div>

      {topPage ? (
        <>
          <div className="relative mt-3">
            <PageNameCell path={topPage.path} title={topPage.title} />
          </div>

          <div className="relative mt-auto flex items-end justify-between gap-3 pt-5">
            <div>
              <p className="text-2xl font-semibold leading-none tracking-tight tabular-nums text-ink">
                {formatCount(topPage.views)}
              </p>
              <p className="mt-1.5 text-xs text-muted">
                views · {formatCount(topPage.visitors)} unique {topPage.visitors === 1 ? 'visitor' : 'visitors'}
              </p>
            </div>
            <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold tabular-nums text-accent-ink">
              {formatPercent(getShare(topPage.views, totalViews))} of views
            </span>
          </div>
        </>
      ) : (
        <p className="relative mt-3 text-sm text-muted">{emptyText}</p>
      )}
    </div>
  )
}

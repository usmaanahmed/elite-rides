import { MousePointerClick } from 'lucide-react'
import { ChartCard } from '../../../shared/components/charts/ChartCard'
import { formatCount } from '../../../shared/utils/formatNumbers'
import type { LivePage } from '../types/analytics'
import { PageNameCell } from './PageNameCell'

type ActivePagesCardProps = {
  pages: LivePage[]
  className?: string
}

// How many of the busiest pages are listed
const MAX_PAGES = 8

// Ranked list of the pages people are on right now, each with a bar showing its size
export function ActivePagesCard({ pages, className = '' }: ActivePagesCardProps) {
  const shownPages = pages.slice(0, MAX_PAGES)
  // Bars are sized against the busiest page, so the top page fills the whole width
  let mostVisitors = 1
  for (const page of pages) {
    if (page.visitors > mostVisitors) {
      mostVisitors = page.visitors
    }
  }

  return (
    <ChartCard title="Pages being viewed" description="Which page each visitor is on right now" className={className}>
      {shownPages.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <span className="grid size-11 place-items-center rounded-xl bg-surface-muted text-muted ring-1 ring-line">
            <MousePointerClick className="size-5" strokeWidth={1.75} />
          </span>
          <p className="mt-3 text-sm font-semibold text-ink">Nobody is on the website right now</p>
          <p className="mt-1 text-xs text-muted">Pages appear here the moment someone opens them.</p>
        </div>
      ) : (
        <ol className="space-y-4">
          {shownPages.map((page, index) => (
            <li key={page.path} className="flex gap-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-surface-muted text-xs font-semibold tabular-nums text-muted ring-1 ring-line">
                {index + 1}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <PageNameCell path={page.path} title={page.title} />
                  <p className="flex shrink-0 items-center gap-1.5 text-sm font-semibold tabular-nums text-ink">
                    <span className="size-1.5 rounded-full bg-success" />
                    {formatCount(page.visitors)}
                  </p>
                </div>

                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-chart-1/12">
                  <div
                    className="h-full rounded-full bg-chart-1 transition-[width] duration-500 ease-out"
                    style={{ width: `${(page.visitors / mostVisitors) * 100}%` }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}

      {pages.length > MAX_PAGES && (
        <p className="mt-auto border-t border-line pt-4 text-xs text-muted">
          + {pages.length - MAX_PAGES} more pages with visitors
        </p>
      )}
    </ChartCard>
  )
}

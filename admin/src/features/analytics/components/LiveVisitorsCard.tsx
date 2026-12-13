import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import { ROUTES } from '../../../shared/constants/routes'
import { formatCount } from '../../../shared/utils/formatNumbers'
import { useLiveStats } from '../hooks/useAnalytics'
import { getPageLabel } from '../utils/analyticsFormat'

type LiveVisitorsCardProps = {
  className?: string
}

// How many live pages the card lists
const TOP_PAGE_COUNT = 3

// Compact "visitors on the website right now" card for the dashboard.
// Loads its own data and updates itself every few seconds.
export function LiveVisitorsCard({ className = '' }: LiveVisitorsCardProps) {
  const liveQuery = useLiveStats()
  const live = liveQuery.data

  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-2xl border border-accent/20 bg-linear-to-br from-accent-soft via-surface to-surface p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-5 ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 size-40 rounded-full bg-accent/20 blur-3xl"
      />

      <div className="relative flex items-center justify-between gap-3">
        <p className="inline-flex items-center gap-2 text-[13px] font-semibold text-ink">
          <span className="relative flex size-2.5">
            {!liveQuery.isError && (
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
            )}
            <span className={`relative inline-flex size-2.5 rounded-full ${liveQuery.isError ? 'bg-danger' : 'bg-success'}`} />
          </span>
          Live on the website
        </p>
        <Link
          to={ROUTES.websiteTraffic}
          className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-soft"
        >
          View live traffic
          <ArrowUpRight className="size-3.5" strokeWidth={2} />
        </Link>
      </div>

      {!live ? (
        <div className="relative mt-4 h-24 animate-pulse rounded-xl bg-surface-muted" />
      ) : (
        <>
          <div className="relative mt-4 flex items-end gap-2.5">
            <p className="text-5xl font-bold leading-none tracking-tight tabular-nums text-ink">
              {formatCount(live.onlineVisitors)}
            </p>
            <p className="pb-1 text-sm text-muted">
              {live.onlineVisitors === 1 ? 'visitor' : 'visitors'} · {formatCount(live.activeVisitors)} active
            </p>
          </div>

          <ul className="relative mt-5 space-y-2 border-t border-line pt-4">
            {live.pages.length === 0 && <li className="text-xs text-muted">Nobody is on the website right now.</li>}
            {live.pages.slice(0, TOP_PAGE_COUNT).map((page) => (
              <li key={page.path} className="flex items-center justify-between gap-3 text-sm">
                <span className="truncate text-ink">{getPageLabel(page.path, page.title)}</span>
                <span className="shrink-0 font-semibold tabular-nums text-ink">{formatCount(page.visitors)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

import { CalendarDays, Crown, Eye, Infinity as InfinityIcon, Trophy, Users } from 'lucide-react'
import { Button } from '../../../shared/components/buttons/Button'
import { StatCard } from '../../../shared/components/cards/StatCard'
import { Alert } from '../../../shared/components/feedback/Alert'
import { PageHeader } from '../../../shared/components/PageHeader'
import { formatCount } from '../../../shared/utils/formatNumbers'
import { ActivePagesCard } from '../components/ActivePagesCard'
import { DailyTrafficCard } from '../components/DailyTrafficCard'
import { DeviceSplitCard } from '../components/DeviceSplitCard'
import { HourlyTrafficCard } from '../components/HourlyTrafficCard'
import { LiveHistoryCard } from '../components/LiveHistoryCard'
import { LiveIndicator } from '../components/LiveIndicator'
import { LiveSessionsTable } from '../components/LiveSessionsTable'
import { LiveVisitorsHero } from '../components/LiveVisitorsHero'
import { PageRankingTable } from '../components/PageRankingTable'
import { TopPageCard } from '../components/TopPageCard'
import { useLiveStats, useTrafficSummary } from '../hooks/useAnalytics'

// How much a number changed, as a fraction: 110 vs 100 → 0.1 (+10%). undefined when there is nothing to compare
function getChange(current: number, previous: number): number | undefined {
  if (previous === 0) return undefined
  return (current - previous) / previous
}

// Grey placeholder block shown while data loads
function LoadingBlock({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-2xl bg-surface-muted ${className}`} />
}

// The "Website Traffic" page: who is on the website right now (updates by itself every 5 seconds),
// and which pages were visited most today, this month and since the start
export function WebsiteTrafficPage() {
  const liveQuery = useLiveStats()
  const summaryQuery = useTrafficSummary()
  const live = liveQuery.data
  const summary = summaryQuery.data

  // Live part: hero number, minute-by-minute chart, live pages and sessions
  function renderLiveSection() {
    if (!live) {
      if (liveQuery.isError) {
        return (
          <div className="mt-6 space-y-3">
            <Alert variant="error" title="Live visitors could not be loaded" description={liveQuery.error.message} />
            <Button variant="secondary" onClick={() => liveQuery.refetch()} isLoading={liveQuery.isFetching}>
              Try again
            </Button>
          </div>
        )
      }
      return (
        <div className="mt-6 grid grid-cols-1 gap-3 sm:gap-5 xl:grid-cols-3">
          <LoadingBlock className="h-80" />
          <LoadingBlock className="h-80 xl:col-span-2" />
        </div>
      )
    }

    return (
      <>
        <div className="mt-6 grid grid-cols-1 gap-3 sm:mt-8 sm:gap-5 xl:grid-cols-3">
          <LiveVisitorsHero live={live} />
          <LiveHistoryCard history={live.history} className="xl:col-span-2" />
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:mt-5 sm:gap-5 xl:grid-cols-3">
          <ActivePagesCard pages={live.pages} />
          <LiveSessionsTable sessions={live.sessions} checkedAt={live.checkedAt} className="xl:col-span-2" />
        </div>
      </>
    )
  }

  // History part: totals, top pages, charts and the ranking table
  function renderSummarySection() {
    if (!summary) {
      if (summaryQuery.isError) {
        return (
          <div className="mt-8 space-y-3">
            <Alert variant="error" title="Traffic history could not be loaded" description={summaryQuery.error.message} />
            <Button variant="secondary" onClick={() => summaryQuery.refetch()} isLoading={summaryQuery.isFetching}>
              Try again
            </Button>
          </div>
        )
      }
      return (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
          <LoadingBlock className="h-32" />
          <LoadingBlock className="h-32" />
          <LoadingBlock className="h-32" />
          <LoadingBlock className="h-32" />
        </div>
      )
    }

    const dailyViews = summary.last30Days.map((day) => day.views)
    const dailyVisitors = summary.last30Days.map((day) => day.visitors)

    return (
      <>
        <h2 className="mt-10 px-1 text-xs font-semibold uppercase tracking-[0.08em] text-muted">Traffic history</h2>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
          <StatCard
            label="Page views today"
            value={formatCount(summary.today.views)}
            icon={Eye}
            change={getChange(summary.today.views, summary.yesterday.views)}
            caption={`vs ${formatCount(summary.yesterday.views)} yesterday`}
            trend={dailyViews}
          />
          <StatCard
            label="Visitors today"
            value={formatCount(summary.today.visitors)}
            icon={Users}
            change={getChange(summary.today.visitors, summary.yesterday.visitors)}
            caption={`vs ${formatCount(summary.yesterday.visitors)} yesterday`}
            trend={dailyVisitors}
          />
          <StatCard
            label="Page views this month"
            value={formatCount(summary.thisMonth.views)}
            icon={CalendarDays}
            caption={`${formatCount(summary.thisMonth.visitors)} unique visitors`}
            trend={dailyViews}
          />
          <StatCard
            label="All-time page views"
            value={formatCount(summary.allTime.views)}
            icon={InfinityIcon}
            caption={`${formatCount(summary.allTime.visitors)} unique visitors since launch`}
          />
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:mt-5 sm:gap-5 md:grid-cols-3">
          <TopPageCard
            label="Most visited today"
            icon={Trophy}
            topPage={summary.topPagesToday[0]}
            totalViews={summary.today.views}
            emptyText="No visits yet today."
          />
          <TopPageCard
            label="Most visited this month"
            icon={CalendarDays}
            topPage={summary.topPagesThisMonth[0]}
            totalViews={summary.thisMonth.views}
            emptyText="No visits yet this month."
          />
          <TopPageCard
            label="Most visited of all time"
            icon={Crown}
            topPage={summary.topPagesAllTime[0]}
            totalViews={summary.allTime.views}
            emptyText="No visits recorded yet."
          />
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:mt-5 sm:gap-5 xl:grid-cols-3">
          <DailyTrafficCard days={summary.last30Days} className="xl:col-span-2" />
          <DeviceSplitCard
            title="Devices today"
            description="Unique visitors by device type"
            devices={summary.devicesToday}
            periodText="today"
          />
        </div>

        <HourlyTrafficCard hours={summary.todayByHour} className="mt-3 sm:mt-5" />

        <PageRankingTable summary={summary} className="mt-8" />

        <p className="mt-6 px-1 text-xs text-muted">
          "Today" and "this month" are counted in {summary.timeZone.replace('_', ' ')} time.
        </p>
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Website Traffic"
        description="Who is on the website right now, and which pages people visit most."
        actions={<LiveIndicator updatedAt={liveQuery.dataUpdatedAt} hasError={liveQuery.isError} />}
      />

      {renderLiveSection()}
      {renderSummarySection()}
    </>
  )
}

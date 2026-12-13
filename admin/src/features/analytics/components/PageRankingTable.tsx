import { useState } from 'react'
import { SegmentedControl } from '../../../shared/components/inputs/SegmentedControl'
import { DataTable, type DataTableColumn } from '../../../shared/components/tables/DataTable'
import { formatCount, formatPercent } from '../../../shared/utils/formatNumbers'
import { TRAFFIC_PERIOD_OPTIONS } from '../constants/analytics'
import type { PageStat, TrafficPeriod, TrafficSummary } from '../types/analytics'
import { getPageLabel, getShare } from '../utils/analyticsFormat'
import { PageNameCell } from './PageNameCell'
import { TableSection } from './TableSection'

type PageRankingTableProps = {
  summary: TrafficSummary
  className?: string
}

// One row of the table: a page plus its rank and share of all views
type PageRankingRow = PageStat & {
  rank: number
  share: number
}

// Picks the page list and total views of the chosen period
function getPeriodData(summary: TrafficSummary, period: TrafficPeriod) {
  if (period === 'today') {
    return { pages: summary.topPagesToday, totalViews: summary.today.views }
  }
  if (period === 'month') {
    return { pages: summary.topPagesThisMonth, totalViews: summary.thisMonth.views }
  }
  return { pages: summary.topPagesAllTime, totalViews: summary.allTime.views }
}

function ShareCell({ share }: { share: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-chart-1/12">
        <div className="h-full rounded-full bg-chart-1" style={{ width: `${share * 100}%` }} />
      </div>
      <span className="text-xs font-medium tabular-nums text-muted">{formatPercent(share)}</span>
    </div>
  )
}

const columns: DataTableColumn<PageRankingRow>[] = [
  {
    key: 'rank',
    header: '#',
    getValue: (row) => row.rank,
    render: (row) => (
      <span className="grid size-7 place-items-center rounded-lg bg-surface-muted text-xs font-semibold tabular-nums text-muted ring-1 ring-line">
        {row.rank}
      </span>
    ),
    className: 'w-16',
  },
  {
    key: 'page',
    header: 'Page',
    getValue: (row) => getPageLabel(row.path, row.title) + ' ' + row.path,
    render: (row) => <PageNameCell path={row.path} title={row.title} />,
    className: 'max-w-80',
  },
  {
    key: 'views',
    header: 'Views',
    getValue: (row) => row.views,
    render: (row) => <span className="font-semibold tabular-nums">{formatCount(row.views)}</span>,
  },
  {
    key: 'visitors',
    header: 'Unique visitors',
    getValue: (row) => row.visitors,
    render: (row) => <span className="tabular-nums">{formatCount(row.visitors)}</span>,
  },
  {
    key: 'share',
    header: 'Share of views',
    getValue: (row) => row.share,
    render: (row) => <ShareCell share={row.share} />,
  },
]

// Most visited pages, ranked, for today / this month / all time
export function PageRankingTable({ summary, className = '' }: PageRankingTableProps) {
  const [period, setPeriod] = useState<TrafficPeriod>('today')
  const periodData = getPeriodData(summary, period)

  // The server already sends the pages busiest first, so the position is the rank
  const rows: PageRankingRow[] = periodData.pages.map((page, index) => ({
    ...page,
    rank: index + 1,
    share: getShare(page.views, periodData.totalViews),
  }))

  return (
    <TableSection
      title="Most visited pages"
      description="Top 50 pages ranked by page views"
      className={className}
      action={
        <SegmentedControl
          label="Period"
          options={TRAFFIC_PERIOD_OPTIONS}
          value={period}
          onChange={(value) => setPeriod(value as TrafficPeriod)}
        />
      }
    >
      {/* key={period} starts the table fresh (page 1, no search) when the period changes */}
      <DataTable
        key={period}
        rows={rows}
        columns={columns}
        getRowKey={(row) => row.path}
        initialSort={{ columnKey: 'rank', direction: 'asc' }}
        pageSizeOptions={[10, 25, 50]}
        searchPlaceholder="Search pages…"
      />
    </TableSection>
  )
}

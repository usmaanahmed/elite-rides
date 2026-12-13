import { DataTable, type DataTableColumn } from '../../../shared/components/tables/DataTable'
import { DEVICE_ICONS, getDeviceLabel } from '../constants/analytics'
import type { LiveSession } from '../types/analytics'
import { formatDuration, getPageLabel, getSecondsBetween } from '../utils/analyticsFormat'
import { PageNameCell } from './PageNameCell'
import { TableSection } from './TableSection'

type LiveSessionsTableProps = {
  sessions: LiveSession[]
  // When the server made the live data (ISO), used to work out "on site for"
  checkedAt: string
  className?: string
}

function DeviceCell({ session }: { session: LiveSession }) {
  const Icon = DEVICE_ICONS[session.device]
  return (
    <span className="inline-flex items-center gap-2 text-sm text-ink">
      <Icon className="size-4 text-muted" strokeWidth={2} />
      {getDeviceLabel(session.device)}
    </span>
  )
}

// "Active" when the tab is in front, "Idle" when it is open in the background
function StatusBadge({ isActive }: { isActive: boolean }) {
  if (isActive) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
        <span className="size-1.5 rounded-full bg-success" />
        Active
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-2.5 py-1 text-xs font-semibold text-muted ring-1 ring-line">
      <span className="size-1.5 rounded-full bg-muted" />
      Idle
    </span>
  )
}

// Every open tab on the website right now: which page, which device, and for how long
export function LiveSessionsTable({ sessions, checkedAt, className = '' }: LiveSessionsTableProps) {
  const serverNow = new Date(checkedAt).getTime()

  const columns: DataTableColumn<LiveSession>[] = [
    {
      key: 'page',
      header: 'Page',
      getValue: (session) => getPageLabel(session.path, session.title) + ' ' + session.path,
      render: (session) => <PageNameCell path={session.path} title={session.title} />,
      className: 'max-w-72',
    },
    {
      key: 'device',
      header: 'Device',
      getValue: (session) => getDeviceLabel(session.device),
      render: (session) => <DeviceCell session={session} />,
    },
    {
      key: 'status',
      header: 'Status',
      getValue: (session) => (session.isActive ? 'Active' : 'Idle'),
      render: (session) => <StatusBadge isActive={session.isActive} />,
    },
    {
      key: 'timeOnSite',
      header: 'On site for',
      getValue: (session) => getSecondsBetween(session.startedAt, serverNow),
      render: (session) => (
        <span className="tabular-nums">{formatDuration(getSecondsBetween(session.startedAt, serverNow))}</span>
      ),
    },
    {
      key: 'lastSeen',
      header: 'Last signal',
      getValue: (session) => getSecondsBetween(session.lastSeenAt, serverNow),
      render: (session) => (
        <span className="tabular-nums text-muted">
          {formatDuration(getSecondsBetween(session.lastSeenAt, serverNow))} ago
        </span>
      ),
    },
  ]

  return (
    <TableSection
      title="Live sessions"
      description="Every open website tab, updated every few seconds"
      className={className}
    >
      <DataTable
        rows={sessions}
        columns={columns}
        getRowKey={(session) => session.id}
        pageSizeOptions={[5, 10, 25]}
        searchPlaceholder="Search pages…"
        className="flex-1"
      />
    </TableSection>
  )
}

import { Eye, Trash2 } from 'lucide-react'
import { IconButton } from '../../../shared/components/buttons/IconButton'
import { DataTable, type DataTableColumn } from '../../../shared/components/tables/DataTable'
import type { Driver } from '../types/driver'

type DriversTableProps = {
  drivers: Driver[]
  onView: (driver: Driver) => void
  onDelete: (driver: Driver) => void
}

// Turns an ISO date into "25 Dec 2026"
function formatApplyDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

// All drivers as a searchable, sortable table
export function DriversTable({ drivers, onView, onDelete }: DriversTableProps) {
  const columns: DataTableColumn<Driver>[] = [
    {
      key: 'name',
      header: 'Name',
      getValue: (row) => row.fullName,
      render: (row) => <span className="font-semibold text-ink">{row.fullName}</span>,
    },
    {
      key: 'phone',
      header: 'Phone',
      getValue: (row) => row.phone,
    },
    {
      key: 'email',
      header: 'Email',
      getValue: (row) => row.email,
    },
    {
      key: 'city',
      header: 'City',
      getValue: (row) => row.city,
    },
    {
      key: 'airports',
      header: 'Airports',
      getValue: (row) => row.airports.join(', '),
    },
    {
      key: 'languages',
      header: 'Languages',
      getValue: (row) => row.languages.join(', '),
    },
    {
      key: 'preferredLanguage',
      header: 'Preferred',
      getValue: (row) => row.preferredLanguage,
    },
    {
      key: 'vehicle',
      header: 'Vehicle',
      getValue: (row) => row.vehicleTypeName + ' ' + row.vehicleMakeModel + ' ' + row.registrationNumber,
      render: (row) => (
        <span>
          {row.vehicleTypeName} <span className="text-muted">({row.registrationNumber})</span>
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      getValue: (row) => row.status,
      render: (row) => {
        if (row.status === 'approved') {
          return <span className="rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">Approved</span>
        }
        if (row.status === 'rejected') {
          return <span className="rounded-full bg-surface-muted px-2.5 py-1 text-xs font-semibold text-danger">Rejected</span>
        }
        return <span className="rounded-full bg-surface-muted px-2.5 py-1 text-xs font-semibold text-muted">Pending</span>
      },
    },
    {
      key: 'applied',
      header: 'Applied',
      getValue: (row) => row.createdAt,
      render: (row) => <span>{formatApplyDate(row.createdAt)}</span>,
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) => (
        <div className="flex items-center gap-1">
          <IconButton icon={Eye} label={`View ${row.fullName}`} onClick={() => onView(row)} />
          <IconButton icon={Trash2} label={`Delete ${row.fullName}`} onClick={() => onDelete(row)} />
        </div>
      ),
      className: 'w-24',
    },
  ]

  return (
    <DataTable
      rows={drivers}
      columns={columns}
      getRowKey={(row) => row.id}
      initialSort={{ columnKey: 'applied', direction: 'desc' }}
      searchPlaceholder="Search by name, phone, city…"
    />
  )
}

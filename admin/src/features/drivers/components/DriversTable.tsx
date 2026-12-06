import { Eye } from 'lucide-react'
import { IconButton } from '../../../shared/components/buttons/IconButton'
import { DataTable, type DataTableColumn } from '../../../shared/components/tables/DataTable'
import type { Driver } from '../types/driver'

type DriversTableProps = {
  drivers: Driver[]
  onView: (driver: Driver) => void
}

// Turns an ISO date into "25 Dec 2026"
function formatApplyDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

// All drivers as a searchable, sortable table
export function DriversTable({ drivers, onView }: DriversTableProps) {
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
      render: (row) => {
        if (row.email === '') {
          return <span className="text-muted">–</span>
        }
        return <span>{row.email}</span>
      },
    },
    {
      key: 'city',
      header: 'City',
      getValue: (row) => row.city,
    },
    {
      key: 'area',
      header: 'Area',
      getValue: (row) => row.areaName + ' ' + row.postcode,
      render: (row) => (
        <span>
          {row.areaName} <span className="text-muted">({row.postcode})</span>
        </span>
      ),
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
      render: (row) => <IconButton icon={Eye} label={`View ${row.fullName}`} onClick={() => onView(row)} />,
      className: 'w-20',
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

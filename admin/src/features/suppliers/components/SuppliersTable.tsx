import { Eye } from 'lucide-react'
import { IconButton } from '../../../shared/components/buttons/IconButton'
import { DataTable, type DataTableColumn } from '../../../shared/components/tables/DataTable'
import type { Supplier } from '../types/supplier'

type SuppliersTableProps = {
  suppliers: Supplier[]
  onView: (supplier: Supplier) => void
}

// Turns an ISO date into "25 Dec 2026"
function formatRegisterDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

// All suppliers as a searchable, sortable table (only the main columns, the rest is in the details window)
export function SuppliersTable({ suppliers, onView }: SuppliersTableProps) {
  const columns: DataTableColumn<Supplier>[] = [
    {
      key: 'company',
      header: 'Company',
      getValue: (row) => row.companyName,
      render: (row) => <span className="font-semibold text-ink">{row.companyName}</span>,
    },
    {
      key: 'contact',
      header: 'Contact person',
      getValue: (row) => row.managementFullName,
    },
    {
      key: 'email',
      header: 'Reservations email',
      getValue: (row) => row.reservationsEmail,
    },
    {
      key: 'phone',
      header: 'Phone',
      getValue: (row) => row.managementPhone,
    },
    {
      key: 'city',
      header: 'City',
      getValue: (row) => row.city,
    },
    {
      key: 'country',
      header: 'Country',
      getValue: (row) => row.country,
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
      key: 'registered',
      header: 'Registered',
      getValue: (row) => row.createdAt,
      render: (row) => <span>{formatRegisterDate(row.createdAt)}</span>,
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) => <IconButton icon={Eye} label={`View ${row.companyName}`} onClick={() => onView(row)} />,
      className: 'w-20',
    },
  ]

  return (
    <DataTable
      rows={suppliers}
      columns={columns}
      getRowKey={(row) => row.id}
      initialSort={{ columnKey: 'registered', direction: 'desc' }}
      searchPlaceholder="Search by company, email, city…"
    />
  )
}

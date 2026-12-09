import { Ban, CircleCheck, Eye, Trash2 } from 'lucide-react'
import { IconButton } from '../../../shared/components/buttons/IconButton'
import { DataTable, type DataTableColumn } from '../../../shared/components/tables/DataTable'
import type { Supplier } from '../types/supplier'

type SuppliersTableProps = {
  suppliers: Supplier[]
  onView: (supplier: Supplier) => void
  onBlock: (supplier: Supplier) => void
  onUnblock: (supplier: Supplier) => void
  onDelete: (supplier: Supplier) => void
}

// Turns an ISO date into "25 Dec 2026"
function formatRegisterDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

// All suppliers as a searchable, sortable table (only the main columns, the rest is in the details window)
export function SuppliersTable({ suppliers, onView, onBlock, onUnblock, onDelete }: SuppliersTableProps) {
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
        if (row.status === 'blocked') {
          return <span className="rounded-full bg-danger/10 px-2.5 py-1 text-xs font-semibold text-danger">Blocked</span>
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
      render: (row) => (
        <div className="flex items-center gap-1">
          <IconButton icon={Eye} label={`View ${row.companyName}`} onClick={() => onView(row)} />
          {row.status === 'blocked' ? (
            <IconButton icon={CircleCheck} label={`Unblock ${row.companyName}`} onClick={() => onUnblock(row)} />
          ) : (
            <IconButton icon={Ban} label={`Block ${row.companyName}`} onClick={() => onBlock(row)} />
          )}
          <IconButton icon={Trash2} label={`Delete ${row.companyName}`} onClick={() => onDelete(row)} />
        </div>
      ),
      className: 'w-36',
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

import { SquarePen, Trash2 } from 'lucide-react'
import { IconButton } from '../../../shared/components/buttons/IconButton'
import { DataTable, type DataTableColumn } from '../../../shared/components/tables/DataTable'
import type { Partner } from '../types/partner'

type PartnersTableProps = {
  partners: Partner[]
  onEdit: (partner: Partner) => void
  onDelete: (partner: Partner) => void
}

// All partners as a searchable, sortable table
export function PartnersTable({ partners, onEdit, onDelete }: PartnersTableProps) {
  const columns: DataTableColumn<Partner>[] = [
    {
      key: 'logo',
      header: 'Logo',
      render: (row) => (
        <span className="grid h-12 w-20 place-items-center rounded-lg border border-line bg-surface-muted p-1">
          <img src={row.logoUrl} alt={row.name} className="max-h-full max-w-full object-contain" />
        </span>
      ),
      className: 'w-28',
    },
    {
      key: 'name',
      header: 'Partner name',
      getValue: (row) => row.name,
      render: (row) => <span className="font-semibold text-ink">{row.name}</span>,
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) => (
        <div className="flex items-center gap-1">
          <IconButton icon={SquarePen} label={`Edit ${row.name}`} onClick={() => onEdit(row)} />
          <IconButton icon={Trash2} label={`Delete ${row.name}`} onClick={() => onDelete(row)} />
        </div>
      ),
      className: 'w-24',
    },
  ]

  return (
    <DataTable
      rows={partners}
      columns={columns}
      getRowKey={(row) => row.id}
      initialSort={{ columnKey: 'name', direction: 'asc' }}
      searchPlaceholder="Search partners…"
    />
  )
}

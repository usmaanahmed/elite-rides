import { SquarePen, Trash2 } from 'lucide-react'
import { IconButton } from '../../../shared/components/buttons/IconButton'
import { DataTable, type DataTableColumn } from '../../../shared/components/tables/DataTable'
import type { Role } from '../types/role'

type RolesTableProps = {
  roles: Role[]
  // The edit / delete buttons are hidden when the person's role does not allow them
  canEdit: boolean
  canDelete: boolean
  onEdit: (role: Role) => void
  onDelete: (role: Role) => void
}

// All roles as a searchable, sortable table
export function RolesTable({ roles, canEdit, canDelete, onEdit, onDelete }: RolesTableProps) {
  const columns: DataTableColumn<Role>[] = [
    {
      key: 'name',
      header: 'Role',
      getValue: (row) => row.name,
      render: (row) => <span className="font-semibold text-ink">{row.name}</span>,
    },
    {
      key: 'description',
      header: 'Description',
      getValue: (row) => row.description,
      render: (row) => <span className="text-muted">{row.description || '—'}</span>,
    },
    {
      key: 'permissions',
      header: 'Permissions',
      getValue: (row) => row.permissions.length,
      render: (row) => <span className="text-muted">{row.permissions.length} selected</span>,
      className: 'w-36',
    },
    {
      key: 'employeeCount',
      header: 'Employees',
      getValue: (row) => row.employeeCount,
      className: 'w-28',
    },
  ]

  if (canEdit || canDelete) {
    columns.push({
      key: 'action',
      header: 'Action',
      render: (row) => (
        <div className="flex items-center gap-1">
          {canEdit && <IconButton icon={SquarePen} label={`Edit ${row.name}`} onClick={() => onEdit(row)} />}
          {canDelete && <IconButton icon={Trash2} label={`Delete ${row.name}`} onClick={() => onDelete(row)} />}
        </div>
      ),
      className: 'w-24',
    })
  }

  return (
    <DataTable
      rows={roles}
      columns={columns}
      getRowKey={(row) => row.id}
      initialSort={{ columnKey: 'name', direction: 'asc' }}
      searchPlaceholder="Search roles…"
    />
  )
}

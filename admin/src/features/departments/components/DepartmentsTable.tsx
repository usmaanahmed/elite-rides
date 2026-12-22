import { SquarePen, Trash2 } from 'lucide-react'
import { IconButton } from '../../../shared/components/buttons/IconButton'
import { DataTable, type DataTableColumn } from '../../../shared/components/tables/DataTable'
import type { Department } from '../types/department'

type DepartmentsTableProps = {
  departments: Department[]
  // The edit / delete buttons are hidden when the person's role does not allow them
  canEdit: boolean
  canDelete: boolean
  onEdit: (department: Department) => void
  onDelete: (department: Department) => void
}

// All departments as a searchable, sortable table
export function DepartmentsTable({ departments, canEdit, canDelete, onEdit, onDelete }: DepartmentsTableProps) {
  const columns: DataTableColumn<Department>[] = [
    {
      key: 'name',
      header: 'Department',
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
      rows={departments}
      columns={columns}
      getRowKey={(row) => row.id}
      initialSort={{ columnKey: 'name', direction: 'asc' }}
      searchPlaceholder="Search departments…"
    />
  )
}

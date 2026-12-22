import { SquarePen, Trash2 } from 'lucide-react'
import { IconButton } from '../../../shared/components/buttons/IconButton'
import { DataTable, type DataTableColumn } from '../../../shared/components/tables/DataTable'
import type { Employee } from '../types/employee'
import { formatDateOfBirth } from '../utils/formatDateOfBirth'
import { EmployeeAvatar } from './EmployeeAvatar'

type EmployeesTableProps = {
  employees: Employee[]
  // The edit / delete buttons are hidden when the person's role does not allow them
  canEdit: boolean
  canDelete: boolean
  onEdit: (employee: Employee) => void
  onDelete: (employee: Employee) => void
}

// All employees as a searchable, sortable table
export function EmployeesTable({ employees, canEdit, canDelete, onEdit, onDelete }: EmployeesTableProps) {
  const columns: DataTableColumn<Employee>[] = [
    {
      key: 'image',
      header: 'Photo',
      render: (row) => <EmployeeAvatar name={row.name} imageUrl={row.imageUrl} />,
      className: 'w-20',
    },
    {
      key: 'name',
      header: 'Name',
      getValue: (row) => row.name,
      render: (row) => <span className="font-semibold text-ink">{row.name}</span>,
    },
    {
      key: 'email',
      header: 'Email',
      getValue: (row) => row.email,
    },
    {
      key: 'role',
      header: 'Role',
      getValue: (row) => row.role.name,
    },
    {
      key: 'department',
      header: 'Department',
      getValue: (row) => row.department.name,
    },
    {
      key: 'dateOfBirth',
      header: 'Date of birth',
      getValue: (row) => row.dateOfBirth,
      render: (row) => formatDateOfBirth(row.dateOfBirth),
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
      rows={employees}
      columns={columns}
      getRowKey={(row) => row.id}
      initialSort={{ columnKey: 'name', direction: 'asc' }}
      searchPlaceholder="Search employees…"
    />
  )
}

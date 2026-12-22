import { Plus, Users } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../../shared/auth/AuthContext'
import { Button } from '../../../shared/components/buttons/Button'
import { EmptyStateCard } from '../../../shared/components/cards/EmptyStateCard'
import { Alert } from '../../../shared/components/feedback/Alert'
import { ConfirmDeleteModal } from '../../../shared/components/modals/ConfirmDeleteModal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { EmployeeModal } from '../components/EmployeeModal'
import { EmployeesTable } from '../components/EmployeesTable'
import { useDeleteEmployee, useEmployees } from '../hooks/useEmployees'
import type { Employee } from '../types/employee'

// The Employees page: a table of all employees with add, edit and delete
export function EmployeesPage() {
  const { hasPermission } = useAuth()
  const canCreate = hasPermission('employees', 'create')
  const canEdit = hasPermission('employees', 'edit')
  const canDelete = hasPermission('employees', 'delete')

  const employeesQuery = useEmployees()
  const deleteMutation = useDeleteEmployee()

  const [isModalOpen, setIsModalOpen] = useState(false)
  // The employee open in the modal for editing (null = the modal adds a new employee)
  const [employeeToEdit, setEmployeeToEdit] = useState<Employee | null>(null)
  // The employee waiting for the user to confirm their deletion (null = no dialog)
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  function openAddModal() {
    setSuccessMessage(null)
    setEmployeeToEdit(null)
    setIsModalOpen(true)
  }

  function openEditModal(employee: Employee) {
    setSuccessMessage(null)
    setEmployeeToEdit(employee)
    setIsModalOpen(true)
  }

  function handleEmployeeSaved(employee: Employee, wasEdit: boolean) {
    if (wasEdit) {
      setSuccessMessage(`"${employee.name}" was updated`)
    } else {
      setSuccessMessage(`"${employee.name}" was added`)
    }
  }

  function openDeleteDialog(employee: Employee) {
    deleteMutation.reset()
    setEmployeeToDelete(employee)
  }

  function closeDeleteDialog() {
    // Don't allow closing halfway through deleting
    if (deleteMutation.isPending) return
    setEmployeeToDelete(null)
  }

  async function confirmDelete() {
    if (!employeeToDelete) return

    try {
      await deleteMutation.mutateAsync(employeeToDelete.id)
      setSuccessMessage(`"${employeeToDelete.name}" was deleted`)
      setEmployeeToDelete(null)
    } catch {
      // The error is shown inside the dialog
    }
  }

  // Works out what the main part of the page should show
  function renderEmployees() {
    if (employeesQuery.isPending) {
      return <div className="mt-8 h-48 animate-pulse rounded-2xl bg-surface-muted" />
    }

    if (employeesQuery.isError) {
      return (
        <div className="mt-8 space-y-3">
          <Alert variant="error" title="Employees could not be loaded" description={employeesQuery.error.message} />
          <Button variant="secondary" onClick={() => employeesQuery.refetch()} isLoading={employeesQuery.isFetching}>
            Try again
          </Button>
        </div>
      )
    }

    if (employeesQuery.data.length === 0) {
      return (
        <EmptyStateCard
          icon={Users}
          title="No employees yet"
          description="Create a role and a department first, then add your employees."
          action={
            canCreate ? (
              <Button variant="secondary" icon={Plus} onClick={openAddModal}>
                Add employee
              </Button>
            ) : undefined
          }
          className="mt-8"
        />
      )
    }

    return (
      <div className="mt-6">
        <EmployeesTable
          employees={employeesQuery.data}
          canEdit={canEdit}
          canDelete={canDelete}
          onEdit={openEditModal}
          onDelete={openDeleteDialog}
        />
      </div>
    )
  }

  return (
    <>
      <PageHeader
        title="Employees"
        description="Your team. Each employee has a role (what they can do) and a department."
        actions={
          canCreate ? (
            <Button icon={Plus} onClick={openAddModal}>
              Add employee
            </Button>
          ) : undefined
        }
      />

      {successMessage && (
        <Alert variant="success" title={successMessage} onDismiss={() => setSuccessMessage(null)} className="mt-6" />
      )}

      {renderEmployees()}

      <EmployeeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        employeeToEdit={employeeToEdit}
        onSaved={handleEmployeeSaved}
      />

      <ConfirmDeleteModal
        isOpen={employeeToDelete !== null}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
        title="Delete employee?"
        isDeleting={deleteMutation.isPending}
        errorMessage={deleteMutation.isError ? deleteMutation.error.message : null}
      >
        <p>
          <span className="font-semibold text-ink">{employeeToDelete?.name}</span> will be deleted and can no longer
          sign in. This cannot be undone.
        </p>
      </ConfirmDeleteModal>
    </>
  )
}

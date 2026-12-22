import { Network, Plus } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../../shared/auth/AuthContext'
import { Button } from '../../../shared/components/buttons/Button'
import { EmptyStateCard } from '../../../shared/components/cards/EmptyStateCard'
import { Alert } from '../../../shared/components/feedback/Alert'
import { ConfirmDeleteModal } from '../../../shared/components/modals/ConfirmDeleteModal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { DepartmentModal } from '../components/DepartmentModal'
import { DepartmentsTable } from '../components/DepartmentsTable'
import { useDeleteDepartment, useDepartments } from '../hooks/useDepartments'
import type { Department } from '../types/department'

// The Departments page: a table of all departments with add, edit and delete
export function DepartmentsPage() {
  const { hasPermission } = useAuth()
  const canCreate = hasPermission('departments', 'create')
  const canEdit = hasPermission('departments', 'edit')
  const canDelete = hasPermission('departments', 'delete')

  const departmentsQuery = useDepartments()
  const deleteMutation = useDeleteDepartment()

  const [isModalOpen, setIsModalOpen] = useState(false)
  // The department open in the modal for editing (null = the modal adds a new department)
  const [departmentToEdit, setDepartmentToEdit] = useState<Department | null>(null)
  // The department waiting for the user to confirm its deletion (null = no dialog)
  const [departmentToDelete, setDepartmentToDelete] = useState<Department | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  function openAddModal() {
    setSuccessMessage(null)
    setDepartmentToEdit(null)
    setIsModalOpen(true)
  }

  function openEditModal(department: Department) {
    setSuccessMessage(null)
    setDepartmentToEdit(department)
    setIsModalOpen(true)
  }

  function handleDepartmentSaved(department: Department, wasEdit: boolean) {
    if (wasEdit) {
      setSuccessMessage(`"${department.name}" was updated`)
    } else {
      setSuccessMessage(`"${department.name}" was added`)
    }
  }

  function openDeleteDialog(department: Department) {
    deleteMutation.reset()
    setDepartmentToDelete(department)
  }

  function closeDeleteDialog() {
    // Don't allow closing halfway through deleting
    if (deleteMutation.isPending) return
    setDepartmentToDelete(null)
  }

  async function confirmDelete() {
    if (!departmentToDelete) return

    try {
      await deleteMutation.mutateAsync(departmentToDelete.id)
      setSuccessMessage(`"${departmentToDelete.name}" was deleted`)
      setDepartmentToDelete(null)
    } catch {
      // The error is shown inside the dialog
    }
  }

  // Works out what the main part of the page should show
  function renderDepartments() {
    if (departmentsQuery.isPending) {
      return <div className="mt-8 h-48 animate-pulse rounded-2xl bg-surface-muted" />
    }

    if (departmentsQuery.isError) {
      return (
        <div className="mt-8 space-y-3">
          <Alert variant="error" title="Departments could not be loaded" description={departmentsQuery.error.message} />
          <Button variant="secondary" onClick={() => departmentsQuery.refetch()} isLoading={departmentsQuery.isFetching}>
            Try again
          </Button>
        </div>
      )
    }

    if (departmentsQuery.data.length === 0) {
      return (
        <EmptyStateCard
          icon={Network}
          title="No departments yet"
          description="Add a department first, then you can choose it when adding employees."
          action={
            canCreate ? (
              <Button variant="secondary" icon={Plus} onClick={openAddModal}>
                Add department
              </Button>
            ) : undefined
          }
          className="mt-8"
        />
      )
    }

    return (
      <div className="mt-6">
        <DepartmentsTable
          departments={departmentsQuery.data}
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
        title="Departments"
        description="Create the departments of your company. Employees are placed in a department."
        actions={
          canCreate ? (
            <Button icon={Plus} onClick={openAddModal}>
              Add department
            </Button>
          ) : undefined
        }
      />

      {successMessage && (
        <Alert variant="success" title={successMessage} onDismiss={() => setSuccessMessage(null)} className="mt-6" />
      )}

      {renderDepartments()}

      <DepartmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        departmentToEdit={departmentToEdit}
        onSaved={handleDepartmentSaved}
      />

      <ConfirmDeleteModal
        isOpen={departmentToDelete !== null}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
        title="Delete department?"
        isDeleting={deleteMutation.isPending}
        errorMessage={deleteMutation.isError ? deleteMutation.error.message : null}
      >
        <p>
          <span className="font-semibold text-ink">{departmentToDelete?.name}</span> will be deleted. This cannot be
          undone.
        </p>
      </ConfirmDeleteModal>
    </>
  )
}

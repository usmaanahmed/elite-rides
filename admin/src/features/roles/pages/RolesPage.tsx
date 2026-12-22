import { KeyRound, Plus } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../../shared/auth/AuthContext'
import { Button } from '../../../shared/components/buttons/Button'
import { EmptyStateCard } from '../../../shared/components/cards/EmptyStateCard'
import { Alert } from '../../../shared/components/feedback/Alert'
import { ConfirmDeleteModal } from '../../../shared/components/modals/ConfirmDeleteModal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { RoleModal } from '../components/RoleModal'
import { RolesTable } from '../components/RolesTable'
import { useDeleteRole, useRoles } from '../hooks/useRoles'
import type { Role } from '../types/role'

// The Roles page: a table of all roles with add, edit and delete
export function RolesPage() {
  const { hasPermission } = useAuth()
  const canCreate = hasPermission('roles', 'create')
  const canEdit = hasPermission('roles', 'edit')
  const canDelete = hasPermission('roles', 'delete')

  const rolesQuery = useRoles()
  const deleteMutation = useDeleteRole()

  const [isModalOpen, setIsModalOpen] = useState(false)
  // The role open in the modal for editing (null = the modal adds a new role)
  const [roleToEdit, setRoleToEdit] = useState<Role | null>(null)
  // The role waiting for the user to confirm its deletion (null = no dialog)
  const [roleToDelete, setRoleToDelete] = useState<Role | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  function openAddModal() {
    setSuccessMessage(null)
    setRoleToEdit(null)
    setIsModalOpen(true)
  }

  function openEditModal(role: Role) {
    setSuccessMessage(null)
    setRoleToEdit(role)
    setIsModalOpen(true)
  }

  function handleRoleSaved(role: Role, wasEdit: boolean) {
    if (wasEdit) {
      setSuccessMessage(`"${role.name}" was updated`)
    } else {
      setSuccessMessage(`"${role.name}" was added`)
    }
  }

  function openDeleteDialog(role: Role) {
    deleteMutation.reset()
    setRoleToDelete(role)
  }

  function closeDeleteDialog() {
    // Don't allow closing halfway through deleting
    if (deleteMutation.isPending) return
    setRoleToDelete(null)
  }

  async function confirmDelete() {
    if (!roleToDelete) return

    try {
      await deleteMutation.mutateAsync(roleToDelete.id)
      setSuccessMessage(`"${roleToDelete.name}" was deleted`)
      setRoleToDelete(null)
    } catch {
      // The error is shown inside the dialog
    }
  }

  // Works out what the main part of the page should show
  function renderRoles() {
    if (rolesQuery.isPending) {
      return <div className="mt-8 h-48 animate-pulse rounded-2xl bg-surface-muted" />
    }

    if (rolesQuery.isError) {
      return (
        <div className="mt-8 space-y-3">
          <Alert variant="error" title="Roles could not be loaded" description={rolesQuery.error.message} />
          <Button variant="secondary" onClick={() => rolesQuery.refetch()} isLoading={rolesQuery.isFetching}>
            Try again
          </Button>
        </div>
      )
    }

    if (rolesQuery.data.length === 0) {
      return (
        <EmptyStateCard
          icon={KeyRound}
          title="No roles yet"
          description="Create a role first, then give it to employees. A role decides what an employee can see and do."
          action={
            canCreate ? (
              <Button variant="secondary" icon={Plus} onClick={openAddModal}>
                Add role
              </Button>
            ) : undefined
          }
          className="mt-8"
        />
      )
    }

    return (
      <div className="mt-6">
        <RolesTable
          roles={rolesQuery.data}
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
        title="Roles"
        description="Roles decide what an employee can see and do. Create a role first, then assign it to employees."
        actions={
          canCreate ? (
            <Button icon={Plus} onClick={openAddModal}>
              Add role
            </Button>
          ) : undefined
        }
      />

      {successMessage && (
        <Alert variant="success" title={successMessage} onDismiss={() => setSuccessMessage(null)} className="mt-6" />
      )}

      {renderRoles()}

      <RoleModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        roleToEdit={roleToEdit}
        onSaved={handleRoleSaved}
      />

      <ConfirmDeleteModal
        isOpen={roleToDelete !== null}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
        title="Delete role?"
        isDeleting={deleteMutation.isPending}
        errorMessage={deleteMutation.isError ? deleteMutation.error.message : null}
      >
        <p>
          <span className="font-semibold text-ink">{roleToDelete?.name}</span> will be deleted. This cannot be
          undone.
        </p>
      </ConfirmDeleteModal>
    </>
  )
}

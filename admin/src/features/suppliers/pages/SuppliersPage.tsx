import { Briefcase } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../shared/components/buttons/Button'
import { EmptyStateCard } from '../../../shared/components/cards/EmptyStateCard'
import { Alert } from '../../../shared/components/feedback/Alert'
import { ConfirmDeleteModal } from '../../../shared/components/modals/ConfirmDeleteModal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { SupplierDetailsModal } from '../components/SupplierDetailsModal'
import { SuppliersTable } from '../components/SuppliersTable'
import { useDeleteSupplier, useSuppliers, useUpdateSupplierStatus } from '../hooks/useSuppliers'
import type { Supplier } from '../types/supplier'

// The Suppliers page: everyone who registered through the website's "Register as a supplier" form
export function SuppliersPage() {
  const suppliersQuery = useSuppliers()
  // The supplier open in the details modal (null = the modal is closed)
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null)

  // The supplier waiting for the user to confirm its deletion (null = no dialog)
  const [supplierToDelete, setSupplierToDelete] = useState<Supplier | null>(null)
  // Text of the success message (null = no message)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  // Text of the error message when blocking / unblocking failed (null = no message)
  const [statusErrorMessage, setStatusErrorMessage] = useState<string | null>(null)

  const statusMutation = useUpdateSupplierStatus()
  const deleteMutation = useDeleteSupplier()

  // Blocking can be undone with Unblock, so it happens straight away (no confirm dialog)
  async function blockSupplier(supplier: Supplier) {
    setSuccessMessage(null)
    setStatusErrorMessage(null)
    try {
      await statusMutation.mutateAsync({ supplierId: supplier.id, status: 'blocked' })
      setSuccessMessage(`"${supplier.companyName}" was blocked`)
    } catch (error) {
      setStatusErrorMessage(error instanceof Error ? error.message : 'Could not block the supplier')
    }
  }

  // Unblocking puts the supplier back to "approved"
  async function unblockSupplier(supplier: Supplier) {
    setSuccessMessage(null)
    setStatusErrorMessage(null)
    try {
      await statusMutation.mutateAsync({ supplierId: supplier.id, status: 'approved' })
      setSuccessMessage(`"${supplier.companyName}" was unblocked`)
    } catch (error) {
      setStatusErrorMessage(error instanceof Error ? error.message : 'Could not unblock the supplier')
    }
  }

  function openDeleteDialog(supplier: Supplier) {
    deleteMutation.reset()
    setSupplierToDelete(supplier)
  }

  function closeDeleteDialog() {
    // Don't allow closing halfway through deleting
    if (deleteMutation.isPending) return
    setSupplierToDelete(null)
  }

  async function confirmDelete() {
    if (!supplierToDelete) return

    try {
      await deleteMutation.mutateAsync(supplierToDelete.id)
      setSuccessMessage(`"${supplierToDelete.companyName}" was deleted`)
      setSupplierToDelete(null)
    } catch {
      // The error is shown inside the dialog
    }
  }

  // Works out what the main part of the page should show
  function renderSuppliers() {
    if (suppliersQuery.isPending) {
      return <div className="mt-8 h-48 animate-pulse rounded-2xl bg-surface-muted" />
    }

    if (suppliersQuery.isError) {
      return (
        <div className="mt-8 space-y-3">
          <Alert variant="error" title="Suppliers could not be loaded" description={suppliersQuery.error.message} />
          <Button variant="secondary" onClick={() => suppliersQuery.refetch()} isLoading={suppliersQuery.isFetching}>
            Try again
          </Button>
        </div>
      )
    }

    if (suppliersQuery.data.length === 0) {
      return (
        <EmptyStateCard
          icon={Briefcase}
          title="No suppliers yet"
          description="Registrations from the website's Register as a supplier page will show up here."
          className="mt-8"
        />
      )
    }

    return (
      <div className="mt-8">
        <SuppliersTable
          suppliers={suppliersQuery.data}
          onView={setSelectedSupplier}
          onBlock={blockSupplier}
          onUnblock={unblockSupplier}
          onDelete={openDeleteDialog}
        />
      </div>
    )
  }

  return (
    <>
      <PageHeader title="Suppliers" description="Suppliers who registered through the website." />

      {successMessage && (
        <Alert variant="success" title={successMessage} onDismiss={() => setSuccessMessage(null)} className="mt-6" />
      )}
      {statusErrorMessage && (
        <Alert
          variant="error"
          title="Could not change the supplier"
          description={statusErrorMessage}
          onDismiss={() => setStatusErrorMessage(null)}
          className="mt-6"
        />
      )}

      {renderSuppliers()}

      <SupplierDetailsModal supplier={selectedSupplier} onClose={() => setSelectedSupplier(null)} />

      <ConfirmDeleteModal
        isOpen={supplierToDelete !== null}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
        title="Delete supplier?"
        isDeleting={deleteMutation.isPending}
        errorMessage={deleteMutation.isError ? deleteMutation.error.message : null}
      >
        <p>
          <span className="font-semibold text-ink">{supplierToDelete?.companyName}</span> will be deleted. This cannot
          be undone. If you only want to stop them, use Block instead.
        </p>
      </ConfirmDeleteModal>
    </>
  )
}

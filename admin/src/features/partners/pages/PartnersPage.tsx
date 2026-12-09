import { Handshake, Plus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../shared/components/buttons/Button'
import { EmptyStateCard } from '../../../shared/components/cards/EmptyStateCard'
import { Alert } from '../../../shared/components/feedback/Alert'
import { ConfirmDeleteModal } from '../../../shared/components/modals/ConfirmDeleteModal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { PartnerModal } from '../components/PartnerModal'
import { PartnersTable } from '../components/PartnersTable'
import { useDeletePartner, usePartners } from '../hooks/usePartners'
import type { Partner } from '../types/partner'

// The Partners page: a table of all partners with add, edit and delete
export function PartnersPage() {
  // The partners from the server (React Query keeps it cached and up to date)
  const partnersQuery = usePartners()
  const deleteMutation = useDeletePartner()

  const [isModalOpen, setIsModalOpen] = useState(false)
  // The partner open in the modal for editing (null = the modal adds a new partner)
  const [partnerToEdit, setPartnerToEdit] = useState<Partner | null>(null)
  // The partner waiting for the user to confirm its deletion (null = no dialog)
  const [partnerToDelete, setPartnerToDelete] = useState<Partner | null>(null)
  // Text of the success message (null = no message)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  function openAddModal() {
    setSuccessMessage(null)
    setPartnerToEdit(null)
    setIsModalOpen(true)
  }

  function openEditModal(partner: Partner) {
    setSuccessMessage(null)
    setPartnerToEdit(partner)
    setIsModalOpen(true)
  }

  function handlePartnerSaved(partner: Partner, wasEdit: boolean) {
    if (wasEdit) {
      setSuccessMessage(`"${partner.name}" was updated`)
    } else {
      setSuccessMessage(`"${partner.name}" was added`)
    }
  }

  function openDeleteDialog(partner: Partner) {
    deleteMutation.reset()
    setPartnerToDelete(partner)
  }

  function closeDeleteDialog() {
    // Don't allow closing halfway through deleting
    if (deleteMutation.isPending) return
    setPartnerToDelete(null)
  }

  async function confirmDelete() {
    if (!partnerToDelete) return

    try {
      await deleteMutation.mutateAsync(partnerToDelete.id)
      setSuccessMessage(`"${partnerToDelete.name}" was deleted`)
      setPartnerToDelete(null)
    } catch {
      // The error is shown inside the dialog
    }
  }

  // Works out what the main part of the page should show
  function renderPartners() {
    if (partnersQuery.isPending) {
      return <div className="mt-8 h-48 animate-pulse rounded-2xl bg-surface-muted" />
    }

    if (partnersQuery.isError) {
      return (
        <div className="mt-8 space-y-3">
          <Alert variant="error" title="Partners could not be loaded" description={partnersQuery.error.message} />
          <Button variant="secondary" onClick={() => partnersQuery.refetch()} isLoading={partnersQuery.isFetching}>
            Try again
          </Button>
        </div>
      )
    }

    if (partnersQuery.data.length === 0) {
      return (
        <EmptyStateCard
          icon={Handshake}
          title="No partners yet"
          description="Add a partner with its name and logo."
          action={
            <Button variant="secondary" icon={Plus} onClick={openAddModal}>
              Add partner
            </Button>
          }
          className="mt-8"
        />
      )
    }

    return (
      <div className="mt-6">
        <PartnersTable partners={partnersQuery.data} onEdit={openEditModal} onDelete={openDeleteDialog} />
      </div>
    )
  }

  return (
    <>
      <PageHeader
        title="Partners"
        description="Partners shown on the website in the Partner With Us section."
        actions={
          <Button icon={Plus} onClick={openAddModal}>
            Add partner
          </Button>
        }
      />

      {successMessage && (
        <Alert variant="success" title={successMessage} onDismiss={() => setSuccessMessage(null)} className="mt-6" />
      )}

      {renderPartners()}

      <PartnerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        partnerToEdit={partnerToEdit}
        onSaved={handlePartnerSaved}
      />

      <ConfirmDeleteModal
        isOpen={partnerToDelete !== null}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
        title="Delete partner?"
        isDeleting={deleteMutation.isPending}
        errorMessage={deleteMutation.isError ? deleteMutation.error.message : null}
      >
        <p>
          <span className="font-semibold text-ink">{partnerToDelete?.name}</span> and its logo will be deleted. This
          cannot be undone.
        </p>
      </ConfirmDeleteModal>
    </>
  )
}

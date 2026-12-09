import { UserRound } from 'lucide-react'
import { Button } from '../../../shared/components/buttons/Button'
import { EmptyStateCard } from '../../../shared/components/cards/EmptyStateCard'
import { Alert } from '../../../shared/components/feedback/Alert'
import { ConfirmDeleteModal } from '../../../shared/components/modals/ConfirmDeleteModal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { useState } from 'react'
import { DriverDetailsModal } from '../components/DriverDetailsModal'
import { DriversTable } from '../components/DriversTable'
import { useDeleteDriver, useDrivers } from '../hooks/useDrivers'
import type { Driver } from '../types/driver'

// The Drivers page: everyone who applied through the website's "Drive with us" form
export function DriversPage() {
  const driversQuery = useDrivers()
  const deleteMutation = useDeleteDriver()
  // The driver open in the details modal (null = the modal is closed)
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null)
  // The driver waiting for the admin to confirm the deletion (null = no dialog)
  const [driverToDelete, setDriverToDelete] = useState<Driver | null>(null)
  // Text of the success message (null = no message)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  function openDeleteDialog(driver: Driver) {
    deleteMutation.reset()
    setDriverToDelete(driver)
  }

  function closeDeleteDialog() {
    // Don't allow closing halfway through deleting
    if (deleteMutation.isPending) return
    setDriverToDelete(null)
  }

  async function confirmDelete() {
    if (!driverToDelete) return

    try {
      await deleteMutation.mutateAsync(driverToDelete.id)
      setSuccessMessage(`"${driverToDelete.fullName}" was deleted`)
      setDriverToDelete(null)
    } catch {
      // The error is shown inside the dialog
    }
  }

  // Works out what the main part of the page should show
  function renderDrivers() {
    if (driversQuery.isPending) {
      return <div className="mt-8 h-48 animate-pulse rounded-2xl bg-surface-muted" />
    }

    if (driversQuery.isError) {
      return (
        <div className="mt-8 space-y-3">
          <Alert variant="error" title="Drivers could not be loaded" description={driversQuery.error.message} />
          <Button variant="secondary" onClick={() => driversQuery.refetch()} isLoading={driversQuery.isFetching}>
            Try again
          </Button>
        </div>
      )
    }

    if (driversQuery.data.length === 0) {
      return (
        <EmptyStateCard
          icon={UserRound}
          title="No drivers yet"
          description="Applications from the website's Drive with us page will show up here."
          className="mt-8"
        />
      )
    }

    return (
      <div className="mt-8">
        <DriversTable drivers={driversQuery.data} onView={setSelectedDriver} onDelete={openDeleteDialog} />
      </div>
    )
  }

  return (
    <>
      <PageHeader title="Drivers" description="Drivers who applied through the website." />
      {successMessage && (
        <Alert variant="success" title={successMessage} onDismiss={() => setSuccessMessage(null)} className="mt-6" />
      )}

      {renderDrivers()}

      <DriverDetailsModal driver={selectedDriver} onClose={() => setSelectedDriver(null)} />

      <ConfirmDeleteModal
        isOpen={driverToDelete !== null}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
        title="Delete driver?"
        isDeleting={deleteMutation.isPending}
        errorMessage={deleteMutation.isError ? deleteMutation.error.message : null}
      >
        <p>
          <span className="font-semibold text-ink">{driverToDelete?.fullName}</span>'s application and all uploaded
          documents will be deleted. This cannot be undone.
        </p>
      </ConfirmDeleteModal>
    </>
  )
}

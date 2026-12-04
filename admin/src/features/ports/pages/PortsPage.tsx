import { Ship, Plus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../shared/components/buttons/Button'
import { EmptyStateCard } from '../../../shared/components/cards/EmptyStateCard'
import { Alert } from '../../../shared/components/feedback/Alert'
import { ConfirmDeleteModal } from '../../../shared/components/modals/ConfirmDeleteModal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { PortFilters } from '../components/PortFilters'
import { PortModal } from '../components/PortModal'
import { PortsTable } from '../components/PortsTable'
import { usePorts, useDeletePort } from '../hooks/usePorts'
import type { Port, PortFilterValues } from '../types/port'
import { filterPorts } from '../utils/filterPorts'

const emptyFilters: PortFilterValues = { name: '', images: 'all' }

export function PortsPage() {
  // The ports from the server (React Query keeps it cached and up to date)
  const portsQuery = usePorts()
  const deleteMutation = useDeletePort()

  const [filters, setFilters] = useState<PortFilterValues>(emptyFilters)
  const [isModalOpen, setIsModalOpen] = useState(false)
  // The port open in the modal for editing (null = the modal adds a new port)
  const [portToEdit, setPortToEdit] = useState<Port | null>(null)
  // The port waiting for the user to confirm its deletion (null = no dialog)
  const [portToDelete, setPortToDelete] = useState<Port | null>(null)
  // Text of the success message (null = no message)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  function openAddModal() {
    setSuccessMessage(null)
    setPortToEdit(null)
    setIsModalOpen(true)
  }

  function openEditModal(port: Port) {
    setSuccessMessage(null)
    setPortToEdit(port)
    setIsModalOpen(true)
  }

  function handlePortSaved(port: Port, wasEdit: boolean) {
    if (wasEdit) {
      setSuccessMessage(`"${port.name}" was updated`)
    } else {
      setSuccessMessage(`"${port.name}" was added`)
    }
  }

  function openDeleteDialog(port: Port) {
    deleteMutation.reset()
    setPortToDelete(port)
  }

  function closeDeleteDialog() {
    // Don't allow closing halfway through deleting
    if (deleteMutation.isPending) return
    setPortToDelete(null)
  }

  async function confirmDelete() {
    if (!portToDelete) return

    try {
      await deleteMutation.mutateAsync(portToDelete.id)
      setSuccessMessage(`"${portToDelete.name}" was deleted`)
      setPortToDelete(null)
    } catch {
      // The error is shown inside the dialog
    }
  }

  // Works out what the main part of the page should show
  function renderPorts() {
    if (portsQuery.isPending) {
      return <div className="mt-8 h-48 animate-pulse rounded-2xl bg-surface-muted" />
    }

    if (portsQuery.isError) {
      return (
        <div className="mt-8 space-y-3">
          <Alert variant="error" title="Ports could not be loaded" description={portsQuery.error.message} />
          <Button variant="secondary" onClick={() => portsQuery.refetch()} isLoading={portsQuery.isFetching}>
            Try again
          </Button>
        </div>
      )
    }

    if (portsQuery.data.length === 0) {
      return (
        <EmptyStateCard
          icon={Ship}
          title="No ports yet"
          description="Add a port with its name and photos. Then add its routes on the Port Routes page."
          action={
            <Button variant="secondary" icon={Plus} onClick={openAddModal}>
              Add port
            </Button>
          }
          className="mt-8"
        />
      )
    }

    const filteredPorts = filterPorts(portsQuery.data, filters)

    return (
      <>
        <PortFilters filters={filters} onChange={setFilters} onClear={() => setFilters(emptyFilters)} />
        <div className="mt-4">
          <PortsTable ports={filteredPorts} onEdit={openEditModal} onDelete={openDeleteDialog} />
        </div>
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Ports"
        description="Ports with their photos. Routes, addresses and prices are set per route."
        actions={
          <Button icon={Plus} onClick={openAddModal}>
            Add port
          </Button>
        }
      />

      {successMessage && (
        <Alert variant="success" title={successMessage} onDismiss={() => setSuccessMessage(null)} className="mt-6" />
      )}

      {renderPorts()}

      <PortModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        portToEdit={portToEdit}
        onSaved={handlePortSaved}
      />

      <ConfirmDeleteModal
        isOpen={portToDelete !== null}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
        title="Delete port?"
        isDeleting={deleteMutation.isPending}
        errorMessage={deleteMutation.isError ? deleteMutation.error.message : null}
      >
        <p>
          <span className="font-semibold text-ink">{portToDelete?.name}</span> and all its images will be deleted.
          This cannot be undone.
        </p>
      </ConfirmDeleteModal>
    </>
  )
}

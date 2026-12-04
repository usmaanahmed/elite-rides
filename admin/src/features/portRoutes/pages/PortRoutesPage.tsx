import { Plus, Route } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../shared/components/buttons/Button'
import { EmptyStateCard } from '../../../shared/components/cards/EmptyStateCard'
import { Alert } from '../../../shared/components/feedback/Alert'
import { ConfirmDeleteModal } from '../../../shared/components/modals/ConfirmDeleteModal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { usePorts } from '../../ports/hooks/usePorts'
import { PortRouteFilters } from '../components/PortRouteFilters'
import { PortRouteModal } from '../components/PortRouteModal'
import { PortRoutesTable } from '../components/PortRoutesTable'
import { usePortRoutes, useDeletePortRoute } from '../hooks/usePortRoutes'
import type { PortRoute, PortRouteFilterValues } from '../types/portRoute'
import { filterPortRoutes } from '../utils/filterPortRoutes'

const emptyFilters: PortRouteFilterValues = { portId: '', name: '', address: '' }

export function PortRoutesPage() {
  // The routes and ports from the server (React Query keeps them cached and up to date)
  const routesQuery = usePortRoutes()
  const portsQuery = usePorts()
  const deleteMutation = useDeletePortRoute()

  const [filters, setFilters] = useState<PortRouteFilterValues>(emptyFilters)
  const [isModalOpen, setIsModalOpen] = useState(false)
  // The route open in the modal for editing (null = the modal adds a new route)
  const [routeToEdit, setRouteToEdit] = useState<PortRoute | null>(null)
  // The route waiting for the user to confirm its deletion (null = no dialog)
  const [routeToDelete, setRouteToDelete] = useState<PortRoute | null>(null)
  // Text of the success message (null = no message)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  function openAddModal() {
    setSuccessMessage(null)
    setRouteToEdit(null)
    setIsModalOpen(true)
  }

  function openEditModal(route: PortRoute) {
    setSuccessMessage(null)
    setRouteToEdit(route)
    setIsModalOpen(true)
  }

  function handleRouteSaved(route: PortRoute, wasEdit: boolean) {
    if (wasEdit) {
      setSuccessMessage(`"${route.name}" was updated`)
    } else {
      setSuccessMessage(`"${route.name}" was added`)
    }
  }

  function openDeleteDialog(route: PortRoute) {
    deleteMutation.reset()
    setRouteToDelete(route)
  }

  function closeDeleteDialog() {
    // Don't allow closing halfway through deleting
    if (deleteMutation.isPending) return
    setRouteToDelete(null)
  }

  async function confirmDelete() {
    if (!routeToDelete) return

    try {
      await deleteMutation.mutateAsync(routeToDelete.id)
      setSuccessMessage(`"${routeToDelete.name}" was deleted`)
      setRouteToDelete(null)
    } catch {
      // The error is shown inside the dialog
    }
  }

  // Works out what the main part of the page should show
  function renderRoutes() {
    if (routesQuery.isPending || portsQuery.isPending) {
      return <div className="mt-8 h-48 animate-pulse rounded-2xl bg-surface-muted" />
    }

    if (routesQuery.isError) {
      return (
        <div className="mt-8 space-y-3">
          <Alert variant="error" title="Routes could not be loaded" description={routesQuery.error.message} />
          <Button variant="secondary" onClick={() => routesQuery.refetch()} isLoading={routesQuery.isFetching}>
            Try again
          </Button>
        </div>
      )
    }

    if (portsQuery.isError) {
      return (
        <div className="mt-8">
          <Alert variant="error" title="Ports could not be loaded" description={portsQuery.error.message} />
        </div>
      )
    }

    if (portsQuery.data.length === 0) {
      return (
        <EmptyStateCard
          icon={Route}
          title="Add a port first"
          description="Every route belongs to a port. Add a port on the Ports page, then come back here."
          className="mt-8"
        />
      )
    }

    if (routesQuery.data.length === 0) {
      return (
        <EmptyStateCard
          icon={Route}
          title="No routes yet"
          description="Add a route to a port with its description, Google Maps address and prices."
          action={
            <Button variant="secondary" icon={Plus} onClick={openAddModal}>
              Add route
            </Button>
          }
          className="mt-8"
        />
      )
    }

    const filteredRoutes = filterPortRoutes(routesQuery.data, filters)

    return (
      <>
        <PortRouteFilters
          filters={filters}
          ports={portsQuery.data}
          onChange={setFilters}
          onClear={() => setFilters(emptyFilters)}
        />
        <div className="mt-4">
          <PortRoutesTable
            routes={filteredRoutes}
            ports={portsQuery.data}
            onEdit={openEditModal}
            onDelete={openDeleteDialog}
          />
        </div>
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Port Routes"
        description="The routes of each port, with their address on Google Maps and the price for each vehicle."
        actions={
          <Button icon={Plus} onClick={openAddModal}>
            Add route
          </Button>
        }
      />

      {successMessage && (
        <Alert variant="success" title={successMessage} onDismiss={() => setSuccessMessage(null)} className="mt-6" />
      )}

      {renderRoutes()}

      <PortRouteModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        routeToEdit={routeToEdit}
        defaultPortId={filters.portId}
        onSaved={handleRouteSaved}
      />

      <ConfirmDeleteModal
        isOpen={routeToDelete !== null}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
        title="Delete route?"
        isDeleting={deleteMutation.isPending}
        errorMessage={deleteMutation.isError ? deleteMutation.error.message : null}
      >
        <p>
          <span className="font-semibold text-ink">{routeToDelete?.name}</span> and all its images will be deleted. This cannot be undone.
        </p>
      </ConfirmDeleteModal>
    </>
  )
}

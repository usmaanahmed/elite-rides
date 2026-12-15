import { Ship, Plus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../shared/components/buttons/Button'
import { EmptyStateCard } from '../../../shared/components/cards/EmptyStateCard'
import { Alert } from '../../../shared/components/feedback/Alert'
import { ConfirmDeleteModal } from '../../../shared/components/modals/ConfirmDeleteModal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { PortRouteModal } from '../../portRoutes/components/PortRouteModal'
import { useDeletePortRoute, useReorderPortRoutes } from '../../portRoutes/hooks/usePortRoutes'
import type { PortRoute } from '../../portRoutes/types/portRoute'
import { useVehicles } from '../../vehicles/hooks/useVehicles'
import { PortFilters } from '../components/PortFilters'
import { PortModal } from '../components/PortModal'
import { PortsTable } from '../components/PortsTable'
import { usePorts, useDeletePort, useReorderPorts } from '../hooks/usePorts'
import type { Port, PortFilterValues } from '../types/port'
import { filterPorts } from '../utils/filterPorts'

const emptyFilters: PortFilterValues = { name: '', images: 'all' }

export function PortsPage() {
  // The ports from the server (React Query keeps it cached and up to date)
  const portsQuery = usePorts()
  const deleteMutation = useDeletePort()
  const reorderMutation = useReorderPorts()
  // The vehicles (their photo and name are shown next to the route prices)
  const vehiclesQuery = useVehicles()
  const deleteRouteMutation = useDeletePortRoute()
  const reorderRoutesMutation = useReorderPortRoutes()

  const [filters, setFilters] = useState<PortFilterValues>(emptyFilters)
  const [isModalOpen, setIsModalOpen] = useState(false)
  // The port open in the modal for editing (null = the modal adds a new port)
  const [portToEdit, setPortToEdit] = useState<Port | null>(null)
  // The port waiting for the user to confirm its deletion (null = no dialog)
  const [portToDelete, setPortToDelete] = useState<Port | null>(null)
  // The route modal: the route being edited (null = add), and the port a new route is added to
  const [isRouteModalOpen, setIsRouteModalOpen] = useState(false)
  const [routeToEdit, setRouteToEdit] = useState<PortRoute | null>(null)
  const [portIdForNewRoute, setPortIdForNewRoute] = useState('')
  const [routeToDelete, setRouteToDelete] = useState<PortRoute | null>(null)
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

  function openAddRouteModal(port: Port) {
    setSuccessMessage(null)
    setRouteToEdit(null)
    setPortIdForNewRoute(port.id)
    setIsRouteModalOpen(true)
  }

  function openEditRouteModal(route: PortRoute) {
    setSuccessMessage(null)
    setRouteToEdit(route)
    setPortIdForNewRoute(route.portId)
    setIsRouteModalOpen(true)
  }

  function handleRouteSaved(route: PortRoute, wasEdit: boolean) {
    if (wasEdit) {
      setSuccessMessage('"' + route.name + '" route was updated')
    } else {
      setSuccessMessage('"' + route.name + '" route was added')
    }
  }

  function openDeleteRouteDialog(route: PortRoute) {
    deleteRouteMutation.reset()
    setRouteToDelete(route)
  }

  function closeDeleteRouteDialog() {
    // Don't allow closing halfway through deleting
    if (deleteRouteMutation.isPending) return
    setRouteToDelete(null)
  }

  async function confirmDeleteRoute() {
    if (!routeToDelete) return

    try {
      await deleteRouteMutation.mutateAsync(routeToDelete.id)
      setSuccessMessage('"' + routeToDelete.name + '" route was deleted')
      setRouteToDelete(null)
    } catch {
      // The error is shown inside the dialog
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
          description="Add a port with its name and photos. Then add its routes with the + button on the port."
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
    // The order can only be changed when no filter is hiding some of the ports
    const isFilterActive = filters.name.trim() !== '' || filters.images !== 'all'

    return (
      <>
        <PortFilters filters={filters} onChange={setFilters} onClear={() => setFilters(emptyFilters)} />
        {reorderRoutesMutation.isError && (
          <Alert
            variant="error"
            title="The new order of the routes could not be saved"
            description={reorderRoutesMutation.error.message}
            onDismiss={() => reorderRoutesMutation.reset()}
            className="mt-4"
          />
        )}
        {reorderMutation.isError && (
          <Alert
            variant="error"
            title="The new order could not be saved"
            description={reorderMutation.error.message}
            className="mt-4"
          />
        )}
        <div className="mt-4">
          <PortsTable
            ports={filteredPorts}
            vehicles={vehiclesQuery.data ?? []}
            canDrag={!isFilterActive}
            onEdit={openEditModal}
            onDelete={openDeleteDialog}
            onReorder={(portIds) => reorderMutation.mutate(portIds)}
            onAddRoute={openAddRouteModal}
            onEditRoute={openEditRouteModal}
            onDeleteRoute={openDeleteRouteDialog}
            onReorderRoutes={(portId, routeIds, page) => reorderRoutesMutation.mutate({ portId, routeIds, page })}
          />
        </div>
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Ports"
        description="Ports with their photos and routes. Use + on a port to add a route, and drag to change the order."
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

      <PortRouteModal
        isOpen={isRouteModalOpen}
        onClose={() => setIsRouteModalOpen(false)}
        routeToEdit={routeToEdit}
        defaultPortId={portIdForNewRoute}
        onSaved={handleRouteSaved}
      />

      <ConfirmDeleteModal
        isOpen={routeToDelete !== null}
        onClose={closeDeleteRouteDialog}
        onConfirm={confirmDeleteRoute}
        title="Delete route?"
        isDeleting={deleteRouteMutation.isPending}
        errorMessage={deleteRouteMutation.isError ? deleteRouteMutation.error.message : null}
      >
        <p>
          <span className="font-semibold text-ink">{routeToDelete?.name}</span> and all its images will be deleted. This
          cannot be undone.
        </p>
      </ConfirmDeleteModal>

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

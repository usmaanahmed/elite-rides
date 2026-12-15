import { TrainFront, Plus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../shared/components/buttons/Button'
import { EmptyStateCard } from '../../../shared/components/cards/EmptyStateCard'
import { Alert } from '../../../shared/components/feedback/Alert'
import { ConfirmDeleteModal } from '../../../shared/components/modals/ConfirmDeleteModal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { StationRouteModal } from '../../stationRoutes/components/StationRouteModal'
import { useDeleteStationRoute, useReorderStationRoutes } from '../../stationRoutes/hooks/useStationRoutes'
import type { StationRoute } from '../../stationRoutes/types/stationRoute'
import { useVehicles } from '../../vehicles/hooks/useVehicles'
import { StationFilters } from '../components/StationFilters'
import { StationModal } from '../components/StationModal'
import { StationsTable } from '../components/StationsTable'
import { useStations, useDeleteStation, useReorderStations } from '../hooks/useStations'
import type { Station, StationFilterValues } from '../types/station'
import { filterStations } from '../utils/filterStations'

const emptyFilters: StationFilterValues = { name: '', images: 'all' }

export function StationsPage() {
  // The stations from the server (React Query keeps it cached and up to date)
  const stationsQuery = useStations()
  const deleteMutation = useDeleteStation()
  const reorderMutation = useReorderStations()
  // The vehicles (their photo and name are shown next to the route prices)
  const vehiclesQuery = useVehicles()
  const deleteRouteMutation = useDeleteStationRoute()
  const reorderRoutesMutation = useReorderStationRoutes()

  const [filters, setFilters] = useState<StationFilterValues>(emptyFilters)
  const [isModalOpen, setIsModalOpen] = useState(false)
  // The station open in the modal for editing (null = the modal adds a new station)
  const [stationToEdit, setStationToEdit] = useState<Station | null>(null)
  // The station waiting for the user to confirm its deletion (null = no dialog)
  const [stationToDelete, setStationToDelete] = useState<Station | null>(null)
  // The route modal: the route being edited (null = add), and the station a new route is added to
  const [isRouteModalOpen, setIsRouteModalOpen] = useState(false)
  const [routeToEdit, setRouteToEdit] = useState<StationRoute | null>(null)
  const [stationIdForNewRoute, setStationIdForNewRoute] = useState('')
  const [routeToDelete, setRouteToDelete] = useState<StationRoute | null>(null)
  // Text of the success message (null = no message)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  function openAddModal() {
    setSuccessMessage(null)
    setStationToEdit(null)
    setIsModalOpen(true)
  }

  function openEditModal(station: Station) {
    setSuccessMessage(null)
    setStationToEdit(station)
    setIsModalOpen(true)
  }

  function handleStationSaved(station: Station, wasEdit: boolean) {
    if (wasEdit) {
      setSuccessMessage(`"${station.name}" was updated`)
    } else {
      setSuccessMessage(`"${station.name}" was added`)
    }
  }

  function openAddRouteModal(station: Station) {
    setSuccessMessage(null)
    setRouteToEdit(null)
    setStationIdForNewRoute(station.id)
    setIsRouteModalOpen(true)
  }

  function openEditRouteModal(route: StationRoute) {
    setSuccessMessage(null)
    setRouteToEdit(route)
    setStationIdForNewRoute(route.stationId)
    setIsRouteModalOpen(true)
  }

  function handleRouteSaved(route: StationRoute, wasEdit: boolean) {
    if (wasEdit) {
      setSuccessMessage('"' + route.name + '" route was updated')
    } else {
      setSuccessMessage('"' + route.name + '" route was added')
    }
  }

  function openDeleteRouteDialog(route: StationRoute) {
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

  function openDeleteDialog(station: Station) {
    deleteMutation.reset()
    setStationToDelete(station)
  }

  function closeDeleteDialog() {
    // Don't allow closing halfway through deleting
    if (deleteMutation.isPending) return
    setStationToDelete(null)
  }

  async function confirmDelete() {
    if (!stationToDelete) return

    try {
      await deleteMutation.mutateAsync(stationToDelete.id)
      setSuccessMessage(`"${stationToDelete.name}" was deleted`)
      setStationToDelete(null)
    } catch {
      // The error is shown inside the dialog
    }
  }

  // Works out what the main part of the page should show
  function renderStations() {
    if (stationsQuery.isPending) {
      return <div className="mt-8 h-48 animate-pulse rounded-2xl bg-surface-muted" />
    }

    if (stationsQuery.isError) {
      return (
        <div className="mt-8 space-y-3">
          <Alert variant="error" title="Stations could not be loaded" description={stationsQuery.error.message} />
          <Button variant="secondary" onClick={() => stationsQuery.refetch()} isLoading={stationsQuery.isFetching}>
            Try again
          </Button>
        </div>
      )
    }

    if (stationsQuery.data.length === 0) {
      return (
        <EmptyStateCard
          icon={TrainFront}
          title="No stations yet"
          description="Add a station with its name and photos. Then add its routes with the + button on the station."
          action={
            <Button variant="secondary" icon={Plus} onClick={openAddModal}>
              Add station
            </Button>
          }
          className="mt-8"
        />
      )
    }

    const filteredStations = filterStations(stationsQuery.data, filters)
    // The order can only be changed when no filter is hiding some of the stations
    const isFilterActive = filters.name.trim() !== '' || filters.images !== 'all'

    return (
      <>
        <StationFilters filters={filters} onChange={setFilters} onClear={() => setFilters(emptyFilters)} />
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
          <StationsTable
            stations={filteredStations}
            vehicles={vehiclesQuery.data ?? []}
            canDrag={!isFilterActive}
            onEdit={openEditModal}
            onDelete={openDeleteDialog}
            onReorder={(stationIds) => reorderMutation.mutate(stationIds)}
            onAddRoute={openAddRouteModal}
            onEditRoute={openEditRouteModal}
            onDeleteRoute={openDeleteRouteDialog}
            onReorderRoutes={(stationId, routeIds, page) => reorderRoutesMutation.mutate({ stationId, routeIds, page })}
          />
        </div>
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Stations"
        description="Stations with their photos and routes. Use + on a station to add a route, and drag to change the order."
        actions={
          <Button icon={Plus} onClick={openAddModal}>
            Add station
          </Button>
        }
      />

      {successMessage && (
        <Alert variant="success" title={successMessage} onDismiss={() => setSuccessMessage(null)} className="mt-6" />
      )}

      {renderStations()}

      <StationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        stationToEdit={stationToEdit}
        onSaved={handleStationSaved}
      />

      <StationRouteModal
        isOpen={isRouteModalOpen}
        onClose={() => setIsRouteModalOpen(false)}
        routeToEdit={routeToEdit}
        defaultStationId={stationIdForNewRoute}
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
        isOpen={stationToDelete !== null}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
        title="Delete station?"
        isDeleting={deleteMutation.isPending}
        errorMessage={deleteMutation.isError ? deleteMutation.error.message : null}
      >
        <p>
          <span className="font-semibold text-ink">{stationToDelete?.name}</span> and all its images will be deleted.
          This cannot be undone.
        </p>
      </ConfirmDeleteModal>
    </>
  )
}

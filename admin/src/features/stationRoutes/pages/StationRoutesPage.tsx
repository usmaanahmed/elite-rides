import { Plus, Route } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../shared/components/buttons/Button'
import { EmptyStateCard } from '../../../shared/components/cards/EmptyStateCard'
import { Alert } from '../../../shared/components/feedback/Alert'
import { ConfirmDeleteModal } from '../../../shared/components/modals/ConfirmDeleteModal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { useStations } from '../../stations/hooks/useStations'
import { StationRouteFilters } from '../components/StationRouteFilters'
import { StationRouteModal } from '../components/StationRouteModal'
import { StationRoutesTable } from '../components/StationRoutesTable'
import { useStationRoutes, useDeleteStationRoute } from '../hooks/useStationRoutes'
import type { StationRoute, StationRouteFilterValues } from '../types/stationRoute'
import { filterStationRoutes } from '../utils/filterStationRoutes'

const emptyFilters: StationRouteFilterValues = { stationId: '', name: '', address: '' }

export function StationRoutesPage() {
  // The routes and stations from the server (React Query keeps them cached and up to date)
  const routesQuery = useStationRoutes()
  const stationsQuery = useStations()
  const deleteMutation = useDeleteStationRoute()

  const [filters, setFilters] = useState<StationRouteFilterValues>(emptyFilters)
  const [isModalOpen, setIsModalOpen] = useState(false)
  // The route open in the modal for editing (null = the modal adds a new route)
  const [routeToEdit, setRouteToEdit] = useState<StationRoute | null>(null)
  // The route waiting for the user to confirm its deletion (null = no dialog)
  const [routeToDelete, setRouteToDelete] = useState<StationRoute | null>(null)
  // Text of the success message (null = no message)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  function openAddModal() {
    setSuccessMessage(null)
    setRouteToEdit(null)
    setIsModalOpen(true)
  }

  function openEditModal(route: StationRoute) {
    setSuccessMessage(null)
    setRouteToEdit(route)
    setIsModalOpen(true)
  }

  function handleRouteSaved(route: StationRoute, wasEdit: boolean) {
    if (wasEdit) {
      setSuccessMessage(`"${route.name}" was updated`)
    } else {
      setSuccessMessage(`"${route.name}" was added`)
    }
  }

  function openDeleteDialog(route: StationRoute) {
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
    if (routesQuery.isPending || stationsQuery.isPending) {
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

    if (stationsQuery.isError) {
      return (
        <div className="mt-8">
          <Alert variant="error" title="Stations could not be loaded" description={stationsQuery.error.message} />
        </div>
      )
    }

    if (stationsQuery.data.length === 0) {
      return (
        <EmptyStateCard
          icon={Route}
          title="Add a station first"
          description="Every route belongs to a station. Add a station on the Stations page, then come back here."
          className="mt-8"
        />
      )
    }

    if (routesQuery.data.length === 0) {
      return (
        <EmptyStateCard
          icon={Route}
          title="No routes yet"
          description="Add a route to a station with its description, Google Maps address and prices."
          action={
            <Button variant="secondary" icon={Plus} onClick={openAddModal}>
              Add route
            </Button>
          }
          className="mt-8"
        />
      )
    }

    const filteredRoutes = filterStationRoutes(routesQuery.data, filters)

    return (
      <>
        <StationRouteFilters
          filters={filters}
          stations={stationsQuery.data}
          onChange={setFilters}
          onClear={() => setFilters(emptyFilters)}
        />
        <div className="mt-4">
          <StationRoutesTable
            routes={filteredRoutes}
            stations={stationsQuery.data}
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
        title="Station Routes"
        description="The routes of each station, with their address on Google Maps and the price for each vehicle."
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

      <StationRouteModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        routeToEdit={routeToEdit}
        defaultStationId={filters.stationId}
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

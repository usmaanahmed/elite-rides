import { Plane, Plus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../shared/components/buttons/Button'
import { EmptyStateCard } from '../../../shared/components/cards/EmptyStateCard'
import { Alert } from '../../../shared/components/feedback/Alert'
import { ConfirmDeleteModal } from '../../../shared/components/modals/ConfirmDeleteModal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { AirportRouteModal } from '../../airportRoutes/components/AirportRouteModal'
import {
  useAirportRoutes,
  useDeleteAirportRoute,
  useReorderAirportRoutes,
} from '../../airportRoutes/hooks/useAirportRoutes'
import type { AirportRoute } from '../../airportRoutes/types/airportRoute'
import { useVehicles } from '../../vehicles/hooks/useVehicles'
import { AirportFilters } from '../components/AirportFilters'
import { AirportModal } from '../components/AirportModal'
import { AirportsTable } from '../components/AirportsTable'
import { useAirports, useDeleteAirport, useReorderAirports } from '../hooks/useAirports'
import type { Airport, AirportFilterValues } from '../types/airport'
import { filterAirports } from '../utils/filterAirports'

const emptyFilters: AirportFilterValues = { name: '', images: 'all' }

export function AirportsPage() {
  // The airports from the server (React Query keeps it cached and up to date)
  const airportsQuery = useAirports()
  const deleteMutation = useDeleteAirport()
  const reorderMutation = useReorderAirports()
  // The routes of all airports (shown inside each airport card)
  const routesQuery = useAirportRoutes()
  // The vehicles (their photo and name are shown next to the route prices)
  const vehiclesQuery = useVehicles()
  const deleteRouteMutation = useDeleteAirportRoute()
  const reorderRoutesMutation = useReorderAirportRoutes()

  const [filters, setFilters] = useState<AirportFilterValues>(emptyFilters)
  const [isModalOpen, setIsModalOpen] = useState(false)
  // The airport open in the modal for editing (null = the modal adds a new airport)
  const [airportToEdit, setAirportToEdit] = useState<Airport | null>(null)
  // The airport waiting for the user to confirm its deletion (null = no dialog)
  const [airportToDelete, setAirportToDelete] = useState<Airport | null>(null)
  // The route modal: the route being edited (null = add), and the airport a new route is added to
  const [isRouteModalOpen, setIsRouteModalOpen] = useState(false)
  const [routeToEdit, setRouteToEdit] = useState<AirportRoute | null>(null)
  const [airportIdForNewRoute, setAirportIdForNewRoute] = useState('')
  const [routeToDelete, setRouteToDelete] = useState<AirportRoute | null>(null)
  // Text of the success message (null = no message)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  function openAddModal() {
    setSuccessMessage(null)
    setAirportToEdit(null)
    setIsModalOpen(true)
  }

  function openEditModal(airport: Airport) {
    setSuccessMessage(null)
    setAirportToEdit(airport)
    setIsModalOpen(true)
  }

  function handleAirportSaved(airport: Airport, wasEdit: boolean) {
    if (wasEdit) {
      setSuccessMessage(`"${airport.name}" was updated`)
    } else {
      setSuccessMessage(`"${airport.name}" was added`)
    }
  }

  function openAddRouteModal(airport: Airport) {
    setSuccessMessage(null)
    setRouteToEdit(null)
    setAirportIdForNewRoute(airport.id)
    setIsRouteModalOpen(true)
  }

  function openEditRouteModal(route: AirportRoute) {
    setSuccessMessage(null)
    setRouteToEdit(route)
    setAirportIdForNewRoute(route.airportId)
    setIsRouteModalOpen(true)
  }

  function handleRouteSaved(route: AirportRoute, wasEdit: boolean) {
    if (wasEdit) {
      setSuccessMessage('"' + route.name + '" route was updated')
    } else {
      setSuccessMessage('"' + route.name + '" route was added')
    }
  }

  function openDeleteRouteDialog(route: AirportRoute) {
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

  function openDeleteDialog(airport: Airport) {
    deleteMutation.reset()
    setAirportToDelete(airport)
  }

  function closeDeleteDialog() {
    // Don't allow closing halfway through deleting
    if (deleteMutation.isPending) return
    setAirportToDelete(null)
  }

  async function confirmDelete() {
    if (!airportToDelete) return

    try {
      await deleteMutation.mutateAsync(airportToDelete.id)
      setSuccessMessage(`"${airportToDelete.name}" was deleted`)
      setAirportToDelete(null)
    } catch {
      // The error is shown inside the dialog
    }
  }

  // Works out what the main part of the page should show
  function renderAirports() {
    if (airportsQuery.isPending || routesQuery.isPending) {
      return <div className="mt-8 h-48 animate-pulse rounded-2xl bg-surface-muted" />
    }

    if (airportsQuery.isError) {
      return (
        <div className="mt-8 space-y-3">
          <Alert variant="error" title="Airports could not be loaded" description={airportsQuery.error.message} />
          <Button variant="secondary" onClick={() => airportsQuery.refetch()} isLoading={airportsQuery.isFetching}>
            Try again
          </Button>
        </div>
      )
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

    if (airportsQuery.data.length === 0) {
      return (
        <EmptyStateCard
          icon={Plane}
          title="No airports yet"
          description="Add an airport with its name and photos. Then add its routes with the + button on the airport."
          action={
            <Button variant="secondary" icon={Plus} onClick={openAddModal}>
              Add airport
            </Button>
          }
          className="mt-8"
        />
      )
    }

    const filteredAirports = filterAirports(airportsQuery.data, filters)
    // The order can only be changed when no filter is hiding some of the airports
    const isFilterActive = filters.name.trim() !== '' || filters.images !== 'all'

    return (
      <>
        <AirportFilters filters={filters} onChange={setFilters} onClear={() => setFilters(emptyFilters)} />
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
          <AirportsTable
            airports={filteredAirports}
            routes={routesQuery.data}
            vehicles={vehiclesQuery.data ?? []}
            canDrag={!isFilterActive}
            onEdit={openEditModal}
            onDelete={openDeleteDialog}
            onReorder={(airportIds) => reorderMutation.mutate(airportIds)}
            onAddRoute={openAddRouteModal}
            onEditRoute={openEditRouteModal}
            onDeleteRoute={openDeleteRouteDialog}
            onReorderRoutes={(airportId, routeIds) => reorderRoutesMutation.mutate({ airportId, routeIds })}
          />
        </div>
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Airports"
        description="Airports with their photos and routes. Use + on an airport to add a route, and drag to change the order."
        actions={
          <Button icon={Plus} onClick={openAddModal}>
            Add airport
          </Button>
        }
      />

      {successMessage && (
        <Alert variant="success" title={successMessage} onDismiss={() => setSuccessMessage(null)} className="mt-6" />
      )}

      {renderAirports()}

      <AirportModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        airportToEdit={airportToEdit}
        onSaved={handleAirportSaved}
      />

      <AirportRouteModal
        isOpen={isRouteModalOpen}
        onClose={() => setIsRouteModalOpen(false)}
        routeToEdit={routeToEdit}
        defaultAirportId={airportIdForNewRoute}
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
        isOpen={airportToDelete !== null}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
        title="Delete airport?"
        isDeleting={deleteMutation.isPending}
        errorMessage={deleteMutation.isError ? deleteMutation.error.message : null}
      >
        <p>
          <span className="font-semibold text-ink">{airportToDelete?.name}</span> and all its images will be deleted.
          This cannot be undone.
        </p>
      </ConfirmDeleteModal>
    </>
  )
}

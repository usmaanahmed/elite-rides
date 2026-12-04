import { Plus, Route } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../shared/components/buttons/Button'
import { EmptyStateCard } from '../../../shared/components/cards/EmptyStateCard'
import { Alert } from '../../../shared/components/feedback/Alert'
import { ConfirmDeleteModal } from '../../../shared/components/modals/ConfirmDeleteModal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { useCities } from '../../cities/hooks/useCities'
import { CityRouteFilters } from '../components/CityRouteFilters'
import { CityRouteModal } from '../components/CityRouteModal'
import { CityRoutesTable } from '../components/CityRoutesTable'
import { useCityRoutes, useDeleteCityRoute } from '../hooks/useCityRoutes'
import type { CityRoute, CityRouteFilterValues } from '../types/cityRoute'
import { filterCityRoutes } from '../utils/filterCityRoutes'

const emptyFilters: CityRouteFilterValues = { cityId: '', name: '', address: '' }

export function CityRoutesPage() {
  // The routes and cities from the server (React Query keeps them cached and up to date)
  const routesQuery = useCityRoutes()
  const citiesQuery = useCities()
  const deleteMutation = useDeleteCityRoute()

  const [filters, setFilters] = useState<CityRouteFilterValues>(emptyFilters)
  const [isModalOpen, setIsModalOpen] = useState(false)
  // The route open in the modal for editing (null = the modal adds a new route)
  const [routeToEdit, setRouteToEdit] = useState<CityRoute | null>(null)
  // The route waiting for the user to confirm its deletion (null = no dialog)
  const [routeToDelete, setRouteToDelete] = useState<CityRoute | null>(null)
  // Text of the success message (null = no message)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  function openAddModal() {
    setSuccessMessage(null)
    setRouteToEdit(null)
    setIsModalOpen(true)
  }

  function openEditModal(route: CityRoute) {
    setSuccessMessage(null)
    setRouteToEdit(route)
    setIsModalOpen(true)
  }

  function handleRouteSaved(route: CityRoute, wasEdit: boolean) {
    if (wasEdit) {
      setSuccessMessage(`"${route.name}" was updated`)
    } else {
      setSuccessMessage(`"${route.name}" was added`)
    }
  }

  function openDeleteDialog(route: CityRoute) {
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
    if (routesQuery.isPending || citiesQuery.isPending) {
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

    if (citiesQuery.isError) {
      return (
        <div className="mt-8">
          <Alert variant="error" title="Cities could not be loaded" description={citiesQuery.error.message} />
        </div>
      )
    }

    if (citiesQuery.data.length === 0) {
      return (
        <EmptyStateCard
          icon={Route}
          title="Add a city first"
          description="Every route belongs to a city. Add a city on the Cities page, then come back here."
          className="mt-8"
        />
      )
    }

    if (routesQuery.data.length === 0) {
      return (
        <EmptyStateCard
          icon={Route}
          title="No routes yet"
          description="Add a route to a city with its drop-off location on Google Maps and the price for each vehicle."
          action={
            <Button variant="secondary" icon={Plus} onClick={openAddModal}>
              Add route
            </Button>
          }
          className="mt-8"
        />
      )
    }

    const filteredRoutes = filterCityRoutes(routesQuery.data, filters)

    return (
      <>
        <CityRouteFilters
          filters={filters}
          cities={citiesQuery.data}
          onChange={setFilters}
          onClear={() => setFilters(emptyFilters)}
        />
        <div className="mt-4">
          <CityRoutesTable
            routes={filteredRoutes}
            cities={citiesQuery.data}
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
        title="City Routes"
        description="The routes of each city, with their drop-off location on Google Maps and the price for each vehicle."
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

      <CityRouteModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        routeToEdit={routeToEdit}
        defaultCityId={filters.cityId}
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
          <span className="font-semibold text-ink">{routeToDelete?.name}</span> will be deleted. This cannot be undone.
        </p>
      </ConfirmDeleteModal>
    </>
  )
}

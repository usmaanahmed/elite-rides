import { Building2, Plus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../shared/components/buttons/Button'
import { EmptyStateCard } from '../../../shared/components/cards/EmptyStateCard'
import { Alert } from '../../../shared/components/feedback/Alert'
import { ConfirmDeleteModal } from '../../../shared/components/modals/ConfirmDeleteModal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { CityFilters } from '../components/CityFilters'
import { CityModal } from '../components/CityModal'
import { CitiesTable } from '../components/CitiesTable'
import { useCities, useDeleteCity } from '../hooks/useCities'
import type { City, CityFilterValues } from '../types/city'
import { filterCities } from '../utils/filterCities'

const emptyFilters: CityFilterValues = { name: '', images: 'all' }

export function CitiesPage() {
  // The cities from the server (React Query keeps it cached and up to date)
  const citiesQuery = useCities()
  const deleteMutation = useDeleteCity()

  const [filters, setFilters] = useState<CityFilterValues>(emptyFilters)
  const [isModalOpen, setIsModalOpen] = useState(false)
  // The city open in the modal for editing (null = the modal adds a new city)
  const [cityToEdit, setCityToEdit] = useState<City | null>(null)
  // The city waiting for the user to confirm its deletion (null = no dialog)
  const [cityToDelete, setCityToDelete] = useState<City | null>(null)
  // Text of the success message (null = no message)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  function openAddModal() {
    setSuccessMessage(null)
    setCityToEdit(null)
    setIsModalOpen(true)
  }

  function openEditModal(city: City) {
    setSuccessMessage(null)
    setCityToEdit(city)
    setIsModalOpen(true)
  }

  function handleCitySaved(city: City, wasEdit: boolean) {
    if (wasEdit) {
      setSuccessMessage(`"${city.name}" was updated`)
    } else {
      setSuccessMessage(`"${city.name}" was added`)
    }
  }

  function openDeleteDialog(city: City) {
    deleteMutation.reset()
    setCityToDelete(city)
  }

  function closeDeleteDialog() {
    // Don't allow closing halfway through deleting
    if (deleteMutation.isPending) return
    setCityToDelete(null)
  }

  async function confirmDelete() {
    if (!cityToDelete) return

    try {
      await deleteMutation.mutateAsync(cityToDelete.id)
      setSuccessMessage(`"${cityToDelete.name}" was deleted`)
      setCityToDelete(null)
    } catch {
      // The error is shown inside the dialog
    }
  }

  // Works out what the main part of the page should show
  function renderCities() {
    if (citiesQuery.isPending) {
      return <div className="mt-8 h-48 animate-pulse rounded-2xl bg-surface-muted" />
    }

    if (citiesQuery.isError) {
      return (
        <div className="mt-8 space-y-3">
          <Alert variant="error" title="Cities could not be loaded" description={citiesQuery.error.message} />
          <Button variant="secondary" onClick={() => citiesQuery.refetch()} isLoading={citiesQuery.isFetching}>
            Try again
          </Button>
        </div>
      )
    }

    if (citiesQuery.data.length === 0) {
      return (
        <EmptyStateCard
          icon={Building2}
          title="No cities yet"
          description="Add a city with its name and photos. Then add its routes on the City Routes page."
          action={
            <Button variant="secondary" icon={Plus} onClick={openAddModal}>
              Add city
            </Button>
          }
          className="mt-8"
        />
      )
    }

    const filteredCities = filterCities(citiesQuery.data, filters)

    return (
      <>
        <CityFilters filters={filters} onChange={setFilters} onClear={() => setFilters(emptyFilters)} />
        <div className="mt-4">
          <CitiesTable cities={filteredCities} onEdit={openEditModal} onDelete={openDeleteDialog} />
        </div>
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Cities"
        description="Cities with their photos. Routes, addresses and prices are set per route."
        actions={
          <Button icon={Plus} onClick={openAddModal}>
            Add city
          </Button>
        }
      />

      {successMessage && (
        <Alert variant="success" title={successMessage} onDismiss={() => setSuccessMessage(null)} className="mt-6" />
      )}

      {renderCities()}

      <CityModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        cityToEdit={cityToEdit}
        onSaved={handleCitySaved}
      />

      <ConfirmDeleteModal
        isOpen={cityToDelete !== null}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
        title="Delete city?"
        isDeleting={deleteMutation.isPending}
        errorMessage={deleteMutation.isError ? deleteMutation.error.message : null}
      >
        <p>
          <span className="font-semibold text-ink">{cityToDelete?.name}</span> and all its images will be deleted.
          This cannot be undone.
        </p>
      </ConfirmDeleteModal>
    </>
  )
}

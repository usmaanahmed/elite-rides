import { UserRound } from 'lucide-react'
import { Button } from '../../../shared/components/buttons/Button'
import { EmptyStateCard } from '../../../shared/components/cards/EmptyStateCard'
import { Alert } from '../../../shared/components/feedback/Alert'
import { PageHeader } from '../../../shared/components/PageHeader'
import { useState } from 'react'
import { DriverDetailsModal } from '../components/DriverDetailsModal'
import { DriversTable } from '../components/DriversTable'
import { useDrivers } from '../hooks/useDrivers'
import type { Driver } from '../types/driver'

// The Drivers page: everyone who applied through the website's "Drive with us" form
export function DriversPage() {
  const driversQuery = useDrivers()
  // The driver open in the details modal (null = the modal is closed)
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null)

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
        <DriversTable drivers={driversQuery.data} onView={setSelectedDriver} />
      </div>
    )
  }

  return (
    <>
      <PageHeader title="Drivers" description="Drivers who applied through the website." />
      {renderDrivers()}

      <DriverDetailsModal driver={selectedDriver} onClose={() => setSelectedDriver(null)} />
    </>
  )
}

import { Briefcase } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../shared/components/buttons/Button'
import { EmptyStateCard } from '../../../shared/components/cards/EmptyStateCard'
import { Alert } from '../../../shared/components/feedback/Alert'
import { PageHeader } from '../../../shared/components/PageHeader'
import { SupplierDetailsModal } from '../components/SupplierDetailsModal'
import { SuppliersTable } from '../components/SuppliersTable'
import { useSuppliers } from '../hooks/useSuppliers'
import type { Supplier } from '../types/supplier'

// The Suppliers page: everyone who registered through the website's "Register as a supplier" form
export function SuppliersPage() {
  const suppliersQuery = useSuppliers()
  // The supplier open in the details modal (null = the modal is closed)
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null)

  // Works out what the main part of the page should show
  function renderSuppliers() {
    if (suppliersQuery.isPending) {
      return <div className="mt-8 h-48 animate-pulse rounded-2xl bg-surface-muted" />
    }

    if (suppliersQuery.isError) {
      return (
        <div className="mt-8 space-y-3">
          <Alert variant="error" title="Suppliers could not be loaded" description={suppliersQuery.error.message} />
          <Button variant="secondary" onClick={() => suppliersQuery.refetch()} isLoading={suppliersQuery.isFetching}>
            Try again
          </Button>
        </div>
      )
    }

    if (suppliersQuery.data.length === 0) {
      return (
        <EmptyStateCard
          icon={Briefcase}
          title="No suppliers yet"
          description="Registrations from the website's Register as a supplier page will show up here."
          className="mt-8"
        />
      )
    }

    return (
      <div className="mt-8">
        <SuppliersTable suppliers={suppliersQuery.data} onView={setSelectedSupplier} />
      </div>
    )
  }

  return (
    <>
      <PageHeader title="Suppliers" description="Suppliers who registered through the website." />
      {renderSuppliers()}

      <SupplierDetailsModal supplier={selectedSupplier} onClose={() => setSelectedSupplier(null)} />
    </>
  )
}

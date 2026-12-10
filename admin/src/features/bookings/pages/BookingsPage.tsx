import { Info, List, Plus, SearchX } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Button } from '../../../shared/components/buttons/Button'
import { Card } from '../../../shared/components/cards/Card'
import { EmptyStateCard } from '../../../shared/components/cards/EmptyStateCard'
import { Alert } from '../../../shared/components/feedback/Alert'
import type { SelectOption } from '../../../shared/components/inputs/SelectInput'
import { ConfirmDeleteModal } from '../../../shared/components/modals/ConfirmDeleteModal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { ROUTES } from '../../../shared/constants/routes'
import { formatCount } from '../../../shared/utils/formatNumbers'
import { useVehicles } from '../../vehicles/hooks/useVehicles'
import type { Vehicle } from '../../vehicles/types/vehicle'
import { BookingDetailsModal } from '../components/BookingDetailsModal'
import { BookingFiltersBar } from '../components/BookingFiltersBar'
import { BookingSelectionDock } from '../components/BookingSelectionDock'
import { BookingsPageSkeleton } from '../components/BookingsPageSkeleton'
import { BookingStatsCards } from '../components/BookingStatsCards'
import { BookingStatusTabs } from '../components/BookingStatusTabs'
import { BookingsTable } from '../components/BookingsTable'
import { EMPTY_BOOKING_FILTERS } from '../constants/bookingFilters'
import { useBookings, useDeleteBookings } from '../hooks/useBookings'
import type { Booking, BookingFilters, BookingStatus } from '../types/booking'
import { countActiveFilters, countBookingsByStatus, filterBookings, filterBookingsByStatus } from '../utils/filterBookings'
import { getBookingStats } from '../utils/getBookingStats'

// "All vehicles" first, then one choice per vehicle, for the vehicle filter
function getVehicleOptions(vehicles: Vehicle[] | undefined): SelectOption[] {
  const options: SelectOption[] = [{ value: '', label: 'All vehicles' }]
  if (!vehicles) {
    return options
  }
  for (const vehicle of vehicles) {
    options.push({ value: vehicle.id, label: vehicle.name })
  }
  return options
}

// The Bookings page: stat cards, status tabs, filters, the bookings table and the details modal
export function BookingsPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const [filters, setFilters] = useState<BookingFilters>(EMPTY_BOOKING_FILTERS)
  // Only the pickup date range is sent to the server. The other filters run in the
  // browser on this list, so changing a tab or filter is instant.
  const bookingsQuery = useBookings({ dateFrom: filters.dateFrom, dateTo: filters.dateTo })
  const vehiclesQuery = useVehicles()
  const deleteMutation = useDeleteBookings()

  // The ids of the ticked bookings, and whether the "Delete?" dialog is open
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)

  // The id of the booking shown in the details modal (null = no modal).
  // We keep the id, not the booking, so the modal shows fresh data after a change.
  const [bookingIdToView, setBookingIdToView] = useState<string | null>(null)

  // The "New booking" page sends a message here after a booking is created
  const [successMessage, setSuccessMessage] = useState<string | null>(
    (location.state as { successMessage?: string } | null)?.successMessage ?? null,
  )

  let allBookings: Booking[] = []
  if (bookingsQuery.data) {
    allBookings = bookingsQuery.data.items
  }

  // The bookings that match the filter panel. The stat cards and tab counts use these.
  const filteredBookings = filterBookings(allBookings, filters)
  const statusCounts = countBookingsByStatus(filteredBookings)
  const stats = getBookingStats(filteredBookings)
  // Of those, the ones in the selected status tab. The table shows these.
  const visibleBookings = filterBookingsByStatus(filteredBookings, filters.status)

  // Looked up in the full list, so the modal stays open when a status change
  // moves the booking out of the selected tab
  let bookingToView: Booking | null = null
  if (bookingIdToView) {
    bookingToView = allBookings.find((booking) => booking.id === bookingIdToView) ?? null
  }

  // Changing a filter changes the list, so we untick everything to avoid deleting hidden bookings
  function handleFiltersChange(newFilters: BookingFilters) {
    setFilters(newFilters)
    setSelectedIds([])
  }

  function handleStatusChange(status: BookingStatus | '') {
    handleFiltersChange({ ...filters, status })
  }

  function openDeleteDialog() {
    deleteMutation.reset()
    setIsDeleteDialogOpen(true)
  }

  function closeDeleteDialog() {
    // Don't close while the delete is running
    if (deleteMutation.isPending) return
    setIsDeleteDialogOpen(false)
  }

  async function confirmDelete() {
    try {
      const deletedCount = await deleteMutation.mutateAsync(selectedIds)
      setSuccessMessage(`${deletedCount} booking(s) deleted`)
      setSelectedIds([])
      setIsDeleteDialogOpen(false)
    } catch {
      // The error is shown inside the dialog (deleteMutation.error)
    }
  }

  // A note shown when there are more bookings than the server sends in one go
  function renderLimitNote() {
    if (!bookingsQuery.data) return null
    const loadedCount = bookingsQuery.data.items.length
    const totalCount = bookingsQuery.data.total
    if (totalCount <= loadedCount) return null

    return (
      <p className="flex items-start gap-2.5 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted">
        <Info className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
        Showing the newest {formatCount(loadedCount)} of {formatCount(totalCount)} bookings. Pick a pickup date range to
        see older ones.
      </p>
    )
  }

  // The table, or a message when there is nothing to show
  function renderBookings() {
    if (bookingsQuery.isError) {
      return (
        <div className="space-y-3">
          <Alert variant="error" title="Bookings could not be loaded" description={bookingsQuery.error.message} />
          <Button variant="secondary" onClick={() => bookingsQuery.refetch()} isLoading={bookingsQuery.isFetching}>
            Try again
          </Button>
        </div>
      )
    }

    if (visibleBookings.length === 0) {
      const hasAnyFilter = filters.status !== '' || countActiveFilters(filters) > 0

      if (!hasAnyFilter) {
        return (
          <EmptyStateCard
            icon={List}
            title="No bookings yet"
            description="Bookings made by customers, or added here, will appear in this list."
            action={
              <Button icon={Plus} onClick={() => navigate(ROUTES.newBooking)}>
                New booking
              </Button>
            }
          />
        )
      }

      return (
        <EmptyStateCard
          icon={SearchX}
          title="No bookings match"
          description="Try another status, or clear the filters to see more bookings."
          action={
            <Button variant="secondary" onClick={() => handleFiltersChange(EMPTY_BOOKING_FILTERS)}>
              Clear all filters
            </Button>
          }
        />
      )
    }

    // Fades the old list slightly while a new date range is loading
    let tableClassName = 'transition-opacity'
    if (bookingsQuery.isPlaceholderData) {
      tableClassName = 'opacity-60 transition-opacity'
    }

    return (
      <BookingsTable
        bookings={visibleBookings}
        onView={(booking) => setBookingIdToView(booking.id)}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        className={tableClassName}
      />
    )
  }

  // Works out what the main part of the page should show
  function renderContent() {
    // Only true on the very first load (later loads keep showing the old list)
    if (bookingsQuery.isPending) {
      return <BookingsPageSkeleton />
    }

    return (
      <div className="mt-8 space-y-5">
        {bookingsQuery.isSuccess && <BookingStatsCards stats={stats} />}

        <Card>
          <BookingStatusTabs counts={statusCounts} activeStatus={filters.status} onChange={handleStatusChange} />
          <div className="mt-4 border-t border-line pt-4">
            <BookingFiltersBar
              filters={filters}
              vehicleOptions={getVehicleOptions(vehiclesQuery.data)}
              onChange={handleFiltersChange}
            />
          </div>
        </Card>

        {renderLimitNote()}
        {renderBookings()}
      </div>
    )
  }

  return (
    <>
      <PageHeader
        title="Bookings"
        description="Track every ride from quote to drop-off, and keep payments up to date."
        actions={
          <Button icon={Plus} onClick={() => navigate(ROUTES.newBooking)}>
            New booking
          </Button>
        }
      />

      {successMessage && (
        <Alert variant="success" title={successMessage} onDismiss={() => setSuccessMessage(null)} className="mt-6" />
      )}

      {renderContent()}

      <BookingSelectionDock
        selectedCount={selectedIds.length}
        onDelete={openDeleteDialog}
        onClear={() => setSelectedIds([])}
      />

      <ConfirmDeleteModal
        isOpen={isDeleteDialogOpen}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
        title="Delete bookings?"
        confirmLabel={`Delete ${selectedIds.length}`}
        isDeleting={deleteMutation.isPending}
        errorMessage={deleteMutation.isError ? deleteMutation.error.message : null}
      >
        <span className="font-semibold text-ink">{selectedIds.length}</span> selected booking(s) will be deleted
        permanently. This cannot be undone.
      </ConfirmDeleteModal>

      <BookingDetailsModal booking={bookingToView} onClose={() => setBookingIdToView(null)} />
    </>
  )
}

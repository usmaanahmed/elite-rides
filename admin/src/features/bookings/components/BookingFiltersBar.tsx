import { SlidersHorizontal, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { SelectInput, type SelectOption } from '../../../shared/components/inputs/SelectInput'
import { TextInput } from '../../../shared/components/inputs/TextInput'
import { DATE_PRESET_LABELS, EMPTY_BOOKING_FILTERS } from '../constants/bookingFilters'
import { PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS } from '../constants/paymentMethods'
import { TRIP_TYPE_LABELS } from '../constants/tripTypes'
import type { BookingFilters, BookingTripType, DatePreset, PaymentMethod, PaymentStatus } from '../types/booking'
import { countActiveFilters } from '../utils/filterBookings'
import { getDatePresetRange } from '../utils/getDatePresetRange'

type BookingFiltersBarProps = {
  filters: BookingFilters
  // One option per vehicle, plus "All vehicles" first
  vehicleOptions: SelectOption[]
  onChange: (filters: BookingFilters) => void
}

const DATE_PRESETS: DatePreset[] = ['all', 'today', 'tomorrow', 'next7Days', 'thisMonth', 'last30Days', 'custom']

const DATE_OPTIONS: SelectOption[] = DATE_PRESETS.map((preset) => ({
  value: preset,
  label: DATE_PRESET_LABELS[preset],
}))

const PAYMENT_STATUS_OPTIONS: SelectOption[] = [
  { value: '', label: 'Any payment status' },
  { value: 'pending', label: PAYMENT_STATUS_LABELS.pending },
  { value: 'partially_paid', label: PAYMENT_STATUS_LABELS.partially_paid },
  { value: 'paid', label: PAYMENT_STATUS_LABELS.paid },
]

const PAYMENT_METHOD_OPTIONS: SelectOption[] = [
  { value: '', label: 'Any method' },
  { value: 'pay_card', label: PAYMENT_METHOD_LABELS.pay_card },
  { value: 'pay_cash', label: PAYMENT_METHOD_LABELS.pay_cash },
]

const TRIP_TYPE_OPTIONS: SelectOption[] = [
  { value: '', label: 'All trip types' },
  { value: 'one_way', label: TRIP_TYPE_LABELS.one_way },
  { value: 'return', label: TRIP_TYPE_LABELS.return },
  { value: 'hourly', label: TRIP_TYPE_LABELS.hourly },
  { value: 'tour', label: TRIP_TYPE_LABELS.tour },
]

type FilterFieldProps = {
  label: string
  htmlFor: string
  children: ReactNode
}

// A small label above one filter
function FilterField({ label, htmlFor, children }: FilterFieldProps) {
  return (
    <div className="min-w-0">
      <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-medium text-muted">
        {label}
      </label>
      {children}
    </div>
  )
}

// The filter panel above the bookings table: pickup date, payment, trip type and vehicle
export function BookingFiltersBar({ filters, vehicleOptions, onChange }: BookingFiltersBarProps) {
  const activeFilterCount = countActiveFilters(filters)

  function handleDatePresetChange(preset: DatePreset) {
    // "Custom range" keeps the dates already chosen, so they can be adjusted
    if (preset === 'custom') {
      onChange({ ...filters, datePreset: preset })
      return
    }
    const range = getDatePresetRange(preset)
    onChange({ ...filters, datePreset: preset, dateFrom: range.dateFrom, dateTo: range.dateTo })
  }

  // Clears the panel but keeps the selected status tab
  function clearFilters() {
    onChange({ ...EMPTY_BOOKING_FILTERS, status: filters.status })
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink">
          <SlidersHorizontal className="size-4 text-muted" strokeWidth={2} />
          Filters
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-ink">
              {activeFilterCount} active
            </span>
          )}
        </p>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-muted transition-colors hover:bg-nav-hover hover:text-ink"
          >
            <X className="size-3.5" strokeWidth={2.25} />
            Clear filters
          </button>
        )}
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <FilterField label="Pickup date" htmlFor="filterDatePreset">
          <SelectInput
            id="filterDatePreset"
            options={DATE_OPTIONS}
            value={filters.datePreset}
            onChange={(event) => handleDatePresetChange(event.target.value as DatePreset)}
          />
        </FilterField>

        <FilterField label="Payment status" htmlFor="filterPaymentStatus">
          <SelectInput
            id="filterPaymentStatus"
            options={PAYMENT_STATUS_OPTIONS}
            value={filters.paymentStatus}
            onChange={(event) => onChange({ ...filters, paymentStatus: event.target.value as PaymentStatus | '' })}
          />
        </FilterField>

        <FilterField label="Payment method" htmlFor="filterPaymentMethod">
          <SelectInput
            id="filterPaymentMethod"
            options={PAYMENT_METHOD_OPTIONS}
            value={filters.paymentMethod}
            onChange={(event) => onChange({ ...filters, paymentMethod: event.target.value as PaymentMethod | '' })}
          />
        </FilterField>

        <FilterField label="Trip type" htmlFor="filterTripType">
          <SelectInput
            id="filterTripType"
            options={TRIP_TYPE_OPTIONS}
            value={filters.tripType}
            onChange={(event) => onChange({ ...filters, tripType: event.target.value as BookingTripType | '' })}
          />
        </FilterField>

        <FilterField label="Vehicle" htmlFor="filterVehicle">
          <SelectInput
            id="filterVehicle"
            options={vehicleOptions}
            value={filters.vehicleId}
            onChange={(event) => onChange({ ...filters, vehicleId: event.target.value })}
          />
        </FilterField>

        {/* The two date boxes only show for "Custom range" */}
        {filters.datePreset === 'custom' && (
          <>
            <FilterField label="From" htmlFor="filterDateFrom">
              <TextInput
                id="filterDateFrom"
                type="date"
                max={filters.dateTo || undefined}
                value={filters.dateFrom}
                onChange={(event) => onChange({ ...filters, dateFrom: event.target.value })}
              />
            </FilterField>
            <FilterField label="To" htmlFor="filterDateTo">
              <TextInput
                id="filterDateTo"
                type="date"
                min={filters.dateFrom || undefined}
                value={filters.dateTo}
                onChange={(event) => onChange({ ...filters, dateTo: event.target.value })}
              />
            </FilterField>
          </>
        )}
      </div>
    </div>
  )
}

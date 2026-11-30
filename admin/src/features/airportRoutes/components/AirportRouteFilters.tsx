import { X } from 'lucide-react'
import { Button } from '../../../shared/components/buttons/Button'
import { SelectInput, type SelectOption } from '../../../shared/components/inputs/SelectInput'
import { TextInput } from '../../../shared/components/inputs/TextInput'
import type { Airport } from '../../airports/types/airport'
import type { AirportRouteFilterValues } from '../types/airportRoute'

type AirportRouteFiltersProps = {
  filters: AirportRouteFilterValues
  airports: Airport[]
  onChange: (filters: AirportRouteFilterValues) => void
  onClear: () => void
}

// The filter bar above the routes table: airport, name and address
export function AirportRouteFilters({ filters, airports, onChange, onClear }: AirportRouteFiltersProps) {
  const hasActiveFilter = filters.airportId !== '' || filters.name !== '' || filters.address !== ''

  const airportOptions: SelectOption[] = [{ value: '', label: 'All airports' }]
  for (const airport of airports) {
    airportOptions.push({ value: airport.id, label: airport.name })
  }

  return (
    <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-[14rem_1fr_1fr_auto] lg:items-center">
      <SelectInput
        aria-label="Filter by airport"
        options={airportOptions}
        value={filters.airportId}
        onChange={(event) => onChange({ ...filters, airportId: event.target.value })}
      />
      <TextInput
        aria-label="Filter by route name"
        placeholder="Filter by name"
        value={filters.name}
        onChange={(event) => onChange({ ...filters, name: event.target.value })}
      />
      <TextInput
        aria-label="Filter by address"
        placeholder="Filter by address"
        value={filters.address}
        onChange={(event) => onChange({ ...filters, address: event.target.value })}
      />
      {hasActiveFilter && (
        <Button variant="secondary" icon={X} onClick={onClear}>
          Clear
        </Button>
      )}
    </div>
  )
}

import { X } from 'lucide-react'
import { Button } from '../../../shared/components/buttons/Button'
import { SelectInput, type SelectOption } from '../../../shared/components/inputs/SelectInput'
import { TextInput } from '../../../shared/components/inputs/TextInput'
import type { Station } from '../../stations/types/station'
import type { StationRouteFilterValues } from '../types/stationRoute'

type StationRouteFiltersProps = {
  filters: StationRouteFilterValues
  stations: Station[]
  onChange: (filters: StationRouteFilterValues) => void
  onClear: () => void
}

// The filter bar above the routes table: station, name and address
export function StationRouteFilters({ filters, stations, onChange, onClear }: StationRouteFiltersProps) {
  const hasActiveFilter = filters.stationId !== '' || filters.name !== '' || filters.address !== ''

  const stationOptions: SelectOption[] = [{ value: '', label: 'All stations' }]
  for (const station of stations) {
    stationOptions.push({ value: station.id, label: station.name })
  }

  return (
    <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-[14rem_1fr_1fr_auto] lg:items-center">
      <SelectInput
        aria-label="Filter by station"
        options={stationOptions}
        value={filters.stationId}
        onChange={(event) => onChange({ ...filters, stationId: event.target.value })}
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

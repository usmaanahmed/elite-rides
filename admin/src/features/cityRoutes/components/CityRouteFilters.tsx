import { X } from 'lucide-react'
import { Button } from '../../../shared/components/buttons/Button'
import { SelectInput, type SelectOption } from '../../../shared/components/inputs/SelectInput'
import { TextInput } from '../../../shared/components/inputs/TextInput'
import type { City } from '../../cities/types/city'
import type { CityRouteFilterValues } from '../types/cityRoute'

type CityRouteFiltersProps = {
  filters: CityRouteFilterValues
  cities: City[]
  onChange: (filters: CityRouteFilterValues) => void
  onClear: () => void
}

// The filter bar above the routes table: city, name and address
export function CityRouteFilters({ filters, cities, onChange, onClear }: CityRouteFiltersProps) {
  const hasActiveFilter = filters.cityId !== '' || filters.name !== '' || filters.address !== ''

  const cityOptions: SelectOption[] = [{ value: '', label: 'All cities' }]
  for (const city of cities) {
    cityOptions.push({ value: city.id, label: city.name })
  }

  return (
    <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-[14rem_1fr_1fr_auto] lg:items-center">
      <SelectInput
        aria-label="Filter by city"
        options={cityOptions}
        value={filters.cityId}
        onChange={(event) => onChange({ ...filters, cityId: event.target.value })}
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

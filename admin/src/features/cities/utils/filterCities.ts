import type { City, CityFilterValues } from '../types/city'

// Keeps only the cities that match the filter bar (name and images)
export function filterCities(cities: City[], filters: CityFilterValues): City[] {
  const nameText = filters.name.trim().toLowerCase()
  const matches: City[] = []

  for (const city of cities) {
    if (nameText !== '' && !city.name.toLowerCase().includes(nameText)) {
      continue
    }
    if (filters.images === 'with-images' && city.images.length === 0) {
      continue
    }
    if (filters.images === 'without-images' && city.images.length > 0) {
      continue
    }
    matches.push(city)
  }
  return matches
}

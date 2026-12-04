import type { CityRoute, CityRouteFilterValues } from '../types/cityRoute'

// Keeps only the routes that match the filter bar (city, name and address)
export function filterCityRoutes(routes: CityRoute[], filters: CityRouteFilterValues): CityRoute[] {
  const nameText = filters.name.trim().toLowerCase()
  const addressText = filters.address.trim().toLowerCase()
  const matches: CityRoute[] = []

  for (const route of routes) {
    if (filters.cityId !== '' && route.cityId !== filters.cityId) {
      continue
    }
    if (nameText !== '' && !route.name.toLowerCase().includes(nameText)) {
      continue
    }
    if (addressText !== '' && !route.address.toLowerCase().includes(addressText)) {
      continue
    }
    matches.push(route)
  }
  return matches
}

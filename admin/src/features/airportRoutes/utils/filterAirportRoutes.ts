import type { AirportRoute, AirportRouteFilterValues } from '../types/airportRoute'

// Keeps only the routes that match the filter bar (airport, name and address)
export function filterAirportRoutes(routes: AirportRoute[], filters: AirportRouteFilterValues): AirportRoute[] {
  const nameText = filters.name.trim().toLowerCase()
  const addressText = filters.address.trim().toLowerCase()
  const matches: AirportRoute[] = []

  for (const route of routes) {
    if (filters.airportId !== '' && route.airportId !== filters.airportId) {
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

import type { StationRoute, StationRouteFilterValues } from '../types/stationRoute'

// Keeps only the routes that match the filter bar (station, name and address)
export function filterStationRoutes(routes: StationRoute[], filters: StationRouteFilterValues): StationRoute[] {
  const nameText = filters.name.trim().toLowerCase()
  const addressText = filters.address.trim().toLowerCase()
  const matches: StationRoute[] = []

  for (const route of routes) {
    if (filters.stationId !== '' && route.stationId !== filters.stationId) {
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

import type { PortRoute, PortRouteFilterValues } from '../types/portRoute'

// Keeps only the routes that match the filter bar (port, name and address)
export function filterPortRoutes(routes: PortRoute[], filters: PortRouteFilterValues): PortRoute[] {
  const nameText = filters.name.trim().toLowerCase()
  const addressText = filters.address.trim().toLowerCase()
  const matches: PortRoute[] = []

  for (const route of routes) {
    if (filters.portId !== '' && route.portId !== filters.portId) {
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

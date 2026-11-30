import type { MenuPlace } from '../../../shared/types/navigation'
import type { PublicAirport } from '../types/airport'
import { getAirportVehicles } from './getAirportVehicles'

// Text under the airport name in the menus, e.g. "3 routes"
function getRoutesText(routeCount: number): string {
  if (routeCount === 1) {
    return '1 route'
  }
  return routeCount + ' routes'
}

// Turns the airports into the simple shape the header and mobile menus use (undefined while loading)
export function buildAirportMenuPlaces(airports: PublicAirport[] | undefined): MenuPlace[] | undefined {
  if (!airports) {
    return undefined
  }

  const places: MenuPlace[] = []
  for (const airport of airports) {
    places.push({
      id: airport.id,
      name: airport.name,
      address: getRoutesText(airport.routes.length),
      imageUrls: airport.imageUrls,
      vehicles: getAirportVehicles(airport),
    })
  }
  return places
}

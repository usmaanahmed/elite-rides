import type { MenuPlace } from '../../../shared/types/navigation'
import type { PublicStation } from '../types/station'
import { getStationVehicles } from './getStationVehicles'

// Text under the station name in the menus, e.g. "3 routes"
function getRoutesText(routeCount: number): string {
  if (routeCount === 1) {
    return '1 route'
  }
  return routeCount + ' routes'
}

// Turns the stations into the simple shape the header and mobile menus use (undefined while loading)
export function buildStationMenuPlaces(stations: PublicStation[] | undefined): MenuPlace[] | undefined {
  if (!stations) {
    return undefined
  }

  const places: MenuPlace[] = []
  for (const station of stations) {
    places.push({
      id: station.id,
      name: station.name,
      address: getRoutesText(station.routes.length),
      imageUrls: station.imageUrls,
      vehicles: getStationVehicles(station),
    })
  }
  return places
}
